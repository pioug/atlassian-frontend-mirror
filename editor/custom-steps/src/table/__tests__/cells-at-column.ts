import { defaultSchema } from '@atlaskit/adf-schema/schema-default';
import { doc, p, table, td, tdEmpty, th, tr } from '@atlaskit/editor-test-helpers/doc-builder';

import { cellsAtColumn } from '../utils/cells-at-column';
import { getTableRectFromDoc } from '../utils/get-table-rect-from-doc';

describe('cellsAtColumn', () => {
	it('yields absolute ranges for the requested column in row order', () => {
		const document = doc(
			p('before'),
			'{start}',
			table()(
				tr(tdEmpty, '{first}', td()(p('A')), '{firstEnd}'),
				tr(tdEmpty, '{second}', td()(p('longer')), '{secondEnd}'),
			),
		)(defaultSchema);
		// @ts-expect-error - TS2345 - the table fixture contains the cell or position used in this operation
		const rect = getTableRectFromDoc(document, document.refs.start);

		const ranges = Array.from(cellsAtColumn(rect, 1), ({ from, to }) => [from, to]);

		expect(ranges).toEqual([
			[document.refs.first, document.refs.firstEnd],
			[document.refs.second, document.refs.secondEnd],
		]);
	});

	it('returns the range and starting column of a spanning cell', () => {
		const document = doc(table()(tr(tdEmpty, '{start}', td({ colspan: 2 })(p('wide')), '{end}')))(
			defaultSchema,
		);
		const rect = getTableRectFromDoc(document, 0);

		expect(Array.from(cellsAtColumn(rect, 2))).toMatchObject([
			{ from: document.refs.start, to: document.refs.end, col: 1, hasMergedCells: true },
		]);
	});

	it('continues after the requested number of skipped rows', () => {
		const document = doc(table()(tr(tdEmpty), tr(tdEmpty), tr(tdEmpty)))(defaultSchema);
		const iterator = cellsAtColumn(getTableRectFromDoc(document, 0), 0);

		expect(iterator.next()).toMatchObject({ done: false, value: { row: 0 } });
		expect(iterator.next(1)).toMatchObject({ done: false, value: { row: 2 } });
		expect(iterator.next().done).toBe(true);
	});

	it('uses body cells at the outside edge of a header column', () => {
		const document = doc(table()(tr(th()(p('header')), tdEmpty)))(defaultSchema);
		const [cell] = Array.from(cellsAtColumn(getTableRectFromDoc(document, 0), 0));

		// @ts-expect-error - TS18048 - the table map identifies the active cell at this position
		expect(cell.type).toBe(defaultSchema.nodes.tableCell);
	});
});
