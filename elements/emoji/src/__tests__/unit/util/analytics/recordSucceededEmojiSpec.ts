import { type EmojiDescription, SearchSourceTypes } from '../../../../types';
import { recordSucceededEmoji } from '../../../../util/analytics/recordSucceededEmoji';

const packageAttributes = {
	packageName: expect.any(String),
	packageVersion: expect.any(String),
};

const emoji: EmojiDescription = {
	id: '1f600',
	shortName: ':grinning:',
	type: 'STANDARD',
	category: 'PEOPLE',
	representation: undefined,
	searchable: true,
};

describe('recordSucceededEmoji', () => {
	it('creates an operational "succeeded" selection-record event describing the emoji and source', () => {
		expect(recordSucceededEmoji(emoji)(SearchSourceTypes.PICKER)).toStrictEqual({
			eventType: 'operational',
			action: 'succeeded',
			actionSubject: 'recordEmojiSelection',
			actionSubjectId: undefined,
			attributes: {
				...packageAttributes,
				source: 'picker',
				emojiId: '1f600',
				emojiType: 'STANDARD',
				emojiCategory: 'PEOPLE',
			},
		});
	});

	it('reuses the same emoji for events from different sources', () => {
		const forSource = recordSucceededEmoji(emoji);

		expect(forSource(SearchSourceTypes.PICKER).attributes.source).toBe('picker');
		expect(forSource(SearchSourceTypes.TYPEAHEAD).attributes.source).toBe('typeahead');
	});

	it('leaves the emoji attributes undefined when there is no emoji', () => {
		expect(recordSucceededEmoji(undefined)(SearchSourceTypes.TYPEAHEAD)).toStrictEqual({
			eventType: 'operational',
			action: 'succeeded',
			actionSubject: 'recordEmojiSelection',
			actionSubjectId: undefined,
			attributes: {
				...packageAttributes,
				source: 'typeahead',
				emojiId: undefined,
				emojiType: undefined,
				emojiCategory: undefined,
			},
		});
	});
});
