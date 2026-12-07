import { EmojiTypeComparator } from '../../../../api/internal/EmojiTypeComparator';
import type { EmojiDescription } from '../../../../types';

const makeEmoji = (type: string, shortName = `:${type}:`): EmojiDescription => ({
	shortName,
	type,
	category: 'PEOPLE',
	representation: undefined,
	searchable: true,
});

const sortTypes = (comparator: EmojiTypeComparator, types: string[]): string[] =>
	types
		.map((type) => makeEmoji(type))
		.sort((e1, e2) => comparator.compare(e1, e2))
		.map((e) => e.type);

describe('EmojiTypeComparator', () => {
	describe.each([
		['no argument', () => new EmojiTypeComparator()],
		['reverse = undefined', () => new EmojiTypeComparator(undefined)],
		['reverse = false', () => new EmojiTypeComparator(false)],
	])('standard order (%s)', (_label, create) => {
		it('should sort as STANDARD, ATLASSIAN, SITE and then unknown types', () => {
			expect(sortTypes(create(), ['SITE', 'CUSTOM', 'ATLASSIAN', 'STANDARD'])).toEqual([
				'STANDARD',
				'ATLASSIAN',
				'SITE',
				'CUSTOM',
			]);
		});

		it('should rank adjacent known types exactly one apart', () => {
			const comparator = create();

			expect(comparator.compare(makeEmoji('STANDARD'), makeEmoji('ATLASSIAN'))).toBe(-1);
			expect(comparator.compare(makeEmoji('ATLASSIAN'), makeEmoji('SITE'))).toBe(-1);
			expect(comparator.compare(makeEmoji('SITE'), makeEmoji('STANDARD'))).toBe(2);
		});
	});

	describe('reverse order', () => {
		const comparator = new EmojiTypeComparator(true);

		it('should sort as SITE, ATLASSIAN, STANDARD and then unknown types', () => {
			expect(sortTypes(comparator, ['STANDARD', 'CUSTOM', 'ATLASSIAN', 'SITE'])).toEqual([
				'SITE',
				'ATLASSIAN',
				'STANDARD',
				'CUSTOM',
			]);
		});

		it('should rank adjacent known types exactly one apart', () => {
			expect(comparator.compare(makeEmoji('SITE'), makeEmoji('ATLASSIAN'))).toBe(-1);
			expect(comparator.compare(makeEmoji('ATLASSIAN'), makeEmoji('STANDARD'))).toBe(-1);
			expect(comparator.compare(makeEmoji('STANDARD'), makeEmoji('SITE'))).toBe(2);
		});

		it('should return 0 for two emoji of the same known type', () => {
			expect(comparator.compare(makeEmoji('SITE', ':a:'), makeEmoji('SITE', ':b:'))).toBe(0);
			expect(comparator.compare(makeEmoji('ATLASSIAN'), makeEmoji('ATLASSIAN'))).toBe(0);
		});
	});

	describe.each([
		['standard', false],
		['reverse', true],
	])('unknown types (%s order)', (_label, reverse) => {
		const comparator = new EmojiTypeComparator(reverse);

		it.each(['STANDARD', 'ATLASSIAN', 'SITE'])(
			'should order an unknown type after %s',
			(knownType) => {
				expect(comparator.compare(makeEmoji(knownType), makeEmoji('CUSTOM'))).toBeLessThan(0);
				expect(comparator.compare(makeEmoji('CUSTOM'), makeEmoji(knownType))).toBeGreaterThan(0);
			},
		);

		it('should treat two different unknown types as equal', () => {
			expect(comparator.compare(makeEmoji('CUSTOM'), makeEmoji('OTHER'))).toBe(0);
		});

		it('should treat an empty type as unknown', () => {
			expect(comparator.compare(makeEmoji(''), makeEmoji('SITE'))).toBeGreaterThan(0);
			expect(comparator.compare(makeEmoji(''), makeEmoji('CUSTOM'))).toBe(0);
		});

		it('should match type names case sensitively', () => {
			expect(comparator.compare(makeEmoji('standard'), makeEmoji('STANDARD'))).toBeGreaterThan(0);
			expect(comparator.compare(makeEmoji('site'), makeEmoji('SITE'))).toBeGreaterThan(0);
			expect(comparator.compare(makeEmoji('Atlassian'), makeEmoji('site'))).toBe(0);
		});
	});

	it('should keep the relative order of emoji of the same type when sorting', () => {
		const comparator = new EmojiTypeComparator();
		const emojis = [
			makeEmoji('SITE', ':site-1:'),
			makeEmoji('STANDARD', ':standard-1:'),
			makeEmoji('SITE', ':site-2:'),
			makeEmoji('STANDARD', ':standard-2:'),
		];

		const sorted = emojis.sort((e1, e2) => comparator.compare(e1, e2));

		expect(sorted.map((e) => e.shortName)).toEqual([
			':standard-1:',
			':standard-2:',
			':site-1:',
			':site-2:',
		]);
	});

	it('should keep separate orderings for separate instances', () => {
		const standard = new EmojiTypeComparator();
		const reversed = new EmojiTypeComparator(true);
		const site = makeEmoji('SITE');
		const std = makeEmoji('STANDARD');

		expect(standard.compare(site, std)).toBeGreaterThan(0);
		expect(reversed.compare(site, std)).toBeLessThan(0);
		expect(standard.compare(site, std)).toBeGreaterThan(0);
	});
});
