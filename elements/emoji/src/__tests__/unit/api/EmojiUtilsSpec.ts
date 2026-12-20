import { utils as serviceUtils } from '@atlaskit/util-service-support/constants';

import { calculateScale as calculateScaleModule } from '../../../api/calculateScale';
import { denormaliseEmojiServiceResponse as denormaliseEmojiServiceResponseModule } from '../../../api/denormaliseEmojiServiceResponse';
import { denormaliseServiceAltRepresentation as denormaliseServiceAltRepresentationModule } from '../../../api/denormaliseServiceAltRepresentation';
import { denormaliseServiceRepresentation as denormaliseServiceRepresentationModule } from '../../../api/denormaliseServiceRepresentation';
import { denormaliseSkinEmoji as denormaliseSkinEmojiModule } from '../../../api/denormaliseSkinEmoji';
import { emojiRequest as emojiRequestModule } from '../../../api/emojiRequest';
import * as EmojiUtils from '../../../api/EmojiUtils';
import {
	calculateScale,
	denormaliseEmojiServiceResponse,
	denormaliseServiceAltRepresentation,
	denormaliseServiceRepresentation,
	denormaliseSkinEmoji,
	type EmojiLoaderConfig,
	emojiRequest,
	getAltRepresentation,
	getPixelRatio,
	isMediaApiUrl,
	shouldUseAltRepresentation,
} from '../../../api/EmojiUtils';
import { getAltRepresentation as getAltRepresentationModule } from '../../../api/getAltRepresentation';
import { getPixelRatio as getPixelRatioModule } from '../../../api/getPixelRatio';
import { isMediaApiUrl as isMediaApiUrlModule } from '../../../api/isMediaApiUrl';
import { shouldUseAltRepresentation as shouldUseAltRepresentationModule } from '../../../api/shouldUseAltRepresentation';
import type {
	AltRepresentations,
	EmojiDescription,
	EmojiMeta,
	EmojiServiceDescription,
	EmojiServiceDescriptionWithVariations,
	EmojiServiceRepresentation,
	EmojiServiceResponse,
	ImageRepresentation,
	MediaApiToken,
	SpriteRepresentation,
	SpriteServiceRepresentation,
	SpriteSheet,
} from '../../../types';
import { customCategory } from '../../../util/constants';
import { isEmojiVariationDescription } from '../../../util/is-emoji-variation-description';
import debug from '../../../util/logger';
import { defaultMediaApiToken, mediaEmoji, mediaServiceEmoji } from '../_test-data';

jest.mock('@atlaskit/util-service-support/constants', () => ({
	utils: {
		requestService: jest.fn(),
	},
}));

jest.mock('../../../util/logger', () => ({
	__esModule: true,
	default: jest.fn(),
}));

const mockRequestService = jest.mocked(serviceUtils.requestService);
const mockDebug = jest.mocked(debug);

const originalDescriptor = Object.getOwnPropertyDescriptor(window, 'devicePixelRatio');

const setDevicePixelRatio = (value: number | undefined): void => {
	Object.defineProperty(window, 'devicePixelRatio', {
		configurable: true,
		writable: true,
		value,
	});
};

const restoreDevicePixelRatio = (): void => {
	if (originalDescriptor) {
		Object.defineProperty(window, 'devicePixelRatio', originalDescriptor);
	} else {
		delete (window as { devicePixelRatio?: number }).devicePixelRatio;
	}
};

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

