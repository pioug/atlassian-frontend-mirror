import { messages } from '../../../components/i18n';
import type {
	EmojiDescription,
	EmojiDescriptionWithVariations,
	EmojiId,
	EmojiImageRepresentation,
	EmojiRepresentation,
	EmojiServiceRepresentation,
	EmojiVariationDescription,
	ImageRepresentation,
	MediaApiRepresentation,
	OptionalEmojiDescription,
	SpriteRepresentation,
	SpriteServiceRepresentation,
} from '../../../types';
import { customCategory, dataURLPrefix } from '../../../util/constants';
import * as typeHelpers from '../../../util/type-helpers';
import {
	buildEmojiDescriptionWithAltRepresentation,
	containsEmojiId,
	convertImageToMediaRepresentation,
	convertMediaToImageEmoji,
	convertMediaToImageRepresentation,
	getCategoryId,
	hasDataURLImage,
	isEmojiDescription,
	isEmojiDescriptionWithVariations,
	isEmojiIdEqual,
	isEmojiVariationDescription,
	isImageRepresentation,
	isLoadedMediaEmoji,
	isMediaEmoji,
	isMediaRepresentation,
	isMessagesKey,
	isPromise,
	isSpriteRepresentation,
	isSpriteServiceRepresentation,
	toEmojiId,
	toOptionalEmojiId,
} from '../../../util/type-helpers';
import { evilburnsEmoji, mediaEmoji } from '../_test-data';

