import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import type { EmojiDescription } from '../../../types';
import { filterHiddenEmojis } from '../../../util/filter-hidden-emojis';
import filters, { toneEmojiShortName } from '../../../util/filters';
import { isHiddenEmoji } from '../../../util/is-hidden-emoji';

describe('isHiddenEmoji', () => {
	const createEmoji = (overrides: Partial<EmojiDescription>): EmojiDescription => ({
		id: 'some-id',
		shortName: ':some_emoji:',
		name: 'Some emoji',
		type: 'STANDARD',
		category: 'PEOPLE',
		searchable: true,
		representation: {
			imagePath: 'https://example.com/emoji.png',
			width: 24,
			height: 24,
		},
		...overrides,
	});

	const atlassianMiddleFinger = createEmoji({
		id: 'atlassian-middle_finger',
		shortName: ':middle_finger:',
		name: 'Middle finger',
		type: 'ATLASSIAN',
		category: 'ATLASSIAN',
	});

	describe('when platform_teamoji_relentless_suffering is enabled', () => {
		beforeEach(() => {
			passGate('platform_teamoji_relentless_suffering');
		});

		it('hides the ATLASSIAN emoji with id atlassian-middle_finger', () => {
			expect(isHiddenEmoji(atlassianMiddleFinger)).toBe(true);
		});

		it('does not hide an emoji with the same id from a different type', () => {
			expect(isHiddenEmoji({ ...atlassianMiddleFinger, type: 'SITE' })).toBe(false);
		});

		it('does not hide other ATLASSIAN emojis', () => {
			expect(
				isHiddenEmoji({ ...atlassianMiddleFinger, id: 'atlassian-thumbs_up', shortName: ':x:' }),
			).toBe(false);
		});

		it('removes the emoji when filtering a list', () => {
			const other = createEmoji({ id: 'atlassian-yes', type: 'ATLASSIAN' });
			expect(filterHiddenEmojis([atlassianMiddleFinger, other])).toEqual([other]);
		});
	});

	describe('when platform_teamoji_relentless_suffering is disabled', () => {
		beforeEach(() => {
			failGate('platform_teamoji_relentless_suffering');
		});

		it('does not hide the ATLASSIAN emoji with id atlassian-middle_finger', () => {
			expect(isHiddenEmoji(atlassianMiddleFinger)).toBe(false);
		});
	});

	describe('picker exclusions when platform_teamoji_relentless_suffering is enabled', () => {
		beforeEach(() => {
			passGate('platform_teamoji_relentless_suffering');
		});

		it('does not hide an ATLASSIAN emoji without an id', () => {
			expect(isHiddenEmoji({ ...atlassianMiddleFinger, id: undefined })).toBe(false);
		});

		it('does not hide an emoji whose type has no exclusions', () => {
			expect(isHiddenEmoji(createEmoji({ id: 'atlassian-middle_finger', type: 'STANDARD' }))).toBe(
				false,
			);
		});

		it('does not hide an emoji that only shares the shortName of an excluded emoji', () => {
			expect(
				isHiddenEmoji(
					createEmoji({ id: '1f595', shortName: ':middle_finger:', type: 'ATLASSIAN' }),
				),
			).toBe(false);
		});

		it('requires an exact id match', () => {
			expect(isHiddenEmoji({ ...atlassianMiddleFinger, id: 'atlassian-middle_finger_tone1' })).toBe(
				false,
			);
			expect(isHiddenEmoji({ ...atlassianMiddleFinger, id: 'ATLASSIAN-MIDDLE_FINGER' })).toBe(
				false,
			);
		});
	});

	describe.each([
		['enabled', passGate],
		['disabled', failGate],
	])('hidden flag and tags when platform_teamoji_relentless_suffering is %s', (_state, setGate) => {
		const withExtras = (extras: Record<string, unknown>): EmojiDescription =>
			({ ...createEmoji({}), ...extras }) as EmojiDescription;

		beforeEach(() => {
			setGate('platform_teamoji_relentless_suffering');
		});

		it('does not hide a plain emoji', () => {
			expect(isHiddenEmoji(createEmoji({}))).toBe(false);
		});

		it('does not hide an emoji with hidden set to false', () => {
			expect(isHiddenEmoji(createEmoji({ hidden: false }))).toBe(false);
		});

		it('hides an emoji whose metadata is the string "hidden"', () => {
			expect(isHiddenEmoji(withExtras({ metadata: 'hidden' }))).toBe(true);
		});

		it('does not hide an emoji whose metadata is another string', () => {
			expect(isHiddenEmoji(withExtras({ metadata: 'visible' }))).toBe(false);
			expect(isHiddenEmoji(withExtras({ metadata: 'hidden-ish' }))).toBe(false);
			expect(isHiddenEmoji(withExtras({ metadata: '' }))).toBe(false);
		});

		it('hides an emoji whose metadata list contains "hidden"', () => {
			expect(isHiddenEmoji(withExtras({ metadata: ['new', 'hidden'] }))).toBe(true);
		});

		it('does not hide an emoji whose metadata list does not contain "hidden"', () => {
			expect(isHiddenEmoji(withExtras({ metadata: ['new', 'featured'] }))).toBe(false);
			expect(isHiddenEmoji(withExtras({ metadata: [] }))).toBe(false);
		});

		it('hides an emoji whose metadata tags contain "hidden"', () => {
			expect(isHiddenEmoji(withExtras({ metadata: { tags: ['hidden', 'new'] } }))).toBe(true);
		});

		it('does not hide an emoji whose metadata tags do not contain "hidden"', () => {
			expect(isHiddenEmoji(withExtras({ metadata: { tags: ['new'] } }))).toBe(false);
			expect(isHiddenEmoji(withExtras({ metadata: { tags: [] } }))).toBe(false);
			expect(isHiddenEmoji(withExtras({ metadata: {} }))).toBe(false);
		});

		it('hides an emoji whose top-level tags contain "hidden"', () => {
			expect(isHiddenEmoji(withExtras({ tags: ['hidden'] }))).toBe(true);
		});

		it('hides an emoji with top-level hidden tag even when metadata tags are not hidden', () => {
			expect(isHiddenEmoji(withExtras({ metadata: { tags: ['new'] }, tags: ['hidden'] }))).toBe(
				true,
			);
		});

		it('does not hide an emoji whose top-level tags do not contain "hidden"', () => {
			expect(isHiddenEmoji(withExtras({ tags: ['new'] }))).toBe(false);
			expect(isHiddenEmoji(withExtras({ tags: [] }))).toBe(false);
		});

		it('requires the tag to be exactly "hidden"', () => {
			expect(isHiddenEmoji(withExtras({ tags: ['Hidden'] }))).toBe(false);
			expect(isHiddenEmoji(withExtras({ metadata: ['not-hidden'] }))).toBe(false);
		});

		it('does not hide an emoji because of "hidden" keywords', () => {
			expect(isHiddenEmoji(createEmoji({ keywords: ['hidden'] }))).toBe(false);
		});
	});

	// The hidden flag is checked before the gate is evaluated, so these tests do not set the gate.
	describe('hidden flag', () => {
		it('hides an emoji flagged as hidden', () => {
			expect(isHiddenEmoji(createEmoji({ hidden: true }))).toBe(true);
		});

		it('hides a flagged emoji regardless of non-hidden metadata', () => {
			expect(
				isHiddenEmoji({
					...createEmoji({ hidden: true }),
					metadata: 'visible',
				} as EmojiDescription),
			).toBe(true);
		});

		it('hides a flagged ATLASSIAN emoji with id atlassian-middle_finger', () => {
			expect(isHiddenEmoji({ ...atlassianMiddleFinger, hidden: true })).toBe(true);
		});
	});
});

