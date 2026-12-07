import { denormaliseServiceAltRepresentation } from '../../../api/denormaliseServiceAltRepresentation';
import type {
	ImageRepresentation,
	MediaApiToken,
	SpriteServiceRepresentation,
	SpriteSheet,
} from '../../../types';

const mediaUrl = 'https://media.example.com/';
const spriteRef = 'https://example.com/sprites/people.png';

const mediaApiToken: MediaApiToken = {
	url: mediaUrl,
	clientId: 'client-id',
	jwt: 'jwt',
	collectionName: 'emoji-collection',
	expiresAt: 1234,
};

const spriteSheet: SpriteSheet = {
	url: spriteRef,
	row: 41,
	column: 56,
	height: 2952,
	width: 4032,
};

const xxxhdpiImage: ImageRepresentation = {
	imagePath: 'https://example.com/emoji-xxxhdpi.png',
	height: 128,
	width: 128,
};

const xhdpiImage: ImageRepresentation = {
	imagePath: 'https://example.com/emoji-xhdpi.png',
	height: 64,
	width: 64,
};

describe('denormaliseServiceAltRepresentation', () => {
	it('returns undefined when there are no alt representations', () => {
		expect(denormaliseServiceAltRepresentation()).toBeUndefined();
		expect(denormaliseServiceAltRepresentation(undefined, { mediaApiToken })).toBeUndefined();
	});

	it('returns undefined for an empty alt representations map', () => {
		expect(denormaliseServiceAltRepresentation({})).toBeUndefined();
		expect(denormaliseServiceAltRepresentation({}, { mediaApiToken })).toBeUndefined();
	});

	it('returns the XXXHDPI image representation', () => {
		expect(denormaliseServiceAltRepresentation({ XXXHDPI: xxxhdpiImage })).toEqual({
			imagePath: 'https://example.com/emoji-xxxhdpi.png',
			height: 128,
			width: 128,
		});
	});

	it('picks XXXHDPI when several scales are returned', () => {
		expect(
			denormaliseServiceAltRepresentation({ XHDPI: xhdpiImage, XXXHDPI: xxxhdpiImage }),
		).toEqual(xxxhdpiImage);
	});

	it('returns undefined when only other scales are returned', () => {
		expect(denormaliseServiceAltRepresentation({ XHDPI: xhdpiImage })).toBeUndefined();
	});

	it('converts an alt image served by the media api into a media representation', () => {
		const mediaImage: ImageRepresentation = {
			imagePath: `${mediaUrl}file/abc/image?scale=XXXHDPI`,
			height: 128,
			width: 128,
		};

		expect(denormaliseServiceAltRepresentation({ XXXHDPI: mediaImage }, { mediaApiToken })).toEqual(
			{
				mediaPath: `${mediaUrl}file/abc/image?scale=XXXHDPI`,
				height: 128,
				width: 128,
			},
		);
	});

	it('keeps an alt image that is not served by the media api', () => {
		expect(
			denormaliseServiceAltRepresentation({ XXXHDPI: xxxhdpiImage }, { mediaApiToken }),
		).toEqual(xxxhdpiImage);
	});

	it('resolves an alt sprite representation against the sprite sheets in the meta', () => {
		const sprite: SpriteServiceRepresentation = {
			spriteRef,
			x: 10,
			y: 20,
			height: 144,
			width: 144,
			xIndex: 1,
			yIndex: 2,
		};

		expect(
			denormaliseServiceAltRepresentation(
				{ XXXHDPI: sprite },
				{ spriteSheets: { [spriteRef]: spriteSheet } },
			),
		).toEqual({
			sprite: spriteSheet,
			x: 10,
			y: 20,
			height: 144,
			width: 144,
			xIndex: 1,
			yIndex: 2,
		});
	});

	it('returns undefined for an alt sprite representation that cannot be resolved', () => {
		const sprite: SpriteServiceRepresentation = {
			spriteRef,
			x: 10,
			y: 20,
			height: 144,
			width: 144,
			xIndex: 1,
			yIndex: 2,
		};

		expect(denormaliseServiceAltRepresentation({ XXXHDPI: sprite })).toBeUndefined();
	});
});
