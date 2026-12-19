import { defaultSchema } from '@atlaskit/adf-schema/schema-default';
import { doc, p, table, td, tdEmpty, tr } from '@atlaskit/editor-test-helpers/doc-builder';

import type { ColumnInfo } from '../types';
import { findColumn } from '../utils/find-column';
import { getTableRectFromDoc } from '../utils/get-table-rect-from-doc';

function columnInfo(...positions: number[]) {
	const cells: ColumnInfo = new Map();
	for (const from of positions) {
		cells.set(from, { from, to: from });
	}
	return cells;
}

describe('findColumn', () => {
	it('finds the common column of overlapping colspans', () => {
		const document = doc(
			table()(
				tr(tdEmpty, '{upper}', td({ colspan: 2 })(p('upper'))),
				tr('{lower}', td({ colspan: 2 })(p('lower')), tdEmpty),
			),
		)(defaultSchema);
		const rect = getTableRectFromDoc(document, 0);

		// @ts-expect-error - TS2345 - the table fixture contains the cell or position used in this operation
		expect(findColumn(columnInfo(document.refs.upper, document.refs.lower), rect)).toBe(1);
	});

	it('identifies the append column after the last cell', () => {
		const document = doc(table()(tr(tdEmpty, tdEmpty, '{end}')))(defaultSchema);
		const rect = getTableRectFromDoc(document, 0);

		// @ts-expect-error - TS2345 - the table fixture contains the cell or position used in this operation
		expect(findColumn(columnInfo(document.refs.end), rect)).toBe(2);
	});

	it('returns null for an ambiguous column in a merged cell', () => {
		const document = doc(table()(tr('{cell}', td({ colspan: 2 })(p('merged')))))(defaultSchema);
		const rect = getTableRectFromDoc(document, 0);

		// @ts-expect-error - TS2345 - the table fixture contains the cell or position used in this operation
		expect(findColumn(columnInfo(document.refs.cell), rect)).toBeNull();
	});
});
