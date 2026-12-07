import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import type { EmojiDescription } from '../../../types';
import { filterHiddenEmojis } from '../../../util/filter-hidden-emojis';
import { isHiddenEmoji } from '../../../util/is-hidden-emoji';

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

describe('isHiddenEmoji', () => {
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