describe('EmojiUtils', () => {
	describe('#denormaliseEmojiServiceResponse', () => {
		const emojiFields = ['id', 'name', 'shortName', 'type', 'category', 'order'];

		const checkFields = (
			actual: { [key: string]: any } = {},
			expected: { [key: string]: any } = {},
			fields: string[] = [],
		) => {
			fields.forEach((field) => {
				expect(actual[field]).toEqual(expected[field]);
			});
		};

		it('denormaliseEmojiServiceResponse emoji with sprite', () => {
			const spriteRef = 'http://spriteref/test.png';
			const emoji: EmojiServiceDescriptionWithVariations = {
				id: '1f600',
				name: 'grinning face',
				shortName: 'grinning',
				type: 'STANDARD',
				category: 'PEOPLE',
				order: 1,
				skinVariations: [
					{
						id: '1f600-1f3fb',
						name: 'grinning face',
						shortName: ':grinning::skin-tone-2',
						type: 'STANDARD',
						category: 'PEOPLE',
						order: 1,
						representation: {
							spriteRef,
							x: 666,
							y: 777,
							height: 42,
							width: 43,
							xIndex: 6,
							yIndex: 23,
						},
						searchable: true,
					},
				],
				representation: {
					spriteRef,
					x: 216,
					y: 2304,
					height: 72,
					width: 75,
					xIndex: 3,
					yIndex: 32,
				},
				searchable: true,
			};
			const spriteSheet = {
				url: spriteRef,
				row: 41,
				column: 56,
				height: 2952,
				width: 4032,
			};
			const emojiResponse = denormaliseEmojiServiceResponse({
				emojis: [emoji],
				meta: {
					spriteSheets: {
						[spriteRef]: spriteSheet,
					},
				},
			});
			const emojis = emojiResponse.emojis;
			expect(emojis.length).toEqual(1);
			const e = emojis[0];
			checkFields(e, emoji, emojiFields);
			const spriteFields = ['x', 'y', 'height', 'width', 'xIndex', 'yIndex'];
			// @ts-expect-error - TS18048 - Value may be undefined.
			checkFields(e.representation, emoji.representation, spriteFields);
			const spriteSheetFields = ['url', 'row', 'column', 'height', 'width'];
			// @ts-expect-error - TS18048 - Value may be undefined.
			const representation = e.representation as SpriteRepresentation;
			checkFields(representation && representation.sprite, spriteSheet, spriteSheetFields);
			// @ts-expect-error - TS18048 - Value may be undefined.
			expect(e.skinVariations && e.skinVariations.length).toEqual(1);
			// @ts-expect-error - TS18048 - Value may be undefined.
			if (e.skinVariations && emoji.skinVariations && emoji.skinVariations.length) {
				// @ts-expect-error - TS18048 - Value may be undefined.
				const skinEmoji0 = e.skinVariations[0];
				checkFields(skinEmoji0, emoji.skinVariations[0], spriteFields);
				// @ts-expect-error - TS18048 - Value may be undefined.
				const skinEmoji0Rep = skinEmoji0.representation as SpriteRepresentation;
				checkFields(skinEmoji0Rep.sprite, spriteSheet, spriteSheetFields);

				if (isEmojiVariationDescription(skinEmoji0)) {
					// @ts-expect-error - TS18048 - Value may be undefined.
					expect(skinEmoji0.baseId).toEqual(e.id);
				} else {
					fail('The skin variation emoji did not contain a baseId');
				}
			}
		});

		it('denormaliseEmojis emoji with image', () => {
			const emoji = {
				id: '13d29267-ff9e-4892-a484-1a1eef3b5ca3',
				name: 'standup.png',
				shortName: 'standup.png',
				type: 'SITE',
				category: customCategory,
				order: -1,
				skinVariations: [
					{
						id: '13d29267-ff9e-4892-a484-1a1eef3b5c45',
						name: 'standup-large.png',
						shortName: ':standup-large:',
						type: 'SITE',
						category: customCategory,
						order: -1,
						representation: {
							imagePath: 'https://something/something2.png',
							height: 666,
							width: 666,
						},
						searchable: true,
					},
				],
				representation: {
					imagePath: 'https://something/something.png',
					height: 64,
					width: 64,
				},
				searchable: true,
			};
			const emojiResponse = denormaliseEmojiServiceResponse({
				emojis: [emoji],
			});
			const emojis = emojiResponse.emojis;
			expect(emojis.length).toEqual(1);
			const e = emojis[0];
			checkFields(e, emoji, emojiFields);

			// @ts-expect-error - TS18048 - Value may be undefined.
			checkFields(e.representation, emoji.representation, ['imagePath', 'height', 'width']);
			// @ts-expect-error - TS18048 - Value may be undefined.
			expect(e.skinVariations && e.skinVariations.length).toEqual(1);
			// @ts-expect-error - TS18048 - Value may be undefined.
			checkFields(e.skinVariations && e.skinVariations[0], emoji.skinVariations[0], [
				'imagePath',
				'height',
				'width',
			]);
		});

		it('maps out the ascii field when present', () => {
			const emoji = {
				id: '1f603',
				name: 'smiling face with open mouth',
				fallback: '😃',
				type: 'STANDARD',
				category: 'PEOPLE',
				order: 2,
				representation: {
					spriteRef: 'http:/example.com/sprite.png',
					x: 34,
					y: 0,
					height: 32,
					width: 32,
					xIndex: 1,
					yIndex: 0,
				},
				ascii: [':D', ':-D', '=D'],
				shortName: ':smiley:',
				searchable: true,
			};
			const emojiResponse = denormaliseEmojiServiceResponse({
				emojis: [emoji],
			});
			// @ts-expect-error - TS2532 - Value may be undefined.
			expect(emojiResponse.emojis[0].ascii).toEqual([':D', ':-D', '=D']);
		});

		it('denormalise includes emoji created date and creator user id when present', () => {
			const expectedDate = '2017-09-21T07:47:35Z';
			const expectedUserId = '655363:79c1186c-f343-4c9f-a84a-3a7680327da9';
			const spriteRef = 'http://spriteref/test.png';
			const emoji: EmojiServiceDescription = {
				id: '1f600',
				name: 'monkey trousers',
				shortName: 'monkey_trousers',
				type: 'CUSTOM',
				category: 'PEOPLE',
				order: 1,
				representation: {
					spriteRef,
					x: 216,
					y: 2304,
					height: 72,
					width: 75,
					xIndex: 3,
					yIndex: 32,
				},
				searchable: true,
				creatorUserId: expectedUserId,
				createdDate: expectedDate,
			};

			const emojiResponse = denormaliseEmojiServiceResponse({
				emojis: [emoji],
				meta: {},
			});

			const emojis = emojiResponse.emojis;
			expect(emojis.length).toEqual(1);
			const e = emojis[0];

			// @ts-expect-error - TS18048 - Value may be undefined.
			expect(e.createdDate).toEqual(expectedDate);
			// @ts-expect-error - TS18048 - Value may be undefined.
			expect(e.creatorUserId).toEqual(expectedUserId);
		});
	});

	it('denormalise works when created date and creator user id are not present', () => {
		const expectedName = 'monkey trousers';
		const spriteRef = 'http://spriteref/test.png';
		const emoji: EmojiServiceDescription = {
			id: '1f600',
			name: expectedName,
			shortName: 'monkey_trousers',
			type: 'CUSTOM',
			category: 'PEOPLE',
			order: 1,
			representation: {
				spriteRef,
				x: 216,
				y: 2304,
				height: 72,
				width: 75,
				xIndex: 3,
				yIndex: 32,
			},
			searchable: true,
		};

		const emojiResponse = denormaliseEmojiServiceResponse({
			emojis: [emoji],
			meta: {},
		});

		const emojis = emojiResponse.emojis;
		expect(emojis.length).toEqual(1);
		const e = emojis[0];

		// @ts-expect-error - TS18048 - Value may be undefined.
		expect(e.createdDate === undefined).toEqual(true);
		// @ts-expect-error - TS18048 - Value may be undefined.
		expect(e.creatorUserId === undefined).toEqual(true);
		// @ts-expect-error - TS18048 - Value may be undefined.
		expect(e.name).toEqual(expectedName);
	});

	describe('#denormaliseServiceRepresentation', () => {
		it('media emoji converted to media representation', () => {
			const mediaApiToken = defaultMediaApiToken();
			const emojiServiceData: EmojiServiceResponse = {
				emojis: [mediaServiceEmoji],
				meta: {
					mediaApiToken,
				},
			};
			const serviceRepresentation = mediaServiceEmoji.representation as ImageRepresentation;
			expect(serviceRepresentation.imagePath.indexOf(mediaApiToken.url)).toEqual(0);

			const emojiData = denormaliseEmojiServiceResponse(emojiServiceData);
			expect(emojiData.mediaApiToken).toEqual(mediaApiToken);
			expect(emojiData.emojis.length).toEqual(1);

			const convertedEmoji = emojiData.emojis[0];
			expect(convertedEmoji).toEqual(mediaEmoji);
		});
	});

	describe('#denormaliseServiceAltRepresentation', () => {
		it('handles missing altRepresentations field', () => {
			const emoji: EmojiServiceDescription = {
				id: '13d29267-ff9e-4892-a484-1a1eef3b5ca3',
				name: 'standup.png',
				shortName: 'standup.png',
				type: 'SITE',
				category: customCategory,
				order: -1,
				representation: {
					imagePath: 'https://something/something.png',
					height: 64,
					width: 64,
				},
				searchable: true,
			};
			const emojiResponse = denormaliseEmojiServiceResponse({
				emojis: [emoji],
				meta: {},
			});

			const convertedEmoji = emojiResponse.emojis[0];
			// @ts-expect-error - TS18048 - Value may be undefined.
			expect(convertedEmoji.altRepresentation).toEqual(undefined);
		});

		it('handles an empty altRepresentations map', () => {
			const emoji: EmojiServiceDescription = {
				id: '13d29267-ff9e-4892-a484-1a1eef3b5ca3',
				name: 'standup.png',
				shortName: 'standup.png',
				type: 'SITE',
				category: customCategory,
				order: -1,
				representation: {
					imagePath: 'https://something/something.png',
					height: 64,
					width: 64,
				},
				altRepresentations: {},
				searchable: true,
			};
			const emojiResponse = denormaliseEmojiServiceResponse({
				emojis: [emoji],
				meta: {},
			});

			const convertedEmoji = emojiResponse.emojis[0];
			// @ts-expect-error - TS18048 - Value may be undefined.
			expect(convertedEmoji.altRepresentation).toEqual(undefined);
		});

		it('uses the DPI returned by the altRepresentations map', () => {
			const emoji: EmojiServiceDescription = {
				id: '13d29267-ff9e-4892-a484-1a1eef3b5ca3',
				name: 'standup.png',
				shortName: 'standup.png',
				type: 'SITE',
				category: customCategory,
				order: -1,
				representation: {
					imagePath: 'https://something/something.png',
					height: 64,
					width: 64,
				},
				altRepresentations: {
					XXXHDPI: {
						imagePath: 'https://something/something3.png',
						height: 128,
						width: 128,
					},
				},
				searchable: true,
			};
			const emojiResponse = denormaliseEmojiServiceResponse({
				emojis: [emoji],
				meta: {},
			});

			const convertedEmoji = emojiResponse.emojis[0];
			// @ts-expect-error - TS18048 - Value may be undefined.
			expect(convertedEmoji.altRepresentation).toEqual({
				imagePath: 'https://something/something3.png',
				height: 128,
				width: 128,
			});
		});
	});

	describe('#shouldUseAltRepresentation', () => {
		const emoji: EmojiDescription = {
			id: '13d29267-ff9e-4892-a484-1a1eef3b5ca3',
			name: 'standup.png',
			shortName: 'standup.png',
			type: 'SITE',
			category: customCategory,
			order: -1,
			representation: {
				imagePath: 'https://something/something.png',
				height: 64,
				width: 64,
			},
			altRepresentation: {
				imagePath: 'https://something/something3.png',
				height: 128,
				width: 128,
			},
			searchable: true,
		};

		it('is true if fitToHeight is larger than representation.height', () => {
			expect(shouldUseAltRepresentation(emoji, 96)).toEqual(true);
		});

		it('is false if no fitToHeight param', () => {
			expect(shouldUseAltRepresentation(emoji)).toEqual(false);
		});

		it('is false if no altRepresentation', () => {
			const { altRepresentation, ...lowRes } = emoji;
			expect(shouldUseAltRepresentation(lowRes, 96)).toEqual(false);
		});

		it('is false if fitToHeight is less than representation.height', () => {
			expect(shouldUseAltRepresentation(emoji, 48)).toEqual(false);
		});
	});

	describe('deprecated re-exports', () => {
		it.each([
			['emojiRequest', emojiRequestModule],
			['getPixelRatio', getPixelRatioModule],
			['getAltRepresentation', getAltRepresentationModule],
			['isMediaApiUrl', isMediaApiUrlModule],
			['denormaliseServiceRepresentation', denormaliseServiceRepresentationModule],
			['denormaliseServiceAltRepresentation', denormaliseServiceAltRepresentationModule],
			['denormaliseSkinEmoji', denormaliseSkinEmojiModule],
			['denormaliseEmojiServiceResponse', denormaliseEmojiServiceResponseModule],
			['shouldUseAltRepresentation', shouldUseAltRepresentationModule],
			['calculateScale', calculateScaleModule],
		] as const)('still exposes %s from its dedicated module', (exportName, implementation) => {
			expect(EmojiUtils[exportName]).toBe(implementation);
		});

		it('does not expose anything beyond the documented re-exports', () => {
			expect(Object.keys(EmojiUtils).sort()).toEqual([
				'calculateScale',
				'denormaliseEmojiServiceResponse',
				'denormaliseServiceAltRepresentation',
				'denormaliseServiceRepresentation',
				'denormaliseSkinEmoji',
				'emojiRequest',
				'getAltRepresentation',
				'getPixelRatio',
				'isMediaApiUrl',
				'shouldUseAltRepresentation',
			]);
		});
	});
});

