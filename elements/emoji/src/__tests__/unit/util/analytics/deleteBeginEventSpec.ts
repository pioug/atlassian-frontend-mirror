import { deleteBeginEvent } from '../../../../util/analytics/deleteBeginEvent';

const packageAttributes = {
	packageName: expect.any(String),
	packageVersion: expect.any(String),
};

describe('deleteBeginEvent', () => {
	it('creates a ui "clicked" picker event for deleteEmojiTrigger carrying the emoji id', () => {
		expect(deleteBeginEvent({ emojiId: 'custom-emoji-1' })).toStrictEqual({
			eventType: 'ui',
			action: 'clicked',
			actionSubject: 'emojiPicker',
			actionSubjectId: 'deleteEmojiTrigger',
			attributes: { ...packageAttributes, emojiId: 'custom-emoji-1' },
		});
	});

	it('omits the emoji id when none is known', () => {
		expect(deleteBeginEvent({})).toStrictEqual({
			eventType: 'ui',
			action: 'clicked',
			actionSubject: 'emojiPicker',
			actionSubjectId: 'deleteEmojiTrigger',
			attributes: { ...packageAttributes },
		});
	});
});
