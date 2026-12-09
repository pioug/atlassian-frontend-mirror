import { defaultSchema } from '@atlaskit/adf-schema/schema-default';
import { doc, p, textColor } from '@atlaskit/editor-test-helpers/doc-builder';

import { commonMacro } from '../../../../parser/tokenize/common-macro';
import { checkParseEncodeRoundTrips } from '../../_test-helpers';

describe('Jira round trip / macros/text', () => {
	// Nodes

	describe.skip('WikiMarkup Transformer', () => {
		describe('misc escaped and non-macros that should not resolve to anything', () => {
			let WIKI_NOTATION = `{$hello}`;

			checkParseEncodeRoundTrips(WIKI_NOTATION, defaultSchema, WIKI_NOTATION, doc(p('{$hello}')));

			WIKI_NOTATION = `\\\\{hello\\\\}`;

			checkParseEncodeRoundTrips(WIKI_NOTATION, defaultSchema, WIKI_NOTATION, doc(p('{hello}')));

			WIKI_NOTATION = `{color:red}Highlighting a \\\\{color} macro.{color}`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(p(textColor({ color: '#FF0000' })('Highlighting a {color} macro.'))),
			);
		});
	});
});

describe('Jira round trip / macros/tpl', () => {
	// Nodes

	describe.skip('WikiMarkup Transformer', () => {
		describe('', () => {
			const WIKI_NOTATION = ``;

			checkParseEncodeRoundTrips(WIKI_NOTATION, defaultSchema, WIKI_NOTATION, doc());
		});
	});
});

it('passes raw attributes and paired content to the macro processor', () => {
	const input = '{demo:title=Notes}Body{demo} after';
	const length = input.indexOf(' after');
	const context = { defaults: { media: { height: 100, width: 200 } } };
	const result = { type: 'text' as const, text: 'Body', length };
	const rawContentProcessor = jest.fn().mockReturnValue(result);

	expect(
		commonMacro(input, defaultSchema, {
			context,
			keyword: 'demo',
			paired: true,
			rawContentProcessor,
		}),
	).toEqual(result);
	expect(rawContentProcessor).toHaveBeenCalledWith(
		'title=Notes',
		'Body',
		length,
		defaultSchema,
		context,
	);
});

it('consumes only the opener when a paired macro lacks a closing delimiter', () => {
	const rawContentProcessor = jest.fn().mockReturnValue({ type: 'text', text: '', length: 6 });

	commonMacro('{demo}body', defaultSchema, {
		context: {},
		keyword: 'demo',
		paired: true,
		rawContentProcessor,
	});

	expect(rawContentProcessor).toHaveBeenCalledWith(undefined, '', 6, defaultSchema, {});
});

it('returns a literal token for an unrelated opener', () => {
	const rawContentProcessor = jest.fn();

	expect(
		commonMacro('{other}', defaultSchema, {
			context: {},
			keyword: 'demo',
			paired: false,
			rawContentProcessor,
		}),
	).toEqual({ type: 'text', text: '{', length: 1 });
	expect(rawContentProcessor).not.toHaveBeenCalled();
});
