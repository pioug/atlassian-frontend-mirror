import type { NodeType, Node as PMNode } from '@atlaskit/editor-prosemirror/model';
import type { Transaction } from '@atlaskit/editor-prosemirror/state';

import type { TableContext, TableMap } from '../table-map';
import type { CellAttributes } from '../types';
import { tableNodeTypes } from './table-node-types';

function rowIsHeader(map: TableMap, table: PMNode, row: number): boolean {
	const headerCell = tableNodeTypes(table.type.schema).header_cell;
	for (let col = 0; col < map.width; col++) {
		// @ts-expect-error TS2345 (FUN-1770 migration; preserve existing behavior)
		const cell = table.nodeAt(map.map[col + row * map.width]);
		if (cell && cell.type !== headerCell) {
			return false;
		}
	}

	return true;
}

export function addRow(
	tr: Transaction,
	{ map, tableStart, table }: TableContext,
	row: number,
): Transaction {
	let rowPos = tableStart;
	for (let i = 0; i < row; i++) {
		rowPos += table.child(i).nodeSize;
	}
	const cells: PMNode[] = [];
	let refRow: number | null = row > 0 ? -1 : 0;
	if (rowIsHeader(map, table, row + refRow)) {
		refRow = row === 0 || row === map.height ? null : 0;
	}
	for (let col = 0, index = map.width * row; col < map.width; col++, index++) {
		// Covered by a rowspan cell
		if (row > 0 && row < map.height && map.map[index] === map.map[index - map.width]) {
			const pos = map.map[index];
			// @ts-expect-error TS2345 (FUN-1770 migration; preserve existing behavior)
			const node = table.nodeAt(pos);
			if (!node) {
				throw new Error(`addRow: node not found at pos ${pos}`);
			}

			const { attrs } = node;
			// @ts-expect-error TS18048 (FUN-1770 migration; preserve existing behavior)
			tr.setNodeMarkup(tableStart + pos, undefined, {
				...attrs,
				rowspan: attrs.rowspan + 1,
			});
			col += attrs.colspan - 1;
		} else {
			let type: NodeType;
			let attrs: CellAttributes = {};

			if (refRow == null) {
				// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
				type = tableNodeTypes(table.type.schema).cell;
			} else {
				const mappedPos = map.map[index + refRow * map.width];
				// @ts-expect-error TS2345 (FUN-1770 migration; preserve existing behavior)
				const cell = table.nodeAt(mappedPos);
				if (!cell) {
					throw new Error(`addRow: invalid node at mapped pos ${mappedPos}`);
				}
				type = cell.type;
				if (cell.attrs.background) {
					attrs = { background: cell.attrs.background };
				}
			}
			// Ignored via go/ees005
			// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
			cells.push(type.createAndFill(attrs)!);
		}
	}
	const rowType = tableNodeTypes(table.type.schema).row;
	// @ts-expect-error TS18048 (FUN-1770 migration; preserve existing behavior)
	const rowCells = rowType.create(null, cells);
	tr.insert(rowPos, rowCells);

	return tr;
}
