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
		if (emojiId) {
			return adfEmojiItems[emojiId];
		}
		throw new TypeError('No emoji found!');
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
						// @ts-expect-error TS2345 (FUN-1770 migration; preserve existing behavior)
						emojiNode(findEmojiConfig(':)'))(),
						' and another one ',
						// @ts-expect-error TS2345 (FUN-1770 migration; preserve existing behavior)
						emojiNode(findEmojiConfig(':-('))(),
						' and finally ',
						// @ts-expect-error TS2345 (FUN-1770 migration; preserve existing behavior)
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
						// @ts-expect-error TS2345 (FUN-1770 migration; preserve existing behavior)
						emojiNode(findEmojiConfig(':-)'))(),
						hardBreak(),
						// @ts-expect-error TS2345 (FUN-1770 migration; preserve existing behavior)
						emojiNode(findEmojiConfig(':-('))(),
						hardBreak(),
						// @ts-expect-error TS2345 (FUN-1770 migration; preserve existing behavior)
						emojiNode(findEmojiConfig(':)'))(),
						hardBreak(),
						// @ts-expect-error TS2345 (FUN-1770 migration; preserve existing behavior)
						emojiNode(findEmojiConfig(';-)'))(),
						hardBreak(),
						// @ts-expect-error TS2345 (FUN-1770 migration; preserve existing behavior)
						emojiNode(findEmojiConfig(':D'))(),
						hardBreak(),
						// @ts-expect-error TS2345 (FUN-1770 migration; preserve existing behavior)
						emojiNode(findEmojiConfig(':P'))(),
						hardBreak(),
						// @ts-expect-error TS2345 (FUN-1770 migration; preserve existing behavior)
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
					// @ts-expect-error TS2345 (FUN-1770 migration; preserve existing behavior)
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
				// @ts-expect-error TS2345 (FUN-1770 migration; preserve existing behavior)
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
