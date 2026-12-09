import { defaultSchema } from '@atlaskit/adf-schema/schema-default';
import { blockquote, doc, li, p, ul } from '@atlaskit/editor-test-helpers/doc-builder';

import { WikiMarkupTransformer } from '../../../../index';
import { checkParseEncodeRoundTrips } from '../../_test-helpers';

describe('wiki code and quote macros', () => {
	const transformer = new WikiMarkupTransformer();

	it('parses a quote macro as a blockquote with formatted content', () => {
		const block = transformer.parse('{quote}*Quoted*{quote}').firstChild;

		expect(block?.type.name).toBe('blockquote');
		expect(block?.firstChild?.firstChild?.text).toBe('Quoted');
		expect(block?.firstChild?.firstChild?.marks[0]?.type.name).toBe('strong');
	});
});

it('creates an empty paragraph inside a quote and keeps subsequent prose outside it', () => {
	const doc = new WikiMarkupTransformer().parse('{quote}{quote}\nAfter');

	expect(doc.firstChild?.type.name).toBe('blockquote');
	expect(doc.firstChild?.firstChild?.type.name).toBe('paragraph');
	expect(doc.firstChild?.firstChild?.childCount).toBe(0);
	expect(doc.lastChild?.textContent).toBe('After');
});

it.each([
	[1, 'HEADING', ['strong']],
	[2, 'Heading', ['em', 'strong']],
	[3, 'Heading', ['strong']],
	[4, 'Heading', ['strong', 'textColor']],
	[5, 'Heading', ['em', 'textColor']],
	[6, 'Heading', ['textColor']],
])('renders h%i as a styled paragraph inside a quote', (level, expectedText, expectedMarks) => {
	const doc = new WikiMarkupTransformer().parse(`{quote}\nh${level}. Heading\n{quote}`);
	const paragraph = doc.firstChild?.firstChild;
	const text = paragraph?.firstChild;

	expect(paragraph?.type.name).toBe('paragraph');
	expect(text?.text).toBe(expectedText);
	expect(text?.marks.map((mark) => mark.type.name).sort()).toStrictEqual(expectedMarks);
});

it('lifts a rule out of a quote and keeps both quoted sections', () => {
	const doc = new WikiMarkupTransformer().parse('{quote}\nBefore\n----\nAfter\n{quote}');

	expect(doc.childCount).toBe(3);
	expect(doc.child(0).type.name).toBe('blockquote');
	expect(doc.child(0).textContent).toBe('Before');
	expect(doc.child(1).type.name).toBe('rule');
	expect(doc.child(2).type.name).toBe('blockquote');
	expect(doc.child(2).textContent).toBe('After');
});

it('keeps a quoted heading’s code span free from additional heading marks', () => {
	const paragraph = new WikiMarkupTransformer().parse('{quote}\nh5. {{Command}}\n{quote}')
		.firstChild?.firstChild;

	expect(paragraph?.type.name).toBe('paragraph');
	expect(paragraph?.firstChild?.text).toBe('Command');
	expect(paragraph?.firstChild?.marks.map((mark) => mark.type.name)).toStrictEqual(['code']);
});

// Nodes

describe.skip('WikiMarkup Transformer', () => {
	describe('quote', () => {
		const WIKI_NOTATION = `{quote}
* item1
* item2
{quote}

The end`;

		checkParseEncodeRoundTrips(
			WIKI_NOTATION,
			defaultSchema,
			WIKI_NOTATION,
			doc(blockquote(ul(li(p('item1')), li(p('item2'))), p('The end'))),
		);
	});
});
