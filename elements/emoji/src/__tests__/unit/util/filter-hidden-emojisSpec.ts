import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import type { EmojiDescription } from '../../../types';
import { filterHiddenEmojis } from '../../../util/filter-hidden-emojis';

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

describe('filterHiddenEmojis', () => {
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
