import { defaultSchema as schema, defaultSchema } from '@atlaskit/adf-schema/schema-default';
import { doc, emoji as emojiNode, hardBreak, p } from '@atlaskit/editor-test-helpers/doc-builder';

import { WikiMarkupTransformer } from '../../../../index';
import { emoji, adfEmojiItems, wikiToAdfEmojiMapping } from '../../../../parser/tokenize/emoji';
import { checkParseEncodeRoundTrips } from '../../_test-helpers';

describe('wiki emoji tokenization', () => {
	it.each([
		[':)', '1f642'],
		[';)', '1f609'],
		['(y)', '1f44d'],
	])('creates an emoji node for %j before punctuation', (markup, id) => {
		const node = new WikiMarkupTransformer().parse(`${markup}!`).firstChild?.firstChild;

		expect(node?.type.name).toBe('emoji');
		expect(node?.attrs.id).toBe(id);
	});

	it('leaves a candidate literal when immediately followed by a word', () => {
		expect(emoji({ input: ':)later', position: 0, schema, context: {} })).toStrictEqual({
			type: 'text',
			text: ':',
			length: 1,
		});
	});
});

describe('Jira round trip / emoji', () => {
	// Nodes

	const findEmojiConfig = (markup: string) => {
		const emojiId = wikiToAdfEmojiMapping[markup];
		const emojiConfig = emojiId ? adfEmojiItems[emojiId] : undefined;
		if (emojiConfig === undefined) {
			throw new TypeError('No emoji found!');
		}
		return emojiConfig;
	};

	describe('WikiMarkup Transformer', () => {
		describe('standard emojis', () => {
			const WIKI_NOTATION = `just an smiley face :) and another one :-( and finally :D`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(
					p(
						'just an smiley face ',
						emojiNode(findEmojiConfig(':)'))(),
						' and another one ',
						emojiNode(findEmojiConfig(':-('))(),
						' and finally ',
						emojiNode(findEmojiConfig(':D'))(),
					),
				),
			);
		});

		describe('standard emojis multiline', () => {
			const WIKI_NOTATION = `some smiley faces here:\n:-)\n:-(\n:)\n;-)\n:D\n:P\n:p`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(
					p(
						'some smiley faces here:',
						hardBreak(),
						emojiNode(findEmojiConfig(':-)'))(),
						hardBreak(),
						emojiNode(findEmojiConfig(':-('))(),
						hardBreak(),
						emojiNode(findEmojiConfig(':)'))(),
						hardBreak(),
						emojiNode(findEmojiConfig(';-)'))(),
						hardBreak(),
						emojiNode(findEmojiConfig(':D'))(),
						hardBreak(),
						emojiNode(findEmojiConfig(':P'))(),
						hardBreak(),
						emojiNode(findEmojiConfig(':p'))(),
					),
				),
			);
		});

		describe('warning emoji', () => {
			const WIKI_NOTATION = `(!) Warning(!)`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(
					p(emojiNode(findEmojiConfig('(!)'))(), ' Warning', emojiNode(findEmojiConfig('(!)'))()),
				),
			);
		});

		describe('info emoji', () => {
			const WIKI_NOTATION = `(i) &nbsp;`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(p(emojiNode(findEmojiConfig('(i)'))(), ' &nbsp;')),
			);
		});

		describe('non emoji double quotes', () => {
			const WIKI_NOTATION = `(")`;

			checkParseEncodeRoundTrips(WIKI_NOTATION, defaultSchema, WIKI_NOTATION, doc(p('(")')));
		});

		describe('non emoji single quotes', () => {
			const WIKI_NOTATION = `(')`;

			checkParseEncodeRoundTrips(WIKI_NOTATION, defaultSchema, WIKI_NOTATION, doc(p("(')")));
		});

		// Ignored via go/ees007
		// eslint-disable-next-line @atlaskit/editor/enforce-todo-comment-format
		// @TODO Defect - not escaping this
		describe.skip('non emoji escaped bracket', () => {
			const WIKI_NOTATION = `\\(-)`;

			checkParseEncodeRoundTrips(WIKI_NOTATION, defaultSchema, WIKI_NOTATION, doc(p('&#40;-)')));
		});
	});
});