const serviceResponse: EmojiServiceResponse = {
	emojis: [],
	meta: {},
};

describe('emojiRequest', () => {
	beforeEach(() => {
		mockRequestService.mockReset();
		mockRequestService.mockResolvedValue(serviceResponse);
	});

	afterEach(() => {
		restoreDevicePixelRatio();
	});

	it('resolves with the response from the emoji service', async () => {
		await expect(emojiRequest({ url: 'https://emoji.example.com/' })).resolves.toBe(
			serviceResponse,
		);
		expect(mockRequestService).toHaveBeenCalledTimes(1);
	});

	it('rejects when the emoji service request fails', async () => {
		const error = new Error('service unavailable');
		mockRequestService.mockRejectedValue(error);

		await expect(emojiRequest({ url: 'https://emoji.example.com/' })).rejects.toBe(error);
	});

	describe('service config', () => {
		it('passes the provider config through without the getRatio function', async () => {
			const securityProvider = () => ({ headers: { Authorization: 'Bearer token' } });
			const refreshedSecurityProvider = () => Promise.resolve({ headers: {} });
			const provider: EmojiLoaderConfig = {
				url: 'https://emoji.example.com/',
				securityProvider,
				refreshedSecurityProvider,
				getRatio: () => 1,
			};

			await emojiRequest(provider);

			// @ts-expect-error - TS2532 - Value may be undefined.
			expect(mockRequestService.mock.calls[0][0]).toEqual({
				url: 'https://emoji.example.com/',
				securityProvider,
				refreshedSecurityProvider,
			});
			// @ts-expect-error - TS2532 - Value may be undefined.
			expect(mockRequestService.mock.calls[0][0]).not.toHaveProperty('getRatio');
		});
	});

	describe('scale query params', () => {
		it('only requests the altScale when getRatio reports a standard display', async () => {
			await emojiRequest({ url: 'https://emoji.example.com/', getRatio: () => 1 });

			// @ts-expect-error - TS2532 - Value may be undefined.
			expect(mockRequestService.mock.calls[0][1]).toEqual({
				queryParams: { altScale: 'XXXHDPI', preferredRepresentation: 'IMAGE' },
			});
		});

		it('requests the high resolution scale when getRatio reports a retina display', async () => {
			await emojiRequest({ url: 'https://emoji.example.com/', getRatio: () => 2 });

			// @ts-expect-error - TS2532 - Value may be undefined.
			expect(mockRequestService.mock.calls[0][1]).toEqual({
				queryParams: {
					scale: 'XXXHDPI',
					altScale: 'XXXHDPI',
					preferredRepresentation: 'IMAGE',
				},
			});
		});

		it('falls back to the device pixel ratio of a retina display when no getRatio is supplied', async () => {
			setDevicePixelRatio(2);

			await emojiRequest({ url: 'https://emoji.example.com/' });

			// @ts-expect-error - TS2532 - Value may be undefined.
			expect(mockRequestService.mock.calls[0][1]).toEqual({
				queryParams: {
					scale: 'XXXHDPI',
					altScale: 'XXXHDPI',
					preferredRepresentation: 'IMAGE',
				},
			});
		});

		it('falls back to the device pixel ratio of a standard display when no getRatio is supplied', async () => {
			setDevicePixelRatio(1);

			await emojiRequest({ url: 'https://emoji.example.com/' });

			// @ts-expect-error - TS2532 - Value may be undefined.
			expect(mockRequestService.mock.calls[0][1]).toEqual({
				queryParams: { altScale: 'XXXHDPI', preferredRepresentation: 'IMAGE' },
			});
		});

		it('prefers the supplied getRatio over the device pixel ratio', async () => {
			setDevicePixelRatio(2);

			await emojiRequest({ url: 'https://emoji.example.com/', getRatio: () => 1 });

			// @ts-expect-error - TS2532 - Value may be undefined.
			expect(mockRequestService.mock.calls[0][1]?.queryParams).not.toHaveProperty('scale');
		});
	});

	describe('request options', () => {
		it('merges the supplied query params with the scale and representation params', async () => {
			await emojiRequest(
				{ url: 'https://emoji.example.com/', getRatio: () => 2 },
				{ queryParams: { maxVersion: 2 } },
			);

			// @ts-expect-error - TS2532 - Value may be undefined.
			expect(mockRequestService.mock.calls[0][1]?.queryParams).toEqual({
				scale: 'XXXHDPI',
				altScale: 'XXXHDPI',
				maxVersion: 2,
				preferredRepresentation: 'IMAGE',
			});
		});

		it('lets the supplied query params override the calculated scale', async () => {
			await emojiRequest(
				{ url: 'https://emoji.example.com/', getRatio: () => 2 },
				{ queryParams: { scale: 'MDPI', altScale: 'XHDPI' } },
			);

			// @ts-expect-error - TS2532 - Value may be undefined.
			expect(mockRequestService.mock.calls[0][1]?.queryParams).toEqual({
				scale: 'MDPI',
				altScale: 'XHDPI',
				preferredRepresentation: 'IMAGE',
			});
		});

		it('always requests the IMAGE representation, even when the caller asks for another', async () => {
			await emojiRequest(
				{ url: 'https://emoji.example.com/', getRatio: () => 1 },
				{ queryParams: { preferredRepresentation: 'SPRITE' } },
			);

			// @ts-expect-error - TS2532 - Value may be undefined.
			expect(mockRequestService.mock.calls[0][1]?.queryParams).toEqual({
				altScale: 'XXXHDPI',
				preferredRepresentation: 'IMAGE',
			});
		});

		it('passes the other request options through untouched', async () => {
			const requestInit = { method: 'POST', headers: { 'X-Custom': 'value' } };

			await emojiRequest(
				{ url: 'https://emoji.example.com/', getRatio: () => 1 },
				{ path: 'site', requestInit, ignoreResponsePayload: true },
			);

			// @ts-expect-error - TS2532 - Value may be undefined.
			expect(mockRequestService.mock.calls[0][1]).toEqual({
				path: 'site',
				requestInit,
				ignoreResponsePayload: true,
				queryParams: { altScale: 'XXXHDPI', preferredRepresentation: 'IMAGE' },
			});
		});

		it('does not modify the options object it was given', async () => {
			const options = { path: 'site', queryParams: { maxVersion: 2 } };

			await emojiRequest({ url: 'https://emoji.example.com/', getRatio: () => 2 }, options);

			expect(options).toEqual({ path: 'site', queryParams: { maxVersion: 2 } });
		});
	});
});

