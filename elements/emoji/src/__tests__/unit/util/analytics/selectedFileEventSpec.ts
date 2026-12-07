import { selectedFileEvent } from '../../../../util/analytics/selectedFileEvent';

const packageAttributes = {
	packageName: expect.any(String),
	packageVersion: expect.any(String),
};

describe('selectedFileEvent', () => {
	it('creates a ui "clicked" uploader event for the file chooser with only the package attributes', () => {
		expect(selectedFileEvent()).toStrictEqual({
			eventType: 'ui',
			action: 'clicked',
			actionSubject: 'emojiUploader',
			actionSubjectId: 'selectFile',
			attributes: { ...packageAttributes },
		});
	});
});
