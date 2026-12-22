import React from 'react';

import { cssMap } from '@compiled/react';
import { useIntl } from 'react-intl';

import { syncBlockMessages as messages } from '@atlaskit/editor-common/messages/syncBlock';
import { SYNCED_BLOCKS_DOCUMENTATION_URL } from '@atlaskit/editor-common/sync-block/constants';
import LinkBrokenIcon from '@atlaskit/icon/core/link-broken';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';
import { Anchor } from '@atlaskit/primitives/compiled/anchor';

import { SyncedBlockErrorStateCard } from './SyncedBlockErrorStateCard';

const styles = cssMap({
	link: {
		textDecoration: 'none',
	},
});

export const SyncedBlockEntityNotFoundError = (): React.JSX.Element => {
	const { formatMessage } = useIntl();

	const description = formatMessage(messages.entityNotFoundDescription, {
		link: (chunks: React.ReactNode) => (
			<Anchor
				href={SYNCED_BLOCKS_DOCUMENTATION_URL}
				target="_blank"
				rel="noopener noreferrer"
				xcss={
					isExperimentEnabled('platform_synced_block_error_link_underline')
						? undefined
						: styles.link
				}
			>
				{chunks}
			</Anchor>
		),
	});

	return <SyncedBlockErrorStateCard description={description} icon={LinkBrokenIcon} />;
};
