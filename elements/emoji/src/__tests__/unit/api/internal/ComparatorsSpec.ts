import { AlphabeticalShortnameComparator } from '../../../../api/internal/AlphabeticalShortnameComparator';
import { AsciiMatchComparator } from '../../../../api/internal/AsciiMatchComparator';
import { ChainedEmojiComparator } from '../../../../api/internal/ChainedEmojiComparator';
import type { EmojiComparator } from '../../../../api/internal/Comparators';
import { createSearchEmojiComparator } from '../../../../api/internal/createSearchEmojiComparator';
import { createUsageOnlyEmojiComparator } from '../../../../api/internal/createUsageOnlyEmojiComparator';
import { EmojiTypeComparator } from '../../../../api/internal/EmojiTypeComparator';
import { ExactShortNameMatchComparator } from '../../../../api/internal/ExactShortNameMatchComparator';
import { OrderComparator } from '../../../../api/internal/OrderComparator';
import { QueryStringPositionMatchComparator } from '../../../../api/internal/QueryStringPositionMatchComparator';
import { UsageFrequencyComparator } from '../../../../api/internal/UsageFrequencyComparator';
import type { EmojiDescription, EmojiVariationDescription } from '../../../../types';
import { MAX_ORDINAL } from '../../../../util/constants';

class PresetResultComparator implements EmojiComparator {
	private result: number;

	constructor(result: number) {
		this.result = result;
	}

	compare(_e1: EmojiDescription, _e2: EmojiDescription): number {
		return this.result;
	}
}

const makeEmoji = (overrides: Partial<EmojiDescription> = {}): EmojiDescription => ({
	shortName: ':placeholder:',
	type: 'STANDARD',
	category: 'PEOPLE',
	representation: undefined,
	searchable: true,
	...overrides,
});

const makeEmojiOfType = (type: string, shortName = `:${type}:`): EmojiDescription => ({
	shortName,
	type,
	category: 'PEOPLE',
	representation: undefined,
	searchable: true,
});

const makeVariation = (id: string, baseId: string): EmojiVariationDescription => ({
	...makeEmoji({ id }),
	baseId,
});

const makeImplementationEmoji = (): EmojiDescription => ({
	shortName: 'placeholder',
	type: 'type',
	category: 'category',
	representation: undefined,
	searchable: false,
});

const stubComparator = (result: number): { compare: jest.Mock<number, any[]> } => ({
	compare: jest.fn(() => result),
});

const sortTypes = (comparator: EmojiTypeComparator, types: string[]): string[] =>
	types
		.map((type) => makeEmojiOfType(type))
		.sort((e1, e2) => comparator.compare(e1, e2))
		.map((e) => e.type);

const sortedShortNames = (
	emojis: EmojiDescription[],
	query?: string,
	orderedIds?: string[],
): string[] =>
	[...emojis].sort(createSearchEmojiComparator(query, orderedIds).compare).map((e) => e.shortName);

const sortedIds = (emojis: EmojiDescription[], orderedIds: string[]): Array<string | undefined> =>
	[...emojis].sort(createUsageOnlyEmojiComparator(orderedIds).compare).map((e) => e.id);

