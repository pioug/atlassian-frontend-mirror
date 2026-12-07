import { messages } from '../../../components/i18n';
import { isMessagesKey } from '../../../util/is-messages-key';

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

		expect(isMessagesKey(key.toUpperCase())).toBe(false);
	});

	it('does not match a message id or default message in place of its key', () => {
		const [key] = Object.keys(messages) as (keyof typeof messages)[];

		expect(isMessagesKey(messages[key].id)).toBe(false);
		expect(isMessagesKey(messages[key].defaultMessage)).toBe(false);
	});

	it('does not match a key with surrounding whitespace', () => {
		const [key] = Object.keys(messages);

		expect(isMessagesKey(` ${key} `)).toBe(false);
	});
});
