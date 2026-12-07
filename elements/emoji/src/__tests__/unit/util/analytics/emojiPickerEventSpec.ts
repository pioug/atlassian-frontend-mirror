import { emojiPickerEvent } from '../../../../util/analytics/emojiPickerEvent';

const packageAttributes = {
	packageName: expect.any(String),
	packageVersion: expect.any(String),
};

describe('emojiPickerEvent', () => {
	it('creates a ui picker event with only the package attributes when given just an action', () => {
		expect(emojiPickerEvent('opened')).toStrictEqual({
			eventType: 'ui',
			action: 'opened',
			actionSubject: 'emojiPicker',
			actionSubjectId: undefined,
			attributes: { ...packageAttributes },
		});
	});

	it('passes through the attributes and action subject id', () => {
		expect(emojiPickerEvent('clicked', { category: 'FOODS' }, 'category')).toStrictEqual({
			eventType: 'ui',
			action: 'clicked',
			actionSubject: 'emojiPicker',
			actionSubjectId: 'category',
			attributes: { ...packageAttributes, category: 'FOODS' },
		});
	});

	it('falls back to no extra attributes when attributes are explicitly undefined', () => {
		expect(emojiPickerEvent('clicked', undefined, 'emoji')).toStrictEqual({
			eventType: 'ui',
			action: 'clicked',
			actionSubject: 'emojiPicker',
			actionSubjectId: 'emoji',
			attributes: { ...packageAttributes },
		});
	});
});
