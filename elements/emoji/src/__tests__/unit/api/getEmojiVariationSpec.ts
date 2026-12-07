import { getEmojiVariation } from '../../../api/getEmojiVariation';
import type { EmojiDescription, EmojiDescriptionWithVariations } from '../../../types';

const buildEmoji = (id: string, shortName: string): EmojiDescription => ({
	id,
	name: shortName,
	shortName,
	type: 'STANDARD',
	category: 'PEOPLE',
	order: 1,
	representation: {
		imagePath: `https://example.com/${id}.png`,
		height: 64,
		width: 64,
	},
	searchable: true,
});

const skinVariations: EmojiDescription[] = [
	buildEmoji('1f44d-1f3fb', ':thumbsup::skin-tone-2:'),
	buildEmoji('1f44d-1f3fc', ':thumbsup::skin-tone-3:'),
	buildEmoji('1f44d-1f3fd', ':thumbsup::skin-tone-4:'),
];

const emojiWithVariations: EmojiDescriptionWithVariations = {
	...buildEmoji('1f44d', ':thumbsup:'),
	skinVariations,
};

describe('getEmojiVariation', () => {
	it('returns the first skin variation for skin tone 1', () => {
		expect(getEmojiVariation(emojiWithVariations, { skinTone: 1 })).toBe(skinVariations[0]);
	});

	it('returns the matching skin variation for a middle skin tone', () => {
		expect(getEmojiVariation(emojiWithVariations, { skinTone: 2 })).toBe(skinVariations[1]);
	});

	it('returns the last skin variation for the highest available skin tone', () => {
		expect(getEmojiVariation(emojiWithVariations, { skinTone: 3 })).toBe(skinVariations[2]);
	});

	it('returns the base emoji when the skin tone is beyond the available variations', () => {
		expect(getEmojiVariation(emojiWithVariations, { skinTone: 4 })).toBe(emojiWithVariations);
	});

	it('returns the base emoji for a negative skin tone', () => {
		expect(getEmojiVariation(emojiWithVariations, { skinTone: -1 })).toBe(emojiWithVariations);
	});

	it('returns the base emoji for skin tone 0 (default tone)', () => {
		expect(getEmojiVariation(emojiWithVariations, { skinTone: 0 })).toBe(emojiWithVariations);
	});

	it('returns the base emoji when the options have no skin tone', () => {
		expect(getEmojiVariation(emojiWithVariations, {})).toBe(emojiWithVariations);
		expect(getEmojiVariation(emojiWithVariations, { limit: 10 })).toBe(emojiWithVariations);
	});

	it('returns the base emoji when no options are supplied', () => {
		expect(getEmojiVariation(emojiWithVariations)).toBe(emojiWithVariations);
		expect(getEmojiVariation(emojiWithVariations, undefined)).toBe(emojiWithVariations);
	});

	it('returns the emoji itself when it has no skin variations', () => {
		const emoji = buildEmoji('1f600', ':grinning:');

		expect(getEmojiVariation(emoji, { skinTone: 1 })).toBe(emoji);
	});

	it('returns the emoji itself when its skin variations are empty', () => {
		const emoji: EmojiDescriptionWithVariations = {
			...buildEmoji('1f600', ':grinning:'),
			skinVariations: [],
		};

		expect(getEmojiVariation(emoji, { skinTone: 1 })).toBe(emoji);
	});

	it('returns the base emoji when the selected slot in the variations is empty', () => {
		const emoji: EmojiDescriptionWithVariations = {
			...buildEmoji('1f44d', ':thumbsup:'),
			skinVariations: [undefined as unknown as EmojiDescription, skinVariations[1]],
		};

		expect(getEmojiVariation(emoji, { skinTone: 1 })).toBe(emoji);
		expect(getEmojiVariation(emoji, { skinTone: 2 })).toBe(skinVariations[1]);
	});
});
