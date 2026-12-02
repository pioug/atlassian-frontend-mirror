import type { DatasourceParameters } from '@atlaskit/linking-types/datasource';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { JIRA_LIST_OF_LINKS_DATASOURCE_ID } from '../jira-issues-modal';
import { getDatasourceColumnSortGetter } from './datasource-column-sort';

describe('getDatasourceColumnSortGetter', () => {
	it('returns undefined when datasource is not Jira', () => {
		expect(getDatasourceColumnSortGetter('unknown-datasource')).toBeUndefined();
	});

	it('returns undefined when jira parameters do not include a string jql', () => {
		const getter = getDatasourceColumnSortGetter(JIRA_LIST_OF_LINKS_DATASOURCE_ID);

		const result = getter?.({
			columnKey: 'created',
			parameters: { cloudId: 'cloud-id' } as DatasourceParameters,
		});

		expect(result).toBeUndefined();
	});

	it('creates a new ASC order when there is no current sort', () => {
		const getter = getDatasourceColumnSortGetter(JIRA_LIST_OF_LINKS_DATASOURCE_ID);

		const result = getter?.({
			columnKey: 'created',
			parameters: {
				jql: 'project = TEST',
			},
		});

		expect(result).toEqual({
			parameters: {
				jql: 'project = TEST ORDER BY created ASC',
			},
			sort: {
				key: 'created',
				direction: 'ASC',
			},
		});
	});

	it('toggles to DESC when sorting the same column again', () => {
		const getter = getDatasourceColumnSortGetter(JIRA_LIST_OF_LINKS_DATASOURCE_ID);

		const result = getter?.({
			columnKey: 'created',
			currentSort: { key: 'created', direction: 'ASC' },
			parameters: {
				jql: 'project = TEST ORDER BY created ASC',
			},
		});

		expect(result).toEqual({
			parameters: {
				jql: 'project = TEST ORDER BY created DESC',
			},
			sort: {
				key: 'created',
				direction: 'DESC',
			},
		});
	});

	it('clears sorting when sorting the same column after DESC', () => {
		const getter = getDatasourceColumnSortGetter(JIRA_LIST_OF_LINKS_DATASOURCE_ID);

		const result = getter?.({
			columnKey: 'created',
			currentSort: { key: 'created', direction: 'DESC' },
			parameters: {
				jql: 'project = TEST ORDER BY priority ASC',
			},
		});

		expect(result).toEqual({
			parameters: {
				jql: 'project = TEST ORDER BY priority ASC',
			},
			sort: undefined,
		});
	});

	it('resets to ASC when sorting a different column', () => {
		const getter = getDatasourceColumnSortGetter(JIRA_LIST_OF_LINKS_DATASOURCE_ID);

		const result = getter?.({
			columnKey: 'status',
			currentSort: { key: 'created', direction: 'DESC' },
			parameters: {
				jql: 'project = TEST ORDER BY created DESC',
			},
		});

		expect(result).toEqual({
			parameters: {
				jql: 'project = TEST ORDER BY status ASC',
			},
			sort: {
				key: 'status',
				direction: 'ASC',
			},
		});
	});

	it('cleans up jql that starts with ORDER BY before applying next sort', () => {
		const getter = getDatasourceColumnSortGetter(JIRA_LIST_OF_LINKS_DATASOURCE_ID);

		const result = getter?.({
			columnKey: 'created',
			parameters: {
				jql: 'ORDER BY created DESC',
			},
		});

		expect(result?.parameters.jql.trim()).toEqual('ORDER BY created ASC');
		expect(result?.sort).toEqual({
			key: 'created',
			direction: 'ASC',
		});
	});

	describe('custom field sorting (platform_sllv_custom_field_sort)', () => {
		const getter = getDatasourceColumnSortGetter(JIRA_LIST_OF_LINKS_DATASOURCE_ID);
		const originalJql = 'project = TEST ORDER BY created DESC';

		describe.each(['customfield_10042', 'customfield_10100'])('%s', (columnKey) => {
			const id = columnKey.replace('customfield_', '');

			it('sorts ASC using cf[N] while keeping the raw column key in state', () => {
				passGate('platform_sllv_custom_field_sort');
				expect(getter?.({ columnKey, parameters: { jql: originalJql } })).toEqual({
					parameters: { jql: `project = TEST ORDER BY cf[${id}] ASC` },
					sort: { key: columnKey, direction: 'ASC' },
				});
			});

			it('sorts DESC using cf[N]', () => {
				passGate('platform_sllv_custom_field_sort');
				expect(
					getter?.({
						columnKey,
						currentSort: { key: columnKey, direction: 'ASC' },
						parameters: { jql: `project = TEST ORDER BY cf[${id}] ASC` },
					}),
				).toEqual({
					parameters: { jql: `project = TEST ORDER BY cf[${id}] DESC` },
					sort: { key: columnKey, direction: 'DESC' },
				});
			});

			it('resets to the original JQL on the third click', () => {
				passGate('platform_sllv_custom_field_sort');
				const asc = getter?.({ columnKey, parameters: { jql: originalJql } });
				const desc = getter?.({
					columnKey,
					currentSort: asc?.sort,
					parameters: { jql: originalJql },
				});
				expect(desc?.sort?.direction).toBe('DESC');
				const reset = getter?.({
					columnKey,
					currentSort: desc?.sort,
					parameters: { jql: originalJql },
				});
				expect(reset).toEqual({ parameters: { jql: originalJql }, sort: undefined });
			});

			it('keeps customfield_N in ORDER BY when the gate is off', () => {
				failGate('platform_sllv_custom_field_sort');
				expect(getter?.({ columnKey, parameters: { jql: 'project = TEST' } })?.parameters.jql).toBe(
					`project = TEST ORDER BY ${columnKey} ASC`,
				);
			});
		});

		it.each(['created', 'customfield_abc', 'customfield_10042_x', 'xcustomfield_1'])(
			'leaves %s unchanged',
			(columnKey) => {
				passGate('platform_sllv_custom_field_sort');
				expect(getter?.({ columnKey, parameters: { jql: 'project = TEST' } })?.parameters.jql).toBe(
					`project = TEST ORDER BY ${columnKey} ASC`,
				);
			},
		);
	});
});
