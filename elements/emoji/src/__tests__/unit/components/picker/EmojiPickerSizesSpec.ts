import { sizes } from '../../../../components/picker/EmojiPickerSizes';

describe('emoji picker layout sizes', () => {
	it('fits eight emoji in each row and leaves room for loading and the no-results illustration', () => {
		expect(sizes.emojiPerRow).toBe(8);
		expect(sizes.emojiRowHeight).toBe(40);
		expect(sizes.emojiPerRow * sizes.emojiRowHeight).toBeLessThanOrEqual(sizes.listWidth);
		expect(sizes.loadingRowHeight).toBeGreaterThan(sizes.emojiRowHeight);
		expect(sizes.noResultsHeight).toBeGreaterThan(200 + sizes.addEmojiHeight);
	});
});
