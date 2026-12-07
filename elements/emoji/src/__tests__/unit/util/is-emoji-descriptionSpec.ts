import type { EmojiDescription } from '../../../types';
import { isEmojiDescription } from '../../../util/is-emoji-description';

const emoji: EmojiDescription = {
	id: '1f601',
	shortName: ':grin:',
	type: 'STANDARD',
	category: 'PEOPLE',
	searchable: true,
	representation: undefined,
};

describe('isEmojiDescription', () => {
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
