/**
 * @jsxRuntime classic
 * @jsx jsx
 */

import { jsx, css } from '@compiled/react';

import type { Children } from './styleWrappers';

const sidebarHeaderWrapperStyles = css({
	display: 'flex',
	alignItems: 'center',
	flexShrink: 0,
});

export const SidebarHeaderWrapper = ({ children }: Children): JSX.Element => {
	return <span css={sidebarHeaderWrapperStyles}>{children}</span>;
};