describe('isSpriteServiceRepresentation', () => {
	const spriteServiceRepresentation: SpriteServiceRepresentation = {
		spriteRef: 'https://example.com/sprite.png',
		x: 216,
		y: 108,
		xIndex: 3,
		yIndex: 1,
		width: 72,
		height: 72,
	};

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

describe('isSpriteRepresentation', () => {
	const spriteRepresentation: SpriteRepresentation = {
		sprite: { url: 'https://example.com/sprite.png', row: 6, column: 7, height: 1024, width: 1024 },
		x: 216,
		y: 108,
		xIndex: 3,
		yIndex: 1,
		width: 72,
		height: 72,
	};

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

describe('isPromise', () => {
	it('returns true for a resolved promise', () => {
		expect(isPromise(Promise.resolve('value'))).toBe(true);
	});

	it('returns true for a pending promise', () => {
		expect(isPromise(new Promise(() => {}))).toBe(true);
	});

	it('returns true for a rejected promise', () => {
		const rejected = Promise.reject(new Error('rejected'));
		// Avoid an unhandled rejection failing the test run
		rejected.catch(() => {});

		expect(isPromise(rejected)).toBe(true);
	});

	it('returns true for the promise returned by an async function', () => {
		const asyncFn = async () => 'value';

		expect(isPromise(asyncFn())).toBe(true);
	});

	it('returns true for a thenable object', () => {
		expect(isPromise({ then: () => {} })).toBe(true);
	});

	it.each([
		['undefined', undefined],
		['null', null],
		['false', false],
		['true', true],
		['zero', 0],
		['a non-zero number', 42],
		['an empty string', ''],
		['a non-empty string', 'then'],
		['an empty object', {}],
		['an array', [Promise.resolve()]],
		['a function', () => Promise.resolve()],
		['an object with an undefined then', { then: undefined }],
		['an emoji-like object', { id: '1f600', shortName: ':grinning:' }],
	])('returns false for %s', (_description, value) => {
		expect(isPromise(value)).toBe(false);
	});

	it('narrows a value-or-promise union', async () => {
		const values: (string | Promise<string>)[] = ['sync', Promise.resolve('async')];

		const resolved = await Promise.all(
			values.map((value) => (isPromise<string>(value) ? value.then((v) => `${v}!`) : value)),
		);

		expect(resolved).toEqual(['sync', 'async!']);
	});
});

describe('isEmojiDescription', () => {
	const emoji: EmojiDescription = {
		id: '1f601',
		shortName: ':grin:',
		type: 'STANDARD',
		category: 'PEOPLE',
		searchable: true,
		representation: undefined,
	};

	it('accepts a full emoji description', () => {
		expect(isEmojiDescription(emoji)).toBeTruthy();
	});

	it('accepts any object with a shortName and a type', () => {
		expect(isEmojiDescription({ shortName: ':grin:', type: 'SITE' })).toBeTruthy();
	});

	it('rejects an emoji id, which has no type', () => {
		expect(
			isEmojiDescription({ id: '1f601', shortName: ':grin:', fallback: ':grin:' }),
		).toBeFalsy();
	});

	it('rejects an object without a shortName', () => {
		expect(isEmojiDescription({ id: '1f601', type: 'STANDARD' })).toBeFalsy();
	});

	it('rejects an empty shortName', () => {
		expect(isEmojiDescription({ ...emoji, shortName: '' })).toBeFalsy();
	});

	it('rejects an empty type', () => {
		expect(isEmojiDescription({ ...emoji, type: '' })).toBeFalsy();
	});

	it('rejects an empty object', () => {
		expect(isEmojiDescription({})).toBeFalsy();
	});

	it.each([
		['undefined', undefined],
		['null', null],
		['an empty string', ''],
		['a shortName string', ':grin:'],
		['zero', 0],
		['a number', 42],
		['false', false],
		['true', true],
		['an array', [emoji]],
	])('rejects %s', (_label, value) => {
		expect(isEmojiDescription(value)).toBeFalsy();
	});

	it('can be used to narrow a list down to emoji descriptions', () => {
		const candidates = [undefined, emoji, { shortName: ':x:' }, null, { ...emoji, id: 'other' }];

		expect(candidates.filter((candidate) => isEmojiDescription(candidate))).toEqual([
			emoji,
			{ ...emoji, id: 'other' },
		]);
	});
});

describe('isMediaEmoji', () => {
	const createEmoji = (representation: EmojiRepresentation): EmojiDescription => ({
		id: 'some-id',
		shortName: ':some_emoji:',
		name: 'Some emoji',
		type: 'SITE',
		category: 'CUSTOM',
		searchable: true,
		representation,
	});

	it('returns true when the emoji representation is served by the media API', () => {
		expect(
			isMediaEmoji(
				createEmoji({
					mediaPath: 'https://media.example.com/file/abc/image',
					width: 24,
					height: 24,
				}),
			),
		).toBe(true);
	});

	it('returns false when the emoji representation is an image', () => {
		expect(
			isMediaEmoji(
				createEmoji({ imagePath: 'https://example.com/emoji.png', width: 24, height: 24 }),
			),
		).toBe(false);
	});

	it('returns false when the emoji representation is a sprite', () => {
		expect(
			isMediaEmoji(
				createEmoji({
					sprite: {
						url: 'https://example.com/sprite.png',
						row: 1,
						column: 1,
						height: 24,
						width: 24,
					},
					x: 0,
					y: 0,
					xIndex: 0,
					yIndex: 0,
					width: 24,
					height: 24,
				}),
			),
		).toBe(false);
	});

	it('returns false when the emoji has no representation', () => {
		expect(isMediaEmoji(createEmoji(undefined))).toBe(false);
	});

	it('only considers the main representation, not the alt representation', () => {
		const emoji: EmojiDescription = {
			...createEmoji({ imagePath: 'https://example.com/emoji.png', width: 24, height: 24 }),
			altRepresentation: {
				mediaPath: 'https://media.example.com/file/abc/image',
				width: 48,
				height: 48,
			},
		};

		expect(isMediaEmoji(emoji)).toBe(false);
	});
});

describe('hasDataURLImage', () => {
	const image = (imagePath: string): ImageRepresentation => ({ imagePath, width: 24, height: 24 });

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

describe('isLoadedMediaEmoji', () => {
	const createEmoji = (overrides: Partial<EmojiDescription>): EmojiDescription => ({
		id: 'some-id',
		shortName: ':some_emoji:',
		name: 'Some emoji',
		type: 'SITE',
		category: customCategory,
		searchable: true,
		representation: {
			imagePath: `${dataURLPrefix}image/png;base64,AAAA`,
			width: 24,
			height: 24,
		},
		...overrides,
	});

	it('returns true for a custom emoji whose image is a data URL', () => {
		expect(isLoadedMediaEmoji(createEmoji({}))).toBe(true);
	});

	it('returns false for a non-custom emoji even when its image is a data URL', () => {
		expect(isLoadedMediaEmoji(createEmoji({ category: 'PEOPLE' }))).toBe(false);
	});

	it('matches the custom category case-sensitively', () => {
		expect(isLoadedMediaEmoji(createEmoji({ category: customCategory.toLowerCase() }))).toBe(false);
	});

	it('returns false for a custom emoji whose image is a remote URL', () => {
		const representation: EmojiRepresentation = {
			imagePath: 'https://example.com/emoji.png',
			width: 24,
			height: 24,
		};

		expect(isLoadedMediaEmoji(createEmoji({ representation }))).toBe(false);
	});

	it('returns false when the data URL prefix is not at the start of the image path', () => {
		const representation: EmojiRepresentation = {
			imagePath: `https://example.com/?redirect=${dataURLPrefix}image/png;base64,AAAA`,
			width: 24,
			height: 24,
		};

		expect(isLoadedMediaEmoji(createEmoji({ representation }))).toBe(false);
	});

	it('returns false for a custom emoji that has not been loaded from the media API yet', () => {
		const representation: EmojiRepresentation = {
			mediaPath: 'https://media.example.com/file/abc/image',
			width: 24,
			height: 24,
		};

		expect(isLoadedMediaEmoji(createEmoji({ representation }))).toBe(false);
	});

	it('returns false for a custom emoji with a sprite representation', () => {
		const representation: EmojiRepresentation = {
			sprite: { url: 'https://example.com/sprite.png', row: 1, column: 1, height: 24, width: 24 },
			x: 0,
			y: 0,
			xIndex: 0,
			yIndex: 0,
			width: 24,
			height: 24,
		};

		expect(isLoadedMediaEmoji(createEmoji({ representation }))).toBe(false);
	});

	it('returns false for a custom emoji without a representation', () => {
		expect(isLoadedMediaEmoji(createEmoji({ representation: undefined }))).toBe(false);
	});
});

describe('isEmojiDescriptionWithVariations', () => {
	const emoji: EmojiDescription = {
		id: '1f44d',
		shortName: ':thumbsup:',
		type: 'STANDARD',
		category: 'PEOPLE',
		searchable: true,
		representation: undefined,
	};

	it('returns true when the emoji has skin variations', () => {
		const withVariations: EmojiDescriptionWithVariations = {
			...emoji,
			skinVariations: [{ ...emoji, id: '1f44d-1f3fb', shortName: ':thumbsup::skin-tone-2:' }],
		};

		expect(isEmojiDescriptionWithVariations(withVariations)).toBe(true);
	});

	it('returns true when the emoji has an empty skinVariations list', () => {
		expect(
			isEmojiDescriptionWithVariations({ ...emoji, skinVariations: [] } as EmojiDescription),
		).toBe(true);
	});

	it('returns false when the emoji has no skinVariations property', () => {
		expect(isEmojiDescriptionWithVariations(emoji)).toBe(false);
	});

	it('returns false when skinVariations is undefined', () => {
		expect(
			isEmojiDescriptionWithVariations({ ...emoji, skinVariations: undefined } as EmojiDescription),
		).toBe(false);
	});

	it('returns false when skinVariations is null', () => {
		expect(
			isEmojiDescriptionWithVariations({
				...emoji,
				skinVariations: null,
			} as unknown as EmojiDescription),
		).toBe(false);
	});

	it('returns false for an undefined emoji', () => {
		expect(isEmojiDescriptionWithVariations(undefined)).toBe(false);
	});

	it('returns false for a null emoji', () => {
		expect(isEmojiDescriptionWithVariations(null as any)).toBe(false);
	});
});

describe('isEmojiVariationDescription', () => {
	const emoji: EmojiDescription = {
		id: '1f44d',
		shortName: ':thumbsup:',
		type: 'STANDARD',
		category: 'PEOPLE',
		searchable: true,
		representation: undefined,
	};

	it('returns true for an emoji variation with a baseId', () => {
		const variation: EmojiVariationDescription = {
			...emoji,
			id: '1f44d-1f3fb',
			shortName: ':thumbsup::skin-tone-2:',
			baseId: '1f44d',
		};

		expect(isEmojiVariationDescription(variation)).toBe(true);
	});

	it('returns true for any object with a baseId property', () => {
		expect(isEmojiVariationDescription({ baseId: '1f44d' })).toBe(true);
	});

	it('returns false for an emoji description without a baseId', () => {
		expect(isEmojiVariationDescription(emoji)).toBe(false);
	});

	it('returns false for an emoji description with skin variations', () => {
		expect(
			isEmojiVariationDescription({
				...emoji,
				skinVariations: [{ ...emoji, id: '1f44d-1f3fb' }],
			}),
		).toBe(false);
	});

	it('returns false for an empty object', () => {
		expect(isEmojiVariationDescription({})).toBe(false);
	});

	it('does not treat a baseId nested in another property as a variation', () => {
		expect(isEmojiVariationDescription({ ...emoji, nested: { baseId: '1f44d' } })).toBe(false);
	});
});

describe('isMessagesKey', () => {
	it.each(Object.keys(messages))('returns true for the defined message key "%s"', (key) => {
		expect(isMessagesKey(key)).toBe(true);
	});

	it('returns false for a key that is not a defined message', () => {
		expect(isMessagesKey('thisIsNotAMessageKey')).toBe(false);
	});

	it('returns false for an empty key', () => {
		expect(isMessagesKey('')).toBe(false);
	});

	it('matches keys case-sensitively', () => {
		const [key] = Object.keys(messages);

		// @ts-expect-error - TS18048 - Value may be undefined.
		expect(isMessagesKey(key.toUpperCase())).toBe(false);
	});

	it('does not match a message id or default message in place of its key', () => {
		const [key] = Object.keys(messages) as (keyof typeof messages)[];

		// @ts-expect-error - TS2538 - Value may be undefined.
		expect(isMessagesKey(messages[key].id)).toBe(false);
		// @ts-expect-error - TS2538 - Value may be undefined.
		expect(isMessagesKey(messages[key].defaultMessage)).toBe(false);
	});

	it('does not match a key with surrounding whitespace', () => {
		const [key] = Object.keys(messages);

		expect(isMessagesKey(` ${key} `)).toBe(false);
	});
});

describe('toEmojiId', () => {
	const emoji: EmojiDescription = {
		id: '1f600',
		shortName: ':grinning:',
		fallback: '😀',
		name: 'grinning face',
		type: 'STANDARD',
		category: 'PEOPLE',
		order: 1,
		searchable: true,
		ascii: [':D'],
		representation: {
			imagePath: 'https://example.com/grinning.png',
			width: 64,
			height: 64,
		},
	};

	it('extracts only the shortName, id and fallback from an emoji description', () => {
		expect(toEmojiId(emoji)).toStrictEqual({
			shortName: ':grinning:',
			id: '1f600',
			fallback: '😀',
		});
	});

	it('leaves the id undefined when the emoji has no id', () => {
		const { id, ...emojiWithoutId } = emoji;

		expect(toEmojiId(emojiWithoutId)).toEqual({ shortName: ':grinning:', fallback: '😀' });
		expect(toEmojiId(emojiWithoutId).id).toBeUndefined();
	});

	it('leaves the fallback undefined when the emoji has no fallback', () => {
		const { fallback, ...emojiWithoutFallback } = emoji;

		expect(toEmojiId(emojiWithoutFallback)).toEqual({ shortName: ':grinning:', id: '1f600' });
		expect(toEmojiId(emojiWithoutFallback).fallback).toBeUndefined();
	});

	it('preserves empty string values', () => {
		expect(toEmojiId({ ...emoji, id: '', fallback: '', shortName: '' })).toStrictEqual({
			shortName: '',
			id: '',
			fallback: '',
		});
	});

	it('returns a new object and does not mutate the emoji description', () => {
		const original = { ...emoji };

		const emojiId = toEmojiId(emoji);

		expect(emojiId).not.toBe(emoji);
		expect(emoji).toEqual(original);
	});

	it('produces an equal id for descriptions that only differ in non-id fields', () => {
		const renamed: EmojiDescription = {
			...emoji,
			name: 'another name',
			category: 'CUSTOM',
			representation: undefined,
		};

		expect(toEmojiId(renamed)).toEqual(toEmojiId(emoji));
	});
});

describe('toOptionalEmojiId', () => {
	const emoji: EmojiDescription = {
		id: '1f600',
		shortName: ':grinning:',
		fallback: '😀',
		name: 'grinning face',
		type: 'STANDARD',
		category: 'PEOPLE',
		searchable: true,
		representation: {
			imagePath: 'https://example.com/grinning.png',
			width: 64,
			height: 64,
		},
	};

	it('returns undefined when no emoji is provided', () => {
		expect(toOptionalEmojiId(undefined)).toBeUndefined();
	});

	it('returns undefined for a null emoji', () => {
		expect(toOptionalEmojiId(null as unknown as OptionalEmojiDescription)).toBeUndefined();
	});

	it('extracts only the shortName, id and fallback from an emoji description', () => {
		expect(toOptionalEmojiId(emoji)).toStrictEqual({
			shortName: ':grinning:',
			id: '1f600',
			fallback: '😀',
		});
	});

	it('returns an emoji id with undefined optional fields when the emoji lacks them', () => {
		const { id, fallback, ...minimalEmoji } = emoji;

		const emojiId = toOptionalEmojiId(minimalEmoji);

		expect(emojiId).toEqual({ shortName: ':grinning:' });
		expect(emojiId?.id).toBeUndefined();
		expect(emojiId?.fallback).toBeUndefined();
	});

	it('does not mutate the emoji description', () => {
		const original = { ...emoji };

		toOptionalEmojiId(emoji);

		expect(emoji).toEqual(original);
	});
});

describe('isEmojiIdEqual', () => {
	const grin: EmojiId = { id: '1f601', shortName: ':grin:' };

	it('returns true for the same instance', () => {
		expect(isEmojiIdEqual(grin, grin)).toBe(true);
	});

	it('returns true for different instances with the same id and shortName', () => {
		expect(isEmojiIdEqual(grin, { id: '1f601', shortName: ':grin:' })).toBe(true);
	});

	it('returns true when both are undefined', () => {
		expect(isEmojiIdEqual(undefined, undefined)).toBe(true);
	});

	it('returns true when called without arguments', () => {
		expect(isEmojiIdEqual()).toBe(true);
	});

	it('ignores the fallback when comparing', () => {
		expect(
			isEmojiIdEqual({ ...grin, fallback: ':grin:' }, { ...grin, fallback: ':something_else:' }),
		).toBe(true);
	});

	it('ignores properties other than id and shortName', () => {
		const description: EmojiDescription = {
			...grin,
			type: 'STANDARD',
			category: 'PEOPLE',
			searchable: true,
			representation: undefined,
		};

		expect(isEmojiIdEqual(description, grin)).toBe(true);
		expect(isEmojiIdEqual(grin, description)).toBe(true);
	});

	it('returns true when neither has an id and the shortNames match', () => {
		expect(isEmojiIdEqual({ shortName: ':grin:' }, { shortName: ':grin:' })).toBe(true);
	});

	it('returns false when the ids differ', () => {
		expect(isEmojiIdEqual(grin, { id: 'other', shortName: ':grin:' })).toBe(false);
	});

	it('returns false when the shortNames differ', () => {
		expect(isEmojiIdEqual(grin, { id: '1f601', shortName: ':grinning:' })).toBe(false);
	});

	it('returns false when both id and shortName differ', () => {
		expect(isEmojiIdEqual(grin, { id: '1f609', shortName: ':wink:' })).toBe(false);
	});

	it('returns false when only one side has an id', () => {
		expect(isEmojiIdEqual(grin, { shortName: ':grin:' })).toBe(false);
		expect(isEmojiIdEqual({ shortName: ':grin:' }, grin)).toBe(false);
	});

	it('is case-sensitive', () => {
		expect(isEmojiIdEqual(grin, { id: '1F601', shortName: ':grin:' })).toBe(false);
		expect(isEmojiIdEqual(grin, { id: '1f601', shortName: ':GRIN:' })).toBe(false);
	});

	it('is not equal when only the left side is undefined', () => {
		expect(isEmojiIdEqual(undefined, grin)).toBeFalsy();
	});

	it('is not equal when only the right side is undefined', () => {
		expect(isEmojiIdEqual(grin, undefined)).toBeFalsy();
		expect(isEmojiIdEqual(grin)).toBeFalsy();
	});
});

describe('containsEmojiId', () => {
	const createEmoji = (id: string | undefined, shortName: string): EmojiDescription => ({
		id,
		shortName,
		type: 'STANDARD',
		category: 'PEOPLE',
		searchable: true,
		representation: undefined,
	});

	const grin = createEmoji('1f601', ':grin:');
	const smiley = createEmoji('1f603', ':smiley:');
	const wink = createEmoji('1f609', ':wink:');

	it('returns false when the emoji id is undefined', () => {
		expect(containsEmojiId([grin, smiley], undefined)).toBe(false);
	});

	it('returns false for an empty list', () => {
		expect(containsEmojiId([], { id: '1f601', shortName: ':grin:' })).toBe(false);
	});

	it('returns false for an empty list and an undefined emoji id', () => {
		expect(containsEmojiId([], undefined)).toBe(false);
	});

	it('returns true when the first emoji matches', () => {
		expect(containsEmojiId([grin, smiley, wink], { id: '1f601', shortName: ':grin:' })).toBe(true);
	});

	it('returns true when the last emoji matches', () => {
		expect(containsEmojiId([grin, smiley, wink], { id: '1f609', shortName: ':wink:' })).toBe(true);
	});

	it('returns true when the same instance is in the list', () => {
		expect(containsEmojiId([grin, smiley], smiley)).toBe(true);
	});

	it('returns false when no emoji matches', () => {
		expect(containsEmojiId([grin, smiley], { id: '1f609', shortName: ':wink:' })).toBe(false);
	});

	it('returns false when only the id matches', () => {
		expect(containsEmojiId([grin, smiley], { id: '1f601', shortName: ':other:' })).toBe(false);
	});

	it('returns false when only the shortName matches', () => {
		expect(containsEmojiId([grin, smiley], { id: 'other', shortName: ':grin:' })).toBe(false);
	});

	it('returns false when the emoji id has no id but the listed emoji does', () => {
		expect(containsEmojiId([grin, smiley], { shortName: ':grin:' })).toBe(false);
	});

	it('matches on shortName alone when neither side has an id', () => {
		const noId = createEmoji(undefined, ':no_id:');

		expect(containsEmojiId([grin, noId], { shortName: ':no_id:' })).toBe(true);
	});
});

describe('convertImageToMediaRepresentation', () => {
	it('moves imagePath to mediaPath and keeps the dimensions', () => {
		const rep: ImageRepresentation = {
			imagePath: 'https://media.example.com/file/abc/image',
			width: 30,
			height: 40,
		};

		expect(convertImageToMediaRepresentation(rep)).toEqual({
			mediaPath: 'https://media.example.com/file/abc/image',
			width: 30,
			height: 40,
		});
	});

	it('does not carry over imagePath or any other property', () => {
		const rep = {
			imagePath: 'https://media.example.com/file/abc/image',
			width: 30,
			height: 40,
			extra: 'ignored',
		} as ImageRepresentation;

		expect(Object.keys(convertImageToMediaRepresentation(rep)).sort()).toEqual([
			'height',
			'mediaPath',
			'width',
		]);
	});

	it('does not swap width and height for non-square images', () => {
		const result = convertImageToMediaRepresentation({ imagePath: 'path', width: 100, height: 1 });

		expect(result.width).toBe(100);
		expect(result.height).toBe(1);
	});

	it('does not mutate the supplied representation', () => {
		const rep: ImageRepresentation = { imagePath: 'path', width: 30, height: 40 };

		convertImageToMediaRepresentation(rep);

		expect(rep).toEqual({ imagePath: 'path', width: 30, height: 40 });
	});

	it('supports data URL image paths', () => {
		const dataUrl = 'data:image/png;base64,AAAA';

		expect(
			convertImageToMediaRepresentation({ imagePath: dataUrl, width: 1, height: 1 }).mediaPath,
		).toBe(dataUrl);
	});
});

describe('convertMediaToImageRepresentation', () => {
	const mediaRep: MediaApiRepresentation = {
		mediaPath: 'https://media.example.com/file/abc/image',
		width: 30,
		height: 40,
	};

	it('uses the mediaPath as imagePath when no new image path is supplied', () => {
		expect(convertMediaToImageRepresentation(mediaRep)).toEqual({
			imagePath: 'https://media.example.com/file/abc/image',
			width: 30,
			height: 40,
		});
	});

	it('uses the new image path when one is supplied', () => {
		expect(convertMediaToImageRepresentation(mediaRep, 'data:image/png;base64,AAAA')).toEqual({
			imagePath: 'data:image/png;base64,AAAA',
			width: 30,
			height: 40,
		});
	});

	it('falls back to the mediaPath when the new image path is an empty string', () => {
		expect(convertMediaToImageRepresentation(mediaRep, '').imagePath).toBe(mediaRep.mediaPath);
	});

	it('falls back to the mediaPath when the new image path is undefined', () => {
		expect(convertMediaToImageRepresentation(mediaRep, undefined).imagePath).toBe(
			mediaRep.mediaPath,
		);
	});

	it('does not carry over mediaPath or any other property', () => {
		const rep = { ...mediaRep, extra: 'ignored' } as MediaApiRepresentation;

		expect(Object.keys(convertMediaToImageRepresentation(rep, 'new-path')).sort()).toEqual([
			'height',
			'imagePath',
			'width',
		]);
	});

	it('does not mutate the supplied representation', () => {
		const rep: MediaApiRepresentation = { ...mediaRep };

		convertMediaToImageRepresentation(rep, 'new-path');

		expect(rep).toEqual(mediaRep);
	});
});

describe('convertMediaToImageEmoji', () => {
	const mediaRep: MediaApiRepresentation = {
		mediaPath: 'https://media.example.com/file/abc/image',
		width: 24,
		height: 24,
	};

	const mediaAltRep: MediaApiRepresentation = {
		mediaPath: 'https://media.example.com/file/abc-alt/image',
		width: 48,
		height: 48,
	};

	const imageRep: ImageRepresentation = {
		imagePath: 'https://example.com/emoji.png',
		width: 24,
		height: 24,
	};

	const imageAltRep: ImageRepresentation = {
		imagePath: 'https://example.com/emoji@2x.png',
		width: 48,
		height: 48,
	};

	const spriteRep: SpriteRepresentation = {
		sprite: { url: 'https://example.com/sprite.png', row: 1, column: 1, height: 64, width: 64 },
		x: 0,
		y: 0,
		xIndex: 0,
		yIndex: 0,
		width: 32,
		height: 32,
	};

	const createEmoji = (overrides: Partial<EmojiDescription> = {}): EmojiDescription => ({
		id: 'media-emoji-id',
		shortName: ':media:',
		name: 'Media emoji',
		type: 'SITE',
		category: 'CUSTOM',
		searchable: true,
		representation: mediaRep,
		...overrides,
	});

	const newImagePath = 'data:image/png;base64,AAAA';

	describe('when neither representation is a media representation', () => {
		it('returns the same instance for an image emoji', () => {
			const emoji = createEmoji({ representation: imageRep, altRepresentation: imageAltRep });

			expect(convertMediaToImageEmoji(emoji, newImagePath)).toBe(emoji);
		});

		it('returns the same instance for a sprite emoji', () => {
			const emoji = createEmoji({ representation: spriteRep });

			expect(convertMediaToImageEmoji(emoji, newImagePath, true)).toBe(emoji);
		});

		it('returns the same instance when the emoji has no representation', () => {
			const emoji = createEmoji({ representation: undefined });

			expect(convertMediaToImageEmoji(emoji)).toBe(emoji);
		});
	});

	describe('when only the representation is a media representation', () => {
		it('converts the representation using the mediaPath when no new image path is supplied', () => {
			const emoji = createEmoji();

			expect(convertMediaToImageEmoji(emoji)).toEqual({
				...emoji,
				representation: { imagePath: mediaRep.mediaPath, width: 24, height: 24 },
			});
		});

		it('converts the representation using the new image path', () => {
			const result = convertMediaToImageEmoji(createEmoji(), newImagePath);

			expect(result.representation).toEqual({ imagePath: newImagePath, width: 24, height: 24 });
		});

		it('ignores the new image path for the representation when useAlt is true', () => {
			const result = convertMediaToImageEmoji(createEmoji(), newImagePath, true);

			expect(result.representation).toEqual({
				imagePath: mediaRep.mediaPath,
				width: 24,
				height: 24,
			});
		});

		it('does not add an altRepresentation key when the emoji has none', () => {
			const result = convertMediaToImageEmoji(createEmoji(), newImagePath);

			expect('altRepresentation' in result).toBe(false);
		});

		it('keeps a non-media altRepresentation untouched', () => {
			const result = convertMediaToImageEmoji(
				createEmoji({ altRepresentation: imageAltRep }),
				newImagePath,
			);

			expect(result.altRepresentation).toBe(imageAltRep);
			expect(result.representation).toEqual({ imagePath: newImagePath, width: 24, height: 24 });
		});
	});

	describe('when only the altRepresentation is a media representation', () => {
		it('keeps the non-media representation untouched and converts the altRepresentation', () => {
			const emoji = createEmoji({ representation: imageRep, altRepresentation: mediaAltRep });

			const result = convertMediaToImageEmoji(emoji);

			expect(result.representation).toBe(imageRep);
			expect(result.altRepresentation).toEqual({
				imagePath: mediaAltRep.mediaPath,
				width: 48,
				height: 48,
			});
		});

		it('applies the new image path to the altRepresentation when useAlt is true', () => {
			const emoji = createEmoji({ representation: imageRep, altRepresentation: mediaAltRep });

			const result = convertMediaToImageEmoji(emoji, newImagePath, true);

			expect(result.representation).toBe(imageRep);
			expect(result.altRepresentation).toEqual({
				imagePath: newImagePath,
				width: 48,
				height: 48,
			});
		});

		it('does not apply the new image path to the altRepresentation when useAlt is false', () => {
			const emoji = createEmoji({ representation: imageRep, altRepresentation: mediaAltRep });

			const result = convertMediaToImageEmoji(emoji, newImagePath, false);

			expect(result.altRepresentation).toEqual({
				imagePath: mediaAltRep.mediaPath,
				width: 48,
				height: 48,
			});
		});
	});

	describe('when both representations are media representations', () => {
		const emoji = createEmoji({ altRepresentation: mediaAltRep });

		it('converts both using their mediaPaths when no new image path is supplied', () => {
			expect(convertMediaToImageEmoji(emoji)).toEqual({
				...emoji,
				representation: { imagePath: mediaRep.mediaPath, width: 24, height: 24 },
				altRepresentation: { imagePath: mediaAltRep.mediaPath, width: 48, height: 48 },
			});
		});

		it('applies the new image path only to the representation by default', () => {
			const result = convertMediaToImageEmoji(emoji, newImagePath);

			expect(result.representation).toEqual({ imagePath: newImagePath, width: 24, height: 24 });
			expect(result.altRepresentation).toEqual({
				imagePath: mediaAltRep.mediaPath,
				width: 48,
				height: 48,
			});
		});

		it('applies the new image path only to the altRepresentation when useAlt is true', () => {
			const result = convertMediaToImageEmoji(emoji, newImagePath, true);

			expect(result.representation).toEqual({
				imagePath: mediaRep.mediaPath,
				width: 24,
				height: 24,
			});
			expect(result.altRepresentation).toEqual({
				imagePath: newImagePath,
				width: 48,
				height: 48,
			});
		});
	});

	it('preserves the other emoji properties', () => {
		const emoji = createEmoji({ fallback: ':media:', creatorUserId: 'user-1', order: 7 });

		const result = convertMediaToImageEmoji(emoji, newImagePath);

		expect(result).toEqual({
			...emoji,
			representation: { imagePath: newImagePath, width: 24, height: 24 },
		});
	});

	it('does not mutate the supplied emoji', () => {
		const emoji = createEmoji({ altRepresentation: mediaAltRep });

		const result = convertMediaToImageEmoji(emoji, newImagePath);

		expect(result).not.toBe(emoji);
		expect(emoji).toEqual(createEmoji({ altRepresentation: mediaAltRep }));
		expect(emoji.representation).toBe(mediaRep);
		expect(emoji.altRepresentation).toBe(mediaAltRep);
	});

	const newPath = 'http://new-path/';

	it('should return original if not media emoji', () => {
		expect(convertMediaToImageEmoji(evilburnsEmoji)).toEqual(evilburnsEmoji);
	});

	it('should convert MediaApiRepresentation to ImageRepresentation', () => {
		expect(convertMediaToImageEmoji(mediaEmoji)).toEqual({
			...mediaEmoji,
			representation: convertMediaToImageRepresentation(
				mediaEmoji.representation as MediaApiRepresentation,
			),
			altRepresentation: convertMediaToImageRepresentation(
				mediaEmoji.altRepresentation as MediaApiRepresentation,
			),
		});
	});

	it('should not include altRepresentation field if mediaEmoji does not contain it', () => {
		const { altRepresentation, ...newEmoji } = mediaEmoji;
		expect(convertMediaToImageEmoji(newEmoji)).toEqual({
			...newEmoji,
			representation: convertMediaToImageRepresentation(
				mediaEmoji.representation as MediaApiRepresentation,
			),
		});
	});

	it('should apply the new image path to representation if not useAlt', () => {
		const newRepresentation = {
			...convertMediaToImageRepresentation(mediaEmoji.representation as MediaApiRepresentation),
			imagePath: newPath,
		};
		expect(convertMediaToImageEmoji(mediaEmoji, newPath)).toEqual({
			...mediaEmoji,
			representation: newRepresentation,
			altRepresentation: convertMediaToImageRepresentation(
				mediaEmoji.altRepresentation as MediaApiRepresentation,
			),
		});
	});

	it('should apply the new image path to altRepresentation if useAlt', () => {
		const newAltRepresentation = {
			...convertMediaToImageRepresentation(mediaEmoji.altRepresentation as MediaApiRepresentation),
			imagePath: newPath,
		};
		expect(convertMediaToImageEmoji(mediaEmoji, newPath, true)).toEqual({
			...mediaEmoji,
			representation: convertMediaToImageRepresentation(
				mediaEmoji.representation as MediaApiRepresentation,
			),
			altRepresentation: newAltRepresentation,
		});
	});
});

describe('buildEmojiDescriptionWithAltRepresentation', () => {
	const representation: ImageRepresentation = {
		imagePath: 'https://example.com/emoji.png',
		width: 24,
		height: 24,
	};

	const altRepresentation: ImageRepresentation = {
		imagePath: 'https://example.com/emoji@2x.png',
		width: 48,
		height: 48,
	};

	const createEmoji = (
		overrides: Partial<EmojiDescriptionWithVariations> = {},
	): EmojiDescriptionWithVariations => ({
		id: 'some-id',
		shortName: ':some_emoji:',
		name: 'Some emoji',
		type: 'SITE',
		category: 'CUSTOM',
		searchable: true,
		representation,
		...overrides,
	});

	it('returns the same emoji instance when no altRepresentation is supplied', () => {
		const emoji = createEmoji();

		expect(buildEmojiDescriptionWithAltRepresentation(emoji)).toBe(emoji);
	});

	it('does not add an altRepresentation key when altRepresentation is undefined', () => {
		const result = buildEmojiDescriptionWithAltRepresentation(createEmoji(), undefined);

		expect('altRepresentation' in result).toBe(false);
	});

	it('keeps an existing altRepresentation when no new one is supplied', () => {
		const emoji = createEmoji({ altRepresentation });

		expect(buildEmojiDescriptionWithAltRepresentation(emoji).altRepresentation).toBe(
			altRepresentation,
		);
	});

	it('returns a copy of the emoji with the altRepresentation added', () => {
		const emoji = createEmoji();

		const result = buildEmojiDescriptionWithAltRepresentation(emoji, altRepresentation);

		expect(result).not.toBe(emoji);
		expect(result).toEqual({ ...emoji, altRepresentation });
		expect(result.altRepresentation).toBe(altRepresentation);
	});

	it('does not mutate the supplied emoji', () => {
		const emoji = createEmoji();

		buildEmojiDescriptionWithAltRepresentation(emoji, altRepresentation);

		expect(emoji).toEqual(createEmoji());
		expect('altRepresentation' in emoji).toBe(false);
	});

	it('replaces an existing altRepresentation with the supplied one', () => {
		const previousAlt: ImageRepresentation = {
			imagePath: 'https://example.com/old.png',
			width: 10,
			height: 10,
		};
		const emoji = createEmoji({ altRepresentation: previousAlt });

		const result = buildEmojiDescriptionWithAltRepresentation(emoji, altRepresentation);

		expect(result.altRepresentation).toBe(altRepresentation);
		expect(emoji.altRepresentation).toBe(previousAlt);
	});

	it('preserves skin variations on the returned emoji', () => {
		const skinVariations = [
			createEmoji({ id: 'some-id-1', shortName: ':some_emoji::skin-tone-2:' }),
		];
		const emoji = createEmoji({ skinVariations });

		const result = buildEmojiDescriptionWithAltRepresentation(emoji, altRepresentation);

		expect(result.skinVariations).toBe(skinVariations);
	});

	const emojiWithVariations: EmojiDescriptionWithVariations = {
		id: '1f600',
		name: 'grinning face',
		shortName: ':grinning:',
		type: 'STANDARD',
		category: 'PEOPLE',
		order: 1,
		representation: {
			imagePath: 'https://something/something.png',
			height: 64,
			width: 64,
		},
		skinVariations: [
			{
				id: '1f600-1f3fb',
				name: 'grinning face',
				shortName: ':grinning::skin-tone-2',
				type: 'STANDARD',
				category: 'PEOPLE',
				order: 1,
				representation: {
					imagePath: 'https://something/something2.png',
					height: 64,
					width: 64,
				},
				searchable: true,
			},
		],
		searchable: true,
	};

	it('does not contain altRepresentation in the returned EmojiDescription if undefined', () => {
		expect(buildEmojiDescriptionWithAltRepresentation(emojiWithVariations, undefined)).toEqual(
			emojiWithVariations,
		);
	});

	it('adds altRepresentation to the EmojiDescription if is defined representation', () => {
		const newAltRepresentation = {
			imagePath: 'https://something/something3.png',
			height: 128,
			width: 128,
		};
		expect(
			buildEmojiDescriptionWithAltRepresentation(emojiWithVariations, newAltRepresentation),
		).toEqual({
			...emojiWithVariations,
			altRepresentation: newAltRepresentation,
		});
	});
});

describe('getCategoryId', () => {
	const createEmoji = (category: string): EmojiDescription => ({
		id: 'some-id',
		shortName: ':some_emoji:',
		type: 'STANDARD',
		category,
		searchable: true,
		representation: undefined,
	});

	it.each(['PEOPLE', 'FLAGS', 'ATLASSIAN', 'CUSTOM'])(
		'returns the %s category of the emoji',
		(category) => {
			expect(getCategoryId(createEmoji(category))).toBe(category);
		},
	);

	it('returns the category rather than the type of the emoji', () => {
		expect(getCategoryId({ ...createEmoji('CUSTOM'), type: 'SITE' })).toBe('CUSTOM');
	});

	it('returns the category as-is when it is not a known category id', () => {
		expect(getCategoryId(createEmoji('SOMETHING_ELSE'))).toBe('SOMETHING_ELSE');
	});
});

describe('type-helpers deprecated re-exports', () => {
	const dedicatedModules: Record<string, unknown> = {
		isSpriteServiceRepresentation: jest.requireActual(
			'../../../util/is-sprite-service-representation',
		).isSpriteServiceRepresentation,
		isSpriteRepresentation: jest.requireActual('../../../util/is-sprite-representation')
			.isSpriteRepresentation,
		isImageRepresentation: jest.requireActual('../../../util/is-image-representation')
			.isImageRepresentation,
		isMediaRepresentation: jest.requireActual('../../../util/is-media-representation')
			.isMediaRepresentation,
		isPromise: jest.requireActual('../../../util/is-promise').isPromise,
		isEmojiDescription: jest.requireActual('../../../util/is-emoji-description').isEmojiDescription,
		isMediaEmoji: jest.requireActual('../../../util/is-media-emoji').isMediaEmoji,
		hasDataURLImage: jest.requireActual('../../../util/has-data-url-image').hasDataURLImage,
		isLoadedMediaEmoji: jest.requireActual('../../../util/is-loaded-media-emoji')
			.isLoadedMediaEmoji,
		isEmojiDescriptionWithVariations: jest.requireActual(
			'../../../util/is-emoji-description-with-variations',
		).isEmojiDescriptionWithVariations,
		isEmojiVariationDescription: jest.requireActual('../../../util/is-emoji-variation-description')
			.isEmojiVariationDescription,
		isMessagesKey: jest.requireActual('../../../util/is-messages-key').isMessagesKey,
		toEmojiId: jest.requireActual('../../../util/to-emoji-id').toEmojiId,
		toOptionalEmojiId: jest.requireActual('../../../util/to-optional-emoji-id').toOptionalEmojiId,
		isEmojiIdEqual: jest.requireActual('../../../util/is-emoji-id-equal').isEmojiIdEqual,
		containsEmojiId: jest.requireActual('../../../util/contains-emoji-id').containsEmojiId,
		convertImageToMediaRepresentation: jest.requireActual(
			'../../../util/convert-image-to-media-representation',
		).convertImageToMediaRepresentation,
		convertMediaToImageRepresentation: jest.requireActual(
			'../../../util/convert-media-to-image-representation',
		).convertMediaToImageRepresentation,
		convertMediaToImageEmoji: jest.requireActual('../../../util/convert-media-to-image-emoji')
			.convertMediaToImageEmoji,
		buildEmojiDescriptionWithAltRepresentation: jest.requireActual(
			'../../../util/build-emoji-description-with-alt-representation',
		).buildEmojiDescriptionWithAltRepresentation,
		getCategoryId: jest.requireActual('../../../util/get-category-id').getCategoryId,
	};

	it.each(Object.keys(dedicatedModules))(
		're-exports %s from its dedicated module',
		(helperName) => {
			expect(typeof dedicatedModules[helperName]).toBe('function');
			expect((typeHelpers as Record<string, unknown>)[helperName]).toBe(
				dedicatedModules[helperName],
			);
		},
	);

	it('does not expose anything beyond the documented helpers', () => {
		expect(Object.keys(typeHelpers).sort()).toEqual(Object.keys(dedicatedModules).sort());
	});
});
