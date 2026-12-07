import { AsciiMatchComparator } from '../../../../api/internal/AsciiMatchComparator';
import type { EmojiDescription } from '../../../../types';

const makeEmoji = (overrides: Partial<EmojiDescription> = {}): EmojiDescription => ({
	shortName: ':placeholder:',
	type: 'STANDARD',
	category: 'PEOPLE',
	representation: undefined,
	searchable: true,
	...overrides,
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
});
