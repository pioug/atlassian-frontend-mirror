import type { EmojiDescription, EmojiRepresentation } from '../../../types';
import { customCategory, dataURLPrefix } from '../../../util/constants';
import { isLoadedMediaEmoji } from '../../../util/is-loaded-media-emoji';

const createEmoji = (overrides: Partial<EmojiDescription>): EmojiDescription => ({
	id: 'some-id',
	shortName: ':some_emoji:',
	name: 'Some emoji',
	type: 'SITE',
	category: customCategory,
	searchable: true,
	representation: {
		imagePath: `${dataURLPrefix}image/png;base64,AAAA`,
		width: 24,
		height: 24,
	},
	...overrides,
});

describe('isLoadedMediaEmoji', () => {
	it('returns true for a custom emoji whose image is a data URL', () => {
		expect(isLoadedMediaEmoji(createEmoji({}))).toBe(true);
	});

	it('returns false for a non-custom emoji even when its image is a data URL', () => {
		expect(isLoadedMediaEmoji(createEmoji({ category: 'PEOPLE' }))).toBe(false);
	});

	it('matches the custom category case-sensitively', () => {
		expect(isLoadedMediaEmoji(createEmoji({ category: customCategory.toLowerCase() }))).toBe(false);
	});

	it('returns false for a custom emoji whose image is a remote URL', () => {
		const representation: EmojiRepresentation = {
			imagePath: 'https://example.com/emoji.png',
			width: 24,
			height: 24,
		};

		expect(isLoadedMediaEmoji(createEmoji({ representation }))).toBe(false);
	});

	it('returns false when the data URL prefix is not at the start of the image path', () => {
		const representation: EmojiRepresentation = {
			imagePath: `https://example.com/?redirect=${dataURLPrefix}image/png;base64,AAAA`,
			width: 24,
			height: 24,
		};

		expect(isLoadedMediaEmoji(createEmoji({ representation }))).toBe(false);
	});

	it('returns false for a custom emoji that has not been loaded from the media API yet', () => {
		const representation: EmojiRepresentation = {
			mediaPath: 'https://media.example.com/file/abc/image',
			width: 24,
			height: 24,
		};

		expect(isLoadedMediaEmoji(createEmoji({ representation }))).toBe(false);
	});

	it('returns false for a custom emoji with a sprite representation', () => {
		const representation: EmojiRepresentation = {
			sprite: { url: 'https://example.com/sprite.png', row: 1, column: 1, height: 24, width: 24 },
			x: 0,
			y: 0,
			xIndex: 0,
			yIndex: 0,
			width: 24,
			height: 24,
		};

		expect(isLoadedMediaEmoji(createEmoji({ representation }))).toBe(false);
	});

	it('returns false for a custom emoji without a representation', () => {
		expect(isLoadedMediaEmoji(createEmoji({ representation: undefined }))).toBe(false);
	});
});
