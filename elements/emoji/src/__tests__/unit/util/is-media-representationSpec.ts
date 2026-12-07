import type { EmojiImageRepresentation, EmojiRepresentation } from '../../../types';
import { isMediaRepresentation } from '../../../util/is-media-representation';

describe('isMediaRepresentation', () => {
	it('returns true for a representation with a media path', () => {
		const rep: EmojiRepresentation = {
			mediaPath: 'https://media.example.com/file/abc/image',
			width: 24,
			height: 24,
		};

		expect(isMediaRepresentation(rep)).toBe(true);
	});

	it('returns false for an image representation', () => {
		const rep: EmojiRepresentation = {
			imagePath: 'https://example.com/emoji.png',
			width: 24,
			height: 24,
		};

		expect(isMediaRepresentation(rep)).toBe(false);
	});

	it('returns false for a sprite representation', () => {
		const rep: EmojiRepresentation = {
			sprite: { url: 'https://example.com/sprite.png', row: 1, column: 1, height: 24, width: 24 },
			x: 0,
			y: 0,
			xIndex: 0,
			yIndex: 0,
			width: 24,
			height: 24,
		};

		expect(isMediaRepresentation(rep)).toBe(false);
	});

	it('returns false for a bare image representation that only has dimensions', () => {
		const rep: EmojiImageRepresentation = { width: 24, height: 24 };

		expect(isMediaRepresentation(rep)).toBe(false);
	});

	it('returns false when the media path is empty', () => {
		expect(isMediaRepresentation({ mediaPath: '', width: 24, height: 24 })).toBe(false);
	});

	it('returns false for an undefined representation', () => {
		expect(isMediaRepresentation(undefined)).toBe(false);
	});

	it('returns false for a null representation', () => {
		expect(isMediaRepresentation(null as unknown as EmojiRepresentation)).toBe(false);
	});

	it('narrows the representation type so the media path is accessible', () => {
		const rep: EmojiRepresentation = {
			mediaPath: 'https://media.example.com/file/abc/image',
			width: 24,
			height: 24,
		};
		const paths: string[] = [];

		if (isMediaRepresentation(rep)) {
			paths.push(rep.mediaPath);
		}

		expect(paths).toEqual(['https://media.example.com/file/abc/image']);
	});
});
