import { strong } from '../../../../encoder/marks/strong';

describe('wiki formatting whitespace', () => {
	it.each([' *word* '])('keeps boundary whitespace outside %s', (expected) => {
		expect(strong(' word ', {})).toBe(expected);
	});
});
