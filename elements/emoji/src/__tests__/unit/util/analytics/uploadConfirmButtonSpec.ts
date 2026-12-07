import { uploadConfirmButton } from '../../../../util/analytics/uploadConfirmButton';

const packageAttributes = {
	packageName: expect.any(String),
	packageVersion: expect.any(String),
};

describe('uploadConfirmButton', () => {
	it('creates a ui "clicked" uploader event for the confirm button on a first attempt', () => {
		expect(uploadConfirmButton({ retry: false })).toStrictEqual({
			eventType: 'ui',
			action: 'clicked',
			actionSubject: 'emojiUploader',
			actionSubjectId: 'confirmButton',
			attributes: { ...packageAttributes, retry: false },
		});
	});

	it('flags the event as a retry when confirming after a failed upload', () => {
		expect(uploadConfirmButton({ retry: true })).toStrictEqual({
			eventType: 'ui',
			action: 'clicked',
			actionSubject: 'emojiUploader',
			actionSubjectId: 'confirmButton',
			attributes: { ...packageAttributes, retry: true },
		});
	});
});
