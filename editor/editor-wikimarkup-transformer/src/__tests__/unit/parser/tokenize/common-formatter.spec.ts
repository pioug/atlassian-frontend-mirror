import { defaultSchema } from '@atlaskit/adf-schema/schema-default';
import {
	a as link,
	blockquote,
	code,
	doc,
	em,
	emoji,
	p,
	strike,
	strong,
	subsup,
	underline,
} from '@atlaskit/editor-test-helpers/doc-builder';

import { WikiMarkupTransformer } from '../../../../index';
import { checkParseEncodeRoundTrips } from '../../_test-helpers';

it('keeps both sides literal when a strong span crosses a newline', () => {
	const paragraph = new WikiMarkupTransformer().parse('*before\nafter*').firstChild;

	expect(paragraph?.toJSON()).toMatchObject({
		content: [
			{ type: 'text', text: '*before' },
			{ type: 'hardBreak' },
			{ type: 'text', text: 'after*' },
		],
	});
	expect(paragraph?.firstChild?.marks).toHaveLength(0);
	expect(paragraph?.lastChild?.marks).toHaveLength(0);
});

it('parses formatting between nonbreaking spaces in the middle of text', () => {
	const node = new WikiMarkupTransformer().parse('Before\u00a0*bold*\u00a0after').firstChild;

	expect(node?.toJSON()).toMatchObject({
		content: [
			{ text: 'Before\u00a0' },
			{ text: 'bold', marks: [{ type: 'strong' }] },
			{ text: '\u00a0after' },
		],
	});
});

it('keeps a literal asterisk inside a strong span', () => {
	const text = new WikiMarkupTransformer().parse(String.raw`*1 \* 2*`).firstChild?.firstChild;

	expect(text?.text).toBe('1 * 2');
	expect(text?.marks.map((mark) => mark.type.name)).toStrictEqual(['strong']);
});

it('does not use a dash inside a link as the end of a strike span', () => {
	const paragraph = new WikiMarkupTransformer().parse(
		'-open [guide|https://example.com/team-docs] now-',
	).firstChild;
	const label = paragraph?.child(1);

	expect(paragraph?.textContent).toBe('open guide now');
	expect(label?.text).toBe('guide');
	expect(label?.marks.find((mark) => mark.type.name === 'link')?.attrs.href).toBe(
		'https://example.com/team-docs',
	);
	expect(label?.marks.some((mark) => mark.type.name === 'strike')).toBe(true);
});

it('keeps a color macro inside emphasis and applies both marks to its text', () => {
	const paragraph = new WikiMarkupTransformer().parse(
		'_Read {color:red}this{color} now_',
	).firstChild;
	const colored = paragraph?.child(1);

	expect(paragraph?.textContent).toBe('Read this now');
	expect(colored?.text).toBe('this');
	expect(colored?.marks.map((mark) => mark.type.name).sort()).toStrictEqual(['em', 'textColor']);
});

it('retains the code block between text with unmatched strong delimiters', () => {
	const doc = new WikiMarkupTransformer().parse('*Before {code:java}value{code} after*');

	expect(doc.childCount).toBe(3);
	expect(doc.firstChild?.textContent).toContain('*Before');
	expect(doc.child(1).type.name).toBe('codeBlock');
	expect(doc.child(1).textContent).toBe('value');
	expect(doc.lastChild?.textContent).toContain('after*');
});

it('keeps an internal asterisk that is followed by a letter', () => {
	const text = new WikiMarkupTransformer().parse('*alpha*beta*').firstChild?.firstChild;

	expect(text?.text).toBe('alpha*beta');
	expect(text?.marks.map((mark) => mark.type.name)).toStrictEqual(['strong']);
});

it('keeps an inline code span inside an emphasized sentence', () => {
	const paragraph = new WikiMarkupTransformer().parse('_Press {{Enter}} now_').firstChild;
	const code = paragraph?.child(1);

	expect(paragraph?.textContent).toBe('Press Enter now');
	expect(code?.text).toBe('Enter');
	expect(code?.marks.some((mark) => mark.type.name === 'code')).toBe(true);
	expect(paragraph?.lastChild?.marks.some((mark) => mark.type.name === 'em')).toBe(true);
});

it('retains an unmatched bracket in a strong span', () => {
	const node = new WikiMarkupTransformer().parse('*Look [here*').firstChild?.firstChild;

	expect(node?.text).toBe('Look [here');
	expect(node?.marks.map((mark) => mark.type.name)).toStrictEqual(['strong']);
});

describe('wiki delimiter formatting', () => {
	const transformer = new WikiMarkupTransformer();

	it.each([
		['*strong*', 'strong', 'strong'],
		['_emphasis_', 'emphasis', 'em'],
		['-removed-', 'removed', 'strike'],
		['+added+', 'added', 'underline'],
	])('parses the balanced delimiters in %j', (markup, text, markType) => {
		const node = transformer.parse(markup).firstChild?.firstChild;

		expect(node?.text).toBe(text);
		expect(node?.marks.map((mark) => mark.type.name)).toStrictEqual([markType]);
	});

	it.each(['*unclosed', 'word_inner_text', 'one+two+three'])(
		'keeps unbalanced or embedded delimiters literal in %j',
		(markup) => {
			expect(transformer.parse(markup).textContent).toBe(markup);
		},
	);
});

