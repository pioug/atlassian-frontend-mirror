import type { ListProps } from 'react-virtualized/dist/commonjs/List';

export type VirtualizedListWrapperProps = Pick<
	ListProps,
	| 'aria-label'
	| 'containerRole'
	| 'height'
	| 'onRowsRendered'
	| 'onScroll'
	| 'overscanRowCount'
	| 'role'
	| 'rowCount'
	| 'rowHeight'
	| 'rowRenderer'
	| 'width'
> & {
	moreElementsInQuickInsertViewEnabled?: boolean;
};