describe('getPixelRatio', () => {
	afterEach(() => {
		jest.restoreAllMocks();
		restoreDevicePixelRatio();
	});

	it('returns the device pixel ratio of a standard display', () => {
		setDevicePixelRatio(1);

		expect(getPixelRatio()).toBe(1);
	});

	it('returns the device pixel ratio of a retina display', () => {
		setDevicePixelRatio(2);

		expect(getPixelRatio()).toBe(2);
	});

	it('returns fractional device pixel ratios unchanged', () => {
		setDevicePixelRatio(1.5);

		expect(getPixelRatio()).toBe(1.5);
	});

	it('reads the current value on each call rather than caching it', () => {
		setDevicePixelRatio(1);
		expect(getPixelRatio()).toBe(1);

		setDevicePixelRatio(3);
		expect(getPixelRatio()).toBe(3);
	});

	it('returns 0 when there is no window (e.g. server side rendering)', () => {
		setDevicePixelRatio(2);
		jest.spyOn(globalThis, 'window', 'get').mockReturnValue(undefined as never);

		expect(getPixelRatio()).toBe(0);
	});
});

const xxxhdpi: ImageRepresentation = {
	imagePath: 'https://example.com/emoji-xxxhdpi.png',
	height: 128,
	width: 128,
};

const xhdpi: ImageRepresentation = {
	imagePath: 'https://example.com/emoji-xhdpi.png',
	height: 64,
	width: 64,
};

