import { defaultSchema } from '@atlaskit/adf-schema/schema-default';
import { a as link, doc, img, p } from '@atlaskit/editor-test-helpers/doc-builder';

import { WikiMarkupTransformer } from '../../../../index';
import { media as parseMedia } from '../../../../parser/tokenize/media';
import { checkParseEncodeRoundTrips } from '../../_test-helpers';

describe('Jira round trip / image', () => {
	// Nodes

	describe.skip('WikiMarkup Transformer', () => {
		describe('image macro', () => {
			const WIKI_NOTATION = `!http://www.atlassian.com/images/test.jpg!`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(p(img({ src: 'http://www.atlassian.com/images/test.jpg' })())),
			);
		});

		describe('image macro with underscores', () => {
			const WIKI_NOTATION = `!http://www.atlassian.com/images/test_thisstyle_too.jpg!`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(
					p(
						img({
							src: 'http://www.atlassian.com/images/test_thisstyle_too.jpg',
						})(),
					),
				),
			);
		});

		// Ignored via go/ees007
		// eslint-disable-next-line @atlaskit/editor/enforce-todo-comment-format
		// @TODO Should this be a media element? Migration issues?
		describe.skip('attached image', () => {
			const WIKI_NOTATION = `!http://www.atlassian.com/images/test_thisstyle_too.jpg!`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(
					p(
						img({
							src: 'http://localhost:8080/download/attachments/0/attachedpicture.jpg',
						})(),
					),
				),
			);
		});

		describe('linked image', () => {
			const WIKI_NOTATION = `[!attachedpicture.jpg|align=right!|http://confluence.atlassian.com]`;

			// Ignored via go/ees007
			// eslint-disable-next-line @atlaskit/editor/enforce-todo-comment-format
			// @TODO Linkable images not supported, confirm with JIRA
			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(
					p(
						link({
							href: 'http://confluence.atlassian.com',
						})('!attachedpicture.jpg|align=right!'),
					),
				),
			);
		});

		describe('linked image with title', () => {
			const WIKI_NOTATION = `[!attachedpicture.jpg|align=right!|http://confluence.atlassian.com|link to confluence]`;

			// Ignored via go/ees007
			// eslint-disable-next-line @atlaskit/editor/enforce-todo-comment-format
			// @TODO Linkable images not supported, confirm with JIRA
			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(
					p(
						link({
							href: 'http://confluence.atlassian.com',
							title: 'link to confluence',
						})('!attachedpicture.jpg|align=right!'),
					),
				),
			);
		});

		describe('escaped image macro', () => {
			const WIKI_NOTATION = `\\\\!http://www.atlassian.com/images/test.jpg!`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(p('&#33;http://www.atlassian.com/images/test.jpg!')),
			);
		});

		describe('image macro with no URL', () => {
			const WIKI_NOTATION = `!?!`;

			checkParseEncodeRoundTrips(WIKI_NOTATION, defaultSchema, WIKI_NOTATION, doc(p('!?!')));
		});

		describe('image macro with no extension', () => {
			const WIKI_NOTATION = `!http://www.atlassian.com/images/test!`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(p(img({ src: 'http://www.atlassian.com/images/test' })())),
			);
		});

		// Ignored via go/ees007
		// eslint-disable-next-line @atlaskit/editor/enforce-todo-comment-format
		// @TODO Should this be a media element? Migration issues?
		describe.skip('attached image with nbsp before', () => {
			const WIKI_NOTATION = `&nbsp;!19137-picture.jpg!`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(
					p(
						'&nbsp;',
						img({
							src: 'http://localhost:8080/download/attachments/0/19137-picture.jpg',
						})(),
					),
				),
			);
		});

		// Ignored via go/ees007
		// eslint-disable-next-line @atlaskit/editor/enforce-todo-comment-format
		// @TODO Should this be a media element? Migration issues?
		describe.skip('attached image with nbsp and space before', () => {
			const WIKI_NOTATION = `&nbsp; !19137-picture.jpg!`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(
					p(
						'&nbsp; ',
						img({
							src: 'http://localhost:8080/download/attachments/0/19137-picture.jpg',
						})(),
					),
				),
			);
		});

		// Ignored via go/ees007
		// eslint-disable-next-line @atlaskit/editor/enforce-todo-comment-format
		// @TODO Should this be a media element? Migration issues?
		describe.skip('image macro inside text', () => {
			const WIKI_NOTATION = `inltokxyzkdtnhgnsbdfinltok!19137-picture.jpg!`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(
					p(
						'inltokxyzkdtnhgnsbdfinltok',
						img({
							src: 'http://localhost:8080/download/attachments/0/19137-picture.jpg',
						})(),
					),
				),
			);
		});

		// Ignored via go/ees007
		// eslint-disable-next-line @atlaskit/editor/enforce-todo-comment-format
		// @TODO Should this be a media element? Migration issues?
		describe.skip('image macro after text', () => {
			const WIKI_NOTATION = `inltokxyzkdtnhgnsbdfinltok!19137-picture.jpg!`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(
					p(
						'inltokxyzkdtnhgnsbdfinltok ',
						img({
							src: 'http://localhost:8080/download/attachments/0/19137-picture.jpg',
						})(),
					),
				),
			);
		});

		describe('xss check', () => {
			const WIKI_NOTATION = `!http://[http://onmouseover=alert(0)//]!`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(p(img({ src: 'http://[http://onmouseover=alert(0)//]' })())),
			);
		});
	});
});

it('uses attributes before the second pipe and consumes just the image expression', () => {
	const input = '!diagram.png|width=72,alt="Map"|ignored! then';
	const token = parseMedia({ input, position: 0, schema: defaultSchema, context: {} });

	expect(token.type).toBe('pmnode');
	expect(token.length).toBe(input.indexOf(' then'));
	if (token.type === 'pmnode') {
		expect(token.nodes[0].firstChild?.attrs).toMatchObject({
			id: 'diagram.png',
			width: 72,
			alt: 'Map',
		});
	}
	expect(new WikiMarkupTransformer(defaultSchema).parse(input).lastChild?.textContent.trim()).toBe(
		'then',
	);
});
