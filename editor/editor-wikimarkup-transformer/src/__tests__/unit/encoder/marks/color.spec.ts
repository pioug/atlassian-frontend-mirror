import { textColor } from '../../../../encoder/marks/color';

describe('wiki formatting attributes', () => {
	it('wraps colored text in an opening and a closing macro', () => {
		expect(textColor('Notice', { color: '#DE350B' })).toBe('{color:#DE350B}Notice{color}');
	});
});
