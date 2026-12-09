import { defaultSchema } from '@atlaskit/adf-schema/schema-default';
import {
	doc,
	h3,
	hardBreak,
	p,
	panel,
	strong,
	underline,
} from '@atlaskit/editor-test-helpers/doc-builder';

import { WikiMarkupTransformer } from '../../../../index';
import { checkParseEncodeRoundTrips } from '../../_test-helpers';

describe('wiki color attributes', () => {
	it('creates a typed panel through the public parser', () => {
		const node = new WikiMarkupTransformer().parse(
			'{panel:bgColor=rgb(255, 250, 230)}Details{panel}',
		).firstChild;

		expect(node?.type.name).toBe('panel');
		expect(node?.attrs.panelType).toBe('warning');
		expect(node?.textContent).toBe('Details');
	});
});

it.each(['{panel}{panel}', '{panel}\n\n{panel}'])(
	'creates an editable paragraph for %s',
	(wiki) => {
		const panel = new WikiMarkupTransformer().parse(wiki).firstChild;

		expect(panel?.type.name).toBe('panel');
		expect(panel?.childCount).toBe(1);
		expect(panel?.firstChild?.type.name).toBe('paragraph');
		expect(panel?.firstChild?.childCount).toBe(0);
	},
);

it('splits a panel around a code block and preserves both panel sections', () => {
	const wiki = '{panel:bgColor=#ffebe6}\nBefore\n{code:java}value{code}\nAfter\n{panel}';
	const doc = new WikiMarkupTransformer().parse(wiki);

	expect(doc.childCount).toBe(3);
	expect(doc.child(0).attrs.panelType).toBe('error');
	expect(doc.child(0).textContent).toBe('Before');
	expect(doc.child(1).type.name).toBe('codeBlock');
	expect(doc.child(1).textContent).toBe('value');
	expect(doc.child(2).attrs.panelType).toBe('error');
	expect(doc.child(2).textContent).toBe('After');
});

it('keeps the title and the body in a panel styled with unprefixed hex', () => {
	const panel = new WikiMarkupTransformer().parse(
		'{panel:bgColor=ffebe6|title=Notes}Body{panel}',
	).firstChild;

	expect(panel?.attrs.panelType).toBe('error');
	expect(panel?.firstChild?.toJSON()).toMatchObject({
		type: 'paragraph',
		content: [{ text: 'Notes', marks: [{ type: 'strong' }] }],
	});
	expect(panel?.lastChild?.textContent).toBe('Body');
});

// Nodes

describe.skip('WikiMarkup Transformer', () => {
	describe('panel with bold mark', () => {
		const WIKI_NOTATION = `{panel}Some *bold* code here{panel}`;

		checkParseEncodeRoundTrips(
			WIKI_NOTATION,
			defaultSchema,
			WIKI_NOTATION,
			doc(panel({})(p('Some ', strong('bold'), ' code here'))),
		);
	});

	// Ignored via go/ees007
	// eslint-disable-next-line @atlaskit/editor/enforce-todo-comment-format
	// @TODO Title not supported. Confirm with JIRA
	describe('panel with title', () => {
		const WIKI_NOTATION = `{panel:title=Hello}Just a hello world here{panel}`;

		checkParseEncodeRoundTrips(
			WIKI_NOTATION,
			defaultSchema,
			WIKI_NOTATION,
			doc(panel({})(p('Just a hello world here'))),
		);
	});

	// Ignored via go/ees007
	// eslint-disable-next-line @atlaskit/editor/enforce-todo-comment-format
	// @TODO Styles not supported. Confirm with JIRA
	describe('panel with styles and underline mark', () => {
		const WIKI_NOTATION = `{panel:borderStyle=dashed|borderColor=blue}some +block+ here{panel}`;

		checkParseEncodeRoundTrips(
			WIKI_NOTATION,
			defaultSchema,
			WIKI_NOTATION,
			doc(panel({})(p('some ', underline('block'), ' here'))),
		);
	});

	// Ignored via go/ees007
	// eslint-disable-next-line @atlaskit/editor/enforce-todo-comment-format
	// @TODO Styles not supported. Confirm with JIRA (convert red to 'error' panel?)
	// Ignored via go/ees005
	// eslint-disable-next-line jest/no-identical-title
	describe('panel with styles and underline mark', () => {
		const WIKI_NOTATION = `{panel:bgColor=red}this panel has only background color{panel}`;

		checkParseEncodeRoundTrips(
			WIKI_NOTATION,
			defaultSchema,
			WIKI_NOTATION,
			doc(panel({})(p('this panel has only background color'))),
		);
	});

	// Ignored via go/ees007
	// eslint-disable-next-line @atlaskit/editor/enforce-todo-comment-format
	// @TODO Styles not supported. Confirm with JIRA
	describe('panel with styles and bold mark', () => {
		const WIKI_NOTATION = `{panel:title=My Title|borderStyle=dashed|borderColor=#ccc|bgColor=#FFFFCE|titleBGColor=#F7D6C1}a block of text surrounded with a *panel*{panel}`;

		checkParseEncodeRoundTrips(
			WIKI_NOTATION,
			defaultSchema,
			WIKI_NOTATION,
			doc(panel({})(p('a block of text surrounded with a ', strong('panel')))),
		);
	});

	// Ignored via go/ees007
	// eslint-disable-next-line @atlaskit/editor/enforce-todo-comment-format
	// @TODO Title not supported. Confirm with JIRA
	describe('panel with title and list-like text', () => {
		const WIKI_NOTATION = `{panel:title=Technical Question 1}
Some explanations here:

1a. step one
1b. step two
1c. step three
1d. step four
{panel}
h3. Response To Technical Question 1`;

		checkParseEncodeRoundTrips(
			WIKI_NOTATION,
			defaultSchema,
			WIKI_NOTATION,
			doc(
				panel({})(
					p('Some explanations here:'),
					p(
						'1a. step one',
						hardBreak(),
						'1b. step two',
						hardBreak(),
						'1c. step three',
						hardBreak(),
						'1d. step four',
					),
				),
				h3('Response To Technical Question 1'),
			),
		);
	});

	// Ignored via go/ees007
	// eslint-disable-next-line @atlaskit/editor/enforce-todo-comment-format
	// @TODO Title not supported. Confirm with JIRA
	describe('panel with emoji in title', () => {
		const WIKI_NOTATION = `{panel:title=(!) I like cheese}Some *bold* code here{panel}`;

		checkParseEncodeRoundTrips(
			WIKI_NOTATION,
			defaultSchema,
			WIKI_NOTATION,
			doc(panel({})(p('Some ', strong('bold'), ' code here'))),
		);
	});
});
