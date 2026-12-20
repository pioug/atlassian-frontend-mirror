import { doc, p, tr as row, table, td } from '@atlaskit/editor-test-helpers/doc-builder';
import { defaultSchema } from '@atlaskit/editor-test-helpers/schema';

import { cCursor, cEmpty } from '../../../__tests__/__helpers/doc-builder';
import { selectionFor } from '../../../__tests__/__helpers/selection-for';
import { getCellsInRow } from '../../get-cells-in-row';

describe('getCellsInRow', () => {
	it('should return `undefined` when cursor is outside of a table node', () => {
		const input = doc(p('{cursor}'))(defaultSchema);
		const selection = selectionFor(input)!;
		expect(getCellsInRow(0)(selection)).toBeUndefined();
	});

	it('should return an array of cells in a row', () => {
		const input = doc(
			table()(row(td()(p('1')), td()(p('2')), td()(p('3'))), row(cCursor, cEmpty, cEmpty)),
		)(defaultSchema);
		const selection = selectionFor(input)!;
		const cells = getCellsInRow(0)(selection)!;
		cells.forEach((cell, i) => {
			expect(cell.node.type.name).toEqual('tableCell');
			expect(cell.node.textContent).toEqual(`${i + 1}`);
			expect(typeof cell.pos).toEqual('number');
		});
		// @ts-expect-error TS2532 (FUN-1770 migration; preserve existing behavior)
		expect(cells[0].pos).toEqual(2);
		// @ts-expect-error TS2532 (FUN-1770 migration; preserve existing behavior)
		expect(cells[1].pos).toEqual(7);
		// @ts-expect-error TS2532 (FUN-1770 migration; preserve existing behavior)
		expect(cells[2].pos).toEqual(12);
	});

	it('should return an array of cells in a range of rows', () => {
		const input = doc(
			table()(
				row(td()(p('{cursor}1')), td()(p('2')), td()(p('3'))),
				row(td()(p('4')), td()(p('5')), td()(p('6'))),
				row(cEmpty, cEmpty, cEmpty),
			),
		)(defaultSchema);
		const selection = selectionFor(input)!;
		const cells = getCellsInRow([0, 1])(selection)!;
		cells.forEach((cell, i) => {
			expect(cell.node.type.name).toEqual('tableCell');
			expect(cell.node.textContent).toEqual(`${i + 1}`);
			expect(typeof cell.pos).toEqual('number');
		});
		// @ts-expect-error TS2532 (FUN-1770 migration; preserve existing behavior)
		expect(cells[0].pos).toEqual(2);
		// @ts-expect-error TS2532 (FUN-1770 migration; preserve existing behavior)
		expect(cells[1].pos).toEqual(7);
		// @ts-expect-error TS2532 (FUN-1770 migration; preserve existing behavior)
		expect(cells[2].pos).toEqual(12);
		// @ts-expect-error TS2532 (FUN-1770 migration; preserve existing behavior)
		expect(cells[3].pos).toEqual(19);
		// @ts-expect-error TS2532 (FUN-1770 migration; preserve existing behavior)
		expect(cells[4].pos).toEqual(24);
		// @ts-expect-error TS2532 (FUN-1770 migration; preserve existing behavior)
		expect(cells[5].pos).toEqual(29);
	});
});
