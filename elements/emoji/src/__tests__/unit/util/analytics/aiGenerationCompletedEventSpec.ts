import { aiGenerationCompletedEvent } from '../../../../util/analytics/aiGenerationCompletedEvent';

const packageAttributes = {
	packageName: expect.any(String),
	packageVersion: expect.any(String),
};

describe('aiGenerationCompletedEvent', () => {
	it('creates an operational "completed" event carrying the generation duration', () => {
		expect(aiGenerationCompletedEvent({ duration: 1234 })).toStrictEqual({
			eventType: 'operational',
			action: 'completed',
			actionSubject: 'emojiPickerAiGeneration',
			actionSubjectId: undefined,
			attributes: { ...packageAttributes, duration: 1234 },
		});
	});
});
