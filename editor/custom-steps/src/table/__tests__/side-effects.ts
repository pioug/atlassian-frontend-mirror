import { defaultSchema } from '@atlaskit/adf-schema/schema-default';
import { p, table, td, tr } from '@atlaskit/editor-test-helpers/doc-builder';

import { SideEffectsHandler } from '../utils/side-effects/side-effects';

describe('SideEffectsHandler', () => {
	it('round-trips table and row effects with their positions and node contents', () => {
		const node = table()(tr(td()(p('one'))), tr(td()(p('two'))))(defaultSchema);
		const rowNode = node.child(1);
		const tableEffect = { from: 10, to: 10 + node.nodeSize, node };
		const rowStart = tableEffect.from + 1 + node.child(0).nodeSize;
		const rowEffect = { from: rowStart, to: rowStart + rowNode.nodeSize, rowNode };
		const json = {
			table: { ...tableEffect, node: node.toJSON() },
			rows: [{ ...rowEffect, rowNode: rowNode.toJSON() }],
		};

		const restored = SideEffectsHandler.fromJSON(defaultSchema, json);

		expect(restored.table?.node.eq(node)).toBe(true);
		// @ts-expect-error - TS2532 - the table fixture contains the indexed value used by this operation
		expect(restored.rows?.[0].rowNode.eq(rowNode)).toBe(true);
		expect(new SideEffectsHandler(restored).toJSON()).toEqual(json);
	});

	it('omits serialization when there are no recorded side effects', () => {
		expect(new SideEffectsHandler().toJSON()).toBeUndefined();
	});
});
