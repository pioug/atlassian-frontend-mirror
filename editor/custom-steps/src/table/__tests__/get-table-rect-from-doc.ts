import { defaultSchema } from '@atlaskit/adf-schema/schema-default';
import { doc, p, table, tdEmpty, tr } from '@atlaskit/editor-test-helpers/doc-builder';

import { getTableRectFromDoc } from '../utils/get-table-rect-from-doc';

describe('getTableRectFromDoc', () => {
	it('locates a table after a paragraph in document coordinates', () => {
		const document = doc(
			p('before'),
			'{start}',
			table()(tr(tdEmpty, tdEmpty), tr(tdEmpty, tdEmpty)),
		)(defaultSchema);

		const rect = getTableRectFromDoc(document, document.refs.start);

		expect(rect.table).toBe(document.child(1));
		expect(rect.tableStart).toBe(document.refs.start + 1);
		expect([rect.map.width, rect.map.height]).toEqual([2, 2]);
	});

	it('reports the supplied position when it contains a paragraph', () => {
		const document = doc(p('first'), '{second}', p('second'))(defaultSchema);

		expect(() => getTableRectFromDoc(document, document.refs.second)).toThrow(
			'No table at position "' + document.refs.second + '".',
		);
	});
});
