import { defaultSchema } from '@atlaskit/adf-schema/schema-default';
import { blockquote, doc, p } from '@atlaskit/editor-test-helpers/doc-builder';

import { WikiMarkupTransformer } from '../../../../index';
import { checkParseEncodeRoundTrips } from '../../_test-helpers';

describe('wiki heading, quote, and rule tokens', () => {
	const parse = (input: string) => new WikiMarkupTransformer().parse(input);

	it('parses the one-line blockquote alias', () => {
		const doc = parse('bq. A quote');

		expect(doc.firstChild?.type.name).toBe('blockquote');
		expect(doc.firstChild?.textContent.trim()).toBe('A quote');
	});
});

describe('Jira round trip / blockquote', () => {
	// Nodes

	describe('WikiMarkup Transformer', () => {
		describe('blockquote', () => {
			const WIKI_NOTATION = `bq. some texts here`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(blockquote(p('some texts here'))),
			);
		});
	});
});
