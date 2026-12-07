import { uploadBeginButton } from '../../../../util/analytics/uploadBeginButton';

const packageAttributes = {
	packageName: expect.any(String),
	packageVersion: expect.any(String),
};

describe('uploadBeginButton', () => {
	it('creates a ui "clicked" uploader event for the add button with only the package attributes', () => {
		expect(uploadBeginButton()).toStrictEqual({
			eventType: 'ui',
			action: 'clicked',
			actionSubject: 'emojiUploader',
			actionSubjectId: 'addButton',
			attributes: { ...packageAttributes },
		});
	});
});
