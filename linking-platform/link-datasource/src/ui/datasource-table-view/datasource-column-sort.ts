import type { DatasourceParameters } from '@atlaskit/linking-types/datasource';
import { fg } from '@atlaskit/platform-feature-flags/fg';

import type {
	DatasourceTableSortDirection,
	DatasourceTableSortState,
} from '../issue-like-table/types';
import { JIRA_LIST_OF_LINKS_DATASOURCE_ID } from '../jira-issues-modal';

const getNextSortDirection = (
	columnKey: string,
	currentSort?: DatasourceTableSortState,
): DatasourceTableSortDirection | undefined => {
	if (currentSort?.key !== columnKey) {
		return 'ASC';
	}

	if (currentSort.direction === 'ASC') {
		return 'DESC';
	}

	return undefined;
};

export type DatasourceColumnSortGetter = ({
	parameters,
	columnKey,
	currentSort,
}: {
	columnKey: string;
	currentSort?: DatasourceTableSortState;
	parameters: DatasourceParameters;
}) => { parameters: DatasourceParameters; sort?: DatasourceTableSortState } | undefined;

// Match and remove an existing trailing ORDER BY clause before appending the next sort:
// - (?:^|\\s+) allows ORDER BY at the start of the JQL or after whitespace.
// - ORDER\\s+BY matches ORDER BY with flexible spacing and is case-insensitive (/i).
// - [\\s\\S]*$ consumes everything after ORDER BY to the end of the JQL.
// Examples:
// - "project = TEST ORDER BY created DESC" -> "project = TEST"
// - "ORDER BY priority ASC" -> ""
const JIRA_ORDER_BY_PATTERN = /(?:^|\s+)ORDER\s+BY\s+[\s\S]*$/i;

const JIRA_CUSTOM_FIELD_KEY_PATTERN = /^customfield_(\d+)$/;

// JQL ORDER BY customfield_N can return incorrect ordering for some field types (e.g. Paragraph),
// whereas cf[N] sorts correctly. Only the generated ORDER BY uses this identifier; the raw column
// key is kept for sort state, requested fields and row lookups.
const getJiraOrderByIdentifier = (columnKey: string): string => {
	const match = JIRA_CUSTOM_FIELD_KEY_PATTERN.exec(columnKey);
	return match ? `cf[${match[1]}]` : columnKey;
};

const getJiraColumnSortParameters: DatasourceColumnSortGetter = ({
	parameters,
	columnKey,
	currentSort,
}) => {
	const direction = getNextSortDirection(columnKey, currentSort);
	if (!direction) {
		return {
			parameters,
			sort: undefined,
		};
	}

	if (typeof parameters.jql !== 'string') {
		return undefined;
	}

	const jqlWithoutOrder = parameters.jql.replace(JIRA_ORDER_BY_PATTERN, '').trim();
	const orderByIdentifier = fg('platform_sllv_custom_field_sort')
		? getJiraOrderByIdentifier(columnKey)
		: columnKey;
	const nextOrderByClause = `ORDER BY ${orderByIdentifier} ${direction}`;

	return {
		parameters: {
			...parameters,
			jql: [jqlWithoutOrder, nextOrderByClause].filter(Boolean).join(' '),
		},
		sort: {
			key: columnKey,
			direction,
		},
	};
};

export const getDatasourceColumnSortGetter = (
	datasourceId: string,
): DatasourceColumnSortGetter | undefined => {
	if (datasourceId === JIRA_LIST_OF_LINKS_DATASOURCE_ID) {
		return getJiraColumnSortParameters;
	}

	return undefined;
};
