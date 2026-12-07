import { baseMarkPattern } from '../../encoder/marks/__base';
import { em } from '../../encoder/marks/em';
import { strike } from '../../encoder/marks/strike';
import { strong } from '../../encoder/marks/strong';
import { underline } from '../../encoder/marks/underline';

describe('wiki formatting whitespace', () => {
	it.each([
		{ encode: strong, expected: ' *word* ' },
		{ encode: em, expected: ' _word_ ' },
		{ encode: strike, expected: ' -word- ' },
		{ encode: underline, expected: ' +word+ ' },
	])('keeps boundary whitespace outside $expected', ({ encode, expected }) => {
		expect(encode(' word ', {})).toBe(expected);
	});

	it('leaves whitespace-only and empty text unformatted', () => {
		expect(baseMarkPattern(' \t ', '*')).toBe(' \t ');
		expect(baseMarkPattern('', '_')).toBe('');
	});

	it('converts a citation prefix to citation delimiters', () => {
		expect(em('\u2014 Author', {})).toBe('??Author??');
	});
});
