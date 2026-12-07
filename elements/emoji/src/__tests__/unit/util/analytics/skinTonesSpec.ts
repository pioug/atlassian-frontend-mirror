import { skinTones } from '../../../../util/analytics/skinTones';

describe('skinTones', () => {
	it('maps the five Fitzpatrick modifier suffixes (U+1F3FB to U+1F3FF) to tone names, lightest first', () => {
		expect(skinTones).toStrictEqual([
			{ id: '-1f3fb', skinToneModifier: 'light' },
			{ id: '-1f3fc', skinToneModifier: 'mediumLight' },
			{ id: '-1f3fd', skinToneModifier: 'medium' },
			{ id: '-1f3fe', skinToneModifier: 'mediumDark' },
			{ id: '-1f3ff', skinToneModifier: 'dark' },
		]);
	});
});
