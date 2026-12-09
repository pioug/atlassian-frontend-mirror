import { subsup } from '../../../../encoder/marks/subsup';

describe('wiki formatting attributes', () => {
	it.each([
		{ type: 'sub', expected: ' ~2~ ' },
		{ type: 'sup', expected: ' ^2^ ' },
	])('emits the $type delimiters for a script mark', ({ type, expected }) => {
		expect(subsup(' 2 ', { type })).toBe(expected);
	});
});
