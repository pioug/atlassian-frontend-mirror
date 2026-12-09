import { decode } from '../../../../parser/utils/url';

describe('wiki URL and mention resolution', () => {
	it('percent-encodes Unicode and spaces without encoding the same escape twice', () => {
		expect(decode('https://example.com/a%20b/café guide')).toBe(
			'https://example.com/a%20b/caf%C3%A9%20guide',
		);
	});
});
