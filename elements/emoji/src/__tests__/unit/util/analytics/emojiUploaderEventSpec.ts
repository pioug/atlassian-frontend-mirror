import { emojiUploaderEvent } from '../../../../util/analytics/emojiUploaderEvent';

const packageAttributes = {
	packageName: expect.any(String),
	packageVersion: expect.any(String),
};

describe('emojiUploaderEvent', () => {
	it('creates a ui uploader event with only the package attributes when given just an action', () => {
		expect(emojiUploaderEvent('clicked')).toStrictEqual({
			eventType: 'ui',
			action: 'clicked',
			actionSubject: 'emojiUploader',
			actionSubjectId: undefined,
			attributes: { ...packageAttributes },
		});
	});

	it('passes through the action subject id and attributes', () => {
		expect(emojiUploaderEvent('clicked', 'confirmButton', { retry: true })).toStrictEqual({
			eventType: 'ui',
			action: 'clicked',
			actionSubject: 'emojiUploader',
			actionSubjectId: 'confirmButton',
			attributes: { ...packageAttributes, retry: true },
		});
	});

	it('supports attributes without an action subject id', () => {
		expect(emojiUploaderEvent('dismissed', undefined, { reason: 'escape' })).toStrictEqual({
			eventType: 'ui',
			action: 'dismissed',
			actionSubject: 'emojiUploader',
			actionSubjectId: undefined,
			attributes: { ...packageAttributes, reason: 'escape' },
		});
	});
});
