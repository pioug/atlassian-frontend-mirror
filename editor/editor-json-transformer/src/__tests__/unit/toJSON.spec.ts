import { defaultSchema } from '@atlaskit/adf-schema/schema-default';
import schema from '@atlaskit/editor-test-helpers/schema';

import { toJSON } from '../../toJSON';

describe('toJSON annotation marks', () => {
	const annotation = schema.marks.annotation.create({
		id: 'comment-id',
		annotationType: 'inlineComment',
	});

	it('removes annotation marks from invalid block targets', () => {
		const paragraph = schema.nodes.paragraph.create(null, schema.text('text'), [annotation]);
		const panel = schema.nodes.panel.create(null, schema.nodes.paragraph.create(null), [
			annotation,
		]);
		const mediaSingle = schema.nodes.mediaSingle.create(
			{ layout: 'center' },
			schema.nodes.media.create({ type: 'file', id: 'media-id', collection: 'collection' }),
			[annotation],
		);
		const rule = schema.nodes.rule.create(null, undefined, [annotation]);
		const blockCard = schema.nodes.blockCard.create({ url: 'https://atlassian.com' }, undefined, [
			annotation,
		]);

		for (const node of [paragraph, panel, mediaSingle, rule, blockCard]) {
			expect(toJSON(node).marks).toBeUndefined();
		}
	});

	it('removes a paragraph annotation while preserving its annotated text', () => {
		const paragraph = schema.nodes.paragraph.create(null, schema.text('text', [annotation]), [
			annotation,
		]);

		const json = toJSON(paragraph);

		expect(json.marks).toBeUndefined();
		expect(json.content?.[0]?.marks).toEqual([
			{
				type: 'annotation',
				attrs: { id: 'comment-id', annotationType: 'inlineComment' },
			},
		]);
	});

	it('preserves annotation marks on valid leaf targets', () => {
		const text = schema.text('text', [annotation]);
		const media = schema.nodes.media.create(
			{ type: 'file', id: 'media-id', collection: 'collection' },
			undefined,
			[annotation],
		);
		const extension = schema.nodes.extension.create(
			{
				extensionType: 'com.atlassian.confluence.macro.core',
				extensionKey: 'native-embed:maui',
			},
			undefined,
			[annotation],
		);

		for (const node of [text, media, extension]) {
			expect(toJSON(node).marks).toEqual([
				{
					type: 'annotation',
					attrs: { id: 'comment-id', annotationType: 'inlineComment' },
				},
			]);
		}
	});
});

describe('toJSON', () => {
	it('retains both text and formatting on a leaf text node', () => {
		const text = defaultSchema.text('text', [defaultSchema.mark('em')]);

		expect(toJSON(text)).toStrictEqual({ type: 'text', text: 'text', marks: [{ type: 'em' }] });
	});

	it('emits content arrays for empty paragraph nodes', () => {
		expect(toJSON(defaultSchema.node('paragraph'))).toStrictEqual({
			type: 'paragraph',
			content: [],
		});
	});
});

it('drops null object fields while preserving the contents of extension arrays', () => {
	const parameters = {
		options: { title: 'Report', display: null },
		columns: [{ name: 'Owner', defaultValue: null }, null],
	};
	const extension = defaultSchema.nodes.extension.create({
		extensionType: 'example',
		extensionKey: 'report',
		parameters,
	});

	const encoded = toJSON(extension);

	expect(encoded.attrs).toMatchObject({
		parameters: {
			options: { title: 'Report' },
			columns: [{ name: 'Owner', defaultValue: null }, null],
		},
	});
	expect(encoded.attrs).not.toHaveProperty('parameters.options.display');
	expect(parameters.options).toStrictEqual({ title: 'Report', display: null });
});

it('restores the original payload when serializing an unsupported node', () => {
	const originalValue = { type: 'legacyBlock', attrs: { data: 'Draft' } };
	const unsupported = defaultSchema.node('unsupportedBlock', { originalValue });

	expect(toJSON(unsupported)).toEqual(originalValue);
});

it('omits a fragment mark without a local ID', () => {
	const fragment = defaultSchema.mark('fragment', { localId: '' });
	const text = defaultSchema.text('Text', [fragment]);

	expect(toJSON(text).marks).toBeUndefined();
});
