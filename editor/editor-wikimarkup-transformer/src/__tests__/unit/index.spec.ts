import { defaultSchema as schema, defaultSchema } from '@atlaskit/adf-schema/schema-default';
import { JSONTransformer } from '@atlaskit/editor-json-transformer/JSONTransformer-2';
import type { JSONDocNode } from '@atlaskit/editor-json-transformer/types';
import type { Node as PMNode } from '@atlaskit/editor-prosemirror/model';
import {
	code_block,
	doc,
	blockquote,
	code,
	em,
	emoji,
	h1,
	h2,
	h3,
	h4,
	h5,
	h6,
	li,
	ol,
	p,
	panel,
	strike,
	strong,
	table,
	td,
	th,
	tr,
	ul,
	underline,
} from '@atlaskit/editor-test-helpers/doc-builder';

import { WikiMarkupTransformer } from '../../index';
import type { Context } from '../../interfaces';
import { adf2wiki, wiki2adf, checkParseEncodeRoundTrips } from './_test-helpers';

const transformer = new JSONTransformer();
const toJSON = (node: PMNode) => transformer.encode(node);

describe('WikiMarkup Transformer', () => {
	describe('encode', () => {
		const standardEmptyAdf: JSONDocNode = {
			type: 'doc',
			version: 1,
			content: [],
		};

		it('should create a standard empty adf for empty WikiMarkup', () => {
			const wikiMarkupTransformer = new WikiMarkupTransformer();

			expect(toJSON(wikiMarkupTransformer.parse(''))).toEqual(standardEmptyAdf);
		});
	});
});

describe('WikiMarkupTransformer document boundaries', () => {
	const transformer = new WikiMarkupTransformer();

	it('removes NUL characters before matching heading syntax', () => {
		const doc = transformer.parse('h\u00002. First\u0000 heading');

		expect(doc.firstChild?.type.name).toBe('heading');
		expect(doc.firstChild?.attrs.level).toBe(2);
		expect(doc.textContent).toBe('First heading');
	});

	it('removes NUL characters while preserving other characters in a document', () => {
		const paragraph = schema.node('paragraph', null, [schema.text('a\u0000b\u0000c')]);

		expect(transformer.encode(paragraph)).toBe('abc');
	});

	it('applies mention conversion case-insensitively at the public boundary', () => {
		const context: Context = { conversion: { mentionConversion: { CaSe: 'account-id' } } };
		const mention = transformer.parse('[~CASE]', context).firstChild?.firstChild;

		expect(mention?.type.name).toBe('mention');
		expect(mention?.attrs.id).toBe('account-id');
	});
});

describe('ADF round trip / macros', () => {
	describe('ADF => WikiMarkup => ADF - Macros', () => {
		test('should convert code block node with no language attr into noformat macro', () => {
			adf2wiki(
				doc(
					code_block({})(`package com.atlassian.confluence;
public class CamelCaseLikeClassName {
    private String sampleAttr;
    public static void main(String[] args){
        System.out.print("text");
    };
}`),
				)(defaultSchema),
			);
		});

		test('should convert noformat macro into code block and back', () => {
			wiki2adf(`{noformat}package com.atlassian.confluence;
public class CamelCaseLikeClassName {
    private String sampleAttr;
    public static void main(String[] args){
        System.out.print("text");
    };
}{noformat}`);
		});
	});
});

describe('Jira round trip / mixed', () => {
	// Nodes

	describe.skip('WikiMarkup Transformer', () => {
		describe('mixed headings, lists, and tables', () => {
			const WIKI_NOTATION = `h1. Heading
h2. Smaller heading
h3. Even smaller heading
h4. and smaller still heading
h5. almost smallest heading
h6. smallest heading

|simple|table

# numbered
# bullets
* normal
* bullets

bq. with some block quoted text

and *bold*, -strike- and _emphasised_ text.

||column||headings||
|table|with|
|cells|and|
|more|cells|`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(
					h1('Heading'),
					h2('Smaller heading'),
					h3('Even smaller heading'),
					h4('and smaller still heading'),
					h5('almost smallest heading'),
					h6('smallest heading'),
					table()(tr(td({})(p('simple')), td({})(p('table')))),
					ol()(li(p('numbered')), li(p('bullets'))),
					ul(li(p('normal')), li(p('bullets'))),
					blockquote(p('with some block quoted text')),
					p('and ', strong('bold'), ' ', strike('strike'), ' and ', em('emphasised'), ' text.'),
					table()(
						tr(th({})(p('column')), th({})(p('headings'))),
						tr(
							td({})(p('table')),
							td({})(p('with')),
							td({})(p('cells')),
							td({})(p('and')),
							td({})(p('more')),
							td({})(p('cells')),
						),
					),
				),
			);
		});

		describe('mixed marks', () => {
			let WIKI_NOTATION = `This is definitely another page
*bold*
_italic*nonbold*foo_
*-strike-*
+under+
foo
bar
baz`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(
					p('This is definitely another page'),
					p(strong('bold')),
					p(em('italic*nonbold*foo')),
					p(strong(strike('strike'))),
					p(underline('under')),
					p('foo'),
					p('bar'),
					p('baz'),
				),
			);

			WIKI_NOTATION = `{{What}} {{is}} {{wrong}} {{with}} {{this}}?
*Anything* *wrong* *with* *this*?
_How_ _about_ _this_?
{{Or}} _how_ *about* {{combinations}}?`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(
					p(
						code('What'),
						' ',
						code('is'),
						' ',
						code('wrong'),
						' ',
						code('with'),
						' ',
						code('this'),
						'?',
					),
					p(
						strong('Anything'),
						' ',
						strong('wrong'),
						' ',
						strong('with'),
						' ',
						strong('this'),
						'?',
					),
					p(em('How'), ' ', em('about'), ' ', em('this'), '?'),
					p(code('Or'), ' ', em('how'), ' ', strong('about'), ' ', code('combinations'), '?'),
				),
			);
		});

		// Ignored via go/ees007
		// eslint-disable-next-line @atlaskit/editor/enforce-todo-comment-format
		// @TODO We don't support bgColor for panels, confirm with JIRA
		// Ignored via go/ees007
		// eslint-disable-next-line @atlaskit/editor/enforce-todo-comment-format
		// @TODO We don't support code block within a panel - it will be pulled out to block level - confirm with JIRA
		describe('panel with mixed content', () => {
			const WIKI_NOTATION = `* ConfigTest
{panel:bgColor=white}
A config file here:
{code:xml}
<tests>
    <test>first test</test>
    <test>second test</test>
    <test>third test</test>
</tests>
{code}
end of the config file!
{panel}`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(
					ul(
						li(p('ConfigTest')),
						panel()(p('A config file here:')),
						code_block({})(
							`<tests>
    <test>first test</test>
    <test>second test</test>
    <test>third test</test>
</tests>`,
						),
						panel()(p('end of the config file!')),
					),
				),
			);
		});

		describe('mixed table notation with bangs', () => {
			const WIKI_NOTATION = `| (!) | Hello | (!) |`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(
					table()(
						tr(
							td({})(p(' ', emoji({ shortName: ':warning:' })(), ' ')),
							td({})(p(' Hello ')),
							td({})(p(' ', emoji({ shortName: ':warning:' })(), ' ')),
						),
					),
				),
			);
		});
	});
});
