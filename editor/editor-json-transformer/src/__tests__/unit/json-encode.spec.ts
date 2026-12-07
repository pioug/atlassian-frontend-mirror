import { defaultSchema } from '@atlaskit/adf-schema/schema-default';

import { JSONTransformer } from '../../JSONTransformer-2';

describe('JSONTransformer encoding', () => {
	it('outputs empty ADF for the initial editor paragraph', () => {
		const doc = defaultSchema.node('doc', null, [defaultSchema.node('paragraph')]);

		expect(new JSONTransformer().encode(doc)).toStrictEqual({
			type: 'doc',
			version: 1,
			content: [],
		});
	});

	it('preserves an empty paragraph before a populated paragraph', () => {
		const transformer = new JSONTransformer();
		const doc = transformer.parse({
			type: 'doc',
			version: 1,
			content: [
				{ type: 'paragraph', content: [] },
				{ type: 'paragraph', content: [{ type: 'text', text: 'Next' }] },
			],
		});

		expect(transformer.encode(doc).content).toStrictEqual([
			{ type: 'paragraph', content: [] },
			{ type: 'paragraph', content: [{ type: 'text', text: 'Next' }] },
		]);
	});

	it('fills an unnamed mention when encoding a single node', () => {
		const transformer = new JSONTransformer(defaultSchema, { 'account-1': 'Ada' });
		const mention = defaultSchema.node('mention', { id: 'account-1' });

		expect(transformer.encodeNode(mention)).toMatchObject({
			type: 'mention',
			attrs: { id: 'account-1', text: '@Ada' },
		});
	});
});
