import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { codeBlock } from '../../encoder/nodes/code-block';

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
