import { code_block, doc, h2, hardBreak, hr, p } from '@atlaskit/editor-test-helpers/doc-builder';

import { MarkdownTransformer } from '../../index';

describe('Markdown block parsing', () => {
	const transformer = new MarkdownTransformer();

	it.each(['## Build notes', 'Build notes\n-----------'])('parses the heading in %j', (input) => {
		expect(transformer.parse(input)).toEqualDocument(doc(h2('Build notes')));
	});

	it('produces a hard break inside a paragraph and a separate horizontal rule', () => {
		expect(transformer.parse('First\\\nsecond\n\n---')).toEqualDocument(
			doc(p('First', hardBreak(), 'second'), hr()),
		);
	});

	it('keeps Markdown syntax literal in an indented code block', () => {
		expect(transformer.parse('    **literal**')).toEqualDocument(doc(code_block()('**literal**')));
	});
});
