import { sanitizeNode } from '../../sanitize/sanitize-node';
import type { JSONNode } from '../../types';

describe('sanitizeNode', () => {
	it.each(['tableCell', 'tableHeader'])('retains a nested table in a %s on request', (type) => {
		const cell: JSONNode = {
			type,
			content: [
				{
					type: 'table',
					content: [
						{
							type: 'tableRow',
							content: [{ type: 'tableCell', content: [{ type: 'paragraph' }] }],
						},
					],
				},
			],
		};

		expect(sanitizeNode(cell, { keepNestedTables: true })).toStrictEqual(cell);
		expect(cell.content?.[0]?.type).toBe('table');
	});

	it('preserves annotation marks on populated statuses', () => {
		const annotation = {
			type: 'annotation',
			attrs: { id: 'thread', annotationType: 'inlineComment' },
		};

		expect(
			sanitizeNode({
				type: 'status',
				attrs: { text: 'In progress', color: 'blue' },
				marks: [annotation, { type: 'em' }],
			}),
		).toStrictEqual({
			type: 'status',
			attrs: { text: 'In progress', color: 'blue' },
			marks: [annotation],
		});
	});
});
