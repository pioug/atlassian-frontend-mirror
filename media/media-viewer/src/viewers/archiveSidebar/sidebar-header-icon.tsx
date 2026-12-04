/**
 * @jsxRuntime classic
 * @jsx jsx
 */

import { jsx, css } from '@compiled/react'; // eslint-disable-line @atlaskit/ui-styling-standard/use-compiled -- Ignored via go/DSP-18766

import { token } from '@atlaskit/tokens';

import { useIsInsetViewer } from '../../insetViewerContext';
import type { Children } from './styleWrappers';

const sidebarHeaderIconStyles = css({
	display: 'flex',
	alignItems: 'center',
	marginRight: token('space.100'),
	flexShrink: 0,
});

// The same gap as the list's entry icons, so a folder's name doesn't move when it becomes the Back row.
const insetViewerSidebarHeaderIconStyles = css({
	marginRight: token('space.150'),
});

export const SidebarHeaderIcon = ({ children }: Children): JSX.Element => {
	const isInsetViewer = useIsInsetViewer();
	return (
		<div css={[sidebarHeaderIconStyles, isInsetViewer && insetViewerSidebarHeaderIconStyles]}>
			{children}
		</div>
	);
};
