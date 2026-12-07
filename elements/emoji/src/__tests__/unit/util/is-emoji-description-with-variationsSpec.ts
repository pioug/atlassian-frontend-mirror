import type { EmojiDescription, EmojiDescriptionWithVariations } from '../../../types';
import { isEmojiDescriptionWithVariations } from '../../../util/is-emoji-description-with-variations';

const emoji: EmojiDescription = {
	id: '1f44d',
	shortName: ':thumbsup:',
	type: 'STANDARD',
	category: 'PEOPLE',
	searchable: true,
	representation: undefined,
};

describe('isEmojiDescriptionWithVariations', () => {
	it('returns true when the emoji has skin variations', () => {
		const withVariations: EmojiDescriptionWithVariations = {
			...emoji,
			skinVariations: [{ ...emoji, id: '1f44d-1f3fb', shortName: ':thumbsup::skin-tone-2:' }],
		};

		expect(isEmojiDescriptionWithVariations(withVariations)).toBe(true);
	});

	it('returns true when the emoji has an empty skinVariations list', () => {
		expect(
			isEmojiDescriptionWithVariations({ ...emoji, skinVariations: [] } as EmojiDescription),
		).toBe(true);
	});

	it('returns false when the emoji has no skinVariations property', () => {
		expect(isEmojiDescriptionWithVariations(emoji)).toBe(false);
	});

	it('returns false when skinVariations is undefined', () => {
		expect(
			isEmojiDescriptionWithVariations({ ...emoji, skinVariations: undefined } as EmojiDescription),
		).toBe(false);
	});

	it('returns false when skinVariations is null', () => {
		expect(
			isEmojiDescriptionWithVariations({
				...emoji,
				skinVariations: null,
			} as unknown as EmojiDescription),
		).toBe(false);
	});

	it('returns false for an undefined emoji', () => {
		expect(isEmojiDescriptionWithVariations(undefined)).toBe(false);
	});

	it('returns false for a null emoji', () => {
		expect(isEmojiDescriptionWithVariations(null as any)).toBe(false);
	});
});
