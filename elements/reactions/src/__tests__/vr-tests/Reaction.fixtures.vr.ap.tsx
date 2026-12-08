import React from 'react';

import { IntlProvider } from 'react-intl';

import { Inline } from '@atlaskit/primitives/compiled/inline';

import { Reaction } from '../../components/Reaction';
import { emojiProvider, reactions } from './reaction-fixture-data';

const onClick = () => {};

export const ReactionStates = (): React.JSX.Element => (
	<IntlProvider locale="en">
		<Inline space="space.100">
			<Reaction emojiProvider={emojiProvider} reaction={reactions[0]} onClick={onClick} />
			<Reaction emojiProvider={emojiProvider} reaction={reactions[1]} onClick={onClick} />
			<Reaction
				emojiProvider={emojiProvider}
				reaction={reactions[1]}
				onClick={onClick}
				isViewOnly
			/>
			<Reaction
				emojiProvider={emojiProvider}
				reaction={{ ...reactions[1], count: 0, reacted: false }}
				onClick={onClick}
				showSubtleStyle
			/>
		</Inline>
	</IntlProvider>
);
