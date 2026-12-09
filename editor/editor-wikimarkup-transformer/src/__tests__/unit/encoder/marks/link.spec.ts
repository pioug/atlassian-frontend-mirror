import { link } from '../../../../encoder/marks/link';

describe('wiki formatting attributes', () => {
	it('writes a link label separately from its URL', () => {
		expect(link('Guide', { href: 'https://example.com/docs?lang=en' })).toBe(
			'[Guide|https://example.com/docs?lang=en]',
		);
	});
});
