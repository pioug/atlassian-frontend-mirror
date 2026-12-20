import React from 'react';

import type { Node as PMNode } from '@atlaskit/editor-prosemirror/model';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { expValEquals } from '@atlaskit/tmp-editor-statsig/exp-val-equals';

import type { TableCellEdgeProps } from '../tableCell';

type EdgeMap = Map<number, TableCellEdgeProps>;

export type TableEdgeLookup =
	| {
			isNumberColumnEnabled: boolean;
			maxCols: number;
			merged: false;
			rowCount: number;
	  }
	| {
			isNumberColumnEnabled: boolean;
			masks: Uint8Array[];
			merged: true;
	  };

// The table node includes the number-column setting. Cache only its edge data.
const edgeCache = new WeakMap<PMNode, EdgeMap>();
const edgeLookupCache = new WeakMap<PMNode, TableEdgeLookup>();
const noEdges: TableCellEdgeProps = {
	reachesTop: false,
	reachesBottom: false,
	reachesLeft: false,
	reachesRight: false,
};

const EDGE_TOP = 1;
const EDGE_BOTTOM = 2;
const EDGE_LEFT = 4;
const EDGE_RIGHT = 8;

const EDGE_PROPS_BY_MASK: ReadonlyArray<TableCellEdgeProps | undefined> = Array.from(
	{ length: 16 },
	(_, mask) =>
		mask === 0
			? undefined
			: {
					reachesTop: Boolean(mask & EDGE_TOP),
					reachesBottom: Boolean(mask & EDGE_BOTTOM),
					reachesLeft: Boolean(mask & EDGE_LEFT),
					reachesRight: Boolean(mask & EDGE_RIGHT),
				},
);

/**
 * Computes perimeter edge lookup metadata once per table PMNode.
 * Unmerged tables store only row/column counts (zero per-cell allocations); merged tables store
 * compact 4-bit edge masks per cell.
 */
export const getTableEdgeLookup = (tableNode: PMNode): TableEdgeLookup | undefined => {
	if (
		!expValEquals('platform_editor_table_q4_loveability', 'isEnabled', true) ||
		!fg('platform_editor_table_q4_inp_fix')
	) {
		return undefined;
	}
	const cached = edgeLookupCache.get(tableNode);
	if (cached) {
		return cached;
	}

	try {
		const rowCount = tableNode.childCount;
		const isNumberColumnEnabled = Boolean(tableNode.attrs.isNumberColumnEnabled);
		let hasSpan = false;
		let maxCols = 0;

		for (let rowIndex = 0; rowIndex < rowCount; rowIndex += 1) {
			const rowNode = tableNode.child(rowIndex);
			const colCount = rowNode.childCount;
			if (colCount > maxCols) {
				maxCols = colCount;
			}
			if (!hasSpan) {
				for (let cellIndex = 0; cellIndex < colCount; cellIndex += 1) {
					const { colspan, rowspan } = rowNode.child(cellIndex).attrs;
					if ((colspan && colspan > 1) || (rowspan && rowspan > 1)) {
						hasSpan = true;
						break;
					}
				}
			}
		}

		if (!hasSpan) {
			const lookup: TableEdgeLookup = {
				merged: false,
				rowCount,
				maxCols,
				isNumberColumnEnabled,
			};
			edgeLookupCache.set(tableNode, lookup);
			return lookup;
		}

		const occupiedGrid: boolean[][] = [];
		const masks: Uint8Array[] = new Array(rowCount);
		const rightColByCell: Uint16Array[] = new Array(rowCount);
		let tableWidth = 0;

		for (let rowIndex = 0; rowIndex < rowCount; rowIndex += 1) {
			const rowNode = tableNode.child(rowIndex);
			occupiedGrid[rowIndex] = occupiedGrid[rowIndex] ?? [];
			const colCount = rowNode.childCount;
			const rowMasks = new Uint8Array(colCount);
			const rowRightCols = new Uint16Array(colCount);
			masks[rowIndex] = rowMasks;
			rightColByCell[rowIndex] = rowRightCols;
			let columnIndex = 0;

			for (let cellIndex = 0; cellIndex < colCount; cellIndex += 1) {
				// @ts-expect-error - TS2532: noUncheckedIndexedAccess may make this indexed value undefined.
				while (occupiedGrid[rowIndex][columnIndex]) {
					columnIndex += 1;
				}
				const cellNode = rowNode.child(cellIndex);
				const colspan = cellNode.attrs.colspan || 1;
				const rowspan = cellNode.attrs.rowspan || 1;
				const cellLeft = columnIndex;
				const cellRight = cellLeft + colspan;
				const cellBottom = rowIndex + rowspan;

				for (let row = rowIndex; row < cellBottom; row += 1) {
					occupiedGrid[row] = occupiedGrid[row] ?? [];
					for (let column = cellLeft; column < cellRight; column += 1) {
						// @ts-expect-error - TS2532: noUncheckedIndexedAccess may make this indexed value undefined.
						occupiedGrid[row][column] = true;
					}
				}

				if (cellRight > tableWidth) {
					tableWidth = cellRight;
				}
				rowRightCols[cellIndex] = cellRight;
				let mask = 0;
				if (rowIndex === 0) {
					mask |= EDGE_TOP;
				}
				if (cellBottom >= rowCount) {
					mask |= EDGE_BOTTOM;
				}
				if (cellLeft === 0 && !isNumberColumnEnabled) {
					mask |= EDGE_LEFT;
				}
				rowMasks[cellIndex] = mask;
				columnIndex = cellRight;
			}
		}

		for (let rowIndex = 0; rowIndex < rowCount; rowIndex += 1) {
			const rowMasks = masks[rowIndex];
			const rowRightCols = rightColByCell[rowIndex];
			// @ts-expect-error - TS18048: noUncheckedIndexedAccess may make this indexed value undefined.
			for (let cellIndex = 0; cellIndex < rowMasks.length; cellIndex += 1) {
				// @ts-expect-error - TS18048/TS2532: noUncheckedIndexedAccess may make this indexed value undefined.
				if (rowRightCols[cellIndex] >= tableWidth) {
					// @ts-expect-error - TS18048/TS2532: noUncheckedIndexedAccess may make this indexed value undefined.
					rowMasks[cellIndex] |= EDGE_RIGHT;
				}
			}
		}

		const lookup: TableEdgeLookup = {
			merged: true,
			masks,
			isNumberColumnEnabled,
		};
		edgeLookupCache.set(tableNode, lookup);
		return lookup;
	} catch {
		return undefined;
	}
};

