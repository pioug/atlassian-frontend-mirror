import { type EmojiDescription } from '../../../../types';
import { typeaheadCancelledEvent } from '../../../../util/analytics/typeaheadCancelledEvent';

const packageAttributes = {
	packageName: expect.any(String),
	packageVersion: expect.any(String),
};

const emojiWithId = (id?: string): EmojiDescription => ({
	id,
	shortName: ':emoji:',
	type: 'STANDARD',
	category: 'PEOPLE',
	representation: undefined,
	searchable: true,
});

describe('typeaheadCancelledEvent', () => {
	it('creates a ui "cancelled" typeahead event describing the duration, query and listed emojis', () => {
		expect(
			typeaheadCancelledEvent(150, ':thumbs up', [
				emojiWithId('1f44d'),
				emojiWithId(undefined),
				emojiWithId('1f44e'),
			]),
		).toStrictEqual({
			eventType: 'ui',
			action: 'cancelled',
			actionSubject: 'emojiTypeahead',
			actionSubjectId: undefined,
			attributes: {
				...packageAttributes,
				duration: 150,
				queryLength: 10,
				spaceInQuery: true,
				emojiIds: ['1f44d', '1f44e'],
			},
		});
	});

	it('falls back to an empty query and no emojis when only the duration is known', () => {
		expect(typeaheadCancelledEvent(0).attributes).toStrictEqual({
			...packageAttributes,
			duration: 0,
			queryLength: 0,
			spaceInQuery: false,
			emojiIds: [],
		});
	});
});
