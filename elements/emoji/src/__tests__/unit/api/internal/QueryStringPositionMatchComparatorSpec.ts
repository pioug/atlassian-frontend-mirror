import { QueryStringPositionMatchComparator } from '../../../../api/internal/QueryStringPositionMatchComparator';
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
});
