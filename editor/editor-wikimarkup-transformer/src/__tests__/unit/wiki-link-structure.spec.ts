import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';

import { WikiMarkupTransformer } from '../../index';
import { parseContentLink, parseLink } from '../../parser/tokenize/links/link-parser';
import { resolveLink } from '../../parser/tokenize/links/link-resolver';

describe('wiki bracket links', () => {
	it('keeps a pipe within an image label out of the link delimiter', () => {
		expect(parseLink('!cover.png|thumbnail!|https://example.com/docs')).toMatchObject({
			linkBody: '!cover.png|thumbnail!',
			notLinkBody: 'https://example.com/docs',
		});
	});

	it('decodes the label while keeping the original markup available', () => {
		const input = 'Author&#039;s guide|https://example.com/docs|Read';

		expect(parseLink(input)).toStrictEqual({
			linkBody: "Author's guide",
			notLinkBody: 'https://example.com/docs',
			linkTitle: 'Read',
			originalLinkText: input,
		});
	});

	it('detects attachment names in content links', () => {
		expect(parseContentLink('^report.pdf').attachmentName).toBe('report.pdf');
	});

	it('falls back to the original text for an unresolved page link', () => {
		expect(resolveLink(parseContentLink('Unknown page'), schema, {})).toBeUndefined();
		expect(new WikiMarkupTransformer().parse('[Unknown page]').textContent).toBe('[Unknown page]');
	});
});
