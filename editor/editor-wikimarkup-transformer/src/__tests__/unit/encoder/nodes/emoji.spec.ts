import { defaultSchema as schema, defaultSchema } from '@atlaskit/adf-schema/schema-default';
import { doc, emoji as emojiNode, p } from '@atlaskit/editor-test-helpers/doc-builder';

import { emoji } from '../../../../encoder/nodes/emoji';
import { inlines } from '../../../../encoder/nodes/inlines';
import { WikiMarkupTransformer } from '../../../../index';

describe('wiki inline node encoding', () => {
	it('converts an unmapped emoji to its short name', () => {
		expect(inlines(schema.node('emoji', { id: 'custom-emoji', shortName: ':wave-local:' }))).toBe(
			':wave-local:',
		);
	});

	it('encodes a known emoji id using its standard Unicode sequence', () => {
		expect(inlines(schema.node('emoji', { id: '1f600', shortName: ':grinning:' }))).toBe('😀');
	});
});

it('retains an unmapped emoji ID and display text through wiki markup', () => {
	const node = defaultSchema.nodes.emoji.create({ id: 'custom-emoji', text: 'Custom' });

	const markup = emoji(node);

	expect(markup.startsWith('{adf:display=inline}')).toBe(true);
	expect(new WikiMarkupTransformer().parse(markup).firstChild?.firstChild?.attrs).toMatchObject({
		id: 'custom-emoji',
		text: 'Custom',
	});
});

describe('ADF round trip / emoji', () => {
	describe('ADF => WikiMarkup => ADF - Emoji', () => {
		const transformer = new WikiMarkupTransformer();

		test('should convert emoji node', () => {
			/**
			 * It is expected that emoji will be converted to unicode emoji
			 * and won't be converted back to emoji node
			 */
			const node = doc(
				p('Hello ', emojiNode({ id: '1f603', shortName: ':smiley:', text: '😃' })()),
			)(defaultSchema);
			const wiki = transformer.encode(node);
			const adf = transformer.parse(wiki).toJSON();
			expect(adf).toEqual({
				type: 'doc',
				content: [
					{
						attrs: {
							localId: null,
						},
						type: 'paragraph',
						content: [
							{
								type: 'text',
								text: 'Hello 😃',
							},
						],
					},
				],
			});
		});
	});
});
