import { defaultSchema } from '@atlaskit/adf-schema/schema-default';
import { Schema } from '@atlaskit/editor-prosemirror/model';

import { EmailSerializer } from '../../main';

type Json = Record<string, unknown>;

const paragraph = (...content: Json[]): Json => ({ type: 'paragraph', content });
const textNode = (text: string, marks?: Json[]): Json =>
	marks ? { type: 'text', text, marks } : { type: 'text', text };
const docOf = (...content: Json[]) =>
	defaultSchema.nodeFromJSON({ version: 1, type: 'doc', content });

const panelDoc = () =>
	docOf({
		type: 'panel',
		attrs: { panelType: 'info' },
		content: [paragraph(textNode('Panel text'))],
	});

describe('EmailSerializer', () => {
	describe('fromSchema', () => {
		it('should return an EmailSerializer with default options', () => {
			const serializer = EmailSerializer.fromSchema();

			expect(serializer).toBeInstanceOf(EmailSerializer);
			expect(serializer.opts).toEqual({ isImageStubEnabled: false, isInlineCSSEnabled: false });
		});

		it('should return an EmailSerializer with overridden options', () => {
			const serializer = EmailSerializer.fromSchema(defaultSchema, { isImageStubEnabled: true });

			expect(serializer.opts).toEqual({ isImageStubEnabled: true, isInlineCSSEnabled: false });
		});

		it('should keep the other defaults when one option is overridden', () => {
			const serializer = EmailSerializer.fromSchema(defaultSchema, { isInlineCSSEnabled: true });

			expect(serializer.opts).toEqual({ isImageStubEnabled: false, isInlineCSSEnabled: true });
		});

		it('should use the schema it is given', () => {
			const schema = new Schema({
				nodes: {
					doc: { content: 'paragraph+' },
					paragraph: { content: 'text*' },
					text: {},
				},
			});
			const doc = schema.nodeFromJSON({
				type: 'doc',
				content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Custom schema' }] }],
			});

			const result = EmailSerializer.fromSchema(schema).serializeFragment(doc.content);

			expect(result).toContain('Custom schema');
		});
	});

	describe('serializeFragment and serializeFragmentWithImages', () => {
		it('should return a string from serializeFragment', () => {
			const doc = docOf(paragraph(textNode('Hello')));

			const result = new EmailSerializer(defaultSchema).serializeFragment(doc.content);

			expect(typeof result).toBe('string');
			expect(result).toContain('Hello');
		});

		it('should return result and embeddedImages from serializeFragmentWithImages', () => {
			const doc = docOf(paragraph(textNode('Hello')));

			const output = new EmailSerializer(defaultSchema).serializeFragmentWithImages(doc.content);

			expect(Object.keys(output).sort()).toEqual(['embeddedImages', 'result']);
			expect(typeof output.result).toBe('string');
			expect(output.embeddedImages).toEqual([]);
		});

		it('should return the same HTML from both methods', () => {
			const doc = docOf(paragraph(textNode('Same')));
			const serializer = new EmailSerializer(defaultSchema);

			expect(serializer.serializeFragment(doc.content)).toBe(
				serializer.serializeFragmentWithImages(doc.content).result,
			);
		});
	});

	describe('wrapper', () => {
		it('should wrap the output in a div with the csg-wrapper class', () => {
			const doc = docOf(paragraph(textNode('Wrapped')));

			const { result } = new EmailSerializer(defaultSchema).serializeFragmentWithImages(
				doc.content,
			);

			expect(result).toMatch(/^<div class="csg-wrapper">.*<\/div>$/su);
		});

		it('should wrap an empty fragment', () => {
			const doc = docOf(paragraph());

			const { result } = new EmailSerializer(defaultSchema).serializeFragmentWithImages(
				doc.content,
			);

			expect(result).toMatch(/^<div class="csg-wrapper">.*<\/div>$/u);
		});
	});

	describe('isInlineCSSEnabled', () => {
		const doc = () => docOf(paragraph(textNode('Styled')));

		it('should inline styles as style attributes when true', () => {
			const { result } = new EmailSerializer(defaultSchema, {
				isInlineCSSEnabled: true,
			}).serializeFragmentWithImages(doc().content);

			expect(result).toMatch(/<div class="csg-wrapper" style="[^"]*font-size: 14px/u);
			expect(result).toContain('style="');
		});

		it('should not inline the stylesheet when false', () => {
			const { result } = new EmailSerializer(defaultSchema, {
				isInlineCSSEnabled: false,
			}).serializeFragmentWithImages(doc().content);

			expect(result).not.toContain('font-size: 14px');
			expect(result).toBe('<div class="csg-wrapper"><p class="csg-p">Styled</p></div>');
		});

		it('should default to not inlining styles', () => {
			const result = new EmailSerializer(defaultSchema).serializeFragment(doc().content);

			expect(result).not.toContain('style="');
		});
	});

	describe('isImageStubEnabled', () => {
		it('should inline static icons as data URIs and list none when true', () => {
			const { result, embeddedImages } = new EmailSerializer(defaultSchema, {
				isImageStubEnabled: true,
			}).serializeFragmentWithImages(panelDoc().content);

			expect(result).toContain('src="data:image/png;base64,');
			expect(result).not.toContain('cid:');
			expect(embeddedImages).toEqual([]);
		});

		it('should keep the cid and list the icon in embeddedImages when false', () => {
			const { result, embeddedImages } = new EmailSerializer(defaultSchema, {
				isImageStubEnabled: false,
			}).serializeFragmentWithImages(panelDoc().content);

			expect(result).toContain('src="cid:csg-icon-info"');
			expect(embeddedImages).toHaveLength(1);
			// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
			expect(embeddedImages[0].contentId).toBe('csg-icon-info');
			// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
			expect(embeddedImages[0].contentType).toBe('image/png');
			// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
			expect(embeddedImages[0].data.length).toBeGreaterThan(0);
		});

		it('should list each distinct icon only once', () => {
			const doc = docOf(
				{
					type: 'panel',
					attrs: { panelType: 'info' },
					content: [paragraph(textNode('One'))],
				},
				{
					type: 'panel',
					attrs: { panelType: 'info' },
					content: [paragraph(textNode('Two'))],
				},
				{
					type: 'panel',
					attrs: { panelType: 'warning' },
					content: [paragraph(textNode('Three'))],
				},
			);

			const { embeddedImages } = new EmailSerializer(defaultSchema).serializeFragmentWithImages(
				doc.content,
			);

			expect(embeddedImages.map((image) => image.contentId).sort()).toEqual([
				'csg-icon-info',
				'csg-icon-warning',
			]);
		});

		it('should inline the icon of a decision list', () => {
			const doc = docOf({
				type: 'decisionList',
				attrs: { localId: 'list-1' },
				content: [
					{
						type: 'decisionItem',
						attrs: { localId: 'item-1', state: 'DECIDED' },
						content: [textNode('Decided')],
					},
				],
			});

			const stubbed = new EmailSerializer(defaultSchema, {
				isImageStubEnabled: true,
			}).serializeFragmentWithImages(doc.content);
			const plain = new EmailSerializer(defaultSchema).serializeFragmentWithImages(doc.content);

			expect(stubbed.result).toContain('src="data:image/png;base64,');
			expect(plain.result).toContain('src="cid:csg-icon-decision"');
			expect(plain.embeddedImages.map((image) => image.contentId)).toEqual(['csg-icon-decision']);
		});
	});

	describe('escaping', () => {
		it('should escape HTML in text nodes', () => {
			const doc = docOf(paragraph(textNode('<script>alert(1)</script>')));

			const result = new EmailSerializer(defaultSchema).serializeFragment(doc.content);

			expect(result).toContain('&lt;script&gt;');
			expect(result).not.toContain('<script>');
		});

		it('should escape HTML in text that carries a mark', () => {
			const doc = docOf(paragraph(textNode('<b>bold</b>', [{ type: 'strong' }])));

			const result = new EmailSerializer(defaultSchema).serializeFragment(doc.content);

			expect(result).toContain('&lt;b&gt;bold&lt;/b&gt;');
			expect(result).not.toContain('<b>bold</b>');
		});
	});

	describe('unknown node types', () => {
		const schema = new Schema({
			nodes: {
				doc: { content: 'block+' },
				paragraph: { group: 'block', content: 'inline*' },
				mystery: { group: 'block', content: 'inline*' },
				leafMystery: { group: 'inline', inline: true },
				text: { group: 'inline' },
			},
		});

		it('should render a placeholder for a block node without a serializer', () => {
			const doc = schema.nodeFromJSON({
				type: 'doc',
				content: [{ type: 'mystery', content: [{ type: 'text', text: 'Hidden' }] }],
			});

			const result = EmailSerializer.fromSchema(schema).serializeFragment(doc.content);

			expect(result).toContain('[UNKNOWN_NODE_TYPE: mystery]');
			expect(result).not.toContain('Hidden');
		});

		it('should render a placeholder for a leaf node without a serializer', () => {
			const doc = schema.nodeFromJSON({
				type: 'doc',
				content: [
					{
						type: 'paragraph',
						content: [{ type: 'text', text: 'Before ' }, { type: 'leafMystery' }],
					},
				],
			});

			const result = EmailSerializer.fromSchema(schema).serializeFragment(doc.content);

			expect(result).toContain('Before ');
			expect(result).toContain('[UNKNOWN_NODE_TYPE: leafMystery]');
		});
	});

	describe('numbered table columns', () => {
		const cell = (value: string): Json => ({
			type: 'tableCell',
			attrs: {},
			content: [paragraph(textNode(value))],
		});
		const tableDoc = (isNumberColumnEnabled: boolean) =>
			docOf({
				type: 'table',
				attrs: { isNumberColumnEnabled, layout: 'default' },
				content: [
					{ type: 'tableRow', content: [cell('a1')] },
					{ type: 'tableRow', content: [cell('b1')] },
					{ type: 'tableRow', content: [cell('c1')] },
				],
			});

		it('should render a numbered column cell for each row when enabled', () => {
			const result = new EmailSerializer(defaultSchema).serializeFragment(tableDoc(true).content);

			expect(result.match(/class="csg-tableRow-numCol"/gu)).toHaveLength(3);
			// The first row has index 0, which is falsy, so its number comes out empty.
			expect(result).toContain('<p class="csg-tableRow-numCol-p"></p>');
			expect(result).toContain('<p class="csg-tableRow-numCol-p">1</p>');
			expect(result).toContain('<p class="csg-tableRow-numCol-p">2</p>');
		});

		it('should not render numbered column cells when disabled', () => {
			const result = new EmailSerializer(defaultSchema).serializeFragment(tableDoc(false).content);

			expect(result).not.toContain('csg-tableRow-numCol');
		});
	});

	describe('context', () => {
		const linkDoc = (href: string) =>
			docOf(paragraph(textNode('Link', [{ type: 'link', attrs: { href } }])));

		it('should resolve a relative link against context.baseURL', () => {
			const result = new EmailSerializer(defaultSchema).serializeFragment(
				linkDoc('/wiki/page').content,
				{ baseURL: 'https://example.atlassian.net' },
			);

			expect(result).toContain('href="https://example.atlassian.net/wiki/page"');
		});

		it('should keep an absolute link unchanged when a baseURL is given', () => {
			const result = new EmailSerializer(defaultSchema).serializeFragment(
				linkDoc('https://other.example.com/a').content,
				{ baseURL: 'https://example.atlassian.net' },
			);

			expect(result).toContain('href="https://other.example.com/a"');
		});

		it('should keep a relative link as is without a context', () => {
			const result = new EmailSerializer(defaultSchema).serializeFragment(
				linkDoc('/wiki/page').content,
			);

			expect(result).toContain('href="/wiki/page"');
		});
	});
});
