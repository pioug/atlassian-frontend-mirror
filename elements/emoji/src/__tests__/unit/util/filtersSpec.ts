import type { EmojiDescription } from '../../../types';
import filters, { toneEmojiShortName } from '../../../util/filters';

const createEmoji = (id: string, shortName: string): EmojiDescription => ({
	id,
	shortName,
	type: 'STANDARD',
	category: 'PEOPLE',
	searchable: true,
	representation: undefined,
});

const grin = createEmoji('1f601', ':grin:');
const raisedHand = createEmoji('270b', ':raised_hand:');
const wink = createEmoji('1f609', ':wink:');

describe('filters', () => {
	describe('byShortName', () => {
		it('returns the emoji with the matching shortName', () => {
			expect(filters.byShortName([grin, raisedHand, wink], ':wink:')).toBe(wink);
		});

		it('returns the first emoji when several share the shortName', () => {
			const siteGrin = { ...grin, id: 'site-grin', type: 'SITE' };

			expect(filters.byShortName([wink, grin, siteGrin], ':grin:')).toBe(grin);
		});

		it('returns undefined when no emoji matches', () => {
			expect(filters.byShortName([grin, wink], ':missing:')).toBeUndefined();
		});

		it('returns undefined for an empty list', () => {
			expect(filters.byShortName([], ':grin:')).toBeUndefined();
		});

		it('requires an exact shortName match', () => {
			expect(filters.byShortName([grin], 'grin')).toBeUndefined();
			expect(filters.byShortName([grin], ':GRIN:')).toBeUndefined();
			expect(filters.byShortName([grin], ':gri')).toBeUndefined();
		});

		it('does not match on id', () => {
			expect(filters.byShortName([grin], '1f601')).toBeUndefined();
		});
	});

	describe('toneEmoji', () => {
		it('returns the emoji used for the tone selector', () => {
			expect(filters.toneEmoji([grin, raisedHand, wink])).toBe(raisedHand);
		});

		it('returns the emoji whose shortName is toneEmojiShortName', () => {
			const toneEmoji = createEmoji('tone', toneEmojiShortName);

			expect(filters.toneEmoji([grin, toneEmoji])).toBe(toneEmoji);
		});

		it('returns undefined when the tone emoji is not in the list', () => {
			expect(filters.toneEmoji([grin, wink])).toBeUndefined();
		});

		it('returns undefined for an empty list', () => {
			expect(filters.toneEmoji([])).toBeUndefined();
		});
	});
});
