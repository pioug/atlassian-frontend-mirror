import { parseContentLink } from '../../parser/tokenize/links/link-parser';

it('keeps the space key and anchor around a numeric page ID', () => {
	expect(parseContentLink('ENG:$421#details')).toMatchObject({
		spaceKey: 'ENG',
		contentId: 421,
		anchor: 'details',
		destinationTitle: '',
	});
});
