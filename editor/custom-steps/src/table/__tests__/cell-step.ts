import { defaultSchema } from '@atlaskit/adf-schema/schema-default';
import { StepMap, Transform } from '@atlaskit/editor-prosemirror/transform';
import { doc, p, table, td, tdEmpty, tr } from '@atlaskit/editor-test-helpers/doc-builder';

import { applyCellStep, getMapFromCellStep, invertCellStep } from '../utils/cell-step';
import { cellsAtColumn } from '../utils/cells-at-column';
import { getTableRectFromDoc } from '../utils/get-table-rect-from-doc';
import { refPosition, required } from './_utils';

describe('cell steps', () => {
	it('inserts supplied cell contents and skips the rest of its rowspan', () => {
		const document = doc(table()(tr(tdEmpty), tr(tdEmpty)))(defaultSchema);
		const rect = getTableRectFromDoc(document, 0);
		const cell = required(Array.from(cellsAtColumn(rect, 0))[0], 'a cell in column 0');
		const newCell = td({ rowspan: 2 })(p('restored'))(defaultSchema);

		const result = applyCellStep(
			new Transform(document),
			rect,
			cell,
			{ from: cell.from, to: cell.to, newCell },
			false,
			0,
		);

		expect(result.tr.doc.nodeAt(cell.from)?.eq(newCell)).toBe(true);
		expect(result.skipRows).toBe(1);
	});

	it('widens a merged cell without inserting a sibling', () => {
		const document = doc(table()(tr(td({ colspan: 2 })(p('wide')))))(defaultSchema);
		const rect = getTableRectFromDoc(document, 0);
		const cell = required(Array.from(cellsAtColumn(rect, 1))[0], 'a cell in column 1');
		const result = applyCellStep(
			new Transform(document),
			rect,
			cell,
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
		const start = refPosition(document.refs, 'start');
		const end = refPosition(document.refs, 'end');
		const rect = getTableRectFromDoc(document, refPosition(document.refs, 'table'));
		const offset = 3;

		const inverted = invertCellStep(
			document,
			() => ({ column: 1, rect }),
			{ from: start, to: end },
			true,
			new StepMap([1, 0, offset]),
		);

		expect(inverted.from).toBe(start + offset);
		expect(inverted.to).toBe(end + offset);
		expect(inverted.newCell?.eq(document.child(1).child(0).child(1))).toBe(true);
	});
});
