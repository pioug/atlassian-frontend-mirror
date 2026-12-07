import { type EmojiDescription } from '../../../../types';
import { extractCommonAttributes } from '../../../../util/analytics/extractCommonAttributes';

const emojiWithId = (id?: string): EmojiDescription => ({
	id,
	shortName: `:${id ?? 'no-id'}:`,
	type: 'STANDARD',
	category: 'PEOPLE',
	representation: undefined,
	searchable: true,
});

describe('extractCommonAttributes', () => {
	it('returns empty defaults when there is no query and no emoji list', () => {
		expect(extractCommonAttributes()).toStrictEqual({
			queryLength: 0,
			spaceInQuery: false,
			emojiIds: [],
		});
	});

	it('treats an empty query the same as a missing query', () => {
		expect(extractCommonAttributes('', [])).toStrictEqual({
			queryLength: 0,
			spaceInQuery: false,
			emojiIds: [],
		});
	});

	it('reports the query length and no space for a single-word query', () => {
		expect(extractCommonAttributes(':smile')).toMatchObject({
			queryLength: 6,
			spaceInQuery: false,
		});
	});

	it.each([
		['in the middle', ':thumbs up'],
		['at the start', ' up'],
		['at the end', ':thumbs '],
		['as the whole query', ' '],
	])('detects a space %s of the query', (_position, query) => {
		expect(extractCommonAttributes(query)).toMatchObject({
			queryLength: query.length,
			spaceInQuery: true,
		});
	});

	it('lists the emoji ids in the order of the emoji list', () => {
		const emojiList = [emojiWithId('1f600'), emojiWithId('1f44d'), emojiWithId('custom-1')];

		expect(extractCommonAttributes('q', emojiList).emojiIds).toStrictEqual([
			'1f600',
			'1f44d',
			'custom-1',
		]);
	});

	it('skips emojis that have no id', () => {
		const emojiList = [
			emojiWithId('1f600'),
			emojiWithId(undefined),
			emojiWithId(''),
			emojiWithId('1f44d'),
		];

		expect(extractCommonAttributes('q', emojiList).emojiIds).toStrictEqual(['1f600', '1f44d']);
	});

	it('keeps only the first 20 emoji ids', () => {
		const emojiList = Array.from({ length: 25 }, (_, index) => emojiWithId(`emoji-${index}`));

		const { emojiIds } = extractCommonAttributes('q', emojiList);

		expect(emojiIds).toHaveLength(20);
		expect(emojiIds[0]).toBe('emoji-0');
		expect(emojiIds[19]).toBe('emoji-19');
	});

	it('applies the limit of 20 after emojis without an id have been skipped', () => {
		const emojiList = [
			emojiWithId(undefined),
			...Array.from({ length: 20 }, (_, index) => emojiWithId(`emoji-${index}`)),
		];

		const { emojiIds } = extractCommonAttributes('q', emojiList);

		expect(emojiIds).toHaveLength(20);
		expect(emojiIds[19]).toBe('emoji-19');
	});

	it('returns the emoji ids even when there is no query', () => {
		expect(extractCommonAttributes(undefined, [emojiWithId('1f600')])).toStrictEqual({
			queryLength: 0,
			spaceInQuery: false,
			emojiIds: ['1f600'],
		});
	});
});
