import { aiGenerationFailedEvent } from '../../../../util/analytics/aiGenerationFailedEvent';

const packageAttributes = {
	packageName: expect.any(String),
	packageVersion: expect.any(String),
};

describe('aiGenerationFailedEvent', () => {
	it('creates an operational "failed" event carrying the error type', () => {
		expect(aiGenerationFailedEvent({ errorType: 'timeout' })).toStrictEqual({
			eventType: 'operational',
			action: 'failed',
			actionSubject: 'emojiPickerAiGeneration',
			actionSubjectId: undefined,
			attributes: { ...packageAttributes, errorType: 'timeout' },
		});
	});
});
