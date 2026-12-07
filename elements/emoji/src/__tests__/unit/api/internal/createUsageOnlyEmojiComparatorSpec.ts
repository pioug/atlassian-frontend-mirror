import { createUsageOnlyEmojiComparator } from '../../../../api/internal/createUsageOnlyEmojiComparator';
import type { EmojiDescription, EmojiVariationDescription } from '../../../../types';

const makeEmoji = (overrides: Partial<EmojiDescription> = {}): EmojiDescription => ({
	shortName: ':placeholder:',
	type: 'STANDARD',
	category: 'PEOPLE',
	representation: undefined,
	searchable: true,
	...overrides,
});

const sortedIds = (emojis: EmojiDescription[], orderedIds: string[]): Array<string | undefined> =>
	[...emojis].sort(createUsageOnlyEmojiComparator(orderedIds).compare).map((e) => e.id);

describe('createUsageOnlyEmojiComparator', () => {
	it('should return a comparator whose compare function can be used detached from it', () => {
		const { compare } = createUsageOnlyEmojiComparator(['b']);
		const a = makeEmoji({ id: 'a' });
		const b = makeEmoji({ id: 'b' });

		expect(compare(a, b)).toBeGreaterThan(0);
		expect(compare(b, a)).toBeLessThan(0);
	});

	it('should sort by usage frequency ahead of type and order', () => {
		const emojis = [
			makeEmoji({ id: 'standard', type: 'STANDARD', order: 1 }),
			makeEmoji({ id: 'atlassian', type: 'ATLASSIAN', order: 2 }),
			makeEmoji({ id: 'site', type: 'SITE', order: 3 }),
		];

		expect(sortedIds(emojis, ['site', 'atlassian', 'standard'])).toEqual([
			'site',
			'atlassian',
			'standard',
		]);
	});

	it('should sort used emoji ahead of unused emoji', () => {
		const emojis = [
			makeEmoji({ id: 'unused', type: 'STANDARD', order: 1 }),
			makeEmoji({ id: 'used', type: 'SITE', order: 900 }),
		];

		expect(sortedIds(emojis, ['used'])).toEqual(['used', 'unused']);
	});

	it('should sort unused emoji by type: STANDARD, ATLASSIAN, SITE and then unknown types', () => {
		const emojis = [
			makeEmoji({ id: 'custom', type: 'CUSTOM', order: 1 }),
			makeEmoji({ id: 'site', type: 'SITE', order: 2 }),
			makeEmoji({ id: 'atlassian', type: 'ATLASSIAN', order: 3 }),
			makeEmoji({ id: 'standard', type: 'STANDARD', order: 4 }),
		];

		expect(sortedIds(emojis, ['something-else'])).toEqual([
			'standard',
			'atlassian',
			'site',
			'custom',
		]);
	});

	it('should sort unused emoji of the same type by their order, with missing orders last', () => {
		const emojis = [
			makeEmoji({ id: 'no-order' }),
			makeEmoji({ id: 'thirty', order: 30 }),
			makeEmoji({ id: 'three', order: 3 }),
		];

		expect(sortedIds(emojis, ['something-else'])).toEqual(['three', 'thirty', 'no-order']);
	});

	it('should sort only by type and order when there is no usage at all', () => {
		const emojis = [
			makeEmoji({ id: 'site-1', type: 'SITE', order: 1 }),
			makeEmoji({ id: 'standard-2', type: 'STANDARD', order: 2 }),
			makeEmoji({ id: 'standard-1', type: 'STANDARD', order: 1 }),
		];

		expect(sortedIds(emojis, [])).toEqual(['standard-1', 'standard-2', 'site-1']);
	});

	it('should fall back to type and order when an emoji has no id', () => {
		const comparator = createUsageOnlyEmojiComparator(['used']);
		const used = makeEmoji({ id: 'used', type: 'SITE' });
		const noId = makeEmoji({ type: 'STANDARD' });

		expect(comparator.compare(used, noId)).toBeGreaterThan(0);
		expect(comparator.compare(noId, used)).toBeLessThan(0);
	});

	it('should use the base id of a skin tone variation for its usage', () => {
		const variation: EmojiVariationDescription = {
			...makeEmoji({ id: 'wave-tone-3', type: 'SITE', order: 50 }),
			baseId: 'wave',
		};
		const emojis = [makeEmoji({ id: 'grin', order: 1 }), variation];

		expect(sortedIds(emojis, ['wave'])).toEqual(['wave-tone-3', 'grin']);
	});

	it('should return 0 for emoji that share usage, type and order, without comparing short names', () => {
		const comparator = createUsageOnlyEmojiComparator(['x']);

		expect(
			comparator.compare(
				makeEmoji({ id: 'a', shortName: ':zebra:', order: 5 }),
				makeEmoji({ id: 'b', shortName: ':aardvark:', order: 5 }),
			),
		).toBe(0);
	});

	it('should create independent comparators for different usage', () => {
		const a = makeEmoji({ id: 'a' });
		const b = makeEmoji({ id: 'b' });
		const preferA = createUsageOnlyEmojiComparator(['a', 'b']);
		const preferB = createUsageOnlyEmojiComparator(['b', 'a']);

		expect(preferA.compare(a, b)).toBeLessThan(0);
		expect(preferB.compare(a, b)).toBeGreaterThan(0);
	});
});
