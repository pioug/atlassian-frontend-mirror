import { closedPickerEvent } from '../../../../util/analytics/closedPickerEvent';

const packageAttributes = {
	packageName: expect.any(String),
	packageVersion: expect.any(String),
};

describe('closedPickerEvent', () => {
	it('creates a ui "closed" picker event carrying how long the picker was open', () => {
		expect(closedPickerEvent({ duration: 5000 })).toStrictEqual({
			eventType: 'ui',
			action: 'closed',
			actionSubject: 'emojiPicker',
			actionSubjectId: undefined,
			attributes: { ...packageAttributes, duration: 5000 },
		});
	});
});
