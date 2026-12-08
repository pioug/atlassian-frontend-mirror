import React, { useState } from 'react';

import { IntlProvider } from 'react-intl';

import { EmojiButton } from '../src/components/EmojiButton';
import { emojiProvider, thumbsUp } from './utils/accessibility-reactions';

export default function AccessibilityExample(): React.JSX.Element {
	const [selected, setSelected] = useState(false);

	return (
		<IntlProvider locale="en">
			<EmojiButton
				emojiId={thumbsUp}
				emojiProvider={emojiProvider}
				onClick={() => setSelected(true)}
			/>
			{selected && <output>Thumbs up selected</output>}
		</IntlProvider>
	);
}
