import { type EmojiDescription } from '../../../../types';
import { typeaheadSelectedEvent } from '../../../../util/analytics/typeaheadSelectedEvent';

const packageAttributes = {
	packageName: expect.any(String),
	packageVersion: expect.any(String),
};

const emojiWithId = (id: string, type = 'STANDARD'): EmojiDescription => ({
	id,
	shortName: `:${id}:`,
	type,
	category: 'PEOPLE',
	representation: undefined,
	searchable: true,
});

const grinning = emojiWithId('1f600');
const thumbsUp = emojiWithId('1f44d');
const siteEmoji = emojiWithId('site-emoji-1', 'SITE');

describe('typeaheadSelectedEvent', () => {
	it('creates a ui "pressed" typeahead event with the full set of attributes for a keyboard selection', () => {
		expect(
			typeaheadSelectedEvent(
				true,
				300,
				thumbsUp,
				[grinning, thumbsUp, siteEmoji],
				':thumbs up',
				true,
			),
		).toStrictEqual({
			eventType: 'ui',
			action: 'pressed',
			actionSubject: 'emojiTypeahead',
			actionSubjectId: undefined,
			attributes: {
				...packageAttributes,
				duration: 300,
				position: 1,
				queryLength: 10,
				spaceInQuery: true,
				emojiIds: ['1f600', '1f44d', 'site-emoji-1'],
				emojiType: 'STANDARD',
				exactMatch: true,
			},
		});
	});

	it('uses the "clicked" action for a mouse selection', () => {
		expect(typeaheadSelectedEvent(false, 300, thumbsUp, [thumbsUp], ':th').action).toBe('clicked');
	});

	it('falls back to defaults when the emoji list, query and exact match are not provided', () => {
		expect(typeaheadSelectedEvent(false, 50, siteEmoji).attributes).toStrictEqual({
			...packageAttributes,
			duration: 50,
			position: undefined,
			queryLength: 0,
			spaceInQuery: false,
			emojiIds: [],
			emojiType: 'SITE',
			exactMatch: false,
		});
	});

	it('reports position 0 for the first emoji in the list', () => {
		const { attributes } = typeaheadSelectedEvent(true, 1, grinning, [grinning, thumbsUp]);

		expect(attributes.position).toBe(0);
	});

	it('leaves the position undefined when the selected emoji is not in the list', () => {
		const { attributes } = typeaheadSelectedEvent(true, 1, siteEmoji, [grinning, thumbsUp]);

		expect(attributes.position).toBeUndefined();
	});

	it('leaves the position undefined for an empty list', () => {
		const { attributes } = typeaheadSelectedEvent(true, 1, grinning, []);

		expect(attributes.position).toBeUndefined();
		expect(attributes.emojiIds).toStrictEqual([]);
	});

	it('adds the skin tone and base emoji id when a skin tone variation is selected', () => {
		const darkThumbsUp = emojiWithId('1f44d-1f3ff');

		const { attributes } = typeaheadSelectedEvent(true, 1, darkThumbsUp, [grinning, darkThumbsUp]);

		expect(attributes).toMatchObject({
			position: 1,
			skinToneModifier: 'dark',
			baseEmojiId: '1f44d',
		});
	});

	it('does not add skin tone attributes for an emoji without a skin tone', () => {
		const { attributes } = typeaheadSelectedEvent(true, 1, grinning, [grinning]);

		expect(attributes).not.toHaveProperty('skinToneModifier');
		expect(attributes).not.toHaveProperty('baseEmojiId');
	});

	it('normalises an explicit exactMatch of false to false', () => {
		const { attributes } = typeaheadSelectedEvent(
			true,
			1,
			grinning,
			[grinning],
			':grinning:',
			false,
		);

		expect(attributes.exactMatch).toBe(false);
	});
});
