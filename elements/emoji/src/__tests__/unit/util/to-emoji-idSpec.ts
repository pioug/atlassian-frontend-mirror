import type { EmojiDescription } from '../../../types';
import { toEmojiId } from '../../../util/to-emoji-id';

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

describe('toEmojiId', () => {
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
