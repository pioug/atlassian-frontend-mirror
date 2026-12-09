import React from 'react';

import { defineMessages, useIntl } from 'react-intl';

import { cssMap } from '@atlaskit/css';
import IntlMessagesProvider from '@atlaskit/intl-messages-provider/main';
import { Box } from '@atlaskit/primitives/compiled/box';
import VisuallyHidden from '@atlaskit/visually-hidden/visually-hidden';

import { fetchMessagesForLocale } from '../../common/utils/locale/fetch-messages-for-locale';
import i18nEN from '../../i18n/en';
import EmptyState from '../issue-like-table/empty-state';

const messages = defineMessages({
	loading: {
		id: 'link-datasource.jira-search-state.loading',
		defaultMessage: 'Searching for work items…',
		description: 'Loading label while a Jira work-item search is running.',
	},
});

const styles = cssMap({
	loading: {
		height: '100%',
		overflow: 'hidden',
	},
});

const SearchState = (): React.JSX.Element => {
	const { formatMessage } = useIntl();

	return (
		<Box xcss={styles.loading} testId="jira-search-state-loading">
			<VisuallyHidden>{formatMessage(messages.loading)}</VisuallyHidden>
			<div aria-hidden="true">
				<EmptyState isCompact testId="jira-search-table-skeleton" />
			</div>
		</Box>
	);
};

/** Shows the Jira search loading skeleton. */
export const JiraSearchState = (): React.JSX.Element => (
	<IntlMessagesProvider defaultMessages={i18nEN} loaderFn={fetchMessagesForLocale}>
		<SearchState />
	</IntlMessagesProvider>
);
