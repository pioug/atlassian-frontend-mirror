import { uploadFailedEvent } from '../../../../util/analytics/uploadFailedEvent';

const packageAttributes = {
	packageName: expect.any(String),
	packageVersion: expect.any(String),
};

describe('uploadFailedEvent', () => {
	it('creates an operational "failed" uploader event carrying the reason and duration', () => {
		expect(uploadFailedEvent({ reason: 'Upload failed', duration: 250 })).toStrictEqual({
			eventType: 'operational',
			action: 'failed',
			actionSubject: 'emojiUploader',
			actionSubjectId: undefined,
			attributes: { ...packageAttributes, reason: 'Upload failed', duration: 250 },
		});
	});
});
