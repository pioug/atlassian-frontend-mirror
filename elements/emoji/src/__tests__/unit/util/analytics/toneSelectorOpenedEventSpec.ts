import { toneSelectorOpenedEvent } from '../../../../util/analytics/toneSelectorOpenedEvent';

const packageAttributes = {
	packageName: expect.any(String),
	packageVersion: expect.any(String),
};

describe('toneSelectorOpenedEvent', () => {
	it('creates a ui "opened" skin tone selector event carrying the current tone', () => {
		expect(toneSelectorOpenedEvent({ skinToneModifier: 'light' })).toStrictEqual({
			eventType: 'ui',
			action: 'opened',
			actionSubject: 'emojiSkintoneSelector',
			actionSubjectId: undefined,
			attributes: { ...packageAttributes, skinToneModifier: 'light' },
		});
	});

	it('keeps an undefined tone when no tone is currently selected', () => {
		expect(toneSelectorOpenedEvent({ skinToneModifier: undefined })).toStrictEqual({
			eventType: 'ui',
			action: 'opened',
			actionSubject: 'emojiSkintoneSelector',
			actionSubjectId: undefined,
			attributes: { ...packageAttributes, skinToneModifier: undefined },
		});
	});
});
