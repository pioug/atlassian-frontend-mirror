import { ChainedEmojiComparator } from '../../../../api/internal/ChainedEmojiComparator';
import type { EmojiComparator } from '../../../../api/internal/Comparators';
import type { EmojiDescription } from '../../../../types';

const makeEmoji = (overrides: Partial<EmojiDescription> = {}): EmojiDescription => ({
	shortName: ':placeholder:',
	type: 'STANDARD',
	category: 'PEOPLE',
	representation: undefined,
	searchable: true,
	...overrides,
});

const stubComparator = (result: number): { compare: jest.Mock<number, any[]> } => ({
	compare: jest.fn(() => result),
});

describe('ChainedEmojiComparator', () => {
	const left = makeEmoji({ shortName: ':left:', order: 1 });
	const right = makeEmoji({ shortName: ':right:', order: 2 });

	it('should return 0 without any comparators in the chain', () => {
		expect(new ChainedEmojiComparator().compare(left, right)).toBe(0);
	});

	it('should return the result of a single comparator', () => {
		expect(new ChainedEmojiComparator(stubComparator(-7)).compare(left, right)).toBe(-7);
		expect(new ChainedEmojiComparator(stubComparator(0)).compare(left, right)).toBe(0);
	});

	it('should stop at the first non-zero result and not call the remaining comparators', () => {
		const first = stubComparator(0);
		const second = stubComparator(-3);
		const third = stubComparator(5);

		const result = new ChainedEmojiComparator(first, second, third).compare(left, right);

		expect(result).toBe(-3);
		expect(first.compare).toHaveBeenCalledTimes(1);
		expect(second.compare).toHaveBeenCalledTimes(1);
		expect(third.compare).not.toHaveBeenCalled();
	});

	it('should not consult later comparators when the first one decides', () => {
		const first = stubComparator(42);
		const second = stubComparator(-1);

		expect(new ChainedEmojiComparator(first, second).compare(left, right)).toBe(42);
		expect(second.compare).not.toHaveBeenCalled();
	});

	it('should fall through to the last comparator when all earlier ones return 0', () => {
		const first = stubComparator(0);
		const second = stubComparator(0);
		const third = stubComparator(9);

		expect(new ChainedEmojiComparator(first, second, third).compare(left, right)).toBe(9);
		expect(first.compare).toHaveBeenCalledTimes(1);
		expect(second.compare).toHaveBeenCalledTimes(1);
		expect(third.compare).toHaveBeenCalledTimes(1);
	});

	it('should call every comparator and return 0 when all of them return 0', () => {
		const comparators = [stubComparator(0), stubComparator(0), stubComparator(0)];

		expect(new ChainedEmojiComparator(...comparators).compare(left, right)).toBe(0);
		comparators.forEach((c) => expect(c.compare).toHaveBeenCalledTimes(1));
	});

	it('should invoke the comparators in the order they were supplied', () => {
		const calls: string[] = [];
		const record = (name: string): EmojiComparator => ({
			compare: () => {
				calls.push(name);
				return 0;
			},
		});

		new ChainedEmojiComparator(record('a'), record('b'), record('c')).compare(left, right);

		expect(calls).toEqual(['a', 'b', 'c']);
	});

	it('should pass both emoji to each comparator in the same argument order', () => {
		const first = stubComparator(0);
		const second = stubComparator(1);

		new ChainedEmojiComparator(first, second).compare(left, right);

		expect(first.compare).toHaveBeenCalledWith(left, right);
		expect(second.compare).toHaveBeenCalledWith(left, right);
	});

	it('should evaluate the chain afresh for every comparison', () => {
		const byOrder: EmojiComparator = {
			compare: (e1, e2) => (e1.order ?? 0) - (e2.order ?? 0),
		};
		const byShortName: EmojiComparator = {
			compare: (e1, e2) => e1.shortName.localeCompare(e2.shortName),
		};
		const comparator = new ChainedEmojiComparator(byOrder, byShortName);

		const b1 = makeEmoji({ shortName: ':b:', order: 1 });
		const a2 = makeEmoji({ shortName: ':a:', order: 2 });
		const a1 = makeEmoji({ shortName: ':a:', order: 1 });

		expect(comparator.compare(b1, a2)).toBeLessThan(0);
		expect(comparator.compare(a2, b1)).toBeGreaterThan(0);
		expect(comparator.compare(b1, a1)).toBeGreaterThan(0);
		expect(comparator.compare(a1, a1)).toBe(0);
	});

	it('should sort using earlier comparators as primary keys and later ones as tie breakers', () => {
		const byType: EmojiComparator = {
			compare: (e1, e2) => e1.type.localeCompare(e2.type),
		};
		const byOrder: EmojiComparator = {
			compare: (e1, e2) => (e1.order ?? 0) - (e2.order ?? 0),
		};
		const comparator = new ChainedEmojiComparator(byType, byOrder);
		const emojis = [
			makeEmoji({ shortName: ':s2:', type: 'SITE', order: 2 }),
			makeEmoji({ shortName: ':a2:', type: 'ATLASSIAN', order: 2 }),
			makeEmoji({ shortName: ':s1:', type: 'SITE', order: 1 }),
			makeEmoji({ shortName: ':a1:', type: 'ATLASSIAN', order: 1 }),
		];

		const sorted = emojis.sort((e1, e2) => comparator.compare(e1, e2));

		expect(sorted.map((e) => e.shortName)).toEqual([':a1:', ':a2:', ':s1:', ':s2:']);
	});

	it('should support nesting chained comparators', () => {
		const inner = new ChainedEmojiComparator(stubComparator(0), stubComparator(4));
		const skipped = stubComparator(-1);

		expect(new ChainedEmojiComparator(stubComparator(0), inner, skipped).compare(left, right)).toBe(
			4,
		);
		expect(skipped.compare).not.toHaveBeenCalled();
	});
});
