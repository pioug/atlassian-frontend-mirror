import { defaultSchema } from '@atlaskit/adf-schema/schema-default';
import { doc, p, table, tdEmpty, tr } from '@atlaskit/editor-test-helpers/doc-builder';

import { getTableRectFromDoc } from '../utils/get-table-rect-from-doc';
import { refPosition } from './_utils';

describe('getTableRectFromDoc', () => {
	it('locates a table after a paragraph in document coordinates', () => {
		const document = doc(
			p('before'),
			'{start}',
			table()(tr(tdEmpty, tdEmpty), tr(tdEmpty, tdEmpty)),
		)(defaultSchema);

		const start = refPosition(document.refs, 'start');
		const rect = getTableRectFromDoc(document, start);

		expect(rect.table).toBe(document.child(1));
		expect(rect.tableStart).toBe(start + 1);
		expect([rect.map.width, rect.map.height]).toEqual([2, 2]);
	});

	it('reports the supplied position when it contains a paragraph', () => {
		const document = doc(p('first'), '{second}', p('second'))(defaultSchema);

		const second = refPosition(document.refs, 'second');

		expect(() => getTableRectFromDoc(document, second)).toThrow(
			'No table at position "' + second + '".',
		);
	});
});
