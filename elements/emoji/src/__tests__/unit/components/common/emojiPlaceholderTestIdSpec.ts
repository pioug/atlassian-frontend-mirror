import { emojiPlaceholderTestId } from '../../../../components/common/emojiPlaceholderTestId';

describe('emojiPlaceholderTestId', () => {
	it.each([':thumbsup:', ':custom-wave:'])(
		'keeps the exact emoji short name in the placeholder id',
		(shortName) => {
			expect(emojiPlaceholderTestId(shortName)).toBe(`emoji-placeholder-${shortName}`);
		},
	);
});
