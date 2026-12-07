import { getSkinTone } from '../../../../util/analytics/getSkinTone';

describe('getSkinTone', () => {
	it.each([
		['1f44d-1f3fb', 'light'],
		['1f44d-1f3fc', 'mediumLight'],
		['1f44d-1f3fd', 'medium'],
		['1f44d-1f3fe', 'mediumDark'],
		['1f44d-1f3ff', 'dark'],
	])('detects the skin tone of %s as %s and strips it from the base id', (emojiId, tone) => {
		expect(getSkinTone(emojiId)).toStrictEqual({
			skinToneModifier: tone,
			baseEmojiId: '1f44d',
		});
	});

	it('strips a skin tone modifier that sits in the middle of a multi-part emoji id', () => {
		expect(getSkinTone('1f468-1f3fd-200d-1f4bb')).toStrictEqual({
			skinToneModifier: 'medium',
			baseEmojiId: '1f468-200d-1f4bb',
		});
	});

	it('returns nothing for an emoji id without a skin tone modifier', () => {
		expect(getSkinTone('1f44d')).toStrictEqual({});
	});

	it('returns nothing for a multi-part emoji id without a skin tone modifier', () => {
		expect(getSkinTone('1f468-200d-1f4bb')).toStrictEqual({});
	});

	it('does not treat a standalone skin tone code point as a modifier', () => {
		expect(getSkinTone('1f3fb')).toStrictEqual({});
	});

	it('returns nothing for a custom (non-unicode) emoji id', () => {
		expect(getSkinTone('2b3c1a9e-7a0d-4f0b-9c7e-3d1f3fa0aa11')).toStrictEqual({});
	});

	it.each([
		['undefined', undefined],
		['an empty string', ''],
	])('returns nothing when the emoji id is %s', (_description, emojiId) => {
		expect(getSkinTone(emojiId)).toStrictEqual({});
	});

	it('can be spread into attributes without adding keys when there is no skin tone', () => {
		expect({ emojiId: '1f44d', ...getSkinTone('1f44d') }).toStrictEqual({ emojiId: '1f44d' });
	});
});
