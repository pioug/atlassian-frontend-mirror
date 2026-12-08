import React from 'react';

import { IntlProvider } from 'react-intl';

import { Stack } from '@atlaskit/primitives/compiled/stack';

import { Selector } from '../../components/Selector';
import { emojiProvider, grinningFace, thumbsUp } from './reaction-fixture-data';

const onSelection = () => {};

export const SelectorStates = (): React.JSX.Element => (
	<IntlProvider locale="en">
		<Stack space="space.100" alignInline="start">
			<Selector
				emojiProvider={emojiProvider}
				onSelection={onSelection}
				pickerQuickReactionEmojiIds={[grinningFace, thumbsUp]}
				showMore
			/>
			<Selector
				emojiProvider={emojiProvider}
				onSelection={onSelection}
				pickerQuickReactionEmojiIds={[thumbsUp, grinningFace]}
				hoverableReactionPickerSelector
			/>
		</Stack>
	</IntlProvider>
);
