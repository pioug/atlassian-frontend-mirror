import { aiGenerationStartedEvent } from '../../../../util/analytics/aiGenerationStartedEvent';

const packageAttributes = {
	packageName: expect.any(String),
	packageVersion: expect.any(String),
};

describe('aiGenerationStartedEvent', () => {
	it('creates a ui "started" event for the generate button carrying the prompt length', () => {
		expect(aiGenerationStartedEvent({ promptLength: 42 })).toStrictEqual({
			eventType: 'ui',
			action: 'started',
			actionSubject: 'emojiPickerAiGeneration',
			actionSubjectId: 'generateButton',
			attributes: { ...packageAttributes, promptLength: 42 },
		});
	});
});
