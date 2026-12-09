import { strike } from '../../../../encoder/marks/strike';

describe('wiki formatting whitespace', () => {
	it.each([' -word- '])('keeps boundary whitespace outside %s', (expected) => {
		expect(strike(' word ', {})).toBe(expected);
	});
});
