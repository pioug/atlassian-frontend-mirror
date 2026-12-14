import React, { type ReducerState, useReducer, useRef } from 'react';

import { render } from '@testing-library/react';
import noop from 'lodash/noop';
// eslint-disable-next-line @atlaskit/platform/no-unsafe-react-apis -- React 19 migration compatibility
import { act } from 'react-dom/test-utils';
import { DiProvider, injectable } from 'react-magnetic-di';
import { from } from 'rxjs/observable/from';

import type { AutocompleteOptions } from '@atlaskit/jql-editor-common/autocomplete/types';
import { mockExpDisabled } from '@atlassian/experiment-test-utils/mock-exp-disabled';
import { mockExpEnabled } from '@atlassian/experiment-test-utils/mock-exp-enabled';

import { type JqlEditorAutocompleteAnalyticsEvent } from '../../analytics/types';
import {
	accountJqlField,
	accountManagerJqlField,
	assigneeJqlField,
	collapsedCustomField,
	componentJqlField,
	doubleQuotedJqlField,
	fieldValuesMock,
	nonAutocompletableField,
	nonOrderableJqlField,
	nonSearchableJqlField,
	singleQuotedJqlField,
	statusJqlField,
} from '../../common/mocks';
import type {
	AutocompleteSuggestionsResponse,
	JQLFieldResponse,
	JQLFieldValueResponse,
} from '../../common/types';
import { getAutocompleteSuggestionsUrl } from '../use-fetch-field-values/getAutocompleteSuggestionsUrl';
import useOnValues, { type FieldValuesReducer } from './index';

// @ts-ignore
jest.mock('rxjs/operators/delay', () => ({ delay: jest.fn(() => (s) => s) }));

const mockJqlSearchableFields: JQLFieldResponse[] = [
	accountJqlField,
	accountManagerJqlField,
	assigneeJqlField,
	componentJqlField,
	doubleQuotedJqlField,
	singleQuotedJqlField,
	statusJqlField,
	nonOrderableJqlField,
	nonAutocompletableField,
	collapsedCustomField,
];

const assetsJqlField: JQLFieldResponse = {
	value: 'Assets',
	displayName: 'Assets - cf[10049]',
	cfid: 'cf[10049]',
	operators: ['=', '!=', 'in', 'not in', 'is', 'is not'],
	types: ['com.atlassian.servicedesk.cmdb.model.CmdbObjectReference'],
	searchable: 'true',
	orderable: 'true',
	auto: 'true',
};

const assetsFieldValuesMock: JQLFieldValueResponse[] = [
	{
		value: '"ari:cloud:cmdb::object/ac72f855-c692-441a-8557-bb958b38f698/10"',
		displayName: 'Object 1 - DT-10',
	},
];

const unitJqlField: JQLFieldResponse = {
	value: 'unit',
	displayName: 'unit',
	operators: ['='],
	types: ['com.atlassian.atlas.unit.Unit'],
	searchable: 'true',
	orderable: 'false',
	auto: 'true',
};

const siteJqlField: JQLFieldResponse = {
	value: 'site',
	displayName: 'site',
	operators: ['='],
	types: ['com.atlassian.atlas.site.Site'],
	searchable: 'true',
	orderable: 'false',
	auto: 'true',
};

const mockGetSuggestions = jest.fn<Promise<AutocompleteSuggestionsResponse>, [string]>();

const mapToAutocompleteOptions = (data: JQLFieldValueResponse[]): AutocompleteOptions =>
	data.map((item) => {
		return {
			name: item.displayName,
			value: item.value,
		};
	});

