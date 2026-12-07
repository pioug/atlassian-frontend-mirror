import { toneSelectorClosedEvent } from '../../../../util/analytics/toneSelectorClosedEvent';

const packageAttributes = {
	packageName: expect.any(String),
	packageVersion: expect.any(String),
};

describe('toneSelectorClosedEvent', () => {
	it('creates a ui "cancelled" skin tone selector event with only the package attributes', () => {
		expect(toneSelectorClosedEvent()).toStrictEqual({
			eventType: 'ui',
			action: 'cancelled',
			actionSubject: 'emojiSkintoneSelector',
			actionSubjectId: undefined,
			attributes: { ...packageAttributes },
		});
	});
});
