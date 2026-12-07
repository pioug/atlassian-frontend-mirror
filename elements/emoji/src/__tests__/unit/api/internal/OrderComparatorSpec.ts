import { OrderComparator } from '../../../../api/internal/OrderComparator';
import type { EmojiDescription } from '../../../../types';
import { MAX_ORDINAL } from '../../../../util/constants';

const makeEmoji = (overrides: Partial<EmojiDescription> = {}): EmojiDescription => ({
	shortName: ':placeholder:',
	type: 'STANDARD',
	category: 'PEOPLE',
	representation: undefined,
	searchable: true,
	...overrides,
});

describe('OrderComparator', () => {
	const comparator = OrderComparator.Instance;

	it('should always expose the same singleton instance', () => {
		expect(OrderComparator.Instance).toBe(comparator);
		expect(OrderComparator.Instance).toBeInstanceOf(OrderComparator);
	});

	it('should return the difference between the two orders', () => {
		const third = makeEmoji({ order: 3 });
		const tenth = makeEmoji({ order: 10 });

		expect(comparator.compare(third, tenth)).toBe(-7);
		expect(comparator.compare(tenth, third)).toBe(7);
	});

	it('should return 0 for different emoji that share an order', () => {
		const left = makeEmoji({ id: 'a', shortName: ':a:', order: 12 });
		const right = makeEmoji({ id: 'b', shortName: ':b:', order: 12 });

		expect(comparator.compare(left, right)).toBe(0);
	});

	it('should treat an emoji without an order property as having the maximum ordinal', () => {
		const ordered = makeEmoji({ order: 5 });
		const unordered = makeEmoji();

		expect(comparator.compare(ordered, unordered)).toBe(5 - MAX_ORDINAL);
		expect(comparator.compare(unordered, ordered)).toBe(MAX_ORDINAL - 5);
	});

	it('should treat an explicitly undefined order the same as a missing one', () => {
		expect(comparator.compare(makeEmoji({ order: undefined }), makeEmoji())).toBe(0);
	});

	it('should order an emoji at the maximum ordinal the same as one without an order', () => {
		expect(comparator.compare(makeEmoji({ order: MAX_ORDINAL }), makeEmoji())).toBe(0);
	});

	it('should order an emoji beyond the maximum ordinal after one without an order', () => {
		const beyond = makeEmoji({ order: MAX_ORDINAL + 1 });

		expect(comparator.compare(beyond, makeEmoji())).toBeGreaterThan(0);
		expect(comparator.compare(makeEmoji(), beyond)).toBeLessThan(0);
	});

	it('should ignore every property other than order', () => {
		const left = makeEmoji({ shortName: ':zzz:', type: 'SITE', id: 'z', order: 1 });
		const right = makeEmoji({ shortName: ':aaa:', type: 'STANDARD', id: 'a', order: 2 });

		expect(comparator.compare(left, right)).toBeLessThan(0);
	});

	it('should sort by ascending order with unordered emoji last, preserving their relative order', () => {
		const emojis = [
			makeEmoji({ shortName: ':none-1:' }),
			makeEmoji({ shortName: ':thirty:', order: 30 }),
			makeEmoji({ shortName: ':none-2:', order: undefined }),
			makeEmoji({ shortName: ':two:', order: 2 }),
			makeEmoji({ shortName: ':eleven:', order: 11 }),
		];

		const sorted = emojis.sort((e1, e2) => comparator.compare(e1, e2));

		expect(sorted.map((e) => e.shortName)).toEqual([
			':two:',
			':eleven:',
			':thirty:',
			':none-1:',
			':none-2:',
		]);
	});
});
