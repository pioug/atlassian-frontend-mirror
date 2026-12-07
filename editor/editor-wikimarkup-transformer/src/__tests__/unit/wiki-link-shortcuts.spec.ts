import { parseContentLink } from '../../parser/tokenize/links/link-parser';

it('keeps the shortcut value together when it contains a colon', () => {
	expect(parseContentLink('release:stable@lookup')).toMatchObject({
		shortcutName: 'lookup',
		shortcutValue: 'release:stable',
		spaceKey: null,
		destinationTitle: 'release:stable@lookup',
	});
});
