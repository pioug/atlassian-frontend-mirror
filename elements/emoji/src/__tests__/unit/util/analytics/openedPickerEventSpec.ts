import { openedPickerEvent } from '../../../../util/analytics/openedPickerEvent';

const packageAttributes = {
	packageName: expect.any(String),
	packageVersion: expect.any(String),
};

describe('openedPickerEvent', () => {
	it('creates a ui "opened" picker event with only the package attributes', () => {
		expect(openedPickerEvent()).toStrictEqual({
			eventType: 'ui',
			action: 'opened',
			actionSubject: 'emojiPicker',
			actionSubjectId: undefined,
			attributes: { ...packageAttributes },
		});
	});
});
