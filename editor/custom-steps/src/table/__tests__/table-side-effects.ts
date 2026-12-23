import { defaultSchema } from '@atlaskit/adf-schema/schema-default';
import { Transform } from '@atlaskit/editor-prosemirror/transform';
import { doc, p, table, td, tdEmpty, tr } from '@atlaskit/editor-test-helpers/doc-builder';

import { getTableRectFromDoc } from '../utils/get-table-rect-from-doc';
import { TableSideEffectHandler } from '../utils/side-effects/table';
import { refPosition } from './_utils';

describe('TableSideEffectHandler', () => {
	it('removes the table and records its range when its last column is deleted', () => {
		const document = doc(
			p('before'),
			'{start}',
			table()(tr(td()(p('keep')))),
			'{end}',
		)(defaultSchema);
		const start = refPosition(document.refs, 'start');
		const end = refPosition(document.refs, 'end');
		const rect = getTableRectFromDoc(document, start);
		const handler = new TableSideEffectHandler();
		const transform = new Transform(document);

		expect(handler.handleRemoveTable(transform, start, rect, 0, true)).toBe(true);
		expect(transform.doc.eq(doc(p('before'))(defaultSchema))).toBe(true);
		expect(handler.toJSON()).toEqual({ from: start, to: end, node: rect.table.toJSON() });
	});

	it('reinserts the saved table at its original document position', () => {
		const document = doc(p('before'), '{start}', p('after'))(defaultSchema);
		const tableNode = table()(tr(td()(p('restored'))))(defaultSchema);
		const start = refPosition(document.refs, 'start');
		const handler = new TableSideEffectHandler({
			from: start,
			to: start + tableNode.nodeSize,
			node: tableNode,
		});
		const transform = new Transform(document);

		expect(handler.handleAddTable(transform, false)).toBe(true);
		expect(transform.doc.child(1).eq(tableNode)).toBe(true);
		expect(transform.doc.child(2).textContent).toBe('after');
	});

	it('leaves a multi-column table to the ordinary column deletion', () => {
		const document = doc(table()(tr(tdEmpty, tdEmpty)))(defaultSchema);
		const rect = getTableRectFromDoc(document, 0);
		const handler = new TableSideEffectHandler();
		const transform = new Transform(document);

		expect(handler.handleRemoveTable(transform, 0, rect, 0, true)).toBe(false);
		expect(transform.doc.eq(document)).toBe(true);
		expect(handler.toJSON()).toBeUndefined();
	});
});
