import type { ProviderParticipant } from '@atlaskit/editor-common/collab';
import FeatureGates from '@atlaskit/feature-gate-js-client/feature-gates';
import { mockExp } from '@atlassian/experiment-test-utils/mock-exp';
import { mockExpDisabled } from '@atlassian/experiment-test-utils/mock-exp-disabled';
import { mockExpEnabled } from '@atlassian/experiment-test-utils/mock-exp-enabled';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import AnalyticsHelper from '../../analytics/analytics-helper';
import { EVENT_ACTION, EVENT_STATUS } from '../../helpers/const';
import type { PresencePayload } from '../../types';
import type { BatchProps, ParticipantsMap } from '../participants-helper';
import { PARTICIPANT_UPDATE_INTERVAL } from '../participants-helper';
import {
	AGENT_PRESENCE_INACTIVE_MS,
	AGENT_PRESENCE_TTL_MS,
	ParticipantsService,
} from '../participants-service';
import { ParticipantsState } from '../participants-state';

jest.mock('@atlaskit/feature-gate-js-client/feature-gates');

const baseTime = 1676863793756;

const sessionId = 'vXrOwZ7OIyXq17jdB2jh';

const activeUser: ProviderParticipant = {
	userId: '70121:8fce2c13-5f60-40be-a9f2-956c6f041fbe',
	clientId: '328374441',
	sessionId: sessionId,
	lastActive: baseTime,
	name: 'Mr Kafei',
	avatar: 'www.jamescameron.com/image.png',
	email: 'fake.user@email.com',
};

const activeAgent: ProviderParticipant = {
	userId: 'agent:abc',
	clientId: 'agent:abc::328374441',
	sessionId: `agent:abc::${sessionId}`,
	lastActive: baseTime,
	name: 'Agent McAgentFace',
	avatar: 'www.jamescameron.com/image.png',
	email: 'fake.user@email.com',
};

const payload: PresencePayload = {
	sessionId: activeUser.sessionId,
	userId: activeUser.userId,
	clientId: activeUser.clientId,
	timestamp: baseTime,
};

const agentPayload: PresencePayload = {
	...payload,
	data: activeAgent,
};

const participantsServiceConstructor = (deps: {
	analyticsHelper?: AnalyticsHelper;
	batchProps?: BatchProps;
	broadcast?: any;
	emit?: any;
	getPresenceData?: any;
	getUser?: any;
	participantsState?: ParticipantsState;
	sendPresenceJoined?: any;
	setUserId?: any;
}): ParticipantsService =>
	new ParticipantsService(
		deps.analyticsHelper,
		deps.participantsState ?? new ParticipantsState(),
		deps.emit || jest.fn(),
		deps.getUser || jest.fn(),
		deps.batchProps || undefined,
		deps.broadcast || jest.fn(),
		deps.sendPresenceJoined || jest.fn(),
		deps.getPresenceData || jest.fn().mockReturnValue(payload),
		deps.setUserId || jest.fn(),
	);

describe('removeInactiveParticipants', () => {
	afterEach(() => {
		jest.useRealTimers();
	});

	it('Should not throw when filterInactive throws an error', () => {
		const participantsService = participantsServiceConstructor({});
		jest.useFakeTimers();
		jest.spyOn(global, 'setTimeout');
		expect(setTimeout).not.toHaveBeenCalled();
		participantsService['filterInactive'] = jest.fn().mockImplementation(() => {
			throw new Error('Mock Error');
		});
		participantsService.startInactiveRemover(undefined);
		expect(setTimeout).toHaveBeenCalledWith(expect.any(Function), PARTICIPANT_UPDATE_INTERVAL);
	});
});