describe('filterHiddenEmojis', () => {
	const createEmoji = (overrides: Partial<EmojiDescription> & Record<string, unknown> = {}) =>
		({
			id: 'some-id',
			shortName: ':some_emoji:',
			name: 'Some emoji',
			type: 'STANDARD',
			category: 'PEOPLE',
			searchable: true,
			representation: {
				imagePath: 'https://example.com/emoji.png',
				width: 24,
				height: 24,
			},
			...overrides,
		}) as EmojiDescription;

	const visibleA = createEmoji({ id: 'a', shortName: ':a:' });
	const visibleB = createEmoji({ id: 'b', shortName: ':b:' });
	const visibleC = createEmoji({ id: 'c', shortName: ':c:' });
	const hiddenByFlag = createEmoji({ id: 'hidden-flag', shortName: ':hidden_flag:', hidden: true });
	const hiddenByMetadata = createEmoji({
		id: 'hidden-metadata',
		shortName: ':hidden_metadata:',
		metadata: { tags: ['hidden'] },
	});
	const pickerExcluded = createEmoji({
		id: 'atlassian-middle_finger',
		shortName: ':middle_finger:',
		type: 'ATLASSIAN',
		category: 'ATLASSIAN',
	});

	describe.each([
		['enabled', passGate],
		['disabled', failGate],
	])('when platform_teamoji_relentless_suffering is %s', (_state, setGate) => {
		beforeEach(() => {
			setGate('platform_teamoji_relentless_suffering');
		});

		it('returns all emojis when none are hidden', () => {
			expect(filterHiddenEmojis([visibleA, visibleB, visibleC])).toEqual([
				visibleA,
				visibleB,
				visibleC,
			]);
		});

		it('returns a new array rather than the supplied one', () => {
			const emojis = [visibleA, visibleB];

			expect(filterHiddenEmojis(emojis)).not.toBe(emojis);
		});

		it('removes emojis flagged as hidden', () => {
			expect(filterHiddenEmojis([visibleA, hiddenByFlag, visibleB])).toEqual([visibleA, visibleB]);
		});

		it('removes emojis tagged as hidden in their metadata', () => {
			expect(filterHiddenEmojis([hiddenByMetadata, visibleA])).toEqual([visibleA]);
		});

		it('returns an empty array when every emoji is hidden', () => {
			expect(filterHiddenEmojis([hiddenByFlag, hiddenByMetadata])).toEqual([]);
			expect(filterHiddenEmojis([hiddenByMetadata])).toEqual([]);
		});

		it('preserves the order and identity of the remaining emojis', () => {
			const result = filterHiddenEmojis([
				visibleC,
				hiddenByFlag,
				visibleA,
				hiddenByMetadata,
				visibleB,
			]);

			expect(result).toHaveLength(3);
			expect(result[0]).toBe(visibleC);
			expect(result[1]).toBe(visibleA);
			expect(result[2]).toBe(visibleB);
		});

		it('does not mutate the supplied list', () => {
			const emojis = [visibleA, hiddenByFlag, visibleB];

			filterHiddenEmojis(emojis);

			expect(emojis).toEqual([visibleA, hiddenByFlag, visibleB]);
		});
	});

	// No gate is set for these: an empty list and emojis flagged as hidden never evaluate the gate.
	it('returns an empty array for an empty list', () => {
		expect(filterHiddenEmojis([])).toEqual([]);
	});

	it('returns an empty array when the only emoji is flagged as hidden', () => {
		expect(filterHiddenEmojis([hiddenByFlag])).toEqual([]);
	});

	it('removes picker-excluded emojis when platform_teamoji_relentless_suffering is enabled', () => {
		passGate('platform_teamoji_relentless_suffering');

		expect(filterHiddenEmojis([visibleA, pickerExcluded, visibleB])).toEqual([visibleA, visibleB]);
	});

	it('keeps picker-excluded emojis when platform_teamoji_relentless_suffering is disabled', () => {
		failGate('platform_teamoji_relentless_suffering');

		expect(filterHiddenEmojis([visibleA, pickerExcluded, visibleB])).toEqual([
			visibleA,
			pickerExcluded,
			visibleB,
		]);
	});
});

describe('filters', () => {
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