describe('Jira round trip / marks', () => {
	// Nodes

	describe.skip('WikiMarkup Transformer', () => {
		describe('strong', () => {
			let WIKI_NOTATION = `*strong text*`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(p(strong('strong text'))),
			);

			WIKI_NOTATION = `text *strong text* text`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(p('text ', strong('strong text'), ' text')),
			);

			WIKI_NOTATION = `text *strong * text* text`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(p('text ', strong('strong * text'), ' text')),
			);

			WIKI_NOTATION = `well, both *space* and *page* words are in bold!`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(p('well, both ', strong('space'), ' and ', strong('page'), ' words are in bold!')),
			);

			WIKI_NOTATION = `**`;

			checkParseEncodeRoundTrips(WIKI_NOTATION, defaultSchema, WIKI_NOTATION, doc(p('**')));

			WIKI_NOTATION = `just a bold text here *x*`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(p('just a bold text here ', strong('x'))),
			);

			WIKI_NOTATION = `item1 *or* item2`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(p('item1 ', strong('or'), ' item2')),
			);

			WIKI_NOTATION = `a bold letter *x* followed by *more bold text*`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(p('a bold letter ', strong('x'), ' followed by ', strong('more bold text'))),
			);

			WIKI_NOTATION = `a bold letter {*}x{*} followed by *more bold text*`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(p('a bold letter ', strong('x'), ' followed by ', strong('more bold text'))),
			);

			WIKI_NOTATION = `word{*}containingbold* *more{*}bold even{*}more{*}bold`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(
					p(
						'word',
						strong('containingbold'),
						' ',
						strong('more'),
						'bold even',
						strong('more'),
						'bold',
					),
				),
			);

			WIKI_NOTATION = `bold to endof{*}line{*}`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(p('bold to endof', strong('line'))),
			);

			WIKI_NOTATION = `*This should be strong*:-) This should not be strong`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(
					p(
						strong('This should be strong'),
						emoji({ shortName: ':slight_smile:' })(),
						' This should not be strong',
					),
				),
			);

			WIKI_NOTATION = `*This should be strong*&nbsp; This should not be strong`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(p(strong('This should be strong'), '&nbsp; This should not be strong')),
			);

			WIKI_NOTATION = `I'd *REALLY LIKE TO EMPHASISE THIS*\\\\!`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(p(`I'd `, strong('REALLY LIKE TO EMPHASISE THIS'), '&#33;')),
			);

			WIKI_NOTATION = `*This should be strong*[http://www.google.com] This should not be strong`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(
					p(
						strong('This should be strong'),
						link({ href: 'http://www.google.com' })('http://www.google.com'),
					),
					' This should not be strong',
				),
			);
		});

		describe('em', () => {
			let WIKI_NOTATION = `_emphasis text_`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(p(em('emphasis text'))),
			);

			WIKI_NOTATION = `item1 _or_ item2`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(p('item1 ', em('or'), ' item2')),
			);

			WIKI_NOTATION = `_italic_ text`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(p(em('italic text'))),
			);

			WIKI_NOTATION = `text as _italic_`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(p('tet as ', em('italic'))),
			);
		});

		// Ignored via go/ees007
		// eslint-disable-next-line @atlaskit/editor/enforce-todo-comment-format
		// @TODO We don't have a node for this, using blockquote. Confirm with JIRA
		describe('citation', () => {
			let WIKI_NOTATION = `??citation text??`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(blockquote(p('citation text'))),
			);

			WIKI_NOTATION = `English??`;

			checkParseEncodeRoundTrips(WIKI_NOTATION, defaultSchema, WIKI_NOTATION, doc(p('English??')));
		});

		describe('strikethrough', () => {
			let WIKI_NOTATION = `-deleted text-`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(p(strike('deleted text'))),
			);

			WIKI_NOTATION = `-deleted text - continued-`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(p(strike('deleted text - continued'))),
			);
		});

		describe('underline', () => {
			let WIKI_NOTATION = `+inserted text+`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(p(underline('inserted text'))),
			);

			WIKI_NOTATION = `+ non inserted text +`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(p('+ non inserted text +')),
			);

			WIKI_NOTATION = `+ non inserted text+`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(p('+ non inserted text+')),
			);

			WIKI_NOTATION = `+non inserted text +`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(p('+non inserted text +')),
			);
		});

		describe('superscript', () => {
			let WIKI_NOTATION = `^superscript text^`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(p(subsup({ type: 'sup' })('superscript text'))),
			);

			WIKI_NOTATION = `some ^superscript texts^ here`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(p('some ', subsup({ type: 'sup' })('superscript texts')), ' here'),
			);

			WIKI_NOTATION = `'19^th^ February'`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(p(`'19`, subsup({ type: 'sup' })('th')), ` February'`),
			);
		});

		describe('subscript', () => {
			let WIKI_NOTATION = `~subscript text~`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(p(subsup({ type: 'sub' })('subscript text'))),
			);

			WIKI_NOTATION = `some ~subscript texts~ here`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(p('some ', subsup({ type: 'sup' })('subscript texts')), ' here'),
			);
		});

		describe('monospaced', () => {
			const WIKI_NOTATION = `{{monospaced text}}`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(p(code('monospaced text'))),
			);
		});
	});
});
