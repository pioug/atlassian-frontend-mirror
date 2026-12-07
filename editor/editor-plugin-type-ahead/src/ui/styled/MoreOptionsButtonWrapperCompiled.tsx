/**
 * @jsxRuntime classic
 * @jsx jsx
 */

import type { FC } from 'react';

import { css, jsx } from '@compiled/react';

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

export const MoreOptionsButtonWrapperCompiled: FC<MoreOptionsButtonWrapperProps> = ({
	children,
}: MoreOptionsButtonWrapperProps): React.JSX.Element => <span css={buttonStyles}>{children}</span>;

MoreOptionsButtonWrapperCompiled.displayName = 'MoreOptionsButtonWrapperCompiled';