describe('ChainedEmojiComparator', () => {
	const emoji: EmojiDescription = {
		shortName: 'abc',
		type: 'standard',
		category: 'monkey trousers',
		representation: undefined,
		searchable: false,
	};

	it('should return first comparator result when not 0', () => {
		const comparator = new ChainedEmojiComparator(
			new PresetResultComparator(100),
			new PresetResultComparator(200),
		);

		expect(comparator.compare(emoji, emoji)).toEqual(100);
	});

	it('should return second comparator result when first is 0', () => {
		const comparator = new ChainedEmojiComparator(
			new PresetResultComparator(0),
			new PresetResultComparator(200),
		);

		expect(comparator.compare(emoji, emoji)).toEqual(200);
	});

	it('should return 0 when all comparators return 0', () => {
		const comparator = new ChainedEmojiComparator(
			new PresetResultComparator(0),
			new PresetResultComparator(0),
		);

		expect(comparator.compare(emoji, emoji)).toEqual(0);
	});

	it('should return 0 when no comparators', () => {
		const comparator = new ChainedEmojiComparator();

		expect(comparator.compare(emoji, emoji)).toEqual(0);
	});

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

describe('AlphabeticalShortnameComparator', () => {
	const comparator = AlphabeticalShortnameComparator.Instance;

	it('should always expose the same singleton instance', () => {
		expect(AlphabeticalShortnameComparator.Instance).toBe(comparator);
		expect(AlphabeticalShortnameComparator.Instance).toBeInstanceOf(
			AlphabeticalShortnameComparator,
		);
	});

	it('should order an alphabetically earlier short name first', () => {
		const banana = makeEmoji({ shortName: ':banana:' });
		const cherry = makeEmoji({ shortName: ':cherry:' });

		expect(comparator.compare(banana, cherry)).toBeLessThan(0);
		expect(comparator.compare(cherry, banana)).toBeGreaterThan(0);
	});

	it('should return 0 for two different emoji sharing a short name', () => {
		const standard = makeEmoji({ id: '1', shortName: ':boom:', type: 'STANDARD' });
		const atlassian = makeEmoji({ id: '2', shortName: ':boom:', type: 'ATLASSIAN' });

		expect(comparator.compare(standard, atlassian)).toBe(0);
	});

	it('should return 0 when an emoji is compared with itself', () => {
		const emoji = makeEmoji({ shortName: ':grin:' });

		expect(comparator.compare(emoji, emoji)).toBe(0);
	});

	it('should order a short name before a longer short name it is a prefix of', () => {
		const app = makeEmoji({ shortName: 'app' });
		const apple = makeEmoji({ shortName: 'apple' });

		expect(comparator.compare(app, apple)).toBeLessThan(0);
		expect(comparator.compare(apple, app)).toBeGreaterThan(0);
	});

	it('should only consider the short name and ignore every other property', () => {
		const first = makeEmoji({
			shortName: ':aaa:',
			name: 'zzz',
			id: 'zzz',
			order: 9999,
			type: 'SITE',
		});
		const second = makeEmoji({
			shortName: ':bbb:',
			name: 'aaa',
			id: 'aaa',
			order: 1,
			type: 'STANDARD',
		});

		expect(comparator.compare(first, second)).toBeLessThan(0);
	});

	it('should sort a list of emoji alphabetically by short name', () => {
		const emojis = [':wave:', ':apple:', ':smile:', ':boom:', ':cherry:'].map((shortName) =>
			makeEmoji({ shortName }),
		);

		const sorted = [...emojis].sort((a, b) => comparator.compare(a, b));

		expect(sorted.map((e) => e.shortName)).toEqual([
			':apple:',
			':boom:',
			':cherry:',
			':smile:',
			':wave:',
		]);
	});

	it('should not mutate the emoji being compared', () => {
		const left = makeEmoji({ shortName: ':left:' });
		const right = makeEmoji({ shortName: ':right:' });
		const leftCopy = { ...left };
		const rightCopy = { ...right };

		comparator.compare(left, right);

		expect(left).toEqual(leftCopy);
		expect(right).toEqual(rightCopy);
	});

	describe('EmojiComparator implementations', () => {
		let comparator: EmojiComparator;
		let left: EmojiDescription;
		let right: EmojiDescription;

		beforeEach(() => {
			left = makeImplementationEmoji();
			right = makeImplementationEmoji();
		});

		beforeEach(() => {
			comparator = AlphabeticalShortnameComparator.Instance;
		});

		it('should be negative when left comes before right', () => {
			left.shortName = ':abcde:';
			right.shortName = ':abdef:';

			expect(comparator.compare(left, right)).toEqual(-1);
		});

		it('should be positive when right comes before left', () => {
			left.shortName = ':zbcde:';
			right.shortName = ':abdef:';

			expect(comparator.compare(left, right) > 0).toEqual(true);
		});

		it('should return 0 when left and right are identical', () => {
			expect(comparator.compare(left, right)).toEqual(0);
		});
	});
});

describe('AsciiMatchComparator', () => {
	it('should return exactly -1 when only the first emoji has the queried ascii representation', () => {
		const comparator = new AsciiMatchComparator(':)');
		const smile = makeEmoji({ shortName: ':slight_smile:', ascii: [':)', ':-)', '=)'] });
		const wink = makeEmoji({ shortName: ':wink:', ascii: [';)', ';-)'] });

		expect(comparator.compare(smile, wink)).toBe(-1);
	});

	it('should return exactly 1 when only the second emoji has the queried ascii representation', () => {
		const comparator = new AsciiMatchComparator(':)');
		const smile = makeEmoji({ shortName: ':slight_smile:', ascii: [':)', ':-)', '=)'] });
		const wink = makeEmoji({ shortName: ':wink:', ascii: [';)', ';-)'] });

		expect(comparator.compare(wink, smile)).toBe(1);
	});

	it('should match the query against any of the ascii representations, not just the first', () => {
		const comparator = new AsciiMatchComparator('=)');
		const smile = makeEmoji({ ascii: [':)', ':-)', '=)'] });
		const other = makeEmoji({ ascii: [':('] });

		expect(comparator.compare(smile, other)).toBe(-1);
	});

	it('should return 0 when both emoji have the queried ascii representation', () => {
		const comparator = new AsciiMatchComparator(':D');
		const left = makeEmoji({ ascii: [':D'] });
		const right = makeEmoji({ ascii: [':-D', ':D'] });

		expect(comparator.compare(left, right)).toBe(0);
		expect(comparator.compare(right, left)).toBe(0);
	});

	it('should return 0 when neither emoji has the queried ascii representation', () => {
		const comparator = new AsciiMatchComparator(':D');
		const left = makeEmoji({ ascii: [':)'] });
		const right = makeEmoji({ ascii: [':('] });

		expect(comparator.compare(left, right)).toBe(0);
	});

	it('should treat an emoji without an ascii property as not matching', () => {
		const comparator = new AsciiMatchComparator(':D');
		const withAscii = makeEmoji({ ascii: [':D'] });
		const withoutAscii = makeEmoji();

		expect(comparator.compare(withAscii, withoutAscii)).toBe(-1);
		expect(comparator.compare(withoutAscii, withAscii)).toBe(1);
		expect(comparator.compare(withoutAscii, makeEmoji())).toBe(0);
	});

	it('should treat an emoji with an empty ascii list as not matching', () => {
		const comparator = new AsciiMatchComparator(':D');
		const withAscii = makeEmoji({ ascii: [':D'] });
		const emptyAscii = makeEmoji({ ascii: [] });

		expect(comparator.compare(emptyAscii, withAscii)).toBe(1);
		expect(comparator.compare(withAscii, emptyAscii)).toBe(-1);
		expect(comparator.compare(emptyAscii, makeEmoji({ ascii: [] }))).toBe(0);
	});

	it('should require the whole ascii representation to equal the query', () => {
		const comparator = new AsciiMatchComparator(':');
		const partial = makeEmoji({ ascii: [':)', ':-)'] });
		const none = makeEmoji();

		expect(comparator.compare(partial, none)).toBe(0);
	});

	it('should be case sensitive', () => {
		const comparator = new AsciiMatchComparator(':d');
		const upper = makeEmoji({ ascii: [':D'] });
		const lower = makeEmoji({ ascii: [':d'] });

		expect(comparator.compare(upper, lower)).toBe(1);
		expect(comparator.compare(lower, upper)).toBe(-1);
	});

	it('should never match when the query is an empty string', () => {
		const comparator = new AsciiMatchComparator('');
		const left = makeEmoji({ ascii: [':)'] });
		const right = makeEmoji();

		expect(comparator.compare(left, right)).toBe(0);
	});

	it('should not look at the short name or name when matching', () => {
		const comparator = new AsciiMatchComparator(':)');
		const namedLikeQuery = makeEmoji({ shortName: ':)', name: ':)' });
		const other = makeEmoji({ shortName: ':other:' });

		expect(comparator.compare(namedLikeQuery, other)).toBe(0);
	});

	it('should move ascii matches to the front when sorting and keep the rest in place', () => {
		const comparator = new AsciiMatchComparator('<3');
		const a = makeEmoji({ shortName: ':a:' });
		const b = makeEmoji({ shortName: ':b:', ascii: [':)'] });
		const heart = makeEmoji({ shortName: ':heart:', ascii: ['<3'] });
		const c = makeEmoji({ shortName: ':c:', ascii: [] });

		const sorted = [a, b, heart, c].sort((e1, e2) => comparator.compare(e1, e2));

		expect(sorted.map((e) => e.shortName)).toEqual([':heart:', ':a:', ':b:', ':c:']);
	});

	describe('EmojiComparator implementations', () => {
		let comparator: EmojiComparator;
		let left: EmojiDescription;
		let right: EmojiDescription;

		beforeEach(() => {
			left = makeImplementationEmoji();
			right = makeImplementationEmoji();
		});

		beforeEach(() => {
			comparator = new AsciiMatchComparator(':->');
		});

		it('should be negative when left matches and emoji and right does not', () => {
			left.ascii = [':>', ':->'];
			right.ascii = ['x-)'];

			expect(comparator.compare(left, right) < 0).toEqual(true);
		});

		it('should be positive when left does not matches and emoji and right does', () => {
			left.ascii = ['x-)'];
			right.ascii = [':>', ':->'];

			expect(comparator.compare(left, right) > 0).toEqual(true);
		});

		it('should be zero when both match', () => {
			left.ascii = [':>', ':->'];
			right.ascii = [':->'];

			expect(comparator.compare(left, right)).toEqual(0);
		});

		it('should be zero when neither match', () => {
			left.ascii = [':>', ':-)'];
			right.ascii = ['x-)'];

			expect(comparator.compare(left, right)).toEqual(0);
		});

		it('should be zero when neither have an ascii representation', () => {
			expect(comparator.compare(left, right)).toEqual(0);
		});
	});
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

	describe('EmojiComparator implementations', () => {
		let comparator: EmojiComparator;
		let left: EmojiDescription;
		let right: EmojiDescription;

		beforeEach(() => {
			left = makeImplementationEmoji();
			right = makeImplementationEmoji();
		});

		beforeEach(() => {
			comparator = new ExactShortNameMatchComparator('apple');
		});

		it('should be negative when left exactly matches the query', () => {
			left.shortName = ':apple:';
			right.shortName = ':appleseed:';

			expect(comparator.compare(left, right)).toEqual(-1);
		});

		it('should be positive when right exactly matches the query', () => {
			left.shortName = ':applepie:';
			right.shortName = ':apple:';

			expect(comparator.compare(left, right) > 0).toEqual(true);
		});

		it('should return negative when left and right both match but left is a site emoji ', () => {
			left.shortName = ':apple:';
			left.type = 'SITE';
			right.shortName = ':apple:';
			right.type = 'STANDARD';

			expect(comparator.compare(left, right) < 0).toEqual(true);
		});

		it('should be positive when left and right both match but right is a site emoji ', () => {
			left.shortName = ':apple:';
			left.type = 'STANDARD';
			right.shortName = ':apple:';
			right.type = 'SITE';

			expect(comparator.compare(left, right) > 0).toEqual(true);
		});

		it('should be positive when left and right both match but left is of unknown type', () => {
			left.shortName = ':apple:';
			left.type = 'UNKNOWN_TYPE';
			right.shortName = ':apple:';
			right.type = 'STANDARD';

			expect(comparator.compare(left, right) > 0).toEqual(true);
		});

		it('should return 0 when left and right both match and are of the same type', () => {
			left.shortName = ':apple:';
			left.type = 'STANDARD';
			right.shortName = ':apple:';
			right.type = 'STANDARD';

			expect(comparator.compare(left, right)).toEqual(0);
		});

		it('should return 0 when neither left or right match', () => {
			left.shortName = ':abcde:';
			right.shortName = ':fghijk:';

			expect(comparator.compare(left, right)).toEqual(0);
		});
	});
});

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

			expect(comparator.compare(makeEmojiOfType('STANDARD'), makeEmojiOfType('ATLASSIAN'))).toBe(
				-1,
			);
			expect(comparator.compare(makeEmojiOfType('ATLASSIAN'), makeEmojiOfType('SITE'))).toBe(-1);
			expect(comparator.compare(makeEmojiOfType('SITE'), makeEmojiOfType('STANDARD'))).toBe(2);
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
			expect(comparator.compare(makeEmojiOfType('SITE'), makeEmojiOfType('ATLASSIAN'))).toBe(-1);
			expect(comparator.compare(makeEmojiOfType('ATLASSIAN'), makeEmojiOfType('STANDARD'))).toBe(
				-1,
			);
			expect(comparator.compare(makeEmojiOfType('STANDARD'), makeEmojiOfType('SITE'))).toBe(2);
		});

		it('should return 0 for two emoji of the same known type', () => {
			expect(
				comparator.compare(makeEmojiOfType('SITE', ':a:'), makeEmojiOfType('SITE', ':b:')),
			).toBe(0);
			expect(comparator.compare(makeEmojiOfType('ATLASSIAN'), makeEmojiOfType('ATLASSIAN'))).toBe(
				0,
			);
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
				expect(
					comparator.compare(makeEmojiOfType(knownType), makeEmojiOfType('CUSTOM')),
				).toBeLessThan(0);
				expect(
					comparator.compare(makeEmojiOfType('CUSTOM'), makeEmojiOfType(knownType)),
				).toBeGreaterThan(0);
			},
		);

		it('should treat two different unknown types as equal', () => {
			expect(comparator.compare(makeEmojiOfType('CUSTOM'), makeEmojiOfType('OTHER'))).toBe(0);
		});

		it('should treat an empty type as unknown', () => {
			expect(comparator.compare(makeEmojiOfType(''), makeEmojiOfType('SITE'))).toBeGreaterThan(0);
			expect(comparator.compare(makeEmojiOfType(''), makeEmojiOfType('CUSTOM'))).toBe(0);
		});

		it('should match type names case sensitively', () => {
			expect(
				comparator.compare(makeEmojiOfType('standard'), makeEmojiOfType('STANDARD')),
			).toBeGreaterThan(0);
			expect(comparator.compare(makeEmojiOfType('site'), makeEmojiOfType('SITE'))).toBeGreaterThan(
				0,
			);
			expect(comparator.compare(makeEmojiOfType('Atlassian'), makeEmojiOfType('site'))).toBe(0);
		});
	});

	it('should keep the relative order of emoji of the same type when sorting', () => {
		const comparator = new EmojiTypeComparator();
		const emojis = [
			makeEmojiOfType('SITE', ':site-1:'),
			makeEmojiOfType('STANDARD', ':standard-1:'),
			makeEmojiOfType('SITE', ':site-2:'),
			makeEmojiOfType('STANDARD', ':standard-2:'),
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
		const site = makeEmojiOfType('SITE');
		const std = makeEmojiOfType('STANDARD');

		expect(standard.compare(site, std)).toBeGreaterThan(0);
		expect(reversed.compare(site, std)).toBeLessThan(0);
		expect(standard.compare(site, std)).toBeGreaterThan(0);
	});

	describe('EmojiComparator implementations', () => {
		let comparator: EmojiComparator;
		let left: EmojiDescription;
		let right: EmojiDescription;

		beforeEach(() => {
			left = makeImplementationEmoji();
			right = makeImplementationEmoji();
		});

		describe('standard order', () => {
			beforeEach(() => {
				comparator = new EmojiTypeComparator(false);
			});

			it('should order STANDARD before ATLASSIAN', () => {
				left.type = 'STANDARD';
				right.type = 'ATLASSIAN';

				expect(comparator.compare(left, right) < 0).toEqual(true);
				expect(comparator.compare(right, left) > 0).toEqual(true);
			});

			it('should order STANDARD before SITE', () => {
				left.type = 'STANDARD';
				right.type = 'SITE';

				expect(comparator.compare(left, right) < 0).toEqual(true);
				expect(comparator.compare(right, left) > 0).toEqual(true);
			});

			it('should order ATLASSIAN before SITE', () => {
				left.type = 'ATLASSIAN';
				right.type = 'SITE';

				expect(comparator.compare(left, right) < 0).toEqual(true);
				expect(comparator.compare(right, left) > 0).toEqual(true);
			});

			it('should order STANDARD, ATLASSIAN and SITE before an unknown type', () => {
				left.type = 'STANDARD';
				right.type = 'monkeytrousers';

				expect(comparator.compare(left, right) < 0).toEqual(true);
				expect(comparator.compare(right, left) > 0).toEqual(true);

				left.type = 'ATLASSIAN';
				expect(comparator.compare(left, right) < 0).toEqual(true);
				expect(comparator.compare(right, left) > 0).toEqual(true);

				left.type = 'SITE';
				expect(comparator.compare(left, right) < 0).toEqual(true);
				expect(comparator.compare(right, left) > 0).toEqual(true);
			});

			it('should return 0 for emoji of the same types', () => {
				left.type = 'STANDARD';
				right.type = 'STANDARD';

				expect(comparator.compare(left, right)).toEqual(0);

				left.type = 'monkeytrousers';
				right.type = 'simianwaistcoat';

				expect(comparator.compare(left, right)).toEqual(0);
			});
		});

		describe('reverse order', () => {
			beforeEach(() => {
				comparator = new EmojiTypeComparator(true);
			});

			it('should order STANDARD after ATLASSIAN', () => {
				left.type = 'STANDARD';
				right.type = 'ATLASSIAN';

				expect(comparator.compare(left, right) > 0).toEqual(true);
				expect(comparator.compare(right, left) < 0).toEqual(true);
			});

			it('should order STANDARD after SITE', () => {
				left.type = 'STANDARD';
				right.type = 'SITE';

				expect(comparator.compare(left, right) > 0).toEqual(true);
				expect(comparator.compare(right, left) < 0).toEqual(true);
			});

			it('should order ATLASSIAN after SITE', () => {
				left.type = 'ATLASSIAN';
				right.type = 'SITE';

				expect(comparator.compare(left, right) > 0).toEqual(true);
				expect(comparator.compare(right, left) < 0).toEqual(true);
			});

			it('should order STANDARD, ATLASSIAN and SITE before an unknown type', () => {
				left.type = 'STANDARD';
				right.type = 'monkeytrousers';

				expect(comparator.compare(left, right) < 0).toEqual(true);
				expect(comparator.compare(right, left) > 0).toEqual(true);

				left.type = 'ATLASSIAN';
				expect(comparator.compare(left, right) < 0).toEqual(true);
				expect(comparator.compare(right, left) > 0).toEqual(true);

				left.type = 'SITE';
				expect(comparator.compare(left, right) < 0).toEqual(true);
				expect(comparator.compare(right, left) > 0).toEqual(true);
			});
		});
	});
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

	describe('EmojiComparator implementations', () => {
		let comparator: EmojiComparator;
		let left: EmojiDescription;
		let right: EmojiDescription;

		beforeEach(() => {
			left = makeImplementationEmoji();
			right = makeImplementationEmoji();
		});

		beforeEach(() => {
			comparator = OrderComparator.Instance;
		});

		it('should be negative when left has lower order', () => {
			left.order = 50;
			right.order = 51;

			expect(comparator.compare(left, right) < 0).toEqual(true);
		});

		it('should be positive when right has lower order', () => {
			left.order = 50;
			right.order = 42;

			expect(comparator.compare(left, right) > 0).toEqual(true);
		});

		it('should return 0 when order is equal', () => {
			left.order = 50;
			right.order = 50;

			expect(comparator.compare(left, right)).toEqual(0);
		});

		it('should be negative when left has order but right does not', () => {
			left.order = 50;
			right.order = undefined;

			expect(comparator.compare(left, right) < 0).toEqual(true);
		});

		it('should be positive when right has order but left does not', () => {
			left.order = undefined;
			right.order = 51;

			expect(comparator.compare(left, right) > 0).toEqual(true);
		});

		it('should return 0 when neither have order', () => {
			left.order = undefined;
			right.order = undefined;

			expect(comparator.compare(left, right)).toEqual(0);
		});
	});
});

