import { getRequiredRepresentation } from '../../../../api/media/getRequiredRepresentation';
import type { EmojiDescription } from '../../../../types';

const representation = {
	imagePath: 'https://emoji.example.com/cheese.png',
	width: 24,
	height: 24,
};

const altRepresentation = {
	mediaPath: 'https://media.example.com/cheese-64.png',
	width: 48,
	height: 48,
};

const emojiWithAlt: EmojiDescription = {
	id: 'cheese',
	shortName: ':cheese:',
	type: 'SITE',
	category: 'CUSTOM',
	searchable: true,
	representation,
	altRepresentation,
};

const emojiWithoutAlt: EmojiDescription = {
	id: 'cheese',
	shortName: ':cheese:',
	type: 'SITE',
	category: 'CUSTOM',
	searchable: true,
	representation,
};

describe('getRequiredRepresentation', () => {
	it('returns the representation when useAlt is not supplied', () => {
		expect(getRequiredRepresentation(emojiWithAlt)).toBe(representation);
	});

	it('returns the representation when useAlt is false', () => {
		expect(getRequiredRepresentation(emojiWithAlt, false)).toBe(representation);
	});

	it('returns the altRepresentation when useAlt is true', () => {
		expect(getRequiredRepresentation(emojiWithAlt, true)).toBe(altRepresentation);
	});

	it('returns undefined when useAlt is true and the emoji has no altRepresentation', () => {
		expect(getRequiredRepresentation(emojiWithoutAlt, true)).toBeUndefined();
	});

	it('returns the representation when useAlt is false and the emoji has no altRepresentation', () => {
		expect(getRequiredRepresentation(emojiWithoutAlt, false)).toBe(representation);
	});

	it('returns undefined when the emoji has no representation and useAlt is not supplied', () => {
		const emoji: EmojiDescription = { ...emojiWithAlt, representation: undefined };

		expect(getRequiredRepresentation(emoji)).toBeUndefined();
	});
});
