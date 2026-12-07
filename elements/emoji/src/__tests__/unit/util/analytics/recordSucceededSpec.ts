import { SearchSourceTypes } from '../../../../types';
import { recordSucceeded } from '../../../../util/analytics/recordSucceeded';

const packageAttributes = {
	packageName: expect.any(String),
	packageVersion: expect.any(String),
};

describe('recordSucceeded', () => {
	it.each([SearchSourceTypes.PICKER, SearchSourceTypes.TYPEAHEAD] as const)(
		'creates an operational "succeeded" selection-record event for the %s source',
		(source) => {
			expect(recordSucceeded(source)).toStrictEqual({
				eventType: 'operational',
				action: 'succeeded',
				actionSubject: 'recordEmojiSelection',
				actionSubjectId: undefined,
				attributes: { ...packageAttributes, source },
			});
		},
	);
});
