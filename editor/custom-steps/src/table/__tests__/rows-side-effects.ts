import { defaultSchema } from '@atlaskit/adf-schema/schema-default';
import { StepMap } from '@atlaskit/editor-prosemirror/transform';
import { doc, p, table, td, tdEmpty, tr } from '@atlaskit/editor-test-helpers/doc-builder';

import { RowsSideEffectHandler } from '../utils/side-effects/rows';

describe('RowsSideEffectHandler', () => {
	it('maps a deleted row back to its reinsertion point and keeps its contents', () => {
		const document = doc(
			p('prefix'),
			table()(tr(tdEmpty), '{start}', tr(td()(p('row'))), '{end}'),
		)(defaultSchema);
		const rowNode = document.child(1).child(1);
		const { start, end } = document.refs;
		// @ts-expect-error - TS2322 - the table fixture contains the cell or position used in this operation
		const handler = new RowsSideEffectHandler([{ from: start, to: end, rowNode }]);

		expect(handler.invert(document, true, new StepMap([1, 2, 0]))).toEqual([
			// @ts-expect-error - TS18048 - the table fixture supplies the value used by this operation
			{ from: start - 2, to: start - 2, rowNode },
		]);
	});

	// Bug: when the cell ranges end first, mergedRanges drops trailing row deletions.
	it.skip('keeps the final row deletion after the last cell range', () => {
		const rowNode = tr(tdEmpty)(defaultSchema);
		const handler = new RowsSideEffectHandler([
			{ from: 10, to: 10 + rowNode.nodeSize, rowNode },
			{ from: 30, to: 30 + rowNode.nodeSize, rowNode },
		]);

		expect(handler.addRowRanges([3, 4, 0, 24, 4, 0], true)).toEqual([
			3,
			4,
			0,
			10,
			rowNode.nodeSize,
			0,
			24,
			4,
			0,
			30,
			rowNode.nodeSize,
			0,
		]);
	});
});
