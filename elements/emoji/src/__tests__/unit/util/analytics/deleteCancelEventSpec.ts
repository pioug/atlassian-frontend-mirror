import { deleteCancelEvent } from '../../../../util/analytics/deleteCancelEvent';

const packageAttributes = {
	packageName: expect.any(String),
	packageVersion: expect.any(String),
};

describe('deleteCancelEvent', () => {
	it('creates a ui "clicked" picker event for deleteEmojiCancel carrying the emoji id', () => {
		expect(deleteCancelEvent({ emojiId: 'custom-emoji-1' })).toStrictEqual({
			eventType: 'ui',
			action: 'clicked',
			actionSubject: 'emojiPicker',
			actionSubjectId: 'deleteEmojiCancel',
			attributes: { ...packageAttributes, emojiId: 'custom-emoji-1' },
		});
	});

	it('omits the emoji id when none is known', () => {
		expect(deleteCancelEvent({})).toStrictEqual({
			eventType: 'ui',
			action: 'clicked',
			actionSubject: 'emojiPicker',
			actionSubjectId: 'deleteEmojiCancel',
			attributes: { ...packageAttributes },
		});
	});
});
