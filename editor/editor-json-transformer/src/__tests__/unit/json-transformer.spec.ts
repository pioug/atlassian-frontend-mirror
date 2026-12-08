import { defaultSchema } from '@atlaskit/adf-schema/schema-default';
import { Schema } from '@atlaskit/editor-prosemirror/model';

import { JSONTransformer } from '../../JSONTransformer-2';
import { SchemaStage } from '../../SchemaStage';
import type { JSONDocNode } from '../../types';

describe('JSONTransformer parsing', () => {
	const emptyDoc: JSONDocNode = { type: 'doc', version: 1, content: [] };

	it('uses the supplied schema when no stage is selected', () => {
		const schema = new Schema({
			nodes: {
				doc: { content: 'paragraph+' },
				paragraph: { content: 'text*' },
				text: {},
			},
		});

		const document = new JSONTransformer(schema).parse(emptyDoc);
		expect(document.type.schema).toBe(schema);
		expect(document.childCount).toBe(1);
		expect(document.firstChild?.type.name).toBe('paragraph');
	});

	it.each([SchemaStage.FINAL, SchemaStage.STAGE_0])(
		'creates an editable empty paragraph for %s',
		(stage) => {
			const doc = new JSONTransformer().parse(emptyDoc, stage);

			expect(doc.type.name).toBe('doc');
			expect(doc.childCount).toBe(1);
			expect(doc.firstChild?.type.name).toBe('paragraph');
			expect(doc.firstChild?.childCount).toBe(0);
		},
	);
});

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

it('keeps an authored label and safely encodes an entry missing from a partial map', () => {
	const transformer = new JSONTransformer(defaultSchema, { 'account-1': 'Mapped' });
	const paragraph = defaultSchema.node('paragraph', null, [
		defaultSchema.node('mention', { id: 'account-1', text: '@Original' }),
		defaultSchema.node('mention', { id: 'account-2' }),
	]);

	expect(transformer.encodeNode(paragraph).content).toMatchObject([
		{ type: 'mention', attrs: { id: 'account-1', text: '@Original' } },
		{ type: 'mention', attrs: { id: 'account-2', text: '' } },
	]);
});
