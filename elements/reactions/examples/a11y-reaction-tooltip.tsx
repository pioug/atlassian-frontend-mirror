import React, { useState } from 'react';

import { IntlProvider } from 'react-intl';

import Button from '@atlaskit/button/default/button';

import { ReactionTooltip } from '../src/components/ReactionTooltip';
import { reactions } from './utils/accessibility-reactions';

export default function AccessibilityExample(): React.JSX.Element {
	const [opened, setOpened] = useState(false);

	return (
		<IntlProvider locale="en">
			<ReactionTooltip
				allowUserDialog
				dismissTooltip={() => {}}
				emojiName="Grinning face"
				handleOpenReactionsDialog={() => setOpened(true)}
				maxReactions={1}
				// @ts-expect-error - TS2322 - Type is not assignable.
				reaction={reactions[0]}
				wideTooltip
			>
				<Button>Show reactors</Button>
			</ReactionTooltip>
			{opened && <output>Full reactor list requested</output>}
		</IntlProvider>
	);
}
