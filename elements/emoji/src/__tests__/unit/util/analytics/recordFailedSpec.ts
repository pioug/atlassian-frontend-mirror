import { SearchSourceTypes } from '../../../../types';
import { recordFailed } from '../../../../util/analytics/recordFailed';

const packageAttributes = {
	packageName: expect.any(String),
	packageVersion: expect.any(String),
};

describe('recordFailed', () => {
	it.each([SearchSourceTypes.PICKER, SearchSourceTypes.TYPEAHEAD] as const)(
		'creates an operational "failed" selection-record event for the %s source',
		(source) => {
			expect(recordFailed(source)).toStrictEqual({
				eventType: 'operational',
				action: 'failed',
				actionSubject: 'recordEmojiSelection',
				actionSubjectId: undefined,
				attributes: { ...packageAttributes, source },
			});
		},
	);
});