// eslint-disable-next-line @atlassian/a11y/require-jest-coverage
describe('onValues', () => {
	afterEach(() => {
		jest.clearAllMocks();
	});

	const onNext = jest.fn();

	type OnValuesConsumerProps = {
		createAndFireAnalyticsEvent?: (payload: JqlEditorAutocompleteAnalyticsEvent) => void;
		done: jest.DoneCallback;
		field?: string;
		functionName?: string;
		jqlFieldValues: JQLFieldValueResponse[];
		jqlSearchableFields: JQLFieldResponse[];
		onAssert: (fields: AutocompleteOptions) => void;
		query?: string;
	};

	const OnValuesConsumer = ({
		jqlSearchableFields,
		jqlFieldValues,
		onAssert,
		field,
		query,
		functionName,
		createAndFireAnalyticsEvent = noop,
		done,
	}: OnValuesConsumerProps) => {
		mockGetSuggestions.mockResolvedValue({ results: jqlFieldValues });

		const onValues = useOnValues(
			from(jqlSearchableFields),
			mockGetSuggestions,
			createAndFireAnalyticsEvent,
		);
		const values = useRef<AutocompleteOptions>([]);

		onValues(query, field, functionName).subscribe({
			next: (data) => {
				onNext();
				values.current = data;
			},
			complete: () => {
				try {
					onAssert(values.current);
					done();
				} catch (e) {
					done(e);
				}
			},
		});

		return null;
	};

	it('does not emit any events when no field is provided', (done) => {
		const assertValues = () => {
			expect(onNext).not.toHaveBeenCalled();
		};

		act(() => {
			render(
				<OnValuesConsumer
					jqlSearchableFields={mockJqlSearchableFields}
					jqlFieldValues={fieldValuesMock}
					onAssert={assertValues}
					done={done}
				/>,
			);
		});
	});

	it.each(['cf[10049]', '"Focus Areas"', '"Focus Areas[FocusAreas]"'])(
		'marks suggestions for the focus area field %s as rich inline options',
		(fieldName, done) => {
			mockExpEnabled('focus_in_jira_m1');
			const value =
				'"ari:cloud:mercury:TEST--tenant:focus-area/workspace/workspace-id/focus-area-id"';
			const field = {
				...componentJqlField,
				value: fieldName,
				types: ['com.atlassian.jira.mercury.model.FocusArea'],
			};
			render(
				<OnValuesConsumer
					jqlSearchableFields={[field]}
					jqlFieldValues={[
						{ value, displayName: 'Test focus area 1' },
						{ value: 'other-value', displayName: 'Other value' },
					]}
					field={field.value}
					onAssert={(values) => {
						expect(values).toEqual([
							{ value, name: 'Test focus area 1', valueType: 'focusArea' },
							{ value: 'other-value', name: 'Other value', valueType: 'focusArea' },
						]);
					}}
					done={done}
				/>,
			);
		},
	);

	it.each(['cf[10049]', '"Focus Areas"', '"Focus Areas[FocusAreas]"'])(
		'keeps suggestions for the focus area field %s as plain text in the control cohort',
		(fieldName, done) => {
			mockExpDisabled('focus_in_jira_m1');
			const value =
				'"ari:cloud:mercury:TEST--tenant:focus-area/workspace/workspace-id/focus-area-id"';
			const field = {
				...componentJqlField,
				value: fieldName,
				types: ['com.atlassian.jira.mercury.model.FocusArea'],
			};
			render(
				<OnValuesConsumer
					jqlSearchableFields={[field]}
					jqlFieldValues={[
						{ value, displayName: 'Test focus area 1' },
						{ value: 'other-value', displayName: 'Other value' },
					]}
					field={field.value}
					onAssert={(values) => {
						expect(values).toEqual([
							{ value, name: 'Test focus area 1' },
							{ value: 'other-value', name: 'Other value' },
						]);
					}}
					done={done}
				/>,
			);
		},
	);

	it('does not turn a focus area ARI into a rich inline option for an unrelated field', (done) => {
		const value =
			'"ari:cloud:mercury:TEST--tenant:focus-area/workspace/workspace-id/focus-area-id"';
		render(
			<OnValuesConsumer
				jqlSearchableFields={[componentJqlField]}
				jqlFieldValues={[{ value, displayName: 'Test focus area 1' }]}
				field={componentJqlField.value}
				onAssert={(values) => {
					expect(values).toEqual([{ value, name: 'Test focus area 1' }]);
				}}
				done={done}
			/>,
		);
	});

	it('returns no values when the provided field could not be found', (done) => {
		const field = 'somemissingfield';
		const assertValues = (values: AutocompleteOptions) => {
			expect(values).toEqual([]);
		};

		act(() => {
			render(
				<OnValuesConsumer
					jqlSearchableFields={mockJqlSearchableFields}
					jqlFieldValues={fieldValuesMock}
					field={field}
					onAssert={assertValues}
					done={done}
				/>,
			);
		});
	});

	it('returns no values if field is not searchable', (done) => {
		const field = nonSearchableJqlField.value;
		const assertValues = (values: AutocompleteOptions) => {
			expect(values).toEqual([]);
		};

		act(() => {
			render(
				<OnValuesConsumer
					jqlSearchableFields={mockJqlSearchableFields}
					jqlFieldValues={fieldValuesMock}
					field={field}
					onAssert={assertValues}
					done={done}
				/>,
			);
		});
	});

	it('returns no values if field does not support autocomplete', (done) => {
		const field = nonAutocompletableField.value;
		const assertValues = (values: AutocompleteOptions) => {
			expect(values).toEqual([]);
		};

		act(() => {
			render(
				<OnValuesConsumer
					jqlSearchableFields={mockJqlSearchableFields}
					jqlFieldValues={fieldValuesMock}
					field={field}
					onAssert={assertValues}
					done={done}
				/>,
			);
		});
	});

	it('calls getSuggestions using cfid when cfid is present in the matching field', (done) => {
		const field = 'account';
		const query = '';

		const assertFetchIsCalled = () => {
			expect(mockGetSuggestions).toHaveBeenCalledWith(
				getAutocompleteSuggestionsUrl(accountJqlField.cfid, ''),
			);
		};

		act(() => {
			render(
				<OnValuesConsumer
					jqlSearchableFields={mockJqlSearchableFields}
					jqlFieldValues={fieldValuesMock}
					field={field}
					query={query}
					onAssert={assertFetchIsCalled}
					done={done}
				/>,
			);
		});
	});

	it('calls getSuggestions using provided field when cfid is not present in the matching field', (done) => {
		const field = '"Collapsed[Dropdown]"';
		const query = '';

		const assertFetchIsCalled = () => {
			expect(mockGetSuggestions).toHaveBeenCalledWith(
				getAutocompleteSuggestionsUrl('Collapsed[Dropdown]', ''),
			);
		};

		act(() => {
			render(
				<OnValuesConsumer
					jqlSearchableFields={mockJqlSearchableFields}
					jqlFieldValues={fieldValuesMock}
					field={field}
					query={query}
					onAssert={assertFetchIsCalled}
					done={done}
				/>,
			);
		});
	});

	it('returns values from the cache when called with the same field and query', (done) => {
		const field = 'assignee';
		const query = '';
		const cachedOptions = mapToAutocompleteOptions(fieldValuesMock);
		const cacheMock: ReducerState<FieldValuesReducer> = {
			[`${field}:${query}`]: cachedOptions,
		};

		const useReducerMock = jest.fn(() => [cacheMock]);
		// @ts-ignore
		const deps = [injectable(useReducer, useReducerMock)];

		const assertFetchIsNotCalled = (values: AutocompleteOptions) => {
			expect(mockGetSuggestions).not.toHaveBeenCalled();
			expect(values).toEqual(cachedOptions);
		};

		act(() => {
			render(
				<OnValuesConsumer
					jqlSearchableFields={mockJqlSearchableFields}
					jqlFieldValues={fieldValuesMock}
					field={field}
					query={query}
					onAssert={assertFetchIsNotCalled}
					done={done}
				/>,
				{
					wrapper: (p) => <DiProvider use={deps} {...p} />,
				},
			);
		});
	});

	it('emits the enclosing functionName on the autocompleteSuggestions event when values back a function argument', (done) => {
		const createAndFireAnalyticsEvent = jest.fn();
		const field = 'account';
		const query = '';

		const assertFunctionNameEmitted = () => {
			expect(createAndFireAnalyticsEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					action: 'success',
					actionSubject: 'autocompleteSuggestions',
					attributes: { functionName: 'descendantsofteam' },
				}),
			);
		};

		act(() => {
			render(
				<OnValuesConsumer
					jqlSearchableFields={mockJqlSearchableFields}
					jqlFieldValues={fieldValuesMock}
					field={field}
					query={query}
					functionName="descendantsofteam"
					createAndFireAnalyticsEvent={createAndFireAnalyticsEvent}
					onAssert={assertFunctionNameEmitted}
					done={done}
				/>,
			);
		});
	});

	it('omits functionName from the autocompleteSuggestions event for ordinary field-value autocomplete', (done) => {
		const createAndFireAnalyticsEvent = jest.fn();
		const field = 'account';
		const query = '';

		const assertNoFunctionName = () => {
			expect(createAndFireAnalyticsEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					action: 'success',
					actionSubject: 'autocompleteSuggestions',
				}),
			);
			expect(createAndFireAnalyticsEvent).not.toHaveBeenCalledWith(
				expect.objectContaining({ attributes: expect.anything() }),
			);
		};

		act(() => {
			render(
				<OnValuesConsumer
					jqlSearchableFields={mockJqlSearchableFields}
					jqlFieldValues={fieldValuesMock}
					field={field}
					query={query}
					createAndFireAnalyticsEvent={createAndFireAnalyticsEvent}
					onAssert={assertNoFunctionName}
					done={done}
				/>,
			);
		});
	});

	describe('Assets object values', () => {
		it('are marked as assets so they render as a rich inline node', (done) => {
			const assertValues = (values: AutocompleteOptions) => {
				expect(values).toEqual([
					{
						name: 'Object 1 - DT-10',
						value: '"ari:cloud:cmdb::object/ac72f855-c692-441a-8557-bb958b38f698/10"',
						valueType: 'assets',
					},
				]);
			};

			act(() => {
				render(
					<OnValuesConsumer
						jqlSearchableFields={[...mockJqlSearchableFields, assetsJqlField]}
						jqlFieldValues={assetsFieldValuesMock}
						field="Assets"
						onAssert={assertValues}
						done={done}
					/>,
				);
			});
		});
	});

	describe('ALQL scope values', () => {
		it.each([
			{
				field: unitJqlField,
				fieldName: 'unit',
				displayName: 'Engineering',
				value: 'unit-1',
				valueType: 'unit' as const,
			},
			{
				field: siteJqlField,
				fieldName: 'site',
				displayName: 'FrontEnd Test',
				value: 'site-1',
				valueType: 'site' as const,
			},
		])('marks $fieldName suggestions as $valueType rich inline options', (fixture, done) => {
			act(() => {
				render(
					<OnValuesConsumer
						jqlSearchableFields={[fixture.field]}
						jqlFieldValues={[{ value: fixture.value, displayName: fixture.displayName }]}
						field={fixture.fieldName}
						onAssert={(values) => {
							expect(values).toEqual([
								{
									name: fixture.displayName,
									value: fixture.value,
									valueType: fixture.valueType,
								},
							]);
						}}
						done={done}
					/>,
				);
			});
		});
	});
});
