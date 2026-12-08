/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React from 'react';

import { cssMap, jsx } from '@compiled/react';
import { IntlProvider } from 'react-intl';

import { ReactionSummaryView } from '../../components/ReactionSummaryView';
import { emojiProvider, reactions } from './reaction-fixture-data';

const styles = cssMap({
	wrapper: {
		display: 'inline-flex',
	},
});

export const ReadOnlySummaryTray = (): React.JSX.Element => (
	<IntlProvider locale="en">
		<div css={styles.wrapper}>
			<ReactionSummaryView
				emojiProvider={emojiProvider}
				hoverableSummaryView
				hoverableSummaryViewDelay={0}
				isViewOnly
				onReactionClick={() => {}}
				onSelection={() => {}}
				reactions={reactions}
				tooltipContent="See reactions"
			/>
		</div>
	</IntlProvider>
);
