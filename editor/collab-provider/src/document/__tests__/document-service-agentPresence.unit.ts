import { createMockService } from './document-service.mock';

import type { StepJson } from '@atlaskit/editor-common/collab';
import { mockExpEnabled } from '@atlassian/experiment-test-utils/mock-exp-enabled';

import { EVENT_ACTION } from '../../helpers/const';
import type { StepsPayload } from '../../types';
import type { DocumentService } from '../document-service';

/**
 * Agent edit presence: the canonical presence channel owns agent participants, so the
 * document-service must not derive participants from agent-authored steps in a received batch.
 */
const buildStep = (extra: Partial<StepJson> = {}): StepJson =>
	({
		stepType: 'replace',
		clientId: '111',
		userId: '712020:human',
		from: 1,
		to: 1,
		...extra,
	}) as unknown as StepJson;

// Registers the shared service setup for a describe block and returns accessors scoped to it.
const withService = () => {
	let service: DocumentService;
	let participantsServiceMock: ReturnType<typeof createMockService>['participantsServiceMock'];
	let analyticsHelperMock: ReturnType<typeof createMockService>['analyticsHelperMock'];

	beforeEach(() => {
		jest.useFakeTimers();
		const mocks = createMockService();
		service = mocks.service;
		participantsServiceMock = mocks.participantsServiceMock;
		analyticsHelperMock = mocks.analyticsHelperMock;
	});

	afterEach(() => {
		jest.clearAllMocks();
		jest.useRealTimers();
	});

	return {
		getAnalyticsHelperMock: () => analyticsHelperMock,
		getParticipantsServiceMock: () => participantsServiceMock,
		processSteps: (steps: StepJson[]) =>
			// processSteps is private; call it directly to exercise the detection path.
			(service as unknown as { processSteps: (d: StepsPayload) => void }).processSteps({
				version: 2,
				steps,
			} as StepsPayload),
	};
};

describe('document-service: agent edit presence', () => {
	const ctx = withService();

	beforeEach(() => {
		mockExpEnabled('platform_editor_ai_streaming_ux_experience_m1');
	});

	it('does not derive agent participants from authored steps', () => {
		ctx.processSteps([buildStep({ agentType: 'mcp', agentId: '712020:abc' })]);

		expect(
			ctx.getParticipantsServiceMock().upsertAIProviderParticipantLocally,
		).not.toHaveBeenCalled();
		expect(ctx.getAnalyticsHelperMock().sendActionEvent).not.toHaveBeenCalledWith(
			EVENT_ACTION.AGENT_EDIT_RECEIVED,
			expect.anything(),
			expect.anything(),
		);
	});
});
