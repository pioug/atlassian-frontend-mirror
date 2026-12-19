import { defaultSchema } from '@atlaskit/adf-schema/schema-default';
import { StepMap, Transform } from '@atlaskit/editor-prosemirror/transform';
import { doc, p, table, td, tdEmpty, tr } from '@atlaskit/editor-test-helpers/doc-builder';

import { applyCellStep, getMapFromCellStep, invertCellStep } from '../utils/cell-step';
import { cellsAtColumn } from '../utils/cells-at-column';
import { getTableRectFromDoc } from '../utils/get-table-rect-from-doc';

describe('cell steps', () => {
	it('inserts supplied cell contents and skips the rest of its rowspan', () => {
		const document = doc(table()(tr(tdEmpty), tr(tdEmpty)))(defaultSchema);
		const rect = getTableRectFromDoc(document, 0);
		const [cell] = Array.from(cellsAtColumn(rect, 0));
		const newCell = td({ rowspan: 2 })(p('restored'))(defaultSchema);

		const result = applyCellStep(
			new Transform(document),
			rect,
			// @ts-expect-error - TS2345 - the table fixture contains the cell or position used in this operation
			cell,
			// @ts-expect-error - TS18048 - the table map identifies the active cell at this position
			{ from: cell.from, to: cell.to, newCell },
			false,
			0,
		);

		// @ts-expect-error - TS18048 - the table map identifies the active cell at this position
		expect(result.tr.doc.nodeAt(cell.from)?.eq(newCell)).toBe(true);
		expect(result.skipRows).toBe(1);
	});

	it('widens a merged cell without inserting a sibling', () => {
		const document = doc(table()(tr(td({ colspan: 2 })(p('wide')))))(defaultSchema);
		const rect = getTableRectFromDoc(document, 0);
		const [cell] = Array.from(cellsAtColumn(rect, 1));
		const result = applyCellStep(
			new Transform(document),
			rect,
			// @ts-expect-error - TS2345 - the table fixture contains the cell or position used in this operation
			cell,
			// @ts-expect-error - TS18048 - the table map identifies the active cell at this position
			{ from: cell.from, to: cell.to, mergeWith: cell.from },
			false,
			1,
		);

		const row = result.tr.doc.child(0).child(0);
		expect(row.childCount).toBe(1);
		expect(row.child(0).attrs.colspan).toBe(3);
		expect(row.child(0).textContent).toBe('wide');
	});

	it('maps the full size of an inserted nonempty cell', () => {
		const newCell = td()(p('restored text'))(defaultSchema);

		expect(getMapFromCellStep({ from: 7, to: 7, newCell }, false)).toEqual([
			7,
			0,
			newCell.nodeSize,
		]);
	});

	it('retains the original contents and remaps the position when undoing deletion', () => {
		const document = doc(
			p('prefix'),
			'{table}',
			table()(tr(tdEmpty, '{start}', td()(p('restored')), '{end}')),
		)(defaultSchema);
		const { start, end } = document.refs;
		// @ts-expect-error - TS2345 - the table fixture contains the cell or position used in this operation
		const rect = getTableRectFromDoc(document, document.refs.table);
		const offset = 3;

		const inverted = invertCellStep(
			document,
			() => ({ column: 1, rect }),
			// @ts-expect-error - TS2322 - the table fixture contains the cell or position used in this operation
			{ from: start, to: end },
			true,
			new StepMap([1, 0, offset]),
		);

		// @ts-expect-error - TS18048 - the table fixture supplies the value used by this operation
		expect(inverted.from).toBe(start + offset);
		// @ts-expect-error - TS18048 - the table fixture supplies the value used by this operation
		expect(inverted.to).toBe(end + offset);
		expect(inverted.newCell?.eq(document.child(1).child(0).child(1))).toBe(true);
	});
});
