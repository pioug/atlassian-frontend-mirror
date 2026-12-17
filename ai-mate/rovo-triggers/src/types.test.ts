import type {
	AutoActionApprovalMode,
	Dialogues,
	EffortLevel as ServiceEffortLevel,
	RovoChatSourceMode as ServiceRovoChatSourceMode,
} from '@atlassian/conversation-assistant-service-api/types/assistance-service';

import type { ChatNewPayload, RovoChatEffortLevel, RovoChatSourceMode } from './types';

type IsExactlyEqual<TLeft, TRight> =
	(<T>() => T extends TLeft ? 1 : 2) extends <T>() => T extends TRight ? 1 : 2
		? (<T>() => T extends TRight ? 1 : 2) extends <T>() => T extends TLeft ? 1 : 2
			? true
			: false
		: false;

const sourceModeTypesMatch: IsExactlyEqual<RovoChatSourceMode, ServiceRovoChatSourceMode> = true;

it('keeps seeded message metadata aligned with the assistance service contract', () => {
	type TriggerDialogue = NonNullable<ChatNewPayload['data']['dialogues']>[number];
	const metadataTypesMatch: IsExactlyEqual<
		TriggerDialogue['agent_message']['message_metadata'],
		Dialogues['agent_message']['message_metadata']
	> = true;
	expect(metadataTypesMatch).toBe(true);
});

describe('RovoChatSourceMode', () => {
	it('matches the assistance service contract', () => {
		expect(sourceModeTypesMatch).toBe(true);
	});
});

const approvalModeTypesMatch: IsExactlyEqual<
	NonNullable<NonNullable<ChatNewPayload['data']['mode']>['autoActionApprovalMode']>,
	AutoActionApprovalMode
> = true;

it('keeps action approval on chat-new aligned with the assistance service contract', () => {
	expect(approvalModeTypesMatch).toBe(true);
});

describe('RovoChatEffortLevel', () => {
	it('matches the assistance service contract', () => {
		const effortLevelTypesMatch: IsExactlyEqual<RovoChatEffortLevel, ServiceEffortLevel> = true;
		expect(effortLevelTypesMatch).toBe(true);
	});
});
