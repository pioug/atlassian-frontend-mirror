import type {
	ImageRepresentation,
	MediaApiRepresentation,
	SpriteRepresentation,
} from '../../../types';
import { hasDataURLImage } from '../../../util/has-data-url-image';

const image = (imagePath: string): ImageRepresentation => ({ imagePath, width: 24, height: 24 });

describe('hasDataURLImage', () => {
	it('returns true for an image representation with a data URL', () => {
		expect(hasDataURLImage(image('data:image/png;base64,AAAA'))).toBe(true);
	});

	it('returns true for a data URL of any mime type', () => {
		expect(hasDataURLImage(image('data:image/gif;base64,R0lGOD'))).toBe(true);
	});

	it('returns false for an image representation with an http URL', () => {
		expect(hasDataURLImage(image('https://example.com/emoji.png'))).toBe(false);
	});

	it('returns false when the data prefix is not at the start of the path', () => {
		expect(hasDataURLImage(image('https://example.com/?u=data:image/png;base64,AAAA'))).toBe(false);
		expect(hasDataURLImage(image(' data:image/png;base64,AAAA'))).toBe(false);
	});

	it('is case-sensitive about the data prefix', () => {
		expect(hasDataURLImage(image('DATA:image/png;base64,AAAA'))).toBe(false);
	});

	it('returns false for an image representation with an empty path', () => {
		expect(hasDataURLImage(image(''))).toBe(false);
	});

	it('returns false for a media representation, even with a data URL path', () => {
		const rep: MediaApiRepresentation = {
			mediaPath: 'data:image/png;base64,AAAA',
			width: 24,
			height: 24,
		};

		expect(hasDataURLImage(rep)).toBe(false);
	});

	it('returns false for a sprite representation', () => {
		const rep: SpriteRepresentation = {
			sprite: { url: 'data:image/png;base64,AAAA', row: 1, column: 1, height: 64, width: 64 },
			x: 0,
			y: 0,
			xIndex: 0,
			yIndex: 0,
			width: 32,
			height: 32,
		};

		expect(hasDataURLImage(rep)).toBe(false);
	});

	it('returns false for an undefined representation', () => {
		expect(hasDataURLImage(undefined)).toBe(false);
	});
});
