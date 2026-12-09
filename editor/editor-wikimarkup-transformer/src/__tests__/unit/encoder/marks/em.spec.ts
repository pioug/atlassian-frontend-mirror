import { em } from '../../../../encoder/marks/em';

describe('wiki formatting whitespace', () => {
	it('converts a citation prefix to citation delimiters', () => {
		expect(em('\u2014 Author', {})).toBe('??Author??');
	});

	it.each([' _word_ '])('keeps boundary whitespace outside %s', (expected) => {
		expect(em(' word ', {})).toBe(expected);
	});
});
