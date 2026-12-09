import { defaultSchema } from '@atlaskit/adf-schema/schema-default';
import { a as link, doc, p } from '@atlaskit/editor-test-helpers/doc-builder';

import { WikiMarkupTransformer } from '../../../../index';
import { checkParseEncodeRoundTrips } from '../../_test-helpers';

describe('wiki URL and mention resolution', () => {
	const transformer = new WikiMarkupTransformer();

	it('keeps the separator outside a bare URL', () => {
		const paragraph = transformer.parse('See https://example.com/docs, then continue').firstChild;
		const linkedText = paragraph?.child(1);

		expect(linkedText?.text).toBe('https://example.com/docs');
		expect(linkedText?.marks[0]?.attrs.href).toBe('https://example.com/docs');
		expect(paragraph?.lastChild?.text).toBe(', then continue');
	});
});

it.each(['mailto:reader@example.com'])('uses the email address as the label in %s', (wiki) => {
	const text = new WikiMarkupTransformer().parse(wiki).firstChild?.firstChild;

	expect(text?.text).toBe('reader@example.com');
	expect(text?.marks[0]?.attrs.href).toBe('mailto:reader@example.com');
});

describe('Jira round trip / url', () => {
	// Nodes

	describe.skip('WikiMarkup Transformer', () => {
		describe('web addresses', () => {
			let WIKI_NOTATION = `http://confluence.atlassian.com`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(
					p(link({ href: 'http://confluence.atlassian.com' })('http://confluence.atlassian.com')),
				),
			);

			WIKI_NOTATION = `http://confluence-url.atlassian.com:10090`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(
					p(
						link({ href: 'http://confluence-url.atlassian.com:10090' })(
							'http://confluence-url.atlassian.com:10090',
						),
					),
				),
			);

			WIKI_NOTATION = `atlassian=http://www.atlassian.com`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(
					p('atlassian=', link({ href: 'http://www.atlassian.com' })('http://www.atlassian.com')),
				),
			);
		});

		describe('irc link', () => {
			const WIKI_NOTATION = `An IRC address: irc://atlassian.com/confluence`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(
					p(
						'An IRC address: ',
						link({ href: 'irc://atlassian.com/confluence' })('irc://atlassian.com/confluence'),
					),
				),
			);
		});

		describe('invalid url', () => {
			const WIKI_NOTATION = `An invalid URL: invalid://nowhere.com/hello`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(p('An invalid URL: invalid://nowhere.com/hello')),
			);
		});

		describe('mixed url', () => {
			const WIKI_NOTATION = `http://localhost:8080/manager/install?path=\\\\[path]&war=file:///path/to/directory`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(
					p(
						link({
							href: 'http://localhost:8080/manager/install?path=\\\\[path]&war=file:///path/to/directory',
						})(
							'http://localhost:8080/manager/install?path=\\\\[path]&war=file:///path/to/directory',
						),
					),
				),
			);
		});

		describe('query params', () => {
			const WIKI_NOTATION = `http://atlassian.com/software/DownloadSoftware.action?name=confluence`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(
					p(
						link({
							href: 'http://atlassian.com/software/DownloadSoftware.action?name=confluence',
						})('http://atlassian.com/software/DownloadSoftware.action?name=confluence'),
					),
				),
			);
		});

		describe('url in a tag', () => {
			const WIKI_NOTATION = `<http://confluence.atlassian.com>`;

			checkParseEncodeRoundTrips(
				WIKI_NOTATION,
				defaultSchema,
				WIKI_NOTATION,
				doc(
					p(
						'<',
						link({ href: 'http://confluence.atlassian.com' })('http://confluence.atlassian.com'),
						'>',
					),
				),
			);
		});
	});
});
