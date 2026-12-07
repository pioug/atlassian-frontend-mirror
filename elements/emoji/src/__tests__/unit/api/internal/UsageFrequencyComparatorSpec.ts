import { UsageFrequencyComparator } from '../../../../api/internal/UsageFrequencyComparator';
import type { EmojiDescription, EmojiVariationDescription } from '../../../../types';
import { MAX_ORDINAL } from '../../../../util/constants';

const makeEmoji = (overrides: Partial<EmojiDescription> = {}): EmojiDescription => ({
	shortName: ':placeholder:',
	type: 'STANDARD',
	category: 'PEOPLE',
	representation: undefined,
	searchable: true,
	...overrides,
});

const makeVariation = (id: string, baseId: string): EmojiVariationDescription => ({
	...makeEmoji({ id }),
	baseId,
});

describe('UsageFrequencyComparator', () => {
	const comparator = new UsageFrequencyComparator(['most', 'second', 'third']);

	describe('emoji with usage', () => {
		it('should return the difference in their positions in the usage order', () => {
			const most = makeEmoji({ id: 'most' });
			const third = makeEmoji({ id: 'third' });

			expect(comparator.compare(most, third)).toBe(-2);
			expect(comparator.compare(third, most)).toBe(2);
		});

		it('should rank the most frequently used emoji ahead of every other', () => {
			const most = makeEmoji({ id: 'most' });

			expect(comparator.compare(most, makeEmoji({ id: 'second' }))).toBeLessThan(0);
			expect(comparator.compare(most, makeEmoji({ id: 'unused' }))).toBeLessThan(0);
		});

		it('should return 0 for two emoji with the same id', () => {
			expect(
				comparator.compare(
					makeEmoji({ id: 'second', shortName: ':a:' }),
					makeEmoji({ id: 'second', shortName: ':b:' }),
				),
			).toBe(0);
		});
	});

	describe('emoji without usage', () => {
		it('should score an unused emoji as the maximum ordinal', () => {
			const second = makeEmoji({ id: 'second' });
			const unused = makeEmoji({ id: 'unused' });

			expect(comparator.compare(second, unused)).toBe(2 - MAX_ORDINAL);
			expect(comparator.compare(unused, second)).toBe(MAX_ORDINAL - 2);
		});

		it('should return 0 for two different unused emoji', () => {
			expect(comparator.compare(makeEmoji({ id: 'unused-1' }), makeEmoji({ id: 'unused-2' }))).toBe(
				0,
			);
		});

		it('should return 0 for everything when constructed with no usage', () => {
			const empty = new UsageFrequencyComparator([]);

			expect(empty.compare(makeEmoji({ id: 'most' }), makeEmoji({ id: 'third' }))).toBe(0);
		});
	});

	describe('emoji with a missing id', () => {
		it.each([
			['undefined', undefined],
			['an empty string', ''],
		])('should return 0 when the first emoji id is %s, even if the second is used', (_l, id) => {
			expect(comparator.compare(makeEmoji({ id }), makeEmoji({ id: 'most' }))).toBe(0);
		});

		it.each([
			['undefined', undefined],
			['an empty string', ''],
		])('should return 0 when the second emoji id is %s, even if the first is used', (_l, id) => {
			expect(comparator.compare(makeEmoji({ id: 'most' }), makeEmoji({ id }))).toBe(0);
		});

		it('should return 0 when a variation has no id of its own, even if its base is used', () => {
			const variationWithoutId: EmojiVariationDescription = { ...makeEmoji(), baseId: 'most' };

			expect(comparator.compare(variationWithoutId, makeEmoji({ id: 'third' }))).toBe(0);
		});
	});

	describe('emoji variations', () => {
		it('should use the base id of a variation to find its usage', () => {
			const variationOfMost = makeVariation('most-tone-2', 'most');
			const third = makeEmoji({ id: 'third' });

			expect(comparator.compare(variationOfMost, third)).toBe(-2);
			expect(comparator.compare(third, variationOfMost)).toBe(2);
		});

		it('should rank a variation equal to its base emoji', () => {
			expect(
				comparator.compare(makeVariation('second-tone-4', 'second'), makeEmoji({ id: 'second' })),
			).toBe(0);
		});

		it('should rank two different variations of the same base emoji equally', () => {
			expect(
				comparator.compare(
					makeVariation('second-tone-1', 'second'),
					makeVariation('second-tone-5', 'second'),
				),
			).toBe(0);
		});

		it('should ignore the own id of a variation when its base id has no usage', () => {
			const variation = makeVariation('most', 'unused-base');

			expect(comparator.compare(variation, makeEmoji({ id: 'third' }))).toBe(MAX_ORDINAL - 3);
		});
	});

	it('should not be affected by later changes to the array of ids it was created with', () => {
		const ids = ['a', 'b'];
		const snapshotComparator = new UsageFrequencyComparator(ids);

		ids.reverse();
		ids.push('c');

		expect(snapshotComparator.compare(makeEmoji({ id: 'a' }), makeEmoji({ id: 'b' }))).toBe(-1);
		expect(snapshotComparator.compare(makeEmoji({ id: 'c' }), makeEmoji({ id: 'zzz' }))).toBe(0);
	});

	it('should sort used emoji by frequency and keep unused emoji after them in their original order', () => {
		const emojis = [
			makeEmoji({ id: 'unused-1' }),
			makeEmoji({ id: 'third' }),
			makeVariation('most-tone-3', 'most'),
			makeEmoji({ id: 'unused-2' }),
			makeEmoji({ id: 'second' }),
		];

		const sorted = emojis.sort((e1, e2) => comparator.compare(e1, e2));

		expect(sorted.map((e) => e.id)).toEqual([
			'most-tone-3',
			'second',
			'third',
			'unused-1',
			'unused-2',
		]);
	});
});
