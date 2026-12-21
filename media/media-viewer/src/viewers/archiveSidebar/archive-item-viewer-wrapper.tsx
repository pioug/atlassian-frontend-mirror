/**
 * @jsxRuntime classic
 * @jsx jsx
 */

import { jsx, css } from '@compiled/react';

import type { Children } from './styleWrappers';

const archiveItemViewerWrapperStyles = css({
	width: '100%',
	display: 'flex',
	justifyContent: 'center',
});

const fullHeightStyles = css({
	height: '100%',
});

export const ArchiveItemViewerWrapper = ({
	children,
	fullHeight,
}: Children & { fullHeight?: boolean }): JSX.Element => {
	return (
		<div css={[archiveItemViewerWrapperStyles, fullHeight && fullHeightStyles]}>{children}</div>
	);
};
