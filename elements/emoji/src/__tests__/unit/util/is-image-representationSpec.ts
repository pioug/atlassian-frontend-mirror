import type {
	EmojiImageRepresentation,
	ImageRepresentation,
	MediaApiRepresentation,
	SpriteRepresentation,
	SpriteServiceRepresentation,
} from '../../../types';
import { isImageRepresentation } from '../../../util/is-image-representation';

describe('isImageRepresentation', () => {
	it('returns true for a representation with an imagePath', () => {
		const rep: ImageRepresentation = {
			imagePath: 'https://example.com/emoji.png',
			width: 24,
			height: 24,
		};

		expect(isImageRepresentation(rep)).toBe(true);
	});

	it('returns true for a data URL imagePath', () => {
		expect(
			isImageRepresentation({ imagePath: 'data:image/png;base64,AAAA', width: 1, height: 1 }),
		).toBe(true);
	});

	it('returns false for an empty imagePath', () => {
		expect(isImageRepresentation({ imagePath: '', width: 24, height: 24 })).toBe(false);
	});

	it('returns false for a media representation', () => {
		const rep: MediaApiRepresentation = {
			mediaPath: 'https://media.example.com/file/abc/image',
			width: 24,
			height: 24,
		};

		expect(isImageRepresentation(rep)).toBe(false);
	});

	it('returns false for a sprite representation', () => {
		const rep: SpriteRepresentation = {
			sprite: { url: 'https://example.com/sprite.png', row: 1, column: 1, height: 64, width: 64 },
			x: 0,
			y: 0,
			xIndex: 0,
			yIndex: 0,
			width: 32,
			height: 32,
		};

		expect(isImageRepresentation(rep)).toBe(false);
	});

	it('returns false for a sprite service representation', () => {
		const rep: SpriteServiceRepresentation = {
			spriteRef: 'https://example.com/sprite.png',
			x: 0,
			y: 0,
			xIndex: 0,
			yIndex: 0,
			width: 32,
			height: 32,
		};

		expect(isImageRepresentation(rep)).toBe(false);
	});

	it('returns false for a representation that only has dimensions', () => {
		const rep: EmojiImageRepresentation = { width: 24, height: 24 };

		expect(isImageRepresentation(rep)).toBe(false);
	});

	it('returns false for an undefined representation', () => {
		expect(isImageRepresentation(undefined)).toBe(false);
	});

	it('returns false for a null representation', () => {
		expect(isImageRepresentation(null as any)).toBe(false);
	});
});
