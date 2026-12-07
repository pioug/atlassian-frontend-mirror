import { type EmojiDescription } from '../../../../types';
import { typeaheadRenderedEvent } from '../../../../util/analytics/typeaheadRenderedEvent';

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

describe('typeaheadRenderedEvent', () => {
	it('creates an operational "rendered" typeahead event describing the duration, query and listed emojis', () => {
		expect(
			typeaheadRenderedEvent(150, ':thumbs up', [
				emojiWithId('1f44d'),
				emojiWithId(undefined),
				emojiWithId('1f44e'),
			]),
		).toStrictEqual({
			eventType: 'operational',
			action: 'rendered',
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
		expect(typeaheadRenderedEvent(0).attributes).toStrictEqual({
			...packageAttributes,
			duration: 0,
			queryLength: 0,
			spaceInQuery: false,
			emojiIds: [],
		});
	});
});
