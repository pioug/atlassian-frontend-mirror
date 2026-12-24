import { fromHTML, toHTML } from '@af/adf-test-helpers/src/adf-schema/html-helpers';

import { createSchema } from '../../../../schema/create-schema';
import { blockquoteWithAttrsStage0 } from '../../../../schema/nodes/blockquote';

const packageName = process.env.npm_package_name as string;

const schema = createSchema({
	nodes: ['doc', 'paragraph', 'text', 'heading', 'blockquote'],
	// `heading` lists `indentation` in its own spec, so the schema needs it to build.
	marks: ['alignment', 'indentation', 'fontSize'],
	customNodeSpecs: { blockquote: blockquoteWithAttrsStage0 },
});

describe(`${packageName}/schema blockquote with attrs (stage-0) node`, () => {
	// The node spec will be generated from ADF DSL
	// this test would detect any changes if this node is updated from ADF DSL
	it('should return correct node spec', () => {
		expect(blockquoteWithAttrsStage0).toStrictEqual({
			content:
				'(paragraph | orderedList | bulletList | unsupportedBlock | codeBlock | mediaSingle | mediaGroup | extension | heading)+',
			defining: true,
			group: 'block',
			marks:
				'unsupportedMark unsupportedNodeAttribute dataConsumer fragment annotation fontSize alignment',
			parseDOM: [
				{
					tag: 'blockquote',
					getAttrs: expect.any(Function),
				},
			],
			selectable: true,
			toDOM: expect.any(Function),
			attrs: {
				localId: { default: null },
				style: { default: null },
				backgroundColor: { default: null },
				markStyle: { default: null },
			},
		});
	});

	it('serializes an existing quote without the new data attributes', () => {
		const html = toHTML(
			schema.nodes.blockquote.create({}, schema.nodes.paragraph.create()),
			schema,
		);

		expect(html).toEqual('<blockquote><p></p></blockquote>');
	});

	it('serializes the new attributes as data attributes', () => {
		const html = toHTML(
			schema.nodes.blockquote.create(
				{
					style: 'illustrative',
					backgroundColor: '#FFEDEB',
					markStyle: 'playful',
					localId: 'quote-1',
				},
				schema.nodes.paragraph.create(),
			),
			schema,
		);

		expect(html).toEqual(
			'<blockquote data-background-color="#FFEDEB" data-local-id="quote-1" data-mark-style="playful" data-style="illustrative"><p></p></blockquote>',
		);
	});

	it('parses the new attributes back from HTML', () => {
		const quote = fromHTML(
			'<blockquote data-style="pull" data-background-color="#DCFFF1" data-mark-style="unfilled"><p>text</p></blockquote>',
			schema,
		).firstChild!;

		expect(quote.type.name).toBe('blockquote');
		expect(quote.attrs).toEqual({
			localId: expect.any(String),
			style: 'pull',
			backgroundColor: '#DCFFF1',
			markStyle: 'unfilled',
		});
	});

	it('ignores invalid quote attributes without losing the pasted content', () => {
		const quote = fromHTML(
			'<blockquote data-style="fancy" data-mark-style="bold" data-background-color="red"><p>text</p></blockquote>',
			schema,
		).firstChild;

		expect(quote?.type.name).toBe('blockquote');
		expect(quote?.textContent).toBe('text');
		expect(quote?.attrs).toEqual({
			localId: expect.any(String),
			style: null,
			markStyle: null,
			backgroundColor: null,
		});
	});

	it.each(['block', 'illustrative', 'pull'])(
		'keeps the %s style when the mark style is invalid',
		(style) => {
			const quote = fromHTML(
				`<blockquote data-style="${style}" data-mark-style="bold"><p>text</p></blockquote>`,
				schema,
			).firstChild;

			expect(quote?.attrs).toMatchObject({ style, markStyle: null });
		},
	);

	it.each(['#abc', '#12345678', '123456', '#12G456'])(
		'ignores an invalid backgroundColor %s but keeps valid quote settings',
		(backgroundColor) => {
			const quote = fromHTML(
				`<blockquote data-style="pull" data-mark-style="playful" data-background-color="${backgroundColor}"><p>text</p></blockquote>`,
				schema,
			).firstChild;

			expect(quote?.attrs).toMatchObject({
				style: 'pull',
				markStyle: 'playful',
				backgroundColor: null,
			});
		},
	);

	it('ignores an invalid quote style but keeps the other attributes', () => {
		const quote = fromHTML(
			'<blockquote data-style="fancy" data-mark-style="classic" data-background-color="#aB12cd"><p>text</p></blockquote>',
			schema,
		).firstChild;

		expect(quote?.attrs).toMatchObject({
			style: null,
			markStyle: 'classic',
			backgroundColor: '#aB12cd',
		});
	});

	it('leaves the attributes null when they are missing', () => {
		const quote = fromHTML('<blockquote><p>text</p></blockquote>', schema).firstChild!;

		expect(quote.attrs).toEqual({
			localId: expect.any(String),
			style: null,
			backgroundColor: null,
			markStyle: null,
		});
	});

	it('generates a new localId on parse instead of copying the pasted one', () => {
		const quote = fromHTML(
			'<blockquote data-local-id="original"><p>text</p></blockquote>',
			schema,
		).firstChild!;

		expect(quote.attrs.localId).toEqual(expect.any(String));
		expect(quote.attrs.localId).not.toBe('original');
	});

	it('keeps a heading inside the quote', () => {
		const quote = fromHTML('<blockquote><h3>text</h3></blockquote>', schema).firstChild!;

		expect(quote.type.name).toBe('blockquote');
		expect(quote.firstChild!.type.name).toBe('heading');
		expect(quote.firstChild!.attrs.level).toBe(3);
	});

	it('allows alignment and small text on quote children', () => {
		const alignment = schema.marks.alignment.create({ align: 'center' });
		const fontSize = schema.marks.fontSize.create({ fontSize: 'small' });
		const quote = schema.nodes.blockquote.create({ style: 'pull' }, [
			schema.nodes.heading.create({ level: 3 }, schema.text('Quote'), [alignment]),
			schema.nodes.paragraph.create({}, schema.text('Author'), [fontSize]),
		]);

		expect(() => quote.check()).not.toThrow();
	});
});
