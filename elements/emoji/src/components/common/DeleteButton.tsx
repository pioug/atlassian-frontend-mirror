/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import type { KeyboardEvent } from 'react';

import { css, cssMap, jsx } from '@compiled/react';

import Button, { type ButtonProps } from '@atlaskit/button/standard-button';
import CrossCircleIcon from '@atlaskit/icon/core/cross-circle';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { Box } from '@atlaskit/primitives/compiled/box';
import { token } from '@atlaskit/tokens';

import { deleteEmojiLabel, KeyboardKeys } from '../../util/constants';
import { emojiDeleteButton } from './styles';

const styles = cssMap({
	boxWrapperStyle: {
		width: '18px',
		height: '18px',
	},
});

const deleteButton = css({
	// hide by default
	visibility: 'hidden',
	display: 'flex',
	position: 'absolute',
	top: token('space.negative.100'),
	right: token('space.negative.100'),
	zIndex: 1,
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors
	'& span': {
		// eslint-disable-next-line @atlaskit/design-system/use-tokens-typography
		lineHeight: 0,
	},
});

const refreshedDeleteButton = css({
	top: token('space.negative.050'),
	right: token('space.negative.050'),
});

/**
 * Test id for wrapper Emoji delete button
 */
export const RENDER_EMOJI_DELETE_BUTTON_TESTID = 'render-emoji-delete-button';

/**
 * The delete button is rendered inside the emoji cell, which is itself a focusable
 * `role="button"` that handles Enter/Space (select) and Backspace (delete) and cancels those
 * events. Without this guard, activating the delete button from the keyboard would select the
 * emoji instead of deleting it, because the cell's handler calls `preventDefault()` before the
 * browser can turn the key press into a click on the button.
 */
const stopCellKeyHandling = (event: KeyboardEvent<HTMLElement>) => {
	if (event.key === KeyboardKeys.Enter || event.key === KeyboardKeys.Space) {
		event.stopPropagation();
	}
};

const DeleteButton = (props: ButtonProps): JSX.Element => {
	// The emoji picker list uses a roving tabindex: only the focused emoji cell is tabbable.
	// The delete button is `visibility: hidden` until its own cell is hovered or focused
	// (`:focus-within`), so making it tabbable adds exactly one extra tab stop - immediately after
	// the currently focused cell - rather than putting every uploaded emoji's delete button into
	// the tab sequence.
	const isKeyboardOperable = fg('platform_ally_emoji_fixes_various_2');

	return (
		<span
			css={[deleteButton, refreshedDeleteButton]}
			// eslint-disable-next-line @atlaskit/ui-styling-standard/no-classname-prop -- Ignored via go/DSP-18766
			className={emojiDeleteButton}
			data-testid={RENDER_EMOJI_DELETE_BUTTON_TESTID}
		>
			<Button
				iconBefore={
					<Box xcss={styles.boxWrapperStyle}>
						<CrossCircleIcon label={deleteEmojiLabel} color={token('color.icon')} size="medium" />
					</Box>
				}
				onClick={props.onClick}
				onKeyDown={isKeyboardOperable ? stopCellKeyHandling : undefined}
				// TODO: (from codemod) "link" and "subtle-link" appearances are only available in LinkButton, please either provide a href prop then migrate to LinkButton, or remove the appearance from the default button.
				appearance="subtle-link"
				spacing="none"
				testId="emoji-delete-button"
				tabIndex={isKeyboardOperable ? 0 : -1}
			/>
		</span>
	);
};

export default DeleteButton;
