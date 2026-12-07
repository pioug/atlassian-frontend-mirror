import { type EmojiDescription, SearchSourceTypes } from '../../../../types';
import { recordFailedEmoji } from '../../../../util/analytics/recordFailedEmoji';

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

describe('recordFailedEmoji', () => {
	it('creates an operational "failed" selection-record event describing the emoji and source', () => {
		expect(recordFailedEmoji(emoji)(SearchSourceTypes.PICKER)).toStrictEqual({
			eventType: 'operational',
			action: 'failed',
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
		const forSource = recordFailedEmoji(emoji);

		expect(forSource(SearchSourceTypes.PICKER).attributes.source).toBe('picker');
		expect(forSource(SearchSourceTypes.TYPEAHEAD).attributes.source).toBe('typeahead');
	});

	it('leaves the emoji attributes undefined when there is no emoji', () => {
		expect(recordFailedEmoji(undefined)(SearchSourceTypes.TYPEAHEAD)).toStrictEqual({
			eventType: 'operational',
			action: 'failed',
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
