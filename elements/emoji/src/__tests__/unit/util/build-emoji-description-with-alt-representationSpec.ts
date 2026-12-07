import type { EmojiDescriptionWithVariations, ImageRepresentation } from '../../../types';
import { buildEmojiDescriptionWithAltRepresentation } from '../../../util/build-emoji-description-with-alt-representation';

const representation: ImageRepresentation = {
	imagePath: 'https://example.com/emoji.png',
	width: 24,
	height: 24,
};

const altRepresentation: ImageRepresentation = {
	imagePath: 'https://example.com/emoji@2x.png',
	width: 48,
	height: 48,
};

const createEmoji = (
	overrides: Partial<EmojiDescriptionWithVariations> = {},
): EmojiDescriptionWithVariations => ({
	id: 'some-id',
	shortName: ':some_emoji:',
	name: 'Some emoji',
	type: 'SITE',
	category: 'CUSTOM',
	searchable: true,
	representation,
	...overrides,
});

describe('buildEmojiDescriptionWithAltRepresentation', () => {
	it('returns the same emoji instance when no altRepresentation is supplied', () => {
		const emoji = createEmoji();

		expect(buildEmojiDescriptionWithAltRepresentation(emoji)).toBe(emoji);
	});

	it('does not add an altRepresentation key when altRepresentation is undefined', () => {
		const result = buildEmojiDescriptionWithAltRepresentation(createEmoji(), undefined);

		expect('altRepresentation' in result).toBe(false);
	});

	it('keeps an existing altRepresentation when no new one is supplied', () => {
		const emoji = createEmoji({ altRepresentation });

		expect(buildEmojiDescriptionWithAltRepresentation(emoji).altRepresentation).toBe(
			altRepresentation,
		);
	});

	it('returns a copy of the emoji with the altRepresentation added', () => {
		const emoji = createEmoji();

		const result = buildEmojiDescriptionWithAltRepresentation(emoji, altRepresentation);

		expect(result).not.toBe(emoji);
		expect(result).toEqual({ ...emoji, altRepresentation });
		expect(result.altRepresentation).toBe(altRepresentation);
	});

	it('does not mutate the supplied emoji', () => {
		const emoji = createEmoji();

		buildEmojiDescriptionWithAltRepresentation(emoji, altRepresentation);

		expect(emoji).toEqual(createEmoji());
		expect('altRepresentation' in emoji).toBe(false);
	});

	it('replaces an existing altRepresentation with the supplied one', () => {
		const previousAlt: ImageRepresentation = {
			imagePath: 'https://example.com/old.png',
			width: 10,
			height: 10,
		};
		const emoji = createEmoji({ altRepresentation: previousAlt });

		const result = buildEmojiDescriptionWithAltRepresentation(emoji, altRepresentation);

		expect(result.altRepresentation).toBe(altRepresentation);
		expect(emoji.altRepresentation).toBe(previousAlt);
	});

	it('preserves skin variations on the returned emoji', () => {
		const skinVariations = [
			createEmoji({ id: 'some-id-1', shortName: ':some_emoji::skin-tone-2:' }),
		];
		const emoji = createEmoji({ skinVariations });

		const result = buildEmojiDescriptionWithAltRepresentation(emoji, altRepresentation);

		expect(result.skinVariations).toBe(skinVariations);
	});
});
