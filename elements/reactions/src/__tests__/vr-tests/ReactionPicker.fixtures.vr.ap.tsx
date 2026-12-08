/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React from 'react';

import { cssMap, jsx } from '@compiled/react';
import { IntlProvider } from 'react-intl';

import { ReactionPicker } from '../../components/ReactionPicker';
import { emojiProvider, grinningFace, thumbsUp } from './reaction-fixture-data';

const styles = cssMap({
	trigger: {
		display: 'inline-flex',
	},
});

export const StandaloneReactionPicker = (): React.JSX.Element => (
	<IntlProvider locale="en">
		<div css={styles.trigger} data-testid="standalone-picker">
			<ReactionPicker
				emojiProvider={emojiProvider}
				onSelection={() => {}}
				pickerQuickReactionEmojiIds={[grinningFace, thumbsUp]}
				hoverableReactionPicker
				hoverableReactionPickerDelay={0}
			/>
		</div>
	</IntlProvider>
);
