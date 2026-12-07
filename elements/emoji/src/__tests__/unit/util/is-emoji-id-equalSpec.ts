import type { EmojiDescription, EmojiId } from '../../../types';
import { isEmojiIdEqual } from '../../../util/is-emoji-id-equal';

const grin: EmojiId = { id: '1f601', shortName: ':grin:' };

describe('isEmojiIdEqual', () => {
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
