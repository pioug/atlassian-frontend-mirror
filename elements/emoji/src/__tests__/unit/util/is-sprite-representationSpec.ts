import type { EmojiRepresentation, SpriteRepresentation } from '../../../types';
import { isSpriteRepresentation } from '../../../util/is-sprite-representation';

const spriteRepresentation: SpriteRepresentation = {
	sprite: { url: 'https://example.com/sprite.png', row: 6, column: 7, height: 1024, width: 1024 },
	x: 216,
	y: 108,
	xIndex: 3,
	yIndex: 1,
	width: 72,
	height: 72,
};

describe('isSpriteRepresentation', () => {
	it('returns true for a representation that references a sprite sheet', () => {
		expect(isSpriteRepresentation(spriteRepresentation)).toBe(true);
	});

	it('returns false for an image representation', () => {
		expect(
			isSpriteRepresentation({
				imagePath: 'https://example.com/emoji.png',
				width: 24,
				height: 24,
			}),
		).toBe(false);
	});

	it('returns false for a media API representation', () => {
		expect(
			isSpriteRepresentation({
				mediaPath: 'https://media.example.com/file/abc/image',
				width: 24,
				height: 24,
			}),
		).toBe(false);
	});

	it('returns false for a sprite service representation that has not been resolved to a sprite sheet', () => {
		const { sprite, ...position } = spriteRepresentation;
		const serviceRepresentation = { ...position, spriteRef: sprite.url };

		expect(isSpriteRepresentation(serviceRepresentation as unknown as EmojiRepresentation)).toBe(
			false,
		);
	});

	it('returns false when the sprite is missing', () => {
		const rep = { ...spriteRepresentation, sprite: undefined };

		expect(isSpriteRepresentation(rep as unknown as EmojiRepresentation)).toBe(false);
	});

	it('returns false for an undefined representation', () => {
		expect(isSpriteRepresentation(undefined)).toBe(false);
	});

	it('returns false for a null representation', () => {
		expect(isSpriteRepresentation(null as unknown as EmojiRepresentation)).toBe(false);
	});

	it('narrows the representation type so the sprite sheet is accessible', () => {
		const rep: EmojiRepresentation = spriteRepresentation;
		const urls: string[] = [];

		if (isSpriteRepresentation(rep)) {
			urls.push(rep.sprite.url);
		}

		expect(urls).toEqual(['https://example.com/sprite.png']);
	});
});
