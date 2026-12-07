/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import type { FC } from 'react';

// eslint-disable-next-line @atlaskit/ui-styling-standard/use-compiled, @typescript-eslint/consistent-type-imports
import { css, jsx } from '@emotion/react';

import { token } from '@atlaskit/tokens';

import type { MoreOptionsButtonWrapperProps } from './MoreOptionsButtonWrapperTypes';

const buttonStyles = css({
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors -- Ignored via go/DSP-18766
	'& > button:hover': {
		backgroundColor: token('color.background.neutral.subtle.hovered'),
	},

	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors -- Ignored via go/DSP-18766
	'& > button:focus': {
		backgroundColor: token('color.background.neutral.subtle.hovered'),
	},
});

export const MoreOptionsButtonWrapperEmotion: FC<MoreOptionsButtonWrapperProps> = ({
	children,
}: MoreOptionsButtonWrapperProps): jsx.JSX.Element => <span css={buttonStyles}>{children}</span>;

MoreOptionsButtonWrapperEmotion.displayName = 'MoreOptionsButtonWrapperEmotion';
