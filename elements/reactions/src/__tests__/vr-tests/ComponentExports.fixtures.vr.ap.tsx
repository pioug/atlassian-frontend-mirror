import React from 'react';

import { IntlProvider } from 'react-intl';

import { Inline } from '@atlaskit/primitives/compiled/inline';

import { Reaction, ReactionPicker, UfoErrorBoundary } from '../../components';
import { emojiProvider, reactions } from './reaction-fixture-data';

export const ExportedReactionAndPicker = (): React.JSX.Element => (
	<IntlProvider locale="en">
		<UfoErrorBoundary experiences={[]}>
			<Inline space="space.100" alignBlock="center">
				{/* @ts-expect-error - TS2322 - Type is not assignable. */}
				<Reaction emojiProvider={emojiProvider} reaction={reactions[1]} onClick={() => {}} />
				<ReactionPicker emojiProvider={emojiProvider} onSelection={() => {}} showAddReactionText />
			</Inline>
		</UfoErrorBoundary>
	</IntlProvider>
);
