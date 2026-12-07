import { denormaliseEmojiServiceResponse } from '../../../api/denormaliseEmojiServiceResponse';
import type {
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

const spriteRepresentation: SpriteServiceRepresentation = {
	spriteRef,
	x: 216,
	y: 2304,
	height: 72,
	width: 75,
	xIndex: 3,
	yIndex: 32,
};

const mediaApiToken: MediaApiToken = {
	url: mediaUrl,
	clientId: 'client-id',
	jwt: 'jwt',
	collectionName: 'emoji-collection',
	expiresAt: 1234,
};

const buildImageEmoji = (
	id: string,
	overrides: Partial<EmojiServiceDescriptionWithVariations> = {},
): EmojiServiceDescriptionWithVariations => ({
	id,
	name: `emoji ${id}`,
	shortName: `:${id}:`,
	type: 'SITE',
	category: 'CUSTOM',
	order: -1,
	representation: {
		imagePath: `https://example.com/${id}.png`,
		height: 64,
		width: 64,
	},
	searchable: true,
	...overrides,
});

describe('denormaliseEmojiServiceResponse', () => {
	it('returns no emojis for an empty response', () => {
		expect(denormaliseEmojiServiceResponse({ emojis: [] })).toEqual({
			emojis: [],
			mediaApiToken: undefined,
		});
	});

	it('keeps the emojis in the order returned by the service', () => {
		const { emojis } = denormaliseEmojiServiceResponse({
			emojis: [buildImageEmoji('c'), buildImageEmoji('a'), buildImageEmoji('b')],
		});

		expect(emojis.map((emoji) => emoji.id)).toEqual(['c', 'a', 'b']);
	});

	describe('mediaApiToken', () => {
		it('is undefined when the response has no meta', () => {
			expect(
				denormaliseEmojiServiceResponse({ emojis: [buildImageEmoji('a')] }).mediaApiToken,
			).toBeUndefined();
		});

		it('is undefined when the meta has no media api token', () => {
			expect(
				denormaliseEmojiServiceResponse({
					emojis: [buildImageEmoji('a')],
					meta: { spriteSheets: {} },
				}).mediaApiToken,
			).toBeUndefined();
		});

		it('is passed through from the meta', () => {
			expect(
				denormaliseEmojiServiceResponse({ emojis: [], meta: { mediaApiToken } }).mediaApiToken,
			).toBe(mediaApiToken);
		});
	});

	describe('emoji fields', () => {
		it('keeps the descriptive fields of the service emoji', () => {
			const { emojis } = denormaliseEmojiServiceResponse({
				emojis: [
					buildImageEmoji('standup', {
						fallback: ':standup:',
						ascii: [':s'],
						creatorUserId: 'user-1',
						createdDate: '2017-09-21T07:47:35Z',
						keywords: ['meeting'],
					}),
				],
			});

			expect(emojis).toEqual([
				{
					id: 'standup',
					name: 'emoji standup',
					shortName: ':standup:',
					type: 'SITE',
					category: 'CUSTOM',
					order: -1,
					searchable: true,
					fallback: ':standup:',
					ascii: [':s'],
					creatorUserId: 'user-1',
					createdDate: '2017-09-21T07:47:35Z',
					keywords: ['meeting'],
					representation: {
						imagePath: 'https://example.com/standup.png',
						height: 64,
						width: 64,
					},
					skinVariations: [],
				},
			]);
		});

		it('does not modify the service response it was given', () => {
			const response = {
				emojis: [
					buildImageEmoji('a', {
						altRepresentations: {
							XXXHDPI: { imagePath: 'https://example.com/a-large.png', height: 128, width: 128 },
						},
						skinVariations: [buildImageEmoji('a-skin')],
					}),
				],
				meta: { mediaApiToken },
			};
			const snapshot = JSON.parse(JSON.stringify(response));

			denormaliseEmojiServiceResponse(response);

			expect(response).toEqual(snapshot);
		});
	});

	describe('representation', () => {
		it('resolves a sprite representation against the sprite sheets in the meta', () => {
			const { emojis } = denormaliseEmojiServiceResponse({
				emojis: [buildImageEmoji('grin', { representation: spriteRepresentation })],
				meta: { spriteSheets: { [spriteRef]: spriteSheet } },
			});

			expect(emojis[0].representation).toEqual({
				sprite: spriteSheet,
				x: 216,
				y: 2304,
				height: 72,
				width: 75,
				xIndex: 3,
				yIndex: 32,
			});
		});

		it('leaves the representation undefined when the sprite sheet is unknown', () => {
			const { emojis } = denormaliseEmojiServiceResponse({
				emojis: [buildImageEmoji('grin', { representation: spriteRepresentation })],
				meta: { spriteSheets: {} },
			});

			expect(emojis).toHaveLength(1);
			expect(emojis[0].id).toBe('grin');
			expect(emojis[0].representation).toBeUndefined();
		});

		it('converts images served by the media api and leaves other images alone', () => {
			const { emojis } = denormaliseEmojiServiceResponse({
				emojis: [
					buildImageEmoji('media', {
						representation: { imagePath: `${mediaUrl}file/media/image`, height: 48, width: 48 },
					}),
					buildImageEmoji('plain'),
				],
				meta: { mediaApiToken },
			});

			expect(emojis[0].representation).toEqual({
				mediaPath: `${mediaUrl}file/media/image`,
				height: 48,
				width: 48,
			});
			expect(emojis[1].representation).toEqual({
				imagePath: 'https://example.com/plain.png',
				height: 64,
				width: 64,
			});
		});
	});

	describe('altRepresentation', () => {
		it('is not added to the emoji when the service returns no alt representations', () => {
			const { emojis } = denormaliseEmojiServiceResponse({
				emojis: [buildImageEmoji('a'), buildImageEmoji('b', { altRepresentations: {} })],
			});

			expect(emojis[0]).not.toHaveProperty('altRepresentation');
			expect(emojis[1]).not.toHaveProperty('altRepresentation');
		});

		it('is built from the XXXHDPI alt representation and the service map is dropped', () => {
			const { emojis } = denormaliseEmojiServiceResponse({
				emojis: [
					buildImageEmoji('a', {
						altRepresentations: {
							XXXHDPI: { imagePath: `${mediaUrl}file/a/large`, height: 128, width: 128 },
						},
					}),
				],
				meta: { mediaApiToken },
			});

			expect(emojis[0].altRepresentation).toEqual({
				mediaPath: `${mediaUrl}file/a/large`,
				height: 128,
				width: 128,
			});
			expect(emojis[0]).not.toHaveProperty('altRepresentations');
		});
	});

	describe('skinVariations', () => {
		it('is an empty list when the service emoji has none', () => {
			const { emojis } = denormaliseEmojiServiceResponse({ emojis: [buildImageEmoji('a')] });

			expect(emojis[0].skinVariations).toEqual([]);
		});

		it('denormalises each skin variation and links it to its base emoji', () => {
			const { emojis } = denormaliseEmojiServiceResponse({
				emojis: [
					buildImageEmoji('thumbsup', {
						representation: spriteRepresentation,
						skinVariations: [
							buildImageEmoji('thumbsup-2', {
								representation: { ...spriteRepresentation, x: 288, xIndex: 4 },
							}),
							buildImageEmoji('thumbsup-3', {
								representation: { ...spriteRepresentation, x: 360, xIndex: 5 },
							}),
						],
					}),
				],
				meta: { spriteSheets: { [spriteRef]: spriteSheet } },
			});

			expect(emojis[0].skinVariations).toEqual([
				expect.objectContaining({
					id: 'thumbsup-2',
					baseId: 'thumbsup',
					representation: {
						sprite: spriteSheet,
						x: 288,
						y: 2304,
						height: 72,
						width: 75,
						xIndex: 4,
						yIndex: 32,
					},
				}),
				expect.objectContaining({
					id: 'thumbsup-3',
					baseId: 'thumbsup',
					representation: {
						sprite: spriteSheet,
						x: 360,
						y: 2304,
						height: 72,
						width: 75,
						xIndex: 5,
						yIndex: 32,
					},
				}),
			]);
		});
	});
});