describe('getAltRepresentation', () => {
	afterEach(() => {
		restoreDevicePixelRatio();
	});

	it('returns the XXXHDPI representation on a standard display', () => {
		setDevicePixelRatio(1);

		expect(getAltRepresentation({ XXXHDPI: xxxhdpi })).toBe(xxxhdpi);
	});

	it('returns the XXXHDPI representation on a retina display', () => {
		setDevicePixelRatio(2);

		expect(getAltRepresentation({ XXXHDPI: xxxhdpi })).toBe(xxxhdpi);
	});

	it('picks XXXHDPI out of several available scales', () => {
		setDevicePixelRatio(1);
		const reps: AltRepresentations = { XHDPI: xhdpi, XXXHDPI: xxxhdpi };

		expect(getAltRepresentation(reps)).toBe(xxxhdpi);
	});

	it('returns undefined when the XXXHDPI scale is not available', () => {
		setDevicePixelRatio(1);

		expect(getAltRepresentation({ XHDPI: xhdpi })).toBeUndefined();
	});

	it('returns undefined for an empty map', () => {
		setDevicePixelRatio(1);

		expect(getAltRepresentation({})).toBeUndefined();
	});
});

describe('isMediaApiUrl', () => {
	it('is true when the url starts with the media api token url', () => {
		expect(isMediaApiUrl(`${mediaUrl}file/abc/image`, { mediaApiToken })).toBe(true);
	});

	it('is true when the url is exactly the media api token url', () => {
		expect(isMediaApiUrl(mediaUrl, { mediaApiToken })).toBe(true);
	});

	it('is false when the url points at a different host', () => {
		expect(isMediaApiUrl('https://cdn.example.com/file/abc/image', { mediaApiToken })).toBe(false);
	});

	it('is false when the media api url only appears part way through the url', () => {
		expect(isMediaApiUrl(`https://proxy.example.com/?target=${mediaUrl}`, { mediaApiToken })).toBe(
			false,
		);
	});

	it('is false when the url is only a prefix of the media api url', () => {
		expect(isMediaApiUrl('https://media', { mediaApiToken })).toBe(false);
	});

	it('is false for an empty url', () => {
		expect(isMediaApiUrl('', { mediaApiToken })).toBe(false);
	});

	it('is case sensitive', () => {
		expect(isMediaApiUrl('HTTPS://MEDIA.EXAMPLE.COM/file', { mediaApiToken })).toBe(false);
	});

	it('is false when no meta is supplied', () => {
		expect(isMediaApiUrl(`${mediaUrl}file/abc/image`)).toBe(false);
		expect(isMediaApiUrl(`${mediaUrl}file/abc/image`, undefined)).toBe(false);
	});

	it('is false when the meta has no media api token', () => {
		const meta: EmojiMeta = { spriteSheets: {} };

		expect(isMediaApiUrl(`${mediaUrl}file/abc/image`, {})).toBe(false);
		expect(isMediaApiUrl(`${mediaUrl}file/abc/image`, meta)).toBe(false);
	});
});

