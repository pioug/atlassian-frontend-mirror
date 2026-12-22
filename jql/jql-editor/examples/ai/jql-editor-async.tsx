import React, { useId, useState } from 'react';

import type {
	GetAutocompleteInitialData,
	GetAutocompleteSuggestions,
} from '@atlaskit/jql-editor-autocomplete-rest/types';
import { useAutocompleteProvider } from '@atlaskit/jql-editor-autocomplete-rest/use-autocomplete-provider';
import { JQLEditorAsync } from '@atlaskit/jql-editor/async';

const getLocalAutocompleteData: GetAutocompleteInitialData = async () => ({
	jqlFields: [
		{
			value: 'project',
			displayName: 'project',
			operators: ['=', '!=', 'in', 'not in', 'is', 'is not'],
			searchable: 'true',
			auto: 'true',
			orderable: 'true',
			types: ['com.atlassian.jira.project.Project'],
		},
		{
			value: 'status',
			displayName: 'status',
			operators: ['=', '!=', 'in', 'not in', 'is', 'is not'],
			searchable: 'true',
			auto: 'true',
			orderable: 'true',
			types: ['com.atlassian.jira.issue.status.Status'],
		},
	],
	jqlFunctions: [],
});

const getLocalAutocompleteSuggestions: GetAutocompleteSuggestions = async (url) => {
	const params = new URL(url, 'https://example.test').searchParams;
	const field = params.get('fieldName')?.toLowerCase();
	const query = params.get('fieldValue')?.toLowerCase() ?? '';
	const values =
		field === 'project' ? ['DEMO'] : field === 'status' ? ['Open', 'In Progress', 'Done'] : [];
	return {
		results: values
			.filter((value) => value.toLowerCase().includes(query))
			.map((value) => ({
				displayName: value,
				value: value.includes(' ') ? `"${value}"` : value,
			})),
	};
};

export default function JqlEditorAsyncExample(): React.JSX.Element {
	const headingId = useId();
	const autocompleteProvider = useAutocompleteProvider(
		'local-issue-search',
		getLocalAutocompleteData,
		getLocalAutocompleteSuggestions,
	);
	const [query, setQuery] = useState('project = DEMO AND status = Open');
	const [requestedQuery, setRequestedQuery] = useState('');

	return (
		<section aria-labelledby={headingId}>
			<h2 id={headingId}>Search issues with an async editor</h2>
			<p>
				The editor loads asynchronously and uses local sample suggestions for project and status.
			</p>
			<JQLEditorAsync
				analyticsSource="local-issue-search"
				autocompleteProvider={autocompleteProvider}
				query={query}
				locale="en"
				onUpdate={(nextQuery) => setQuery(nextQuery)}
				onSearch={(nextQuery) => setRequestedQuery(nextQuery)}
			/>
			<p role="status">{requestedQuery && `Submitted local query: ${requestedQuery}`}</p>
		</section>
	);
}
