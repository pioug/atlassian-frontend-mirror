import { defaultSchema as schema, defaultSchema } from '@atlaskit/adf-schema/schema-default';
import { code_block, doc } from '@atlaskit/editor-test-helpers/doc-builder';

import { codeBlock } from '../../../../encoder/nodes/code-block';
import { adf2wiki, wiki2adf } from '../../_test-helpers';

describe('wiki code block encoding', () => {
	it('preserves the language and code text for a supported language', () => {
		const block = schema.node('codeBlock', { language: 'javascript' }, [
			schema.text('const picture = "!file!";'),
		]);

		expect(codeBlock(block)).toBe('{code:javascript}const picture = "!file!";{code}');
	});

	it.each([null, 'unmapped-language'])('uses noformat for language %j', (language) => {
		const block = schema.node('codeBlock', { language }, [schema.text('one\ntwo')]);

		expect(codeBlock(block)).toBe('{noformat}one\ntwo{noformat}');
	});
});

describe('ADF round trip / code-block', () => {
	describe('ADF => WikiMarkup => ADF Round-trip - CodeBlock', () => {
		test('should convert codeblock node into code macro', () => {
			adf2wiki(doc(code_block({ language: 'javascript' })('const i = 0;'))(defaultSchema));
			adf2wiki(
				doc(
					code_block({ language: 'java' })(`package com.atlassian.confluence;
public class CamelCaseLikeClassName {
    private String sampleAttr;
    public static void main(String[] args){
        System.out.print("text");
    };
}`),
				)(defaultSchema),
			);
		});

		test('should convert code macro with language attr into codeblock', () => {
			wiki2adf(`{code:java}package com.atlassian.confluence;
public class CamelCaseLikeClassName {
    private String sampleAttr;
    public static void main(String[] args){
        System.out.print("text");
    };
}{code}`);
		});
	});
});
