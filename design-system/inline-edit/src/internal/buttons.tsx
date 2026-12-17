/* eslint-disable @atlaskit/design-system/no-nested-styles */
/* eslint-disable @atlaskit/ui-styling-standard/no-nested-selectors */
/**
 * @jsxRuntime classic
 * @jsx jsx
 */

import { css, jsx } from '@compiled/react';

import IconButton from '@atlaskit/button/icon/button';
import { cssMap } from '@atlaskit/css';
import CheckMarkIcon from '@atlaskit/icon/core/check-mark';
import CrossIcon from '@atlaskit/icon/core/cross';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { token } from '@atlaskit/tokens';

const buttonsContainerStyles = css({
	display: 'flex',
	position: 'absolute',
	flexShrink: 0,
	insetBlockStart: '100%',
	insetInlineEnd: 0,
	marginBlockStart: token('space.075'),
});

/**
 * The buttons sit below the field, outside its box. A container that clips its overflow, such as a
 * table, scrolls far enough to show the buttons but not their focus ring, because an outline does
 * not add to the scrollable area. This padding does: it is the width of the focus ring (a 2px
 * outline with a 2px offset).
 */
const buttonsContainerFocusRingSpaceStyles = css({
	paddingBlockEnd: token('space.050'),
});

const buttonWrapperBaseStyles = css({
	boxSizing: 'border-box',
	width: token('space.400'),
	zIndex: 200,
	backgroundColor: token('elevation.surface.overlay'),
	borderRadius: token('radius.medium'),
	boxShadow: token('elevation.shadow.overlay'),
	font: token('font.body'),
	'& > button': {
		backgroundColor: token('elevation.surface.overlay'),
	},
	'& > button:hover': {
		backgroundColor: token('elevation.surface.overlay.hovered'),
	},
	'& > button:active': {
		backgroundColor: token('elevation.surface.overlay.pressed'),
		color: token('color.text'),
	},
});

const cancelButtonWrapperStyles = cssMap({
	root: {
		marginInlineStart: token('space.050'),
	},
});

interface ButtonsProp {
	confirmButtonLabel: string;
	cancelButtonLabel: string;
	onMouseDown: () => void;
	onCancelClick: (event: React.MouseEvent<HTMLElement>) => void;
	testId?: string;
}

const Buttons: ({
	confirmButtonLabel,
	cancelButtonLabel,
	onMouseDown,
	onCancelClick,
	testId,
}: ButtonsProp) => JSX.Element = ({
	confirmButtonLabel,
	cancelButtonLabel,
	onMouseDown,
	onCancelClick,
	testId,
}: ButtonsProp) => (
	<div
		css={[
			buttonsContainerStyles,
			fg('platform-dst-inline-edit-focus-ring-space') && buttonsContainerFocusRingSpaceStyles,
		]}
	>
		<div css={[buttonWrapperBaseStyles]} tabIndex={-1}>
			<IconButton
				type="submit"
				icon={(iconProps) => <CheckMarkIcon {...iconProps} size="small" />}
				onMouseDown={onMouseDown}
				label={confirmButtonLabel}
				testId={testId && `${testId}--confirm`}
			/>
		</div>
		<div css={[buttonWrapperBaseStyles, cancelButtonWrapperStyles.root]} tabIndex={-1}>
			<IconButton
				icon={(iconProps) => <CrossIcon {...iconProps} size="small" />}
				label={cancelButtonLabel}
				onClick={onCancelClick}
				onMouseDown={onMouseDown}
				testId={testId && `${testId}--cancel`}
			/>
		</div>
	</div>
);
// eslint-disable-next-line @repo/internal/react/require-jsdoc
export default Buttons;
