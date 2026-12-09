import { parseContentLink, parseLink } from '../../../../../parser/tokenize/links/link-parser';

describe('link-parser', () => {
	it('simple content link', () => {
		const wikiMarkup = 'Home';

		const link = parseContentLink(wikiMarkup);

		expect(link.anchor).toBeNull();
		expect(link.attachmentName).toBeNull();
		expect(0).toEqual(link.contentId);
		expect('Home').toEqual(link.destinationTitle);
		expect(link.linkBody).toBeNull();
		expect(link.linkTitle).toBeNull();
		expect('Home').toEqual(link.notLinkBody);
		expect(wikiMarkup).toEqual(link.originalLinkText);
		expect(link.shortcutName).toBeNull();
		expect(link.shortcutValue).toBeNull();
		expect(link.spaceKey).toBeNull();
	});

	it('simple content link with alias and title', () => {
		const wikiMarkup = 'Alias|Home|Title';

		const link = parseContentLink(wikiMarkup);

		expect(link.anchor).toBeNull();
		expect(link.attachmentName).toBeNull();
		expect(0).toEqual(link.contentId);
		expect('Home').toEqual(link.destinationTitle);
		expect('Alias').toEqual(link.linkBody);
		expect('Title').toEqual(link.linkTitle);
		expect('Home').toEqual(link.notLinkBody);
		expect(wikiMarkup).toEqual(link.originalLinkText);
		expect(link.shortcutName).toBeNull();
		expect(link.shortcutValue).toBeNull();
		expect(link.spaceKey).toBeNull();
	});

	it('shortcut link', () => {
		const wikiMarkup = 'CONF-1@JIRA';

		const link = parseContentLink(wikiMarkup);

		expect(link.anchor).toBeNull();
		expect(link.attachmentName).toBeNull();
		expect(0).toEqual(link.contentId);
		expect(wikiMarkup).toEqual(link.destinationTitle);
		expect(link.linkBody).toBeNull();
		expect(link.linkTitle).toBeNull();
		expect('CONF-1@JIRA').toEqual(link.notLinkBody);
		expect(wikiMarkup).toEqual(link.originalLinkText);
		expect('JIRA').toEqual(link.shortcutName);
		expect('CONF-1').toEqual(link.shortcutValue);
		expect(link.spaceKey).toBeNull();
	});

	it('shortcut link with alias', () => {
		const wikiMarkup = 'Alias|CONF-1@JIRA|Title';

		const link = parseContentLink(wikiMarkup);

		expect(link.anchor).toBeNull();
		expect(link.attachmentName).toBeNull();
		expect(0).toEqual(link.contentId);
		expect('CONF-1@JIRA').toEqual(link.destinationTitle);
		expect('Alias').toEqual(link.linkBody);
		expect('Title').toEqual(link.linkTitle);
		expect('CONF-1@JIRA').toEqual(link.notLinkBody);
		expect(wikiMarkup).toEqual(link.originalLinkText);
		expect('JIRA').toEqual(link.shortcutName);
		expect('CONF-1').toEqual(link.shortcutValue);
		expect(link.spaceKey).toBeNull();
	});

	it('simple content link with space key', () => {
		const wikiMarkup = 'My Place|TEST:Home';

		const link = parseContentLink(wikiMarkup);

		expect(link.anchor).toBeNull();
		expect(link.attachmentName).toBeNull();
		expect(0).toEqual(link.contentId);
		expect('Home').toEqual(link.destinationTitle);
		expect('My Place').toEqual(link.linkBody);
		expect(link.linkTitle).toBeNull();
		expect('TEST:Home').toEqual(link.notLinkBody);
		expect(wikiMarkup).toEqual(link.originalLinkText);
		expect(link.shortcutName).toBeNull();
		expect(link.shortcutValue).toBeNull();
		expect('TEST').toEqual(link.spaceKey);
	});

	it('should handle escapes in links', () => {
		const wikiMarkup = 'Test!| blah!|http://example.com';

		const link = parseContentLink(wikiMarkup);

		expect(link.anchor).toBeNull();
		expect(link.attachmentName).toBeNull();
		expect(link.contentId).toEqual(0);
		expect(link.destinationTitle).toEqual('//example.com');
		expect(link.linkBody).toEqual('Test!| blah!');
		expect(link.linkTitle).toBeNull();
		expect(link.notLinkBody).toEqual('http://example.com');
		expect(link.originalLinkText).toEqual(wikiMarkup);
		expect(link.shortcutName).toBeNull();
		expect(link.shortcutValue).toBeNull();
		expect(link.spaceKey).toEqual('http');
	});

	it('should handle url links', () => {
		const wikiMarkup = 'http://example.com';

		const link = parseContentLink(wikiMarkup);

		expect(link.anchor).toBeNull();
		expect(link.attachmentName).toBeNull();
		expect(link.contentId).toEqual(0);
		expect(link.destinationTitle).toEqual('//example.com');
		expect(link.linkBody).toBeNull();
		expect(link.linkTitle).toBeNull();
		expect(link.notLinkBody).toEqual('http://example.com');
		expect(link.originalLinkText).toEqual(wikiMarkup);
		expect(link.shortcutName).toBeNull();
		expect(link.shortcutValue).toBeNull();
		expect(link.spaceKey).toEqual('http');
	});

	it('should handle attachments', () => {
		const wikiMarkup = '^file';

		const link = parseContentLink(wikiMarkup);

		expect(link.anchor).toBeNull();
		expect(link.attachmentName).toEqual('file');
		expect(link.contentId).toEqual(0);
		expect(link.destinationTitle).toEqual('');
		expect(link.linkBody).toBeNull();
		expect(link.linkTitle).toBeNull();
		expect(link.notLinkBody).toEqual('^file');
		expect(link.originalLinkText).toEqual(wikiMarkup);
		expect(link.shortcutName).toBeNull();
		expect(link.shortcutValue).toBeNull();
		expect(link.spaceKey).toBeNull();
	});

	it('should handle mention', () => {
		const wikiMarkup = '~test';

		const link = parseContentLink(wikiMarkup);

		expect(link.anchor).toBeNull();
		expect(link.attachmentName).toBeNull();
		expect(link.contentId).toEqual(0);
		expect(link.destinationTitle).toEqual('~test');
		expect(link.linkBody).toBeNull();
		expect(link.linkTitle).toBeNull();
		expect(link.notLinkBody).toEqual('~test');
		expect(link.originalLinkText).toEqual(wikiMarkup);
		expect(link.shortcutName).toBeNull();
		expect(link.shortcutValue).toBeNull();
		expect(link.spaceKey).toBeNull();
	});
});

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
});

it('keeps the space key and anchor around a numeric page ID', () => {
	expect(parseContentLink('ENG:$421#details')).toMatchObject({
		spaceKey: 'ENG',
		contentId: 421,
		anchor: 'details',
		destinationTitle: '',
	});
});

it('keeps the shortcut value together when it contains a colon', () => {
	expect(parseContentLink('release:stable@lookup')).toMatchObject({
		shortcutName: 'lookup',
		shortcutValue: 'release:stable',
		spaceKey: null,
		destinationTitle: 'release:stable@lookup',
	});
});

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
