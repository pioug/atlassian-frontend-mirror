import { uploadCancelButton } from '../../../../util/analytics/uploadCancelButton';

const packageAttributes = {
	packageName: expect.any(String),
	packageVersion: expect.any(String),
};

describe('uploadCancelButton', () => {
	it('creates a ui "clicked" uploader event for the cancel button with only the package attributes', () => {
		expect(uploadCancelButton()).toStrictEqual({
			eventType: 'ui',
			action: 'clicked',
			actionSubject: 'emojiUploader',
			actionSubjectId: 'cancelButton',
			attributes: { ...packageAttributes },
		});
	});
});
