import { code } from '../../encoder/marks/code';
import { textColor } from '../../encoder/marks/color';
import { link } from '../../encoder/marks/link';
import { subsup } from '../../encoder/marks/subsup';

describe('wiki formatting attributes', () => {
	it('writes a link label separately from its URL', () => {
		expect(link('Guide', { href: 'https://example.com/docs?lang=en' })).toBe(
			'[Guide|https://example.com/docs?lang=en]',
		);
	});

	it('wraps colored text in an opening and a closing macro', () => {
		expect(textColor('Notice', { color: '#DE350B' })).toBe('{color:#DE350B}Notice{color}');
	});

	it('preserves markup characters inside the inline code delimiters', () => {
		expect(code('x[0]!', {})).toBe('{{x[0]!}}');
	});

	it.each([
		{ type: 'sub', expected: ' ~2~ ' },
		{ type: 'sup', expected: ' ^2^ ' },
	])('emits the $type delimiters for a script mark', ({ type, expected }) => {
		expect(subsup(' 2 ', { type })).toBe(expected);
	});
});
