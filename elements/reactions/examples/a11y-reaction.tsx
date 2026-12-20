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
				// @ts-expect-error - TS2322 - Type is not assignable.
				reaction={{ ...reactions[1], count: reacted ? 9 : 8, reacted }}
				onClick={() => setReacted(!reacted)}
			/>
		</IntlProvider>
	);
}