describe('upsertAIProviderParticipantLocally', () => {
	const providerId = 'agent:abc';
	const expectedSessionId = `${providerId}::${sessionId}`;

	beforeEach(() => {
		jest.useFakeTimers();
	});
	afterEach(() => {
		jest.clearAllTimers();
		jest.useRealTimers();
	});

	it('retains supplied identity on later steps and emits changes without fetching a profile', () => {
		mockExpEnabled('platform_editor_attributed_version_history');
		const emit = jest.fn();
		const getUser = jest.fn();
		const service = participantsServiceConstructor({ emit, getUser });
		service.upsertAIProviderParticipantLocally(providerId, 'mcp', {
			agentId: ' abc ',
			agentName: ' Docs Reviewer ',
			agentNamedId: 'mcp_figma_agent',
		});
		service.upsertAIProviderParticipantLocally(providerId, 'mcp');
		expect(service.getAIProviderParticipants()[0]).toMatchObject({
			name: 'Docs Reviewer',
			agentId: 'abc',
			agentName: 'Docs Reviewer',
			agentNamedId: 'mcp_figma_agent',
		});
		expect(emit).toHaveBeenCalledTimes(1);
		service.upsertAIProviderParticipantLocally(providerId, 'mcp', { agentName: 'Figma' });
		expect(emit).toHaveBeenCalledTimes(2);
		expect(service.getAIProviderParticipants()[0]).toMatchObject({
			name: 'Figma',
			agentId: 'abc',
			agentName: 'Figma',
			agentNamedId: 'mcp_figma_agent',
		});
		expect(getUser).not.toHaveBeenCalled();
	});

	it('keeps legacy empty identity when the version-history gate is off', () => {
		mockExpDisabled('platform_editor_attributed_version_history');
		const service = participantsServiceConstructor({});
		service.upsertAIProviderParticipantLocally(providerId, 'mcp', {
			agentId: 'abc',
			agentName: 'Claude',
			agentNamedId: 'mcp_figma_agent',
		});
		expect(service.getAIProviderParticipants()[0]).toMatchObject({ name: '' });
		// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
		expect(service.getAIProviderParticipants()[0].agentId).toBeUndefined();
		// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
		expect(service.getAIProviderParticipants()[0].agentName).toBeUndefined();
		// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
		expect(service.getAIProviderParticipants()[0].agentNamedId).toBeUndefined();
	});

	it('adds the agent with editing activity when agent presence is moved', () => {
		mockExpEnabled('agentic_presence_facepile_master_exp');
		passGate('platform_move_presence_agents');
		mockExpEnabled('platform_editor_attributed_version_history');
		const emit = jest.fn();
		const getUser = jest.fn();
		const service = participantsServiceConstructor({ emit, getUser });

		service.upsertAIProviderParticipantLocally(providerId, 'mcp');

		const agents = service.getAIProviderParticipants();
		expect(agents).toHaveLength(1);
		expect(agents[0]).toEqual(
			expect.objectContaining({
				agentType: 'mcp',
				presenceId: 'abc',
				userId: providerId,
				sessionId: expectedSessionId,
				presenceActivity: 'editor',
				name: '',
				avatar: '',
			}),
		);
		expect(emit).toHaveBeenCalledWith('presence', {
			joined: [
				expect.objectContaining({
					agentType: 'mcp',
					presenceId: 'abc',
					userId: providerId,
					sessionId: expectedSessionId,
					presenceActivity: 'editor',
				}),
			],
		});
		// getUser is only for human hydration; agents must bypass it.
		expect(getUser).not.toHaveBeenCalled();
		// Agents are not part of the human participant list.
		expect(service.getParticipants()).toHaveLength(0);
	});

	it.each([false, undefined])(
		'uses legacy activity and expiry when the master is %s',
		(isEnabled) => {
			mockExp('agentic_presence_facepile_master_exp', { isEnabled });
			const emit = jest.fn();
			const service = participantsServiceConstructor({ emit });

			service.upsertAIProviderParticipantLocally(providerId, 'mcp');
			expect(service.getAIProviderParticipants()[0]).not.toHaveProperty('presenceActivity');
			emit.mockClear();
			jest.advanceTimersByTime(AGENT_PRESENCE_INACTIVE_MS);

			expect(service.getAIProviderParticipants()).toHaveLength(0);
			expect(emit).toHaveBeenCalledWith('presence', { left: [{ sessionId: expectedSessionId }] });
		},
	);

	it('preserves legacy agent presence activity when agent presence is not moved', () => {
		mockExpEnabled('agentic_presence_facepile_master_exp');
		failGate('platform_move_presence_agents');
		const emit = jest.fn();
		const service = participantsServiceConstructor({ emit });

		service.upsertAIProviderParticipantLocally(providerId);

		const [agent] = service.getAIProviderParticipants();
		expect(agent).not.toHaveProperty('presenceActivity');
		expect(emit).toHaveBeenCalledWith('presence', {
			joined: [expect.not.objectContaining({ presenceActivity: expect.anything() })],
		});
	});

	it('does not re-emit presence on refresh (same agent, subsequent steps)', () => {
		const emit = jest.fn();
		const service = participantsServiceConstructor({ emit });

		service.upsertAIProviderParticipantLocally(providerId);
		emit.mockClear();

		service.upsertAIProviderParticipantLocally(providerId);

		expect(emit).not.toHaveBeenCalled();
		expect(service.getAIProviderParticipants()).toHaveLength(1);
	});

	it('re-emits presence when the local agent type changes', () => {
		const emit = jest.fn();
		const service = participantsServiceConstructor({ emit });

		service.upsertAIProviderParticipantLocally(providerId, 'mcp');
		emit.mockClear();
		service.upsertAIProviderParticipantLocally(providerId, 'twg');

		expect(emit).toHaveBeenCalledWith('presence', {
			joined: [expect.objectContaining({ agentType: 'twg', userId: providerId })],
		});
	});

	it('removes the agent and emits presence(left) after the 30s sliding window elapses', () => {
		mockExpEnabled('agentic_presence_facepile_master_exp');
		failGate('platform_move_presence_agents');
		const emit = jest.fn();
		const service = participantsServiceConstructor({ emit });

		service.upsertAIProviderParticipantLocally(providerId);
		emit.mockClear();

		jest.advanceTimersByTime(AGENT_PRESENCE_INACTIVE_MS);

		expect(service.getAIProviderParticipants()).toHaveLength(0);
		expect(emit).toHaveBeenCalledWith('presence', {
			left: [{ sessionId: expectedSessionId }],
		});
	});

	it('slides the window: a refresh before expiry keeps the agent alive, then expires later', () => {
		mockExpEnabled('agentic_presence_facepile_master_exp');
		failGate('platform_move_presence_agents');
		const service = participantsServiceConstructor({});

		service.upsertAIProviderParticipantLocally(providerId);
		jest.advanceTimersByTime(AGENT_PRESENCE_INACTIVE_MS - 1);

		// Refresh resets the sliding window.
		service.upsertAIProviderParticipantLocally(providerId);
		jest.advanceTimersByTime(AGENT_PRESENCE_INACTIVE_MS - 1);
		expect(service.getAIProviderParticipants()).toHaveLength(1);

		jest.advanceTimersByTime(1);
		expect(service.getAIProviderParticipants()).toHaveLength(0);
	});

	it('retains an agent for 30 seconds active plus five minutes inactive when enriched presence is enabled', () => {
		mockExpEnabled('agentic_presence_facepile_master_exp');
		passGate('platform_move_presence_agents');
		const emit = jest.fn();
		const service = participantsServiceConstructor({ emit });

		service.upsertAIProviderParticipantLocally(providerId);
		emit.mockClear();

		jest.advanceTimersByTime(AGENT_PRESENCE_INACTIVE_MS);
		expect(service.getAIProviderParticipants()).toHaveLength(1);
		expect(emit).not.toHaveBeenCalled();

		jest.advanceTimersByTime(5 * 60 * 1000 - 1);
		expect(service.getAIProviderParticipants()).toHaveLength(1);

		jest.advanceTimersByTime(1);
		expect(service.getAIProviderParticipants()).toHaveLength(0);
		expect(emit).toHaveBeenCalledWith('presence', {
			left: [{ sessionId: expectedSessionId }],
		});
	});

	it('emits presence when an inactive agent becomes active again', () => {
		mockExpEnabled('agentic_presence_facepile_master_exp');
		passGate('platform_move_presence_agents');
		const emit = jest.fn();
		const service = participantsServiceConstructor({ emit });

		service.upsertAIProviderParticipantLocally(providerId);
		emit.mockClear();
		jest.advanceTimersByTime(AGENT_PRESENCE_INACTIVE_MS);

		service.upsertAIProviderParticipantLocally(providerId);

		expect(emit).toHaveBeenCalledWith('presence', {
			joined: [expect.objectContaining({ sessionId: expectedSessionId })],
		});
	});

	it('tracks multiple distinct agents independently', () => {
		const service = participantsServiceConstructor({});

		service.upsertAIProviderParticipantLocally('agent:abc');
		service.upsertAIProviderParticipantLocally('agent:mcp');

		expect(service.getAIProviderParticipants()).toHaveLength(2);
	});

	it('clearTimers cancels pending agent removal timers', () => {
		const emit = jest.fn();
		const service = participantsServiceConstructor({ emit });

		service.upsertAIProviderParticipantLocally(providerId);
		emit.mockClear();

		service.clearTimers();
		jest.advanceTimersByTime(AGENT_PRESENCE_TTL_MS * 2);

		// Timer cancelled → no leave emitted; participant stays in state.
		expect(emit).not.toHaveBeenCalled();
		expect(service.getAIProviderParticipants()).toHaveLength(1);
	});

	it('clears an agent expiry timer when the agent leaves', () => {
		mockExpEnabled('agentic_presence_facepile_master_exp');
		passGate('platform_move_presence_agents');
		const emit = jest.fn();
		const service = participantsServiceConstructor({ emit });

		service.upsertAIProviderParticipantLocally(providerId);
		service.onParticipantLeft({
			...payload,
			data: { sessionId: expectedSessionId },
		});
		emit.mockClear();
		jest.advanceTimersByTime(AGENT_PRESENCE_TTL_MS);

		expect(emit).not.toHaveBeenCalled();
	});

	it('removes agents from consumers and clears their timers on disconnect', () => {
		mockExpEnabled('agentic_presence_facepile_master_exp');
		passGate('platform_move_presence_agents');
		const emit = jest.fn();
		const service = participantsServiceConstructor({ emit });

		service.upsertAIProviderParticipantLocally(providerId);
		emit.mockClear();
		service.disconnect('CLOSE_CONNECTION', sessionId);

		expect(service.getAIProviderParticipants()).toHaveLength(0);
		expect(emit).toHaveBeenCalledWith('presence', {
			left: [expect.objectContaining({ sessionId: expectedSessionId })],
		});
		emit.mockClear();
		jest.advanceTimersByTime(AGENT_PRESENCE_TTL_MS);
		expect(emit).not.toHaveBeenCalled();
	});

	it.each([true, false])(
		'preserves the legacy disconnect event when enriched presence is disabled with master %s',
		(isEnabled) => {
			mockExp('agentic_presence_facepile_master_exp', { isEnabled });
			if (isEnabled) {
				failGate('platform_move_presence_agents');
			}
			const emit = jest.fn();
			const service = participantsServiceConstructor({
				emit,
				participantsState: new ParticipantsState(new Map([[activeUser.sessionId, activeUser]])),
			});

			service.upsertAIProviderParticipantLocally(providerId);
			emit.mockClear();
			service.disconnect('CLOSE_CONNECTION', sessionId);

			expect(service.getAIProviderParticipants()).toHaveLength(0);
			expect(emit).toHaveBeenCalledWith('presence', { left: [activeUser] });
		},
	);
});

