/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React, { useState } from 'react';

import { cssMap, jsx } from '@compiled/react';
import { IntlProvider } from 'react-intl';

import Button from '@atlaskit/button/default/button';
import EmojiPicker from '@atlaskit/emoji/emoji-picker';
import { Manager } from '@atlaskit/popper/manager';
import { Reference } from '@atlaskit/popper/reference';

import { PopperWrapper } from '../../components/ReactionPicker';
import { Selector } from '../../components/Selector';
import { getReactionPickerPopperModifiers } from '../../shared/reaction-picker-popper-modifiers';
import { emojiProvider, grinningFace, thumbsUp } from './reaction-fixture-data';

const styles = cssMap({
	anchor: {
		position: 'fixed',
		insetInlineEnd: '24px',
		insetBlockEnd: '64px',
	},
});

const onSelection = () => {};

export const ReactionPickerNearViewportEdge = (): React.JSX.Element => {
	const [showFullPicker, setShowFullPicker] = useState(false);

	return (
		<IntlProvider locale="en">
			{/* eslint-disable-next-line @atlaskit/ui-styling-standard/no-global-styles -- Hide portalled category tooltips in this placement fixture. */}
			<style>{'.Tooltip { visibility: hidden; }'}</style>
			<div css={styles.anchor}>
				<Manager>
					<Reference>
						{({ ref }) => (
							<Button
								ref={ref as React.Ref<HTMLButtonElement>}
								onMouseEnter={() => setShowFullPicker(true)}
							>
								Add a reaction
							</Button>
						)}
					</Reference>
					<PopperWrapper
						isOpen
						onClose={() => {}}
						popperModifiers={getReactionPickerPopperModifiers()}
						settings={{ popperPlacement: 'bottom-end', showFullPicker }}
						triggerRef={null}
					>
						{showFullPicker ? (
							<EmojiPicker emojiProvider={emojiProvider} onSelection={onSelection} />
						) : (
							<Selector
								emojiProvider={emojiProvider}
								onSelection={onSelection}
								pickerQuickReactionEmojiIds={[grinningFace, thumbsUp]}
							/>
						)}
					</PopperWrapper>
				</Manager>
			</div>
		</IntlProvider>
	);
};
