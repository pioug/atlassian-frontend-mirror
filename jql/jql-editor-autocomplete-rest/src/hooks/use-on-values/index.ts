import { type Reducer, useCallback, useReducer } from 'react';

import { di } from 'react-magnetic-di';
import type { Observable } from 'rxjs/Observable';
import { empty } from 'rxjs/observable/empty';
import { of } from 'rxjs/observable/of';
import { concatMap } from 'rxjs/operators/concatMap';
import { delay } from 'rxjs/operators/delay';
import { filter } from 'rxjs/operators/filter';

import FeatureGates from '@atlaskit/feature-gate-js-client/feature-gates';
import {
	UNIT_FIELD_TYPE,
	SITE_FIELD_TYPE,
} from '@atlaskit/jql-editor-common/autocomplete/constants';
import type {
	AutocompleteOption,
	AutocompleteOptions,
	AutocompleteValueType,
} from '@atlaskit/jql-editor-common/autocomplete/types';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';

import type { JqlEditorAutocompleteAnalyticsEvent } from '../../analytics/types';
import type { GetAutocompleteSuggestions, JQLFieldResponse } from '../../common/types';
import findField$ from '../../utils/find-field-observable';
import { normalize } from '../../utils/normalize';
import {
	PROJECT_FIELD_TYPE,
	TEAM_FIELD_TYPE,
	USER_FIELD_TYPE,
	GOAL_FIELD_TYPE,
	FOCUS_AREA_FIELD_TYPE,
	ASSETS_FIELD_TYPE,
} from '../constants';
import type {
	FieldValuesCache,
	OnValuesWithFunctionName,
	UpdateCacheAction,
} from '../use-autocomplete-provider/types';
import { useFetchFieldValues } from '../use-fetch-field-values/useFetchFieldValues';

const getValueType = (field: JQLFieldResponse): AutocompleteValueType | void => {
	if (field.types.includes(USER_FIELD_TYPE)) {
		return 'user';
	}
	if (field.types.includes(TEAM_FIELD_TYPE)) {
		return 'team';
	}
	if (isExperimentEnabled('focus_in_jira_m1') && field.types.includes(FOCUS_AREA_FIELD_TYPE)) {
		return 'focusArea';
	}
	if (
		field.types.includes(PROJECT_FIELD_TYPE) &&
		FeatureGates.getExperimentValue(
			'atlassian_projects_-_native_integration',
			'releaseVersion',
			-1,
		) >= 1
	) {
		return 'project';
	}
	if (
		field.types.includes(GOAL_FIELD_TYPE) &&
		// eslint-disable-next-line @atlaskit/platform/use-recommended-utils -- Statsig migration pending for this experiment gate
		FeatureGates.getExperimentValue('anip-1095-goals-in-harmonised-filter', 'isEnabled', false)
	) {
		return 'goal';
	}
	if (field.types.includes(ASSETS_FIELD_TYPE)) {
		return 'assets';
	}
	if (field.types.includes(UNIT_FIELD_TYPE)) {
		return 'unit';
	}
	if (field.types.includes(SITE_FIELD_TYPE)) {
		return 'site';
	}

	return undefined;
};

export type FieldValuesReducer = Reducer<FieldValuesCache, UpdateCacheAction>;
const fieldValuesReducer: FieldValuesReducer = (
	state: FieldValuesCache,
	action: UpdateCacheAction,
) => {
	const { cacheKey, values } = action.payload;
	return {
		...state,
		[cacheKey]: values,
	};
};

const initialState = {};

// Hard coded delay before making a fetch call for operands.
const OPERANDS_DELAY_MS = 650;

// Used to remove emails from user display names in autocomplete values, which come in format: "Name - email".
// Pattern below is specific enough for this purpose and we should avoid writing a more complex email matcher.
const BASIC_REMOVE_EMAIL_REGEX = /\s-\s\S+@\S+\.\S+$/;