const imageRepresentation: ImageRepresentation = {
	imagePath: 'https://example.com/emoji.png',
	height: 64,
	width: 48,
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

const buildSpriteRepresentation = (x: number): SpriteServiceRepresentation => ({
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
				buildSkin('1f44d-1f3fb', { representation: buildSpriteRepresentation(72) }),
				buildSkin('1f44d-1f3fc', { representation: buildSpriteRepresentation(144) }),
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
			buildEmoji([buildSkin('1f44d-1f3fb', { representation: buildSpriteRepresentation(72) })]),
		);

		// @ts-expect-error - TS18048 - Value may be undefined.
		expect(skin.representation).toBeUndefined();
		// @ts-expect-error - TS18048 - Value may be undefined.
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

		// @ts-expect-error - TS18048 - Value may be undefined.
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

		// @ts-expect-error - TS18048 - Value may be undefined.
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

		// @ts-expect-error - TS18048 - Value may be undefined.
		expect(withoutAlt.altRepresentation).toBeUndefined();
		// @ts-expect-error - TS18048 - Value may be undefined.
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

			// @ts-expect-error - TS2532 - Value may be undefined.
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
			// @ts-expect-error - TS2532 - Value may be undefined.
			expect(emojis[0].id).toBe('grin');
			// @ts-expect-error - TS2532 - Value may be undefined.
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

			// @ts-expect-error - TS2532 - Value may be undefined.
			expect(emojis[0].representation).toEqual({
				mediaPath: `${mediaUrl}file/media/image`,
				height: 48,
				width: 48,
			});
			// @ts-expect-error - TS2532 - Value may be undefined.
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

			// @ts-expect-error - TS2532 - Value may be undefined.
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

			// @ts-expect-error - TS2532 - Value may be undefined.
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

			// @ts-expect-error - TS2532 - Value may be undefined.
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

describe('shouldUseAltRepresentation', () => {
	const emoji: EmojiDescription = {
		id: 'emoji-id',
		name: 'standup',
		shortName: ':standup:',
		type: 'SITE',
		category: 'CUSTOM',
		order: -1,
		representation: {
			imagePath: 'https://example.com/standup.png',
			height: 64,
			width: 64,
		},
		altRepresentation: {
			imagePath: 'https://example.com/standup-large.png',
			height: 128,
			width: 128,
		},
		searchable: true,
	};

	beforeEach(() => {
		setDevicePixelRatio(1);
	});

	afterEach(() => {
		restoreDevicePixelRatio();
	});

	describe('on a standard display', () => {
		it('is true when fitToHeight is larger than the representation height', () => {
			expect(shouldUseAltRepresentation(emoji, 65)).toBe(true);
		});

		it('is false when fitToHeight equals the representation height', () => {
			expect(shouldUseAltRepresentation(emoji, 64)).toBe(false);
		});

		it('is false when fitToHeight is smaller than the representation height', () => {
			expect(shouldUseAltRepresentation(emoji, 48)).toBe(false);
		});
	});

	describe('on a retina display', () => {
		beforeEach(() => {
			setDevicePixelRatio(2);
		});

		it('is true when double the fitToHeight is larger than the representation height', () => {
			expect(shouldUseAltRepresentation(emoji, 48)).toBe(true);
		});

		it('is false when double the fitToHeight equals the representation height', () => {
			expect(shouldUseAltRepresentation(emoji, 32)).toBe(false);
		});

		it('is false when double the fitToHeight is smaller than the representation height', () => {
			expect(shouldUseAltRepresentation(emoji, 20)).toBe(false);
		});
	});

	it('doubles the fitToHeight for any pixel ratio above 1', () => {
		setDevicePixelRatio(1.5);

		// 40 alone is below the 64px representation, 80 is above it.
		expect(shouldUseAltRepresentation(emoji, 40)).toBe(true);
	});

	it('is false when no fitToHeight is supplied', () => {
		expect(shouldUseAltRepresentation(emoji)).toBe(false);
		expect(shouldUseAltRepresentation(emoji, undefined)).toBe(false);
	});

	it('is false when fitToHeight is 0', () => {
		expect(shouldUseAltRepresentation(emoji, 0)).toBe(false);
	});

	it('is false when the emoji has no altRepresentation', () => {
		const { altRepresentation: _altRepresentation, ...withoutAlt } = emoji;

		expect(shouldUseAltRepresentation(withoutAlt, 96)).toBe(false);
	});

	it('is false when the emoji has no representation', () => {
		expect(shouldUseAltRepresentation({ ...emoji, representation: undefined }, 96)).toBe(false);
	});

	it('compares against the height of a media representation', () => {
		const mediaEmoji: EmojiDescription = {
			...emoji,
			representation: { mediaPath: 'https://media.example.com/standup.png', height: 24, width: 24 },
		};

		expect(shouldUseAltRepresentation(mediaEmoji, 30)).toBe(true);
		expect(shouldUseAltRepresentation(mediaEmoji, 20)).toBe(false);
	});

	it('compares against the height of a sprite representation', () => {
		const spriteEmoji: EmojiDescription = {
			...emoji,
			representation: {
				sprite: { url: 'https://example.com/sprite.png', row: 1, column: 1, height: 32, width: 32 },
				height: 32,
				width: 32,
				x: 0,
				y: 0,
				xIndex: 0,
				yIndex: 0,
			},
		};

		expect(shouldUseAltRepresentation(spriteEmoji, 40)).toBe(true);
		expect(shouldUseAltRepresentation(spriteEmoji, 32)).toBe(false);
	});
});

describe('calculateScale', () => {
	it('requests the high resolution scale and altScale on a retina display', () => {
		expect(calculateScale(() => 2)).toEqual({ scale: 'XXXHDPI', altScale: 'XXXHDPI' });
	});

	it('requests the high resolution scale for a fractional ratio just above 1', () => {
		expect(calculateScale(() => 1.01)).toEqual({ scale: 'XXXHDPI', altScale: 'XXXHDPI' });
	});

	it('only requests the altScale when the pixel ratio is exactly 1', () => {
		const result = calculateScale(() => 1);

		expect(result).toEqual({ altScale: 'XXXHDPI' });
		expect(result).not.toHaveProperty('scale');
	});

	it('only requests the altScale when the pixel ratio is below 1', () => {
		expect(calculateScale(() => 0.5)).toEqual({ altScale: 'XXXHDPI' });
	});

	it('only requests the altScale when the pixel ratio is 0 (no window available)', () => {
		expect(calculateScale(() => 0)).toEqual({ altScale: 'XXXHDPI' });
	});

	it('falls back to the default set when the ratio is not a number', () => {
		expect(calculateScale(() => NaN)).toEqual({ altScale: 'XXXHDPI' });
		expect(calculateScale(() => undefined as unknown as number)).toEqual({
			altScale: 'XXXHDPI',
		});
	});

	it('reads the ratio lazily through the supplied getter', () => {
		const getRatio = jest.fn(() => 3);

		calculateScale(getRatio);

		expect(getRatio).toHaveBeenCalledTimes(1);
	});

	it('returns a fresh object on every call', () => {
		const first = calculateScale(() => 1);
		const second = calculateScale(() => 1);

		expect(first).not.toBe(second);
	});
});
