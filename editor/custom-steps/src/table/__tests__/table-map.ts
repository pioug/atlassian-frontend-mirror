import { defaultSchema } from '@atlaskit/adf-schema/schema-default';
import { TableMap } from '@atlaskit/editor-tables/table-map';
import { p, table, td, tdEmpty, tr } from '@atlaskit/editor-test-helpers/doc-builder';

import { hasMergedColumns, isRootRow } from '../utils/table-map';

describe('table map utilities', () => {
	it('detects the full horizontal span without crossing a row boundary', () => {
		const tableNode = table()(
			tr(tdEmpty, td({ colspan: 2 })(p('wide'))),
			tr(tdEmpty, tdEmpty, tdEmpty),
		)(defaultSchema);
		const map = TableMap.get(tableNode);

		expect([0, 1, 2].map((column) => hasMergedColumns(map, 0, column))).toEqual([
			false,
			true,
			true,
		]);
		expect(hasMergedColumns(map, 1, 0)).toBe(false);
	});

	it('distinguishes the first row of a rowspan from a continuation', () => {
		const tableNode = table()(
			tr(td({ rowspan: 2 })(p('tall')), tdEmpty),
			tr(tdEmpty),
			tr(tdEmpty, tdEmpty),
		)(defaultSchema);
		const map = TableMap.get(tableNode);

		expect([0, 1, 2].map((row) => isRootRow(map, row, 0))).toEqual([true, false, true]);
	});
});
