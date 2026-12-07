import { categoryClickedEvent } from '../../../../util/analytics/categoryClickedEvent';

const packageAttributes = {
	packageName: expect.any(String),
	packageVersion: expect.any(String),
};

describe('categoryClickedEvent', () => {
	it('creates a ui "clicked" event for the picker category carrying the category', () => {
		expect(categoryClickedEvent({ category: 'FLAGS' })).toStrictEqual({
			eventType: 'ui',
			action: 'clicked',
			actionSubject: 'emojiPicker',
			actionSubjectId: 'category',
			attributes: { ...packageAttributes, category: 'FLAGS' },
		});
	});
});
