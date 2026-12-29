import React from 'react';

import { IntlProvider } from 'react-intl';

import { SmartCardProvider } from '@atlaskit/link-provider/smart-card-provider';
import {
	ResolvedClient,
	ResolvedClientEmbedUrl,
} from '@atlaskit/link-test-helpers/smart-card/mocks/clients';
import { Stack } from '@atlaskit/primitives/compiled/stack';
import { CardAction } from '@atlaskit/smart-card/enums';
import { HoverCard } from '@atlaskit/smart-card/hover';

import HoverOverMe from '../utils/hover-card-box';

export default (): React.JSX.Element => (
	<IntlProvider locale="en">
		<SmartCardProvider client={new ResolvedClient('stg')}>
			<Stack space="space.100">
				<HoverCard url={ResolvedClientEmbedUrl}>
					<HoverOverMe content="Show all available actions (default)" />
				</HoverCard>
				<HoverCard actionOptions={{ hide: true }} url={ResolvedClientEmbedUrl}>
					<HoverOverMe content="Hide all actions" />
				</HoverCard>
				<HoverCard
					actionOptions={{ hide: false, exclude: [CardAction.PreviewAction] }}
					url={ResolvedClientEmbedUrl}
				>
					<HoverOverMe content="Show all actions except preview action" />
				</HoverCard>
			</Stack>
		</SmartCardProvider>
	</IntlProvider>
);
