import type { EmojiDescription, EmojiVariationDescription } from '../../../types';
import { isEmojiVariationDescription } from '../../../util/is-emoji-variation-description';

const emoji: EmojiDescription = {
	id: '1f44d',
	shortName: ':thumbsup:',
	type: 'STANDARD',
	category: 'PEOPLE',
	searchable: true,
	representation: undefined,
};

describe('isEmojiVariationDescription', () => {
	it('returns true for an emoji variation with a baseId', () => {
		const variation: EmojiVariationDescription = {
			...emoji,
			id: '1f44d-1f3fb',
			shortName: ':thumbsup::skin-tone-2:',
			baseId: '1f44d',
		};

		expect(isEmojiVariationDescription(variation)).toBe(true);
	});

	it('returns true for any object with a baseId property', () => {
		expect(isEmojiVariationDescription({ baseId: '1f44d' })).toBe(true);
	});

	it('returns false for an emoji description without a baseId', () => {
		expect(isEmojiVariationDescription(emoji)).toBe(false);
	});

	it('returns false for an emoji description with skin variations', () => {
		expect(
			isEmojiVariationDescription({
				...emoji,
				skinVariations: [{ ...emoji, id: '1f44d-1f3fb' }],
			}),
		).toBe(false);
	});

	it('returns false for an empty object', () => {
		expect(isEmojiVariationDescription({})).toBe(false);
	});

	it('does not treat a baseId nested in another property as a variation', () => {
		expect(isEmojiVariationDescription({ ...emoji, nested: { baseId: '1f44d' } })).toBe(false);
	});
});