export const getCellEdgePropsFromLookup = (
	lookup: TableEdgeLookup,
	rowIndex: number,
	cellIndex: number,
): TableCellEdgeProps | undefined => {
	if (lookup.merged) {
		const mask = lookup.masks[rowIndex]?.[cellIndex] ?? 0;
		return EDGE_PROPS_BY_MASK[mask];
	}

	let mask = 0;
	if (rowIndex === 0) {
		mask |= EDGE_TOP;
	}
	if (rowIndex === lookup.rowCount - 1) {
		mask |= EDGE_BOTTOM;
	}
	if (!lookup.isNumberColumnEnabled && cellIndex === 0) {
		mask |= EDGE_LEFT;
	}
	if (cellIndex === lookup.maxCols - 1) {
		mask |= EDGE_RIGHT;
	}
	return EDGE_PROPS_BY_MASK[mask];
};

export const getCachedTableEdges = (node: PMNode): EdgeMap | undefined => edgeCache.get(node);

export const cacheTableEdges = (node: PMNode, edges: EdgeMap): void => {
	// The existing geometry builder provides every cell; retain only the perimeter.
	for (const [offset, props] of edges) {
		if (!props.reachesTop && !props.reachesBottom && !props.reachesLeft && !props.reachesRight) {
			edges.delete(offset);
		}
	}
	edgeCache.set(node, edges);
};

export const withTableCellEdgeProps = (
	element: React.ReactElement,
	edges: TableCellEdgeProps = noEdges,
): React.ReactElement => {
	const current = element.props as TableCellEdgeProps;
	if (
		Boolean(current.reachesTop) === edges.reachesTop &&
		Boolean(current.reachesBottom) === edges.reachesBottom &&
		Boolean(current.reachesLeft) === edges.reachesLeft &&
		Boolean(current.reachesRight) === edges.reachesRight
	) {
		return element;
	}
	// Also clears stale edges when a previously decorated element becomes an interior cell.
	return React.cloneElement(element, edges);
};
