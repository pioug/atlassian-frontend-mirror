import type { EmojiServiceRepresentation, SpriteServiceRepresentation } from '../../../types';
import { isSpriteServiceRepresentation } from '../../../util/is-sprite-service-representation';

const spriteServiceRepresentation: SpriteServiceRepresentation = {
	spriteRef: 'https://example.com/sprite.png',
	x: 216,
	y: 108,
	xIndex: 3,
	yIndex: 1,
	width: 72,
	height: 72,
};

describe('isSpriteServiceRepresentation', () => {
	it('returns true for a service representation that references a sprite sheet', () => {
		expect(isSpriteServiceRepresentation(spriteServiceRepresentation)).toBe(true);
	});

	it('returns false for an image service representation', () => {
		expect(
			isSpriteServiceRepresentation({
				imagePath: 'https://example.com/emoji.png',
				width: 24,
				height: 24,
			}),
		).toBe(false);
	});

	it('returns false for a resolved sprite representation without a sprite reference', () => {
		const { spriteRef, ...position } = spriteServiceRepresentation;
		const resolved = {
			...position,
			sprite: { url: spriteRef, row: 6, column: 7, height: 1024, width: 1024 },
		};

		expect(isSpriteServiceRepresentation(resolved as unknown as EmojiServiceRepresentation)).toBe(
			false,
		);
	});

	it('returns false when the sprite reference is empty', () => {
		expect(isSpriteServiceRepresentation({ ...spriteServiceRepresentation, spriteRef: '' })).toBe(
			false,
		);
	});

	it('returns false for an undefined representation', () => {
		expect(isSpriteServiceRepresentation(undefined as unknown as EmojiServiceRepresentation)).toBe(
			false,
		);
	});

	it('returns false for a null representation', () => {
		expect(isSpriteServiceRepresentation(null as unknown as EmojiServiceRepresentation)).toBe(
			false,
		);
	});

	it('narrows the representation type so the sprite reference is accessible', () => {
		const rep: EmojiServiceRepresentation = spriteServiceRepresentation;
		const refs: string[] = [];

		if (isSpriteServiceRepresentation(rep)) {
			refs.push(rep.spriteRef);
		}

		expect(refs).toEqual(['https://example.com/sprite.png']);
	});
});
