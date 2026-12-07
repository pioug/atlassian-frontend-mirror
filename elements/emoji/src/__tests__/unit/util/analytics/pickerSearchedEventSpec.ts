import { pickerSearchedEvent } from '../../../../util/analytics/pickerSearchedEvent';

const packageAttributes = {
	packageName: expect.any(String),
	packageVersion: expect.any(String),
};

describe('pickerSearchedEvent', () => {
	it('creates a ui "searched" event for the picker query carrying the query length and match count', () => {
		expect(pickerSearchedEvent({ queryLength: 3, numMatches: 0 })).toStrictEqual({
			eventType: 'ui',
			action: 'searched',
			actionSubject: 'emojiPicker',
			actionSubjectId: 'query',
			attributes: { ...packageAttributes, queryLength: 3, numMatches: 0 },
		});
	});
});
