import React from 'react';

import { IntlProvider } from 'react-intl';

import { Inline } from '@atlaskit/primitives/compiled/inline';

import { Reaction } from '../../components/Reaction';
import { emojiProvider, reactions } from './reaction-fixture-data';

const onClick = () => {};

export const ReactionStates = (): React.JSX.Element => (
	<IntlProvider locale="en">
		<Inline space="space.100">
			{/* @ts-expect-error - TS2322 - Type is not assignable. */}
			<Reaction emojiProvider={emojiProvider} reaction={reactions[0]} onClick={onClick} />
			{/* @ts-expect-error - TS2322 - Type is not assignable. */}
			<Reaction emojiProvider={emojiProvider} reaction={reactions[1]} onClick={onClick} />
			<Reaction
				emojiProvider={emojiProvider}
				// @ts-expect-error - TS2322 - Type is not assignable.
				reaction={reactions[1]}
				onClick={onClick}
				isViewOnly
			/>
			<Reaction
				emojiProvider={emojiProvider}
				// @ts-expect-error - TS2322 - Type is not assignable.
				reaction={{ ...reactions[1], count: 0, reacted: false }}
				onClick={onClick}
				showSubtleStyle
			/>
		</Inline>
	</IntlProvider>
);
