import type { EmojiDescription } from '../../../types';
import { containsEmojiId } from '../../../util/contains-emoji-id';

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

describe('containsEmojiId', () => {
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
