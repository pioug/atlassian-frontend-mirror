import { underline } from '../../../../encoder/marks/underline';

describe('wiki formatting whitespace', () => {
	it.each([' +word+ '])('keeps boundary whitespace outside %s', (expected) => {
		expect(underline(' word ', {})).toBe(expected);
	});
});
