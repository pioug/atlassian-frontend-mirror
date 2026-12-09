/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { forwardRef, type ForwardRefExoticComponent, type RefAttributes } from 'react';

import { css, jsx } from '@compiled/react';
import { List } from 'react-virtualized/dist/commonjs/List';

import { token } from '@atlaskit/tokens';

import type { VirtualizedListWrapperProps } from './VirtualizedListWrapperTypes';

const listBase = css({
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors -- Ignored via go/DSP-18766
	button: {
		paddingTop: token('space.150'),
		paddingRight: token('space.150'),
		// 11px (not a token) preserves the existing pixel spacing
		// eslint-disable-next-line @atlaskit/design-system/use-tokens-space
		paddingBottom: '11px',
		paddingLeft: token('space.150'),
		// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors -- Ignored via go/DSP-18766
		'span:last-child span:last-child': {
			whiteSpace: 'normal',
		},
	},
});

const list = css({
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors
	button: {
		paddingTop: token('space.100'),
		paddingRight: token('space.150'),
		paddingBottom: token('space.100'),
		paddingLeft: token('space.150'),
	},
});

export const VirtualizedListWrapperCompiled: ForwardRefExoticComponent<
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
			// @ts-expect-error -- Compiled's JSX typing for a component with a `css` prop rejects this class-component `ref`
			ref={ref}
			// eslint-disable-next-line @atlassian/perf-linting/no-unstable-inline-props -- Ignored via go/ees017 (to be fixed)
			css={[listBase, moreElementsInQuickInsertViewEnabled && list]}
		/>
	),
);

VirtualizedListWrapperCompiled.displayName = 'VirtualizedListWrapperCompiled';
