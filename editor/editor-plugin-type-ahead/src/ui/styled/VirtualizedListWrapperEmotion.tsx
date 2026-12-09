/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { forwardRef, type ForwardRefExoticComponent, type RefAttributes } from 'react';

// eslint-disable-next-line @atlaskit/ui-styling-standard/use-compiled -- Ignored via go/DSP-18766
import { css, jsx } from '@emotion/react';
import { List } from 'react-virtualized/dist/commonjs/List';

import { token } from '@atlaskit/tokens';

import type { VirtualizedListWrapperProps } from './VirtualizedListWrapperTypes';

const list = css({
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors
	button: { padding: `${token('space.100')} ${token('space.150')}` },
});

const listBase = css({
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors -- Ignored via go/DSP-18766
	button: {
		padding: `${token('space.150')} ${token('space.150')} 11px`,
		// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors -- Ignored via go/DSP-18766
		'span:last-child span:last-child': {
			whiteSpace: 'normal',
		},
	},
});

export const VirtualizedListWrapperEmotion: ForwardRefExoticComponent<
	VirtualizedListWrapperProps & RefAttributes<List>
> = forwardRef<List, VirtualizedListWrapperProps>(
	(
		{
			'aria-label': ariaLabel,
			containerRole,
			height,
			moreElementsInQuickInsertViewEnabled,
			onRowsRendered,
			onScroll,
			overscanRowCount,
			role,
			rowCount,
			rowHeight,
			rowRenderer,
			width,
		},
		ref,
	) => (
		<List
			aria-label={ariaLabel}
			containerRole={containerRole}
			height={height}
			onRowsRendered={onRowsRendered}
			onScroll={onScroll}
			overscanRowCount={overscanRowCount}
			role={role}
			rowCount={rowCount}
			rowHeight={rowHeight}
			rowRenderer={rowRenderer}
			width={width}
			ref={ref}
			// eslint-disable-next-line @atlaskit/ui-styling-standard/no-imported-style-values, @atlassian/perf-linting/no-unstable-inline-props -- Ignored via go/ees017 (to be fixed)
			css={[listBase, moreElementsInQuickInsertViewEnabled && list]}
		/>
	),
);

VirtualizedListWrapperEmotion.displayName = 'VirtualizedListWrapperEmotion';
