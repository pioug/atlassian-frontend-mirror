import { denormaliseServiceRepresentation } from '../../../api/denormaliseServiceRepresentation';
import type {
	EmojiMeta,
	EmojiServiceRepresentation,
	ImageRepresentation,
	MediaApiToken,
	SpriteServiceRepresentation,
	SpriteSheet,
} from '../../../types';
import debug from '../../../util/logger';

jest.mock('../../../util/logger', () => ({
	__esModule: true,
	default: jest.fn(),
}));

const mockDebug = jest.mocked(debug);

const spriteRef = 'https://example.com/sprites/people.png';
const mediaUrl = 'https://media.example.com/';

const spriteSheet: SpriteSheet = {
	url: spriteRef,
	row: 41,
	column: 56,
	height: 2952,
	width: 4032,
};

const spriteRepresentation: SpriteServiceRepresentation = {
	spriteRef,
	x: 216,
	y: 2304,
	height: 72,
	width: 75,
	xIndex: 3,
	yIndex: 32,
};

const imageRepresentation: ImageRepresentation = {
	imagePath: 'https://example.com/emoji.png',
	height: 64,
	width: 48,
};

const mediaApiToken: MediaApiToken = {
	url: mediaUrl,
	clientId: 'client-id',
	jwt: 'jwt',
	collectionName: 'emoji-collection',
	expiresAt: 1234,
};

describe('denormaliseServiceRepresentation', () => {
	beforeEach(() => {
		mockDebug.mockClear();
	});

	describe('sprite representations', () => {
		it('replaces the sprite reference with the sprite sheet from the meta', () => {
			const result = denormaliseServiceRepresentation(spriteRepresentation, {
				spriteSheets: { [spriteRef]: spriteSheet },
			});

			expect(result).toEqual({
				sprite: spriteSheet,
				x: 216,
				y: 2304,
				height: 72,
				width: 75,
				xIndex: 3,
				yIndex: 32,
			});
			expect(result).not.toHaveProperty('spriteRef');
			expect(mockDebug).not.toHaveBeenCalled();
		});

		it('picks the sprite sheet matching the reference when several are available', () => {
			const otherSheet: SpriteSheet = { ...spriteSheet, url: 'https://example.com/other.png' };

			const result = denormaliseServiceRepresentation(spriteRepresentation, {
				spriteSheets: { [otherSheet.url]: otherSheet, [spriteRef]: spriteSheet },
			});

			expect(result).toHaveProperty('sprite', spriteSheet);
		});

		it('fails the conversion when the referenced sprite sheet is not in the meta', () => {
			const meta: EmojiMeta = {
				spriteSheets: { 'https://example.com/other.png': spriteSheet },
			};

			expect(denormaliseServiceRepresentation(spriteRepresentation, meta)).toBeUndefined();
			expect(mockDebug).toHaveBeenCalledWith(expect.any(String), spriteRepresentation, meta);
		});

		it('fails the conversion when the meta has no sprite sheets', () => {
			expect(denormaliseServiceRepresentation(spriteRepresentation, {})).toBeUndefined();
			expect(mockDebug).toHaveBeenCalledTimes(1);
		});

		it('fails the conversion when there is no meta', () => {
			expect(denormaliseServiceRepresentation(spriteRepresentation)).toBeUndefined();
			expect(mockDebug).toHaveBeenCalledWith(expect.any(String), spriteRepresentation, undefined);
		});
	});

	describe('image representations', () => {
		it('keeps an image representation when there is no meta', () => {
			expect(denormaliseServiceRepresentation(imageRepresentation)).toEqual({
				imagePath: 'https://example.com/emoji.png',
				height: 64,
				width: 48,
			});
			expect(mockDebug).not.toHaveBeenCalled();
		});

		it('returns a copy containing only the image fields', () => {
			const representation = {
				...imageRepresentation,
				unexpected: 'field',
			} as ImageRepresentation;

			const result = denormaliseServiceRepresentation(representation);

			expect(result).not.toBe(representation);
			expect(result).toEqual(imageRepresentation);
			expect(result).not.toHaveProperty('unexpected');
		});

		it('keeps an image representation when the meta has no media api token', () => {
			expect(
				denormaliseServiceRepresentation(imageRepresentation, {
					spriteSheets: { [spriteRef]: spriteSheet },
				}),
			).toEqual(imageRepresentation);
		});

		it('keeps an image representation that is not served by the media api', () => {
			expect(denormaliseServiceRepresentation(imageRepresentation, { mediaApiToken })).toEqual(
				imageRepresentation,
			);
		});

		it('converts an image served by the media api into a media representation', () => {
			const representation: ImageRepresentation = {
				imagePath: `${mediaUrl}file/abc/image`,
				height: 64,
				width: 48,
			};

			const result = denormaliseServiceRepresentation(representation, { mediaApiToken });

			expect(result).toEqual({
				mediaPath: `${mediaUrl}file/abc/image`,
				height: 64,
				width: 48,
			});
			expect(result).not.toHaveProperty('imagePath');
			expect(mockDebug).not.toHaveBeenCalled();
		});
	});

	describe('unsupported representations', () => {
		it('fails the conversion for an undefined representation', () => {
			expect(
				denormaliseServiceRepresentation(undefined as unknown as EmojiServiceRepresentation),
			).toBeUndefined();
			expect(mockDebug).toHaveBeenCalledTimes(1);
		});

		it('fails the conversion for a representation with neither a sprite nor an image', () => {
			const representation = { height: 10, width: 10 } as unknown as EmojiServiceRepresentation;

			expect(
				denormaliseServiceRepresentation(representation, {
					mediaApiToken,
					spriteSheets: { [spriteRef]: spriteSheet },
				}),
			).toBeUndefined();
			expect(mockDebug).toHaveBeenCalledTimes(1);
		});

		it('fails the conversion for an image representation with an empty path', () => {
			expect(
				denormaliseServiceRepresentation({ imagePath: '', height: 10, width: 10 }),
			).toBeUndefined();
		});
	});
});
