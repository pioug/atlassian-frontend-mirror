import { AlphabeticalShortnameComparator } from '../../../../api/internal/AlphabeticalShortnameComparator';
import type { EmojiDescription } from '../../../../types';

const makeEmoji = (overrides: Partial<EmojiDescription> = {}): EmojiDescription => ({
	shortName: ':placeholder:',
	type: 'STANDARD',
	category: 'PEOPLE',
	representation: undefined,
	searchable: true,
	...overrides,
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
});
