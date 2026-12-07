import { emojiPickerHeightOffset } from '../../../../components/picker/emojiPickerHeightOffset';
import { scrollToRow } from '../../../../components/picker/scrollToRow';
import { sizeGap } from '../../../../util/constants';

describe('emoji picker sizing and scrolling utilities', () => {
	it.each([
		['small', 0],
		['medium', sizeGap],
		['large', sizeGap * 2],
	] as const)('adds the correct list height for the %s picker', (size, offset) => {
		expect(emojiPickerHeightOffset(size)).toBe(offset);
	});

	it('forwards the requested row and the default row to the active list', () => {
		const scroll = jest.fn();
		const listRef = { current: { scrollToRow: scroll } };

		scrollToRow(listRef, 0);
		scrollToRow(listRef, 12);
		scrollToRow(listRef);

		expect(scroll.mock.calls).toEqual([[0], [12], [undefined]]);
	});

	it('allows scrolling before a list has mounted', () => {
		expect(() => scrollToRow({ current: null }, 1)).not.toThrow();
	});
});
