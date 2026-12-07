import { skintoneSelectorEvent } from '../../../../util/analytics/skintoneSelectorEvent';

const packageAttributes = {
	packageName: expect.any(String),
	packageVersion: expect.any(String),
};

describe('skintoneSelectorEvent', () => {
	it('creates a ui skin tone selector event with only the package attributes when given just an action', () => {
		expect(skintoneSelectorEvent('cancelled')).toStrictEqual({
			eventType: 'ui',
			action: 'cancelled',
			actionSubject: 'emojiSkintoneSelector',
			actionSubjectId: undefined,
			attributes: { ...packageAttributes },
		});
	});

	it('passes through the attributes', () => {
		expect(skintoneSelectorEvent('clicked', { skinToneModifier: 'dark' })).toStrictEqual({
			eventType: 'ui',
			action: 'clicked',
			actionSubject: 'emojiSkintoneSelector',
			actionSubjectId: undefined,
			attributes: { ...packageAttributes, skinToneModifier: 'dark' },
		});
	});
});
