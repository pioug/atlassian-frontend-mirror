import React, { useState } from 'react';

import { IntlProvider } from 'react-intl';

import { Reaction } from '../src/components/Reaction';
import { emojiProvider, reactions } from './utils/accessibility-reactions';

export default function AccessibilityExample(): React.JSX.Element {
	const [reacted, setReacted] = useState(false);

	return (
		<IntlProvider locale="en">
			<Reaction
				emojiProvider={emojiProvider}
				reaction={{ ...reactions[1], count: reacted ? 9 : 8, reacted }}
				onClick={() => setReacted(!reacted)}
			/>
		</IntlProvider>
	);
}