describe('QueryStringPositionMatchComparator', () => {
	describe('constructor', () => {
		it.each([undefined, null, ''])(
			'should throw when the property to compare is %p',
			(propertyToCompare) => {
				expect(
					() => new QueryStringPositionMatchComparator('query', propertyToCompare as any),
				).toThrow('propertyToCompare is required');
			},
		);

		it('should not throw for an empty query', () => {
			expect(() => new QueryStringPositionMatchComparator('', 'shortName')).not.toThrow();
		});
	});

	describe('comparing on shortName', () => {
		const comparator = new QueryStringPositionMatchComparator('app', 'shortName');

		it('should return the difference between the match positions', () => {
			const apple = makeEmoji({ shortName: ':apple:' }); // position 1
			const pineapple = makeEmoji({ shortName: ':pineapple:' }); // position 5

			expect(comparator.compare(apple, pineapple)).toBe(-4);
			expect(comparator.compare(pineapple, apple)).toBe(4);
		});

		it('should return 0 when both match at the same position', () => {
			const apple = makeEmoji({ shortName: ':apple:' });
			const application = makeEmoji({ shortName: ':application:' });

			expect(comparator.compare(apple, application)).toBe(0);
		});

		it('should score a non-matching emoji as the maximum ordinal', () => {
			const apple = makeEmoji({ shortName: ':apple:' });
			const banana = makeEmoji({ shortName: ':banana:' });

			expect(comparator.compare(apple, banana)).toBe(1 - MAX_ORDINAL);
			expect(comparator.compare(banana, apple)).toBe(MAX_ORDINAL - 1);
		});

		it('should return 0 when neither emoji matches', () => {
			const banana = makeEmoji({ shortName: ':banana:' });
			const cherry = makeEmoji({ shortName: ':cherry:' });

			expect(comparator.compare(banana, cherry)).toBe(0);
		});

		it('should use the first occurrence of the query', () => {
			const repeated = makeEmoji({ shortName: ':app_app:' }); // first at 1
			const later = makeEmoji({ shortName: ':an_app:' }); // first at 4

			expect(comparator.compare(repeated, later)).toBe(-3);
		});

		it('should match case sensitively', () => {
			const upper = makeEmoji({ shortName: ':APPLE:' });
			const lower = makeEmoji({ shortName: ':pineapple:' });

			expect(comparator.compare(upper, lower)).toBe(MAX_ORDINAL - 5);
		});

		it('should rank a match at the very start of the value first', () => {
			const atStart = makeEmoji({ shortName: 'apple' }); // position 0
			const afterColon = makeEmoji({ shortName: ':apple:' }); // position 1

			expect(comparator.compare(atStart, afterColon)).toBe(-1);
		});

		it('should not look at properties other than the configured one', () => {
			const nameOnly = makeEmoji({ shortName: ':fruit:', name: 'apple' });
			const neither = makeEmoji({ shortName: ':veg:', name: 'carrot' });

			expect(comparator.compare(nameOnly, neither)).toBe(0);
		});

		it('should sort earliest matches first and non-matches last', () => {
			const emojis = [':banana:', ':pineapple:', ':apple:', ':snapple:'].map((shortName) =>
				makeEmoji({ shortName }),
			);

			const sorted = emojis.sort((e1, e2) => comparator.compare(e1, e2));

			expect(sorted.map((e) => e.shortName)).toEqual([
				':apple:',
				':snapple:',
				':pineapple:',
				':banana:',
			]);
		});
	});

	describe('comparing on an optional property', () => {
		const comparator = new QueryStringPositionMatchComparator('face', 'name');

		it('should score an emoji without the property as the maximum ordinal', () => {
			const named = makeEmoji({ name: 'smiley face' }); // position 7
			const unnamed = makeEmoji();

			expect(comparator.compare(named, unnamed)).toBe(7 - MAX_ORDINAL);
			expect(comparator.compare(unnamed, named)).toBe(MAX_ORDINAL - 7);
		});

		it('should treat a missing property the same as a non-matching value', () => {
			const unnamed = makeEmoji();
			const nonMatching = makeEmoji({ name: 'thumbs up' });

			expect(comparator.compare(unnamed, nonMatching)).toBe(0);
		});

		it('should treat an empty property value the same as a missing one', () => {
			const emptyName = makeEmoji({ name: '' });
			const named = makeEmoji({ name: 'face' });

			expect(comparator.compare(emptyName, makeEmoji())).toBe(0);
			expect(comparator.compare(named, emptyName)).toBe(-MAX_ORDINAL);
		});

		it('should compare using other string properties such as id', () => {
			const idComparator = new QueryStringPositionMatchComparator('f6', 'id');
			const early = makeEmoji({ id: '1f600' }); // position 1
			const late = makeEmoji({ id: '001f6' }); // position 3

			expect(idComparator.compare(early, late)).toBe(-2);
		});
	});

	describe('with an empty query', () => {
		const comparator = new QueryStringPositionMatchComparator('', 'name');

		it('should score every emoji that has the property equally', () => {
			expect(comparator.compare(makeEmoji({ name: 'abc' }), makeEmoji({ name: 'xyz' }))).toBe(0);
		});

		it('should rank an emoji that has the property ahead of one that does not', () => {
			expect(comparator.compare(makeEmoji({ name: 'abc' }), makeEmoji())).toBe(-MAX_ORDINAL);
		});
	});

	describe('EmojiComparator implementations', () => {
		let comparator: EmojiComparator;
		let left: EmojiDescription;
		let right: EmojiDescription;

		beforeEach(() => {
			left = makeImplementationEmoji();
			right = makeImplementationEmoji();
		});

		beforeEach(() => {
			comparator = new QueryStringPositionMatchComparator('ad', 'shortName');
		});

		it('should be negative when left matches earlier', () => {
			left.shortName = 'sad';
			right.shortName = 'amstrad';

			expect(comparator.compare(left, right) < 0).toEqual(true);
		});

		it('should be positive when right matches earlier', () => {
			left.shortName = 'persuade';
			right.shortName = 'lad';

			expect(comparator.compare(left, right) > 0).toEqual(true);
		});

		it('should return 0 when both match at the same position', () => {
			left.shortName = 'sad';
			right.shortName = 'dad';

			expect(comparator.compare(left, right)).toEqual(0);
		});

		it('should return 0 when neither matches', () => {
			left.shortName = 'monkey';
			right.shortName = 'trousers';

			expect(comparator.compare(left, right)).toEqual(0);
		});

		it('should be negative when left matches but right does not', () => {
			left.shortName = 'glad';
			right.shortName = 'stride';

			expect(comparator.compare(left, right) < 0).toEqual(true);
		});

		it('should be positive when right matches but left does not', () => {
			left.shortName = 'frosted';
			right.shortName = 'amstrad';

			expect(comparator.compare(left, right) > 0).toEqual(true);
		});

		it('should return 0 when neither contain the property', () => {
			comparator = new QueryStringPositionMatchComparator('ad', 'name');

			expect(comparator.compare(left, right)).toEqual(0);
		});

		it('should be negative when left contains the property and matches but right does not', () => {
			comparator = new QueryStringPositionMatchComparator('ad', 'name');
			left.name = 'straddled';

			expect(comparator.compare(left, right) < 0).toEqual(true);
		});

		it('should be positive when right contains the property but left does not', () => {
			comparator = new QueryStringPositionMatchComparator('ad', 'name');
			right.name = 'straddled';

			expect(comparator.compare(left, right) > 0).toEqual(true);
		});
	});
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

	describe('EmojiComparator implementations', () => {
		let comparator: EmojiComparator;
		let left: EmojiDescription;
		let right: EmojiDescription;

		beforeEach(() => {
			left = makeImplementationEmoji();
			right = makeImplementationEmoji();
		});

		beforeEach(() => {
			comparator = new UsageFrequencyComparator(['xyz', 'abc', 'def', 'uvw']);
		});

		it('should be negative when left is ordered higher', () => {
			left.id = 'abc';
			right.id = 'def';

			expect(comparator.compare(left, right) < 0).toEqual(true);
		});

		it('should be positive when right is ordered higher', () => {
			left.id = 'abc';
			right.id = 'xyz';

			expect(comparator.compare(left, right) > 0).toEqual(true);
		});

		it('should return 0 when both have the same order', () => {
			left.id = 'abc';
			right.id = 'abc';

			expect(comparator.compare(left, right)).toEqual(0);
		});

		it('should return 0 when neither have order', () => {
			left.id = 'fff';
			right.id = 'ggg';

			expect(comparator.compare(left, right)).toEqual(0);
		});

		it('should return 0 when there is no order information', () => {
			comparator = new UsageFrequencyComparator([]);
			left.id = 'fff';
			right.id = 'ggg';

			expect(comparator.compare(left, right)).toEqual(0);
		});

		it('should be negative when left has order and right does not', () => {
			left.id = 'uvw';
			right.id = 'ggg';

			expect(comparator.compare(left, right) < 0).toEqual(true);
		});

		it('should be positive when right has order and left does not', () => {
			left.id = 'fff';
			right.id = 'abc';

			expect(comparator.compare(left, right) > 0).toEqual(true);
		});

		it('should return 0 when the emoji have no id', () => {
			left.id = undefined;
			right.id = undefined;

			expect(comparator.compare(left, right)).toEqual(0);
		});

		it('should use baseId for position if emoji are variations', () => {
			const leftVariation: EmojiVariationDescription = {
				id: 'abc',
				baseId: 'uvw',
				...left,
			};

			const rightVariation: EmojiVariationDescription = {
				id: 'def',
				baseId: 'xyz',
				...right,
			};

			expect(comparator.compare(leftVariation, rightVariation) > 0).toEqual(true);
		});
	});
});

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