const useOnValues = (
	jqlSearchableFields$: Observable<JQLFieldResponse>,
	getSuggestions: GetAutocompleteSuggestions,
	createAndFireAnalyticsEvent: (payload: JqlEditorAutocompleteAnalyticsEvent) => void,
): OnValuesWithFunctionName => {
	di(useReducer);

	const fetchFieldValues = useFetchFieldValues(getSuggestions, createAndFireAnalyticsEvent);
	const [fieldValuesCache, dispatch] = useReducer(fieldValuesReducer, initialState);

	return useCallback<OnValuesWithFunctionName>(
		(query?: string, field?: string, functionName?: string): Observable<AutocompleteOptions> => {
			if (typeof field !== 'string' || field === '') {
				return empty();
			}

			const field$ = findField$(jqlSearchableFields$, field);

			// API expects unquoted and unescaped values
			const normalizedField = normalize(field);
			const normalizedQuery = query !== undefined ? normalize(query) : '';

			// Cache values by field + query
			const cacheKey = `${normalizedField}:${normalizedQuery}`;

			const isCacheHit = Object.prototype.hasOwnProperty.call(fieldValuesCache, cacheKey);

			// @ts-expect-error - TS2322 - FUN-1770: indexed values may be undefined with noUncheckedIndexedAccess.
			return field$.pipe(
				filter((matchingField) => matchingField.auto === 'true'),
				concatMap((matchingField) => {
					if (isCacheHit) {
						return of(fieldValuesCache[cacheKey]);
					}

					// If we have a cfid then use it to fetch autocomplete suggestions as results will always be unique.
					// Otherwise it's possible `normalizedField` will match against multiple fields in the API and thus
					// return no data.
					const fieldNameForFetch = matchingField.cfid ?? normalizedField;

					// We emit a single value using Observable.of(null) and delay that event before fetching field values so we
					// can mimic debounce behaviour.
					return of(null).pipe(
						delay(OPERANDS_DELAY_MS),
						concatMap(() =>
							fetchFieldValues(fieldNameForFetch, normalizedQuery, functionName)
								.then((values) => {
									const valueType = getValueType(matchingField);
									if (valueType === 'user') {
										values.forEach((value: AutocompleteOption) => {
											value.valueType = valueType;
											// REST autocomplete API returns user display names with this format: "Name - email". To be
											// consistent with hydration API, we want to remove email from this name for rich inline nodes.
											value.nameOnRichInlineNode = value.name.replace(BASIC_REMOVE_EMAIL_REGEX, '');
										});
									}
									if (
										valueType === 'team' ||
										(valueType === 'focusArea' && isExperimentEnabled('focus_in_jira_m1')) ||
										valueType === 'assets' ||
										valueType === 'unit' ||
										valueType === 'site' ||
										(valueType === 'goal' &&
											// eslint-disable-next-line @atlaskit/platform/use-recommended-utils -- Statsig migration pending for this experiment gate
											FeatureGates.getExperimentValue(
												'anip-1095-goals-in-harmonised-filter',
												'isEnabled',
												false,
											)) ||
										(valueType === 'project' &&
											FeatureGates.getExperimentValue(
												'atlassian_projects_-_native_integration',
												'releaseVersion',
												-1,
											) >= 1)
									) {
										values.forEach((value: AutocompleteOption) => {
											value.valueType = valueType;
										});
									}
									// Save response to in-memory cache
									dispatch({
										type: 'update-cache',
										payload: {
											cacheKey,
											values,
										},
									});
									return values;
								})
								.catch(() => []),
						),
					);
				}),
				// We can filter out empty arrays as there is nothing to consume
				// @ts-expect-error - TS18048 - FUN-1770: indexed values may be undefined with noUncheckedIndexedAccess.
				filter((operands) => operands.length > 0),
			);
		},
		[jqlSearchableFields$, fieldValuesCache, fetchFieldValues],
	);
};

export default useOnValues;
