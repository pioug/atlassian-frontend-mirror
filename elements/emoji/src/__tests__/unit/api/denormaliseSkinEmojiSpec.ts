import { denormaliseSkinEmoji } from '../../../api/denormaliseSkinEmoji';
import type {
	EmojiServiceDescription,
	EmojiServiceDescriptionWithVariations,
	MediaApiToken,
	SpriteServiceRepresentation,
	SpriteSheet,
} from '../../../types';

const spriteRef = 'https://example.com/sprites/people.png';
const mediaUrl = 'https://media.example.com/';

const spriteSheet: SpriteSheet = {
	url: spriteRef,
	row: 41,
	column: 56,
	height: 2952,
	width: 4032,
};

const mediaApiToken: MediaApiToken = {
	url: mediaUrl,
	clientId: 'client-id',
	jwt: 'jwt',
	collectionName: 'emoji-collection',
	expiresAt: 1234,
};

const spriteRepresentation = (x: number): SpriteServiceRepresentation => ({
	spriteRef,
	x,
	y: 0,
	height: 72,
	width: 72,
	xIndex: x / 72,
	yIndex: 0,
});

const buildSkin = (
	id: string,
	overrides: Partial<EmojiServiceDescription> = {},
): EmojiServiceDescription => ({
	id,
	name: 'thumbs up',
	shortName: `:thumbsup-${id}:`,
	type: 'STANDARD',
	category: 'PEOPLE',
	order: 5,
	representation: {
		imagePath: `https://example.com/${id}.png`,
		height: 64,
		width: 64,
	},
	searchable: false,
	...overrides,
});

const buildEmoji = (
	skinVariations?: EmojiServiceDescription[],
): EmojiServiceDescriptionWithVariations => ({
	id: '1f44d',
	name: 'thumbs up',
	shortName: ':thumbsup:',
	type: 'STANDARD',
	category: 'PEOPLE',
	order: 5,
	representation: {
		imagePath: 'https://example.com/1f44d.png',
		height: 64,
		width: 64,
	},
	searchable: true,
	...(skinVariations ? { skinVariations } : {}),
});

describe('denormaliseSkinEmoji', () => {
	it('returns an empty list when the emoji has no skin variations', () => {
		expect(denormaliseSkinEmoji(buildEmoji())).toEqual([]);
	});

	it('returns an empty list when the skin variations are empty', () => {
		expect(denormaliseSkinEmoji(buildEmoji([]))).toEqual([]);
	});

	it('links each skin variation back to the base emoji and keeps its own fields', () => {
		const result = denormaliseSkinEmoji(buildEmoji([buildSkin('1f44d-1f3fb')]));

		expect(result).toEqual([
			{
				baseId: '1f44d',
				id: '1f44d-1f3fb',
				name: 'thumbs up',
				shortName: ':thumbsup-1f44d-1f3fb:',
				type: 'STANDARD',
				category: 'PEOPLE',
				order: 5,
				searchable: false,
				representation: {
					imagePath: 'https://example.com/1f44d-1f3fb.png',
					height: 64,
					width: 64,
				},
			},
		]);
	});

	it('keeps the skin variations in their original order', () => {
		const result = denormaliseSkinEmoji(
			buildEmoji([buildSkin('1f44d-1f3fb'), buildSkin('1f44d-1f3fc'), buildSkin('1f44d-1f3fd')]),
		);

		expect(result.map((skin) => skin.id)).toEqual(['1f44d-1f3fb', '1f44d-1f3fc', '1f44d-1f3fd']);
		expect(result.map((skin) => (skin as { baseId?: string }).baseId)).toEqual([
			'1f44d',
			'1f44d',
			'1f44d',
		]);
	});

	it('resolves sprite representations against the sprite sheets in the meta', () => {
		const result = denormaliseSkinEmoji(
			buildEmoji([
				buildSkin('1f44d-1f3fb', { representation: spriteRepresentation(72) }),
				buildSkin('1f44d-1f3fc', { representation: spriteRepresentation(144) }),
			]),
			{ spriteSheets: { [spriteRef]: spriteSheet } },
		);

		expect(result.map((skin) => skin.representation)).toEqual([
			{ sprite: spriteSheet, x: 72, y: 0, height: 72, width: 72, xIndex: 1, yIndex: 0 },
			{ sprite: spriteSheet, x: 144, y: 0, height: 72, width: 72, xIndex: 2, yIndex: 0 },
		]);
	});

	it('leaves the representation undefined when a sprite cannot be resolved', () => {
		const [skin] = denormaliseSkinEmoji(
			buildEmoji([buildSkin('1f44d-1f3fb', { representation: spriteRepresentation(72) })]),
		);

		expect(skin.representation).toBeUndefined();
		expect(skin.id).toBe('1f44d-1f3fb');
	});

	it('converts representations served by the media api into media representations', () => {
		const [skin] = denormaliseSkinEmoji(
			buildEmoji([
				buildSkin('site-skin', {
					representation: { imagePath: `${mediaUrl}file/skin/image`, height: 32, width: 32 },
				}),
			]),
			{ mediaApiToken },
		);

		expect(skin.representation).toEqual({
			mediaPath: `${mediaUrl}file/skin/image`,
			height: 32,
			width: 32,
		});
	});

	it('denormalises the alt representations into a single altRepresentation', () => {
		const [skin] = denormaliseSkinEmoji(
			buildEmoji([
				buildSkin('1f44d-1f3fb', {
					altRepresentations: {
						XXXHDPI: {
							imagePath: 'https://example.com/1f44d-1f3fb-large.png',
							height: 128,
							width: 128,
						},
					},
				}),
			]),
		);

		expect(skin.altRepresentation).toEqual({
			imagePath: 'https://example.com/1f44d-1f3fb-large.png',
			height: 128,
			width: 128,
		});
		expect(skin).not.toHaveProperty('altRepresentations');
	});

	it('has no altRepresentation when the skin variation has none', () => {
		const [withoutAlt, withEmptyAlt] = denormaliseSkinEmoji(
			buildEmoji([buildSkin('1f44d-1f3fb'), buildSkin('1f44d-1f3fc', { altRepresentations: {} })]),
		);

		expect(withoutAlt.altRepresentation).toBeUndefined();
		expect(withEmptyAlt.altRepresentation).toBeUndefined();
		expect(withEmptyAlt).not.toHaveProperty('altRepresentations');
	});

	it('does not modify the service emoji it was given', () => {
		const emoji = buildEmoji([
			buildSkin('1f44d-1f3fb', {
				altRepresentations: {
					XXXHDPI: { imagePath: 'https://example.com/large.png', height: 128, width: 128 },
				},
			}),
		]);
		const snapshot = JSON.parse(JSON.stringify(emoji));

		denormaliseSkinEmoji(emoji, { mediaApiToken });

		expect(emoji).toEqual(snapshot);
	});
});