describe('onParticipantLeft', () => {
	describe('on success', () => {
		let emit: jest.Mock;
		let sendActionEvent: jest.SpyInstance;
		let participantsService: ParticipantsService;
		let emitPresenceSpy: jest.Mock;

		beforeEach(() => {
			emit = jest.fn();
			const participantsMap: ParticipantsMap = new Map().set(activeUser.sessionId, activeUser);
			const participants: ParticipantsState = new ParticipantsState(participantsMap);
			const analyticsHelper = new AnalyticsHelper('fakeDocumentAri');
			sendActionEvent = jest.spyOn(analyticsHelper, 'sendActionEvent');

			participantsService = participantsServiceConstructor({
				analyticsHelper,
				participantsState: participants,
				emit,
			});

			emitPresenceSpy = jest.fn(participantsService['emitPresence']);
			participantsService['emitPresence'] = emitPresenceSpy;

			participantsService.onParticipantLeft(payload);
		});

		it('should remove participant', () => {
			expect(participantsService.getParticipants()).toEqual([]);
		});

		it('should call emitPresence', () => {
			expect(emitPresenceSpy).toHaveBeenCalledTimes(1);
			expect(emitPresenceSpy).toHaveBeenCalledWith(
				{ left: [{ sessionId: activeUser.sessionId }] },
				'participant leaving',
			);
		});

		it('should call emit with participant', () => {
			expect(emit).toHaveBeenCalledTimes(1);
			expect(emit).toHaveBeenCalledWith('presence', {
				left: [{ sessionId: activeUser.sessionId }],
			});
		});

		it('should send analytics', () => {
			expect(sendActionEvent).toHaveBeenCalledTimes(1);
			expect(sendActionEvent).toHaveBeenCalledWith(
				EVENT_ACTION.UPDATE_PARTICIPANTS,
				EVENT_STATUS.SUCCESS,
				{ participants: 0 },
			);
		});
	});

	describe('on success (user left and has associated agent)', () => {
		let emit: jest.Mock;
		let sendActionEvent: jest.SpyInstance;
		let participantsService: ParticipantsService;
		let emitPresenceSpy: jest.Mock;

		beforeEach(() => {
			jest.mocked(FeatureGates.getExperimentValue).mockReturnValue(true);

			emit = jest.fn();
			const participantsMap: ParticipantsMap = new Map()
				.set(activeUser.sessionId, activeUser)
				.set(activeAgent.sessionId, activeAgent);

			const analyticsHelper = new AnalyticsHelper('fakeDocumentAri');
			sendActionEvent = jest.spyOn(analyticsHelper, 'sendActionEvent');

			participantsService = participantsServiceConstructor({
				analyticsHelper,
				participantsState: new ParticipantsState(participantsMap),
				emit,
			});

			emitPresenceSpy = jest.fn(participantsService['emitPresence']);
			participantsService['emitPresence'] = emitPresenceSpy;

			participantsService.onParticipantLeft(payload);
		});

		it('should remove participant', () => {
			expect(participantsService.getParticipants()).toEqual([]);
			expect(participantsService.getAIProviderParticipants()).toEqual([]);
		});

		it('should call emitPresence', () => {
			expect(emitPresenceSpy).toHaveBeenCalledTimes(2);
			expect(emitPresenceSpy).toHaveBeenCalledWith(
				{ left: [{ sessionId: activeUser.sessionId }] },
				'participant leaving',
			);
		});

		it('should call emit with participant', () => {
			expect(emit).toHaveBeenCalledTimes(2);
			expect(emit).toHaveBeenCalledWith('presence', {
				left: [{ sessionId: activeUser.sessionId }],
			});
		});

		it('should send analytics', () => {
			expect(sendActionEvent).toHaveBeenCalledTimes(2);
			expect(sendActionEvent).toHaveBeenCalledWith(
				EVENT_ACTION.UPDATE_PARTICIPANTS,
				EVENT_STATUS.SUCCESS,
				{ participants: 0 },
			);
		});
	});

	describe('on success (agent left)', () => {
		let emit: jest.Mock;
		let sendActionEvent: jest.SpyInstance;
		let participantsService: ParticipantsService;
		let emitPresenceSpy: jest.Mock;

		beforeEach(() => {
			jest.mocked(FeatureGates.getExperimentValue).mockReturnValue(true);

			emit = jest.fn();
			const participantsMap: ParticipantsMap = new Map()
				.set(activeUser.sessionId, activeUser)
				.set(activeAgent.sessionId, activeAgent);

			const analyticsHelper = new AnalyticsHelper('fakeDocumentAri');
			sendActionEvent = jest.spyOn(analyticsHelper, 'sendActionEvent');

			participantsService = participantsServiceConstructor({
				analyticsHelper,
				participantsState: new ParticipantsState(participantsMap),
				emit,
			});

			emitPresenceSpy = jest.fn(participantsService['emitPresence']);
			participantsService['emitPresence'] = emitPresenceSpy;

			participantsService.onParticipantLeft(agentPayload);
		});

		it('should remove participant', () => {
			expect(participantsService.getParticipants()).toEqual([activeUser]);
			expect(participantsService.getAIProviderParticipants()).toEqual([]);
		});

		it('should call emitPresence', () => {
			expect(emitPresenceSpy).toHaveBeenCalledTimes(1);
			expect(emitPresenceSpy).toHaveBeenCalledWith(
				{ left: [{ sessionId: activeAgent.sessionId }] },
				'participant leaving',
			);
		});

		it('should call emit with participant', () => {
			expect(emit).toHaveBeenCalledTimes(1);
			expect(emit).toHaveBeenCalledWith('presence', {
				left: [{ sessionId: activeAgent.sessionId }],
			});
		});

		it('should send analytics', () => {
			expect(sendActionEvent).toHaveBeenCalledTimes(1);
			expect(sendActionEvent).toHaveBeenCalledWith(
				EVENT_ACTION.UPDATE_PARTICIPANTS,
				EVENT_STATUS.SUCCESS,
				{ participants: 1 },
			);
		});
	});

	describe('on failure', () => {
		const fakeError = new Error('fake error');
		let sendErrorEventSpy: jest.SpyInstance;

		beforeEach(() => {
			const emit = jest.fn().mockImplementationOnce(() => {
				throw fakeError;
			});

			const analyticsHelper = new AnalyticsHelper('fakeDocumentAri');
			sendErrorEventSpy = jest.spyOn(analyticsHelper, 'sendErrorEvent');
			const participantsMap: ParticipantsMap = new Map().set(activeUser.sessionId, activeUser);
			const participantsService = participantsServiceConstructor({
				analyticsHelper,
				participantsState: new ParticipantsState(participantsMap),
				emit,
			});

			participantsService.onParticipantLeft(payload);
		});

		it('should send analytics', () => {
			expect(sendErrorEventSpy).toHaveBeenCalledTimes(1);
			expect(sendErrorEventSpy).toHaveBeenCalledWith(fakeError, 'Error while participant leaving');
		});
	});
});

