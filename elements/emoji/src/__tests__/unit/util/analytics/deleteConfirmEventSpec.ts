import { deleteConfirmEvent } from '../../../../util/analytics/deleteConfirmEvent';

const packageAttributes = {
	packageName: expect.any(String),
	packageVersion: expect.any(String),
};

describe('deleteConfirmEvent', () => {
	it('creates a ui "clicked" picker event for deleteEmojiConfirm carrying the emoji id', () => {
		expect(deleteConfirmEvent({ emojiId: 'custom-emoji-1' })).toStrictEqual({
			eventType: 'ui',
			action: 'clicked',
			actionSubject: 'emojiPicker',
			actionSubjectId: 'deleteEmojiConfirm',
			attributes: { ...packageAttributes, emojiId: 'custom-emoji-1' },
		});
	});

	it('omits the emoji id when none is known', () => {
		expect(deleteConfirmEvent({})).toStrictEqual({
			eventType: 'ui',
			action: 'clicked',
			actionSubject: 'emojiPicker',
			actionSubjectId: 'deleteEmojiConfirm',
			attributes: { ...packageAttributes },
		});
	});
});
