import { defaultSchema as schema, defaultSchema } from '@atlaskit/adf-schema/schema-default';
import { doc, hr, p, strong } from '@atlaskit/editor-test-helpers/doc-builder';

import { WikiMarkupTransformer } from '../../../index';
import { parseString } from '../../../parser/text';
import { TokenType } from '../../../parser/tokenize/index';
import { checkParseEncodeRoundTrips } from '../_test-helpers';

describe('wiki text parsing', () => {
	it('retains ignored formatting tokens as literal text', () => {
		const formatted = new WikiMarkupTransformer(schema).parse('*literal*');

		expect(formatted.firstChild?.firstChild?.marks.map((mark) => mark.type.name)).toEqual([
			'strong',
		]);

		const nodes = parseString({
			input: '*literal*',
			schema,
			ignoreTokenTypes: [TokenType.STRONG],
			context: {},
		});

		expect(nodes.map((node) => node.textContent).join('')).toBe('*literal*');
		expect(nodes.every((node) => node.marks.length === 0)).toBe(true);
	});
});

describe('Jira round trip / lines', () => {
	// Nodes

	describe.skip('WikiMarkup Transformer', () => {
		describe('multiline', () => {
			const WIKI_NOTATION = `the first line
and the second one
finally the third!`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(p('the first line'), p('and the second one'), p('finally the third!')),
			);
		});

		describe('line terminator', () => {
			const WIKI_NOTATION = `the first line\\n   and the second one`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(p('the first line'), p('and the second one')),
			);
		});

		describe('line terminators with invisible whitespace', () => {
			const WIKI_NOTATION = `the first line\\n   second\\n   \\nand the third`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(p('the first line'), p('   second'), p(''), p('and the third')),
			);
		});

		describe('bolded multiline', () => {
			const WIKI_NOTATION = `the first line\\n*bold line* here`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(p('the first line'), p(strong('bold line'), 'here')),
			);
		});

		describe('dashes', () => {
			let WIKI_NOTATION = `-------`;

			checkParseEncodeRoundTrips(WIKI_NOTATION, defaultSchema, WIKI_NOTATION, doc(p('-------')));

			WIKI_NOTATION = 'a-----';

			checkParseEncodeRoundTrips(WIKI_NOTATION, defaultSchema, WIKI_NOTATION, doc(p('a-----')));

			WIKI_NOTATION = 'a ----- bb';

			checkParseEncodeRoundTrips(WIKI_NOTATION, defaultSchema, WIKI_NOTATION, doc(p('a ----- bb')));

			WIKI_NOTATION = 'a -----bb';

			checkParseEncodeRoundTrips(WIKI_NOTATION, defaultSchema, WIKI_NOTATION, doc(p('a -----bb')));

			WIKI_NOTATION = 'a ----bb';

			checkParseEncodeRoundTrips(WIKI_NOTATION, defaultSchema, WIKI_NOTATION, doc(p('a ----bb')));

			WIKI_NOTATION = '----';

			checkParseEncodeRoundTrips(WIKI_NOTATION, defaultSchema, WIKI_NOTATION, doc(hr()));

			WIKI_NOTATION = '-----';

			checkParseEncodeRoundTrips(WIKI_NOTATION, defaultSchema, WIKI_NOTATION, doc(hr()));
		});

		describe('line breaks', () => {
			const WIKI_NOTATION = `the first line\\n\\
\\\\\\\\\\n\\
\\\\\\\\\\n\\
\\\\\\\\\\n\\
\\\\\\\\\\n\\
\\\\\\\\\\n\\
and the second one\\n\\
\\\\\\\\\\n\\
\\\\\\\\\\n\\
\\\\\\\\\\n\\
finally the third!`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(
					p(
						'the first line',
						hr(),
						hr(),
						hr(),
						hr(),
						hr(),
						'and the second one',
						hr(),
						hr(),
						hr(),
						'finally the third!',
					),
				),
			);
		});
	});
});
