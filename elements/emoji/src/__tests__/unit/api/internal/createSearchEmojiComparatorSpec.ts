import { createSearchEmojiComparator } from '../../../../api/internal/createSearchEmojiComparator';
import type { EmojiDescription } from '../../../../types';

const makeEmoji = (overrides: Partial<EmojiDescription> = {}): EmojiDescription => ({
	shortName: ':placeholder:',
	type: 'STANDARD',
	category: 'PEOPLE',
	representation: undefined,
	searchable: true,
	...overrides,
});

const sortedShortNames = (
	emojis: EmojiDescription[],
	query?: string,
	orderedIds?: string[],
): string[] =>
	[...emojis].sort(createSearchEmojiComparator(query, orderedIds).compare).map((e) => e.shortName);

describe('createSearchEmojiComparator', () => {
	it('should return a comparator whose compare function can be used detached from it', () => {
		const { compare } = createSearchEmojiComparator('a');
		const first = makeEmoji({ shortName: ':a:' });
		const second = makeEmoji({ shortName: ':b:' });

		expect(compare(first, second)).toBeLessThan(0);
		expect(compare(second, first)).toBeGreaterThan(0);
	});

	describe.each([
		['no arguments', undefined, undefined],
		['an empty query', '', undefined],
		['an empty query and empty usage', '', [] as string[]],
	])('with %s', (_label, query, orderedIds) => {
		it('should sort by the emoji order', () => {
			const emojis = [
				makeEmoji({ shortName: ':a:', order: 30 }),
				makeEmoji({ shortName: ':b:', order: 10 }),
				makeEmoji({ shortName: ':c:', order: 20 }),
			];

			expect(sortedShortNames(emojis, query, orderedIds)).toEqual([':b:', ':c:', ':a:']);
		});

		it('should sort emoji without an order last', () => {
			const emojis = [makeEmoji({ shortName: ':a:' }), makeEmoji({ shortName: ':z:', order: 500 })];

			expect(sortedShortNames(emojis, query, orderedIds)).toEqual([':z:', ':a:']);
		});

		it('should fall back to alphabetical short name when the order is equal or missing', () => {
			const emojis = [
				makeEmoji({ shortName: ':pear:' }),
				makeEmoji({ shortName: ':cherry:', order: 4 }),
				makeEmoji({ shortName: ':apple:' }),
				makeEmoji({ shortName: ':banana:', order: 4 }),
			];

			expect(sortedShortNames(emojis, query, orderedIds)).toEqual([
				':banana:',
				':cherry:',
				':apple:',
				':pear:',
			]);
		});

		it('should return 0 for emoji with the same order and short name', () => {
			const comparator = createSearchEmojiComparator(query, orderedIds);

			expect(
				comparator.compare(
					makeEmoji({ id: '1', shortName: ':same:', order: 1, type: 'SITE' }),
					makeEmoji({ id: '2', shortName: ':same:', order: 1, type: 'STANDARD' }),
				),
			).toBe(0);
		});
	});

	describe('with usage but no query', () => {
		it('should sort more frequently used emoji first, ahead of their order', () => {
			const emojis = [
				makeEmoji({ id: 'a', shortName: ':a:', order: 1 }),
				makeEmoji({ id: 'b', shortName: ':b:', order: 2 }),
				makeEmoji({ id: 'c', shortName: ':c:', order: 3 }),
			];

			expect(sortedShortNames(emojis, undefined, ['c', 'b'])).toEqual([':c:', ':b:', ':a:']);
		});

		it('should fall back to the order for emoji without usage', () => {
			const emojis = [
				makeEmoji({ id: 'a', shortName: ':a:', order: 9 }),
				makeEmoji({ id: 'b', shortName: ':b:', order: 2 }),
				makeEmoji({ id: 'c', shortName: ':c:', order: 5 }),
			];

			expect(sortedShortNames(emojis, undefined, ['zzz'])).toEqual([':b:', ':c:', ':a:']);
		});
	});

	describe('with a text query', () => {
		it('should sort an ascii match ahead of an exact short name match', () => {
			const emojis = [
				makeEmoji({ shortName: ':d:', order: 1 }),
				makeEmoji({ shortName: ':smiley:', ascii: [':D', ':-D'], order: 2 }),
			];

			expect(sortedShortNames(emojis, ':D')).toEqual([':smiley:', ':d:']);
		});

		it('should match ascii representations against the query exactly as typed', () => {
			const emojis = [
				makeEmoji({ shortName: ':aaa:', ascii: [':D'] }),
				makeEmoji({ shortName: ':bbb:', ascii: [':d'] }),
			];

			expect(sortedShortNames(emojis, ':d')).toEqual([':bbb:', ':aaa:']);
		});

		it('should sort an exact short name match ahead of more frequently used emoji', () => {
			const emojis = [
				makeEmoji({ id: 'pineapple', shortName: ':pineapple:' }),
				makeEmoji({ id: 'apple', shortName: ':apple:' }),
			];

			expect(sortedShortNames(emojis, 'apple', ['pineapple'])).toEqual([':apple:', ':pineapple:']);
		});

		it.each([':apple:', 'APPLE', ':Apple', '  apple  ', 'apple:'])(
			'should normalise the query %p before matching short names exactly',
			(query) => {
				const emojis = [
					makeEmoji({ id: 'pineapple', shortName: ':pineapple:' }),
					makeEmoji({ id: 'apple', shortName: ':apple:' }),
				];

				expect(sortedShortNames(emojis, query, ['pineapple'])).toEqual([':apple:', ':pineapple:']);
			},
		);

		it('should sort SITE emoji first when several emoji match the short name exactly', () => {
			const emojis = [
				makeEmoji({ id: 'standard', shortName: ':boom:', type: 'STANDARD', order: 1 }),
				makeEmoji({ id: 'site', shortName: ':boom:', type: 'SITE', order: 3 }),
				makeEmoji({ id: 'atlassian', shortName: ':boom:', type: 'ATLASSIAN', order: 2 }),
			];

			const sorted = [...emojis].sort(createSearchEmojiComparator('boom', ['standard']).compare);

			expect(sorted.map((e) => e.id)).toEqual(['site', 'atlassian', 'standard']);
		});

		it('should sort more frequently used emoji ahead of earlier query matches', () => {
			const emojis = [
				makeEmoji({ id: 'apple', shortName: ':apple:' }),
				makeEmoji({ id: 'pineapple', shortName: ':pineapple:' }),
			];

			expect(sortedShortNames(emojis, 'app', ['pineapple'])).toEqual([':pineapple:', ':apple:']);
		});

		it.each([
			['undefined', undefined],
			['empty', [] as string[]],
		])('should sort by match position in the short name when usage is %s', (_l, orderedIds) => {
			const emojis = [
				makeEmoji({ shortName: ':pineapple:', order: 1 }),
				makeEmoji({ shortName: ':snapple:', order: 2 }),
				makeEmoji({ shortName: ':apple:', order: 3 }),
			];

			expect(sortedShortNames(emojis, 'app', orderedIds)).toEqual([
				':apple:',
				':snapple:',
				':pineapple:',
			]);
		});

		it('should prefer the match position in the short name over the position in the name', () => {
			const emojis = [
				makeEmoji({ shortName: ':xx_app:', name: 'app first in name' }),
				makeEmoji({ shortName: ':app_xx:', name: 'name ends with app' }),
			];

			expect(sortedShortNames(emojis, 'app')).toEqual([':app_xx:', ':xx_app:']);
		});

		it('should use the match position in the name when the short name positions are equal', () => {
			const emojis = [
				makeEmoji({ shortName: ':smile_a:', name: 'a very big smile', order: 1 }),
				makeEmoji({ shortName: ':smile_b:', name: 'smile', order: 2 }),
				makeEmoji({ shortName: ':smile_c:', order: 0.5 }),
			];

			expect(sortedShortNames(emojis, 'smile')).toEqual([':smile_b:', ':smile_a:', ':smile_c:']);
		});

		it('should fall back to order and then short name when the query positions are equal', () => {
			const emojis = [
				makeEmoji({ shortName: ':smile_d:', name: 'smile' }),
				makeEmoji({ shortName: ':smile_c:', name: 'smile' }),
				makeEmoji({ shortName: ':smile_b:', name: 'smile', order: 7 }),
				makeEmoji({ shortName: ':smile_a:', name: 'smile', order: 8 }),
			];

			expect(sortedShortNames(emojis, 'smile')).toEqual([
				':smile_b:',
				':smile_a:',
				':smile_c:',
				':smile_d:',
			]);
		});

		it('should sort emoji that do not contain the query after those that do', () => {
			const emojis = [
				makeEmoji({ shortName: ':aaa:', order: 1 }),
				makeEmoji({ shortName: ':zzz_smile:', order: 99 }),
			];

			expect(sortedShortNames(emojis, 'smile')).toEqual([':zzz_smile:', ':aaa:']);
		});
	});

	describe('with a query that has no text once colons and whitespace are removed', () => {
		it.each([':', '::', ' : '])('should ignore short name matching for %p', (query) => {
			const emojis = [
				makeEmoji({ shortName: '::', order: 2 }),
				makeEmoji({ shortName: ':a:', order: 1 }),
			];

			expect(sortedShortNames(emojis, query)).toEqual([':a:', '::']);
		});

		it('should still sort an ascii match for the raw query first', () => {
			const emojis = [
				makeEmoji({ shortName: ':a:', order: 1 }),
				makeEmoji({ shortName: ':colon:', ascii: [':'], order: 2 }),
			];

			expect(sortedShortNames(emojis, ':')).toEqual([':colon:', ':a:']);
		});
	});

	it('should create independent comparators for different queries', () => {
		const apple = makeEmoji({ shortName: ':apple:' });
		const banana = makeEmoji({ shortName: ':banana:' });
		const forBanana = createSearchEmojiComparator('banana');
		const forApple = createSearchEmojiComparator('apple');

		expect(forBanana.compare(apple, banana)).toBeGreaterThan(0);
		expect(forApple.compare(apple, banana)).toBeLessThan(0);
	});
});
