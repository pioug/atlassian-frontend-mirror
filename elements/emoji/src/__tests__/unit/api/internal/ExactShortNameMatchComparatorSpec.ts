import { ExactShortNameMatchComparator } from '../../../../api/internal/ExactShortNameMatchComparator';
import type { EmojiDescription } from '../../../../types';

const makeEmoji = (overrides: Partial<EmojiDescription> = {}): EmojiDescription => ({
	shortName: ':placeholder:',
	type: 'STANDARD',
	category: 'PEOPLE',
	representation: undefined,
	searchable: true,
	...overrides,
});

describe('ExactShortNameMatchComparator', () => {
	const comparator = new ExactShortNameMatchComparator('boom');

	describe('when only one emoji matches exactly', () => {
		it('should return exactly -1 when the first emoji matches', () => {
			const exact = makeEmoji({ shortName: ':boom:' });
			const other = makeEmoji({ shortName: ':boomerang:' });

			expect(comparator.compare(exact, other)).toBe(-1);
		});

		it('should return exactly 1 when the second emoji matches', () => {
			const exact = makeEmoji({ shortName: ':boom:' });
			const other = makeEmoji({ shortName: ':boomerang:' });

			expect(comparator.compare(other, exact)).toBe(1);
		});

		it('should prefer the exact match regardless of emoji type', () => {
			const exactStandard = makeEmoji({ shortName: ':boom:', type: 'STANDARD' });
			const otherSite = makeEmoji({ shortName: ':kaboom:', type: 'SITE' });

			expect(comparator.compare(exactStandard, otherSite)).toBe(-1);
			expect(comparator.compare(otherSite, exactStandard)).toBe(1);
		});
	});

	describe('when neither emoji matches exactly', () => {
		it.each([
			['a prefix of the short name', ':boomerang:'],
			['a suffix of the short name', ':kaboom:'],
			['the short name without colons', 'boom'],
			['a different case', ':BOOM:'],
			['a short name with surrounding whitespace', ' :boom: '],
		])('should not treat %s as an exact match', (_label, shortName) => {
			const nearMiss = makeEmoji({ shortName });
			const unrelated = makeEmoji({ shortName: ':unrelated:' });

			expect(comparator.compare(nearMiss, unrelated)).toBe(0);
			expect(comparator.compare(unrelated, nearMiss)).toBe(0);
		});

		it('should return 0 even when the emoji are of different types', () => {
			const site = makeEmoji({ shortName: ':one:', type: 'SITE' });
			const standard = makeEmoji({ shortName: ':two:', type: 'STANDARD' });

			expect(comparator.compare(site, standard)).toBe(0);
		});
	});

	describe('when both emoji match exactly', () => {
		const boom = (type: string) => makeEmoji({ shortName: ':boom:', type });

		it('should order SITE before ATLASSIAN', () => {
			expect(comparator.compare(boom('SITE'), boom('ATLASSIAN'))).toBeLessThan(0);
			expect(comparator.compare(boom('ATLASSIAN'), boom('SITE'))).toBeGreaterThan(0);
		});

		it('should order ATLASSIAN before STANDARD', () => {
			expect(comparator.compare(boom('ATLASSIAN'), boom('STANDARD'))).toBeLessThan(0);
			expect(comparator.compare(boom('STANDARD'), boom('ATLASSIAN'))).toBeGreaterThan(0);
		});

		it('should order any known type before an unknown type', () => {
			expect(comparator.compare(boom('STANDARD'), boom('CUSTOM'))).toBeLessThan(0);
			expect(comparator.compare(boom('CUSTOM'), boom('SITE'))).toBeGreaterThan(0);
		});

		it('should return 0 when both are of the same type', () => {
			expect(comparator.compare(boom('SITE'), boom('SITE'))).toBe(0);
			expect(comparator.compare(boom('CUSTOM'), boom('ANOTHER'))).toBe(0);
		});
	});

	describe('query handling', () => {
		it('should wrap the query in colons, so a query that already has colons does not match', () => {
			const colonComparator = new ExactShortNameMatchComparator(':boom:');
			const boom = makeEmoji({ shortName: ':boom:' });
			const doubleColon = makeEmoji({ shortName: '::boom::' });

			expect(colonComparator.compare(boom, makeEmoji())).toBe(0);
			expect(colonComparator.compare(doubleColon, boom)).toBe(-1);
		});

		it('should match case sensitively against the query', () => {
			const upperComparator = new ExactShortNameMatchComparator('BOOM');
			const lower = makeEmoji({ shortName: ':boom:' });
			const upper = makeEmoji({ shortName: ':BOOM:' });

			expect(upperComparator.compare(lower, upper)).toBe(1);
			expect(upperComparator.compare(upper, lower)).toBe(-1);
		});

		it('should match short names containing special characters literally', () => {
			const plusOne = new ExactShortNameMatchComparator('+1');
			const thumbsUp = makeEmoji({ shortName: ':+1:' });
			const eleven = makeEmoji({ shortName: ':11:' });

			expect(plusOne.compare(thumbsUp, eleven)).toBe(-1);
		});

		it('should only match a "::" short name for an empty query', () => {
			const emptyComparator = new ExactShortNameMatchComparator('');
			const empty = makeEmoji({ shortName: '::' });
			const other = makeEmoji({ shortName: ':boom:' });

			expect(emptyComparator.compare(empty, other)).toBe(-1);
			expect(emptyComparator.compare(other, makeEmoji({ shortName: '' }))).toBe(0);
		});
	});

	it('should sort exact matches first, SITE before STANDARD, and leave the rest in place', () => {
		const emojis = [
			makeEmoji({ id: '1', shortName: ':boomerang:' }),
			makeEmoji({ id: '2', shortName: ':boom:', type: 'STANDARD' }),
			makeEmoji({ id: '3', shortName: ':kaboom:' }),
			makeEmoji({ id: '4', shortName: ':boom:', type: 'SITE' }),
		];

		const sorted = emojis.sort((e1, e2) => comparator.compare(e1, e2));

		expect(sorted.map((e) => e.id)).toEqual(['4', '2', '1', '3']);
	});
});
