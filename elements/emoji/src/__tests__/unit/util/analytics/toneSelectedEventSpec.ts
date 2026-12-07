import { toneSelectedEvent } from '../../../../util/analytics/toneSelectedEvent';

const packageAttributes = {
	packageName: expect.any(String),
	packageVersion: expect.any(String),
};

describe('toneSelectedEvent', () => {
	it('creates a ui "clicked" skin tone selector event carrying the chosen tone', () => {
		expect(toneSelectedEvent({ skinToneModifier: 'mediumDark' })).toStrictEqual({
			eventType: 'ui',
			action: 'clicked',
			actionSubject: 'emojiSkintoneSelector',
			actionSubjectId: undefined,
			attributes: { ...packageAttributes, skinToneModifier: 'mediumDark' },
		});
	});
});
