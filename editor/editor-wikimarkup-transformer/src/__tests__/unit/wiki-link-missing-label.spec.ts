import { parseLink } from '../../parser/tokenize/links/link-parser';

it.each(['|https://example.com/docs|', '|https://example.com/docs'])(
	'retains the destination in %s',
	(wiki) => {
		expect(parseLink(wiki)).toMatchObject({
			linkBody: null,
			notLinkBody: 'https://example.com/docs',
			linkTitle: null,
		});
	},
);
