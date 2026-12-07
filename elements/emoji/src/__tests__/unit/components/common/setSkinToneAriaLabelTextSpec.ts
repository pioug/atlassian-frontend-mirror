import { setSkinToneAriaLabelText } from '../../../../components/common/setSkinToneAriaLabelText';

describe('setSkinToneAriaLabelText', () => {
	it.each([
		['raised hand', 'default skin tone'],
		['raised hand: light skin tone', 'light skin tone'],
		['raised hand: medium-light skin tone', 'medium-light skin tone'],
		['raised hand: medium skin tone', 'medium skin tone'],
		['raised hand: medium-dark skin tone', 'medium-dark skin tone'],
		['raised hand: dark skin tone', 'dark skin tone'],
	])('maps %s to %s', (tone, label) => {
		expect(setSkinToneAriaLabelText(tone)).toBe(label);
	});

	it.each([undefined, '', 'wave'])('omits a label for %s', (tone) => {
		expect(setSkinToneAriaLabelText(tone)).toBeUndefined();
	});
});
