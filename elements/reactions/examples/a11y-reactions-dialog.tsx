import React, { useState } from 'react';

import { IntlProvider } from 'react-intl';

import Button from '@atlaskit/button/default/button';

import { ReactionsDialog } from '../src/components/ReactionsDialog';
import { emojiProvider, reactions } from './utils/accessibility-reactions';

export default function AccessibilityExample(): React.JSX.Element {
	const [opened, setOpened] = useState(false);
	// @ts-expect-error - TS2532 - Object is possibly undefined.
	const [selected, setSelected] = useState(reactions[0].emojiId);

	return (
		<IntlProvider locale="en">
			<Button onClick={() => setOpened(true)}>View reactors</Button>
			{opened && (
				<ReactionsDialog
					emojiProvider={emojiProvider}
					handleCloseReactionsDialog={() => setOpened(false)}
					handleSelectReaction={setSelected}
					reactions={reactions}
					selectedEmojiId={selected}
				/>
			)}
		</IntlProvider>
	);
}
