import { uploadSucceededEvent } from '../../../../util/analytics/uploadSucceededEvent';

const packageAttributes = {
	packageName: expect.any(String),
	packageVersion: expect.any(String),
};

describe('uploadSucceededEvent', () => {
	it('creates an operational "finished" uploader event carrying the upload duration', () => {
		expect(uploadSucceededEvent({ duration: 250 })).toStrictEqual({
			eventType: 'operational',
			action: 'finished',
			actionSubject: 'emojiUploader',
			actionSubjectId: undefined,
			attributes: { ...packageAttributes, duration: 250 },
		});
	});
});
