import type {
	EmojiDescription,
	ImageRepresentation,
	MediaApiRepresentation,
	SpriteRepresentation,
} from '../../../types';
import { convertMediaToImageEmoji } from '../../../util/convert-media-to-image-emoji';

const mediaRep: MediaApiRepresentation = {
	mediaPath: 'https://media.example.com/file/abc/image',
	width: 24,
	height: 24,
};

const mediaAltRep: MediaApiRepresentation = {
	mediaPath: 'https://media.example.com/file/abc-alt/image',
	width: 48,
	height: 48,
};

const imageRep: ImageRepresentation = {
	imagePath: 'https://example.com/emoji.png',
	width: 24,
	height: 24,
};

const imageAltRep: ImageRepresentation = {
	imagePath: 'https://example.com/emoji@2x.png',
	width: 48,
	height: 48,
};

const spriteRep: SpriteRepresentation = {
	sprite: { url: 'https://example.com/sprite.png', row: 1, column: 1, height: 64, width: 64 },
	x: 0,
	y: 0,
	xIndex: 0,
	yIndex: 0,
	width: 32,
	height: 32,
};

const createEmoji = (overrides: Partial<EmojiDescription> = {}): EmojiDescription => ({
	id: 'media-emoji-id',
	shortName: ':media:',
	name: 'Media emoji',
	type: 'SITE',
	category: 'CUSTOM',
	searchable: true,
	representation: mediaRep,
	...overrides,
});

const newImagePath = 'data:image/png;base64,AAAA';

describe('convertMediaToImageEmoji', () => {
	describe('when neither representation is a media representation', () => {
		it('returns the same instance for an image emoji', () => {
			const emoji = createEmoji({ representation: imageRep, altRepresentation: imageAltRep });

			expect(convertMediaToImageEmoji(emoji, newImagePath)).toBe(emoji);
		});

		it('returns the same instance for a sprite emoji', () => {
			const emoji = createEmoji({ representation: spriteRep });

			expect(convertMediaToImageEmoji(emoji, newImagePath, true)).toBe(emoji);
		});

		it('returns the same instance when the emoji has no representation', () => {
			const emoji = createEmoji({ representation: undefined });

			expect(convertMediaToImageEmoji(emoji)).toBe(emoji);
		});
	});

	describe('when only the representation is a media representation', () => {
		it('converts the representation using the mediaPath when no new image path is supplied', () => {
			const emoji = createEmoji();

			expect(convertMediaToImageEmoji(emoji)).toEqual({
				...emoji,
				representation: { imagePath: mediaRep.mediaPath, width: 24, height: 24 },
			});
		});

		it('converts the representation using the new image path', () => {
			const result = convertMediaToImageEmoji(createEmoji(), newImagePath);

			expect(result.representation).toEqual({ imagePath: newImagePath, width: 24, height: 24 });
		});

		it('ignores the new image path for the representation when useAlt is true', () => {
			const result = convertMediaToImageEmoji(createEmoji(), newImagePath, true);

			expect(result.representation).toEqual({
				imagePath: mediaRep.mediaPath,
				width: 24,
				height: 24,
			});
		});

		it('does not add an altRepresentation key when the emoji has none', () => {
			const result = convertMediaToImageEmoji(createEmoji(), newImagePath);

			expect('altRepresentation' in result).toBe(false);
		});

		it('keeps a non-media altRepresentation untouched', () => {
			const result = convertMediaToImageEmoji(
				createEmoji({ altRepresentation: imageAltRep }),
				newImagePath,
			);

			expect(result.altRepresentation).toBe(imageAltRep);
			expect(result.representation).toEqual({ imagePath: newImagePath, width: 24, height: 24 });
		});
	});

	describe('when only the altRepresentation is a media representation', () => {
		it('keeps the non-media representation untouched and converts the altRepresentation', () => {
			const emoji = createEmoji({ representation: imageRep, altRepresentation: mediaAltRep });

			const result = convertMediaToImageEmoji(emoji);

			expect(result.representation).toBe(imageRep);
			expect(result.altRepresentation).toEqual({
				imagePath: mediaAltRep.mediaPath,
				width: 48,
				height: 48,
			});
		});

		it('applies the new image path to the altRepresentation when useAlt is true', () => {
			const emoji = createEmoji({ representation: imageRep, altRepresentation: mediaAltRep });

			const result = convertMediaToImageEmoji(emoji, newImagePath, true);

			expect(result.representation).toBe(imageRep);
			expect(result.altRepresentation).toEqual({
				imagePath: newImagePath,
				width: 48,
				height: 48,
			});
		});

		it('does not apply the new image path to the altRepresentation when useAlt is false', () => {
			const emoji = createEmoji({ representation: imageRep, altRepresentation: mediaAltRep });

			const result = convertMediaToImageEmoji(emoji, newImagePath, false);

			expect(result.altRepresentation).toEqual({
				imagePath: mediaAltRep.mediaPath,
				width: 48,
				height: 48,
			});
		});
	});

	describe('when both representations are media representations', () => {
		const emoji = createEmoji({ altRepresentation: mediaAltRep });

		it('converts both using their mediaPaths when no new image path is supplied', () => {
			expect(convertMediaToImageEmoji(emoji)).toEqual({
				...emoji,
				representation: { imagePath: mediaRep.mediaPath, width: 24, height: 24 },
				altRepresentation: { imagePath: mediaAltRep.mediaPath, width: 48, height: 48 },
			});
		});

		it('applies the new image path only to the representation by default', () => {
			const result = convertMediaToImageEmoji(emoji, newImagePath);

			expect(result.representation).toEqual({ imagePath: newImagePath, width: 24, height: 24 });
			expect(result.altRepresentation).toEqual({
				imagePath: mediaAltRep.mediaPath,
				width: 48,
				height: 48,
			});
		});

		it('applies the new image path only to the altRepresentation when useAlt is true', () => {
			const result = convertMediaToImageEmoji(emoji, newImagePath, true);

			expect(result.representation).toEqual({
				imagePath: mediaRep.mediaPath,
				width: 24,
				height: 24,
			});
			expect(result.altRepresentation).toEqual({
				imagePath: newImagePath,
				width: 48,
				height: 48,
			});
		});
	});

	it('preserves the other emoji properties', () => {
		const emoji = createEmoji({ fallback: ':media:', creatorUserId: 'user-1', order: 7 });

		const result = convertMediaToImageEmoji(emoji, newImagePath);

		expect(result).toEqual({
			...emoji,
			representation: { imagePath: newImagePath, width: 24, height: 24 },
		});
	});

	it('does not mutate the supplied emoji', () => {
		const emoji = createEmoji({ altRepresentation: mediaAltRep });

		const result = convertMediaToImageEmoji(emoji, newImagePath);

		expect(result).not.toBe(emoji);
		expect(emoji).toEqual(createEmoji({ altRepresentation: mediaAltRep }));
		expect(emoji.representation).toBe(mediaRep);
		expect(emoji.altRepresentation).toBe(mediaAltRep);
	});
});
