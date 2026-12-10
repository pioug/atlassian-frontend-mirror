import React, { useCallback } from 'react';

import fetchMock from 'fetch-mock/cjs/client';

import { normaliseJqlString } from '@atlaskit/jql-ast/normalise-jql-string';
import {
	type GetAutocompleteInitialData,
	type GetAutocompleteSuggestions,
} from '@atlaskit/jql-editor-autocomplete-rest/types';
import { useAutocompleteProvider } from '@atlaskit/jql-editor-autocomplete-rest/use-autocomplete-provider';

import { jqlFieldsMock, jqlFunctionsMock } from '../examples-utils/data';
import { Container } from '../examples-utils/styled';
import JQLEditor from '../src/ui';
import { type HydratedValue, type HydratedValues } from '../src/ui/jql-editor/types';

fetchMock.config.fallbackToNetwork = true;

const unitField = {
	value: 'unit',
	displayName: 'unit',
	operators: ['=', '!=', 'in', 'not in'],
	types: ['com.atlassian.atlas.unit.Unit'],
	searchable: 'true',
	orderable: 'false',
	auto: 'true',
};

const siteField = {
	value: 'site',
	displayName: 'site',
	operators: ['=', '!=', 'in', 'not in'],
	types: ['com.atlassian.atlas.site.Site'],
	searchable: 'true',
	orderable: 'false',
	auto: 'true',
};

const alqlScopeValues = {
	unit: [
		{
			value: 'unit-1',
			displayName: 'Engineering',
		},
	],
	site: [
		{
			value: 'site-1',
			displayName: 'FrontEnd Test',
		},
	],
};

const getAutocompleteInitialData: GetAutocompleteInitialData = () =>
	new Promise((resolve) => {
		setTimeout(
			() =>
				resolve({
					jqlFields: [...jqlFieldsMock, unitField, siteField],
					jqlFunctions: jqlFunctionsMock,
				}),
			0,
		);
	});

const getAutocompleteSuggestions: GetAutocompleteSuggestions = (urlString) =>
	new Promise((resolve) => {
		setTimeout(() => {
			const url = new URL(`http://atlassian.com${urlString}`);
			const fieldName = url.searchParams.get('fieldName') as 'site' | 'unit' | null;
			resolve({
				results: fieldName ? alqlScopeValues[fieldName] : [],
			});
		}, 0);
	});

const onHydrate = (jql: string): Promise<HydratedValues> =>
	new Promise((resolve) => {
		setTimeout(() => {
			const hydratedValues = Object.entries(alqlScopeValues).reduce<HydratedValues>(
				(result, [fieldName, values]) => {
					const hydratedFieldValues = values
						.filter((value) => jql.includes(value.value))
						.map((value): HydratedValue => ({
							type: fieldName as 'site' | 'unit',
							id: normaliseJqlString(value.value),
							name: value.displayName,
						}));

					return {
						...result,
						[fieldName]: hydratedFieldValues,
					};
				},
				{},
			);

			resolve(hydratedValues);
		}, 0);
	});

export default (): React.JSX.Element => {
	const autocompleteProvider = useAutocompleteProvider(
		'my-app',
		getAutocompleteInitialData,
		getAutocompleteSuggestions,
	);

	const onSearch = useCallback((jql: string) => {
		console.log(jql);
	}, []);

	return (
		<Container>
			<JQLEditor
				analyticsSource={'my-app'}
				autocompleteProvider={autocompleteProvider}
				query={'unit = unit-1 AND site = site-1'}
				locale={'en'}
				onSearch={onSearch}
				enableRichInlineNodes
				onHydrate={onHydrate}
			/>
		</Container>
	);
};
