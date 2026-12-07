import type { EmojiDescriptionWithVariations, MediaApiRepresentation } from '../../../types';
import { buildEmojiDescriptionWithAltRepresentation } from '../../../util/build-emoji-description-with-alt-representation';
import { containsEmojiId } from '../../../util/contains-emoji-id';
import { convertImageToMediaRepresentation } from '../../../util/convert-image-to-media-representation';
import { convertMediaToImageEmoji } from '../../../util/convert-media-to-image-emoji';
import { convertMediaToImageRepresentation } from '../../../util/convert-media-to-image-representation';
import { getCategoryId } from '../../../util/get-category-id';
import { hasDataURLImage } from '../../../util/has-data-url-image';
import { isEmojiDescription } from '../../../util/is-emoji-description';
import { isEmojiDescriptionWithVariations } from '../../../util/is-emoji-description-with-variations';
import { isEmojiIdEqual } from '../../../util/is-emoji-id-equal';
import { isEmojiVariationDescription } from '../../../util/is-emoji-variation-description';
import { isImageRepresentation } from '../../../util/is-image-representation';
import { isLoadedMediaEmoji } from '../../../util/is-loaded-media-emoji';
import { isMediaEmoji } from '../../../util/is-media-emoji';
import { isMediaRepresentation } from '../../../util/is-media-representation';
import { isMessagesKey } from '../../../util/is-messages-key';
import { isPromise } from '../../../util/is-promise';
import { isSpriteRepresentation } from '../../../util/is-sprite-representation';
import { isSpriteServiceRepresentation } from '../../../util/is-sprite-service-representation';
import { toEmojiId } from '../../../util/to-emoji-id';
import { toOptionalEmojiId } from '../../../util/to-optional-emoji-id';
import * as typeHelpers from '../../../util/type-helpers';
import { evilburnsEmoji, mediaEmoji } from '../_test-data';

const newPath = 'http://new-path/';

describe('#convertMediaToImageEmoji', () => {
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

describe('#buildEmojiDescriptionWithAltRepresentation', () => {
	const emoji: EmojiDescriptionWithVariations = {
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
		expect(buildEmojiDescriptionWithAltRepresentation(emoji, undefined)).toEqual(emoji);
	});

	it('adds altRepresentation to the EmojiDescription if is defined representation', () => {
		const altRepresentation = {
			imagePath: 'https://something/something3.png',
			height: 128,
			width: 128,
		};
		expect(buildEmojiDescriptionWithAltRepresentation(emoji, altRepresentation)).toEqual({
			...emoji,
			altRepresentation,
		});
	});
});

describe('type-helpers deprecated re-exports', () => {
	const dedicatedModules: Record<string, unknown> = {
		isSpriteServiceRepresentation,
		isSpriteRepresentation,
		isImageRepresentation,
		isMediaRepresentation,
		isPromise,
		isEmojiDescription,
		isMediaEmoji,
		hasDataURLImage,
		isLoadedMediaEmoji,
		isEmojiDescriptionWithVariations,
		isEmojiVariationDescription,
		isMessagesKey,
		toEmojiId,
		toOptionalEmojiId,
		isEmojiIdEqual,
		containsEmojiId,
		convertImageToMediaRepresentation,
		convertMediaToImageRepresentation,
		convertMediaToImageEmoji,
		buildEmojiDescriptionWithAltRepresentation,
		getCategoryId,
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