describe('getCollabMode', () => {
	it('should return collab mode for single user correctly', () => {
		const participantsMap: ParticipantsMap = new Map().set(activeUser.sessionId, activeUser);

		const participantsService = participantsServiceConstructor({
			participantsState: new ParticipantsState(participantsMap),
		});

		const collabMode = participantsService.getCollabMode();
		expect(collabMode).toBe('single');
	});

	it('should return collab mode for multiple users correctly', () => {
		const participantsMap: ParticipantsMap = new Map();
		participantsMap.set(activeUser.sessionId, activeUser);
		participantsMap.set(activeAgent.sessionId, activeAgent);

		const participantsService = participantsServiceConstructor({
			participantsState: new ParticipantsState(participantsMap),
		});

		const collabMode = participantsService.getCollabMode();
		expect(collabMode).toBe('collab');
	});
});

describe('batchFetchUsers', () => {
	const mockGetUsers = jest.fn().mockReturnValue([
		{
			...activeUser,
			isHydrated: true,
		},
	]);

	const defaultBatchProps: BatchProps = {
		getUsers: mockGetUsers,
	};

	afterEach(() => {
		jest.clearAllMocks();
		jest.useRealTimers();
	});

	it('Should clear timers', async () => {
		const participantsService = participantsServiceConstructor({});
		//once for inactiveTimer and once for batch timer
		jest.useFakeTimers();
		jest.spyOn(global, 'clearTimeout');

		participantsService.clearTimers();
		expect(clearTimeout).toHaveBeenCalledTimes(2);
	});

	it('Should do nothing with no batchProps', async () => {
		const participantsService = participantsServiceConstructor({});
		expect(participantsService['currentlyPollingFetchUsers']).toBeTruthy();
		await participantsService.batchFetchUsers();

		expect(participantsService['currentlyPollingFetchUsers']).toBeTruthy();
		expect(mockGetUsers).not.toHaveBeenCalled();
	});

	it('Should do nothing if hasBatchFetchError', async () => {
		const participantsService = participantsServiceConstructor({
			batchProps: defaultBatchProps,
		});

		jest.useFakeTimers();
		jest.spyOn(global, 'clearTimeout');

		expect(participantsService['hasBatchFetchError']).toEqual(false);
		participantsService['hasBatchFetchError'] = true;
		await participantsService.batchFetchUsers();

		expect(participantsService['hasBatchFetchError']).toEqual(true);
		expect(mockGetUsers).not.toHaveBeenCalled();

		expect(clearTimeout).toHaveBeenCalledTimes(1);
	});

	it.each([['default'], [1000]])(
		'Should delay and fetch correctly with delay of %s',
		async (customDelay) => {
			const participantsState = new ParticipantsState();
			participantsState.setBySessionId(activeUser.sessionId, activeUser);
			const participantsService = participantsServiceConstructor({
				participantsState,
				batchProps:
					customDelay === 'default'
						? defaultBatchProps
						: {
								...defaultBatchProps,
								debounceTime: customDelay as number,
							},
			});

			// 500 is DEFAULT_FETCH_USERS_INTERVAL
			const timeout = customDelay === 'default' ? 500 : (customDelay as number);

			expect(participantsService['currentlyPollingFetchUsers']).toBeTruthy();

			jest.useFakeTimers();
			jest.spyOn(global, 'setTimeout');
			expect(setTimeout).not.toHaveBeenCalled();
			const delay = participantsService.initializeFirstBatchFetchUsers();

			expect(setTimeout).toHaveBeenCalledWith(expect.any(Function), timeout);

			await jest.advanceTimersByTimeAsync(200);
			expect(participantsService['currentlyPollingFetchUsers']).toBeTruthy();

			await jest.advanceTimersByTimeAsync(timeout + 100);
			await delay;

			expect(mockGetUsers).toHaveBeenCalled();
			expect(participantsService['currentlyPollingFetchUsers']).toBeFalsy();
		},
	);

	it('Should handle error', async () => {
		const analyticsHelper = new AnalyticsHelper('fakeDocumentAri');
		const sendErrorEventSpy = jest.spyOn(analyticsHelper, 'sendErrorEvent');
		const mockOnError = jest.fn();

		const participantsState = new ParticipantsState();
		participantsState.setBySessionId(activeUser.sessionId, activeUser);

		const participantsService = participantsServiceConstructor({
			analyticsHelper,
			participantsState,
			batchProps: {
				...defaultBatchProps,
				getUsers: jest.fn().mockImplementation(() => {
					throw error;
				}),
				onError: mockOnError,
			},
		});

		jest.useFakeTimers();
		jest.spyOn(global, 'setTimeout');
		expect(setTimeout).not.toHaveBeenCalled();

		const error = new Error('Mock Error');
		await participantsService.batchFetchUsers();

		expect(mockOnError).toHaveBeenCalledWith(error);
		expect(participantsService['hasBatchFetchError']).toEqual(true);

		expect(sendErrorEventSpy).toHaveBeenCalledWith(error, 'Failed while fetching participants');
	});

	it('Should call timeout with custom debounceTime', async () => {
		const participantsState = new ParticipantsState();
		participantsState.setBySessionId(activeUser.sessionId, activeUser);

		const participantsService = participantsServiceConstructor({
			participantsState,
			batchProps: {
				debounceTime: 35,
			},
		});
		jest.useFakeTimers();
		jest.spyOn(global, 'setTimeout');
		expect(setTimeout).not.toHaveBeenCalled();

		await participantsService.batchFetchUsers();

		expect(setTimeout).toHaveBeenCalledWith(expect.any(Function), 35);
	});

	it('Should enrich participants if no restriction on maxIntervalFetchSize', async () => {
		const participantsState = new ParticipantsState();
		participantsState.setBySessionId(activeUser.sessionId, activeUser);

		const participantsService = participantsServiceConstructor({
			participantsState,
			batchProps: defaultBatchProps,
		});
		jest.useFakeTimers();
		jest.spyOn(global, 'setTimeout');
		expect(setTimeout).not.toHaveBeenCalled();

		await participantsService.batchFetchUsers();

		expect(setTimeout).toHaveBeenCalledTimes(0);
		expect(mockGetUsers).toHaveBeenCalledTimes(1);
	});

	it('Should not enrich participants if participantsLimit reached', async () => {
		const participantsState = new ParticipantsState();
		participantsState.setBySessionId(activeUser.sessionId, {
			...activeUser,
			isHydrated: true,
		});

		const participantsService = participantsServiceConstructor({
			participantsState,
			batchProps: {
				...defaultBatchProps,
				participantsLimit: 1,
			},
		});
		jest.useFakeTimers();
		jest.spyOn(global, 'setTimeout');
		expect(setTimeout).not.toHaveBeenCalled();

		await participantsService.batchFetchUsers();

		expect(setTimeout).toHaveBeenCalledTimes(0);
		expect(mockGetUsers).toHaveBeenCalledTimes(0);
	});
});
