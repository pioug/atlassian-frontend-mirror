import type { EmojiDescription, EmojiRepresentation } from '../../../types';
import { isMediaEmoji } from '../../../util/is-media-emoji';

const createEmoji = (representation: EmojiRepresentation): EmojiDescription => ({
	id: 'some-id',
	shortName: ':some_emoji:',
	name: 'Some emoji',
	type: 'SITE',
	category: 'CUSTOM',
	searchable: true,
	representation,
});

describe('isMediaEmoji', () => {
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
