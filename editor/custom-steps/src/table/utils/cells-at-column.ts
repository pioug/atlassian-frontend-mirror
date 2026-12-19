import type { NodeType } from '@atlaskit/editor-prosemirror/model';
import type { TableRect } from '@atlaskit/editor-tables/table-map';
import type { CellAttributes } from '@atlaskit/editor-tables/types';
import { columnIsHeader } from '@atlaskit/editor-tables/utils';
import { tableNodeTypes } from '@atlaskit/editor-tables/utils/table-node-types';

import { getCellIndex, hasMergedColumns, isRootRow } from './table-map';

export interface Cell {
	attrs?: CellAttributes;
	col: number;
	from: number;
	hasMergedCells: boolean;
	row: number;
	to: number;
	type: NodeType;
}

/**
 * Helper to have a consistent way to iterate for all the cells in a column.
 * You can skip rows by passing the rows to skipped in the next arguments.
 * For example: `iter.next(1)` to skip the next row
 * @param rect
 * @param col
 */
export function* cellsAtColumn(
	rect: TableRect,
	col: number,
): Generator<Cell, void, number | undefined> {
	const { map, tableStart, table } = rect;

	let refColumn: number | null = col > 0 ? -1 : 0;
	if (columnIsHeader(map, table, col + refColumn)) {
		refColumn = col === 0 || col === map.width ? null : 0;
	}

	for (let row = 0; row < map.height; row++) {
		const index = getCellIndex(rect.map, row, col);
		let pos = map.map[index];

		// We only consider to has merged cell to the first cell in a rowspan.
		const hasMergedCells = hasMergedColumns(rect.map, row, col) && isRootRow(rect.map, row, col);

		// If this position falls inside a col-spanning cell
		const type =
			refColumn == null
				? tableNodeTypes(table.type.schema).cell
				: // Ignored via go/ees005
					// @ts-expect-error - TS2345 - the table map contains the entry for this row and column
					// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
					table.nodeAt(map.map[index + refColumn])!.type;

		if (!hasMergedCells) {
			pos = map.positionAt(row, col, table);
		}
		// @ts-expect-error - TS2345 - the table fixture contains the cell or position used in this operation
		const cell = table.nodeAt(pos);

		const cellInfo: Cell = {
			// @ts-expect-error - TS18048 - the table map identifies the active cell at this position
			from: tableStart + pos,
			// @ts-expect-error - TS18048 - the table map identifies the active cell at this position
			to: tableStart + pos,
			row,
			// @ts-expect-error - TS2345 - the table fixture contains the cell or position used in this operation
			col: hasMergedCells ? map.colCount(pos) : col,
			// @ts-expect-error - TS2322 - the table fixture contains the cell or position used in this operation
			type,
			hasMergedCells,
		};

		if (cell) {
			cellInfo.attrs = cell.attrs as CellAttributes;
			// @ts-expect-error - TS18048 - the table map identifies the active cell at this position
			// Ignored via go/ees005
			// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
			cellInfo.to = tableStart + pos + cell!.nodeSize;
		}

		// We let the consumer to pass the rows that we want to skip
		const skippedRows: number | undefined = yield cellInfo;

		if (skippedRows && skippedRows > 0) {
			row += skippedRows;
		}
	}
}
