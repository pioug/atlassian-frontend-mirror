import type { EmojiDescription, OptionalEmojiDescription } from '../../../types';
import { toOptionalEmojiId } from '../../../util/to-optional-emoji-id';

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

describe('toOptionalEmojiId', () => {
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
