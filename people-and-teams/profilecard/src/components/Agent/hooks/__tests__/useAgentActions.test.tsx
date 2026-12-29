import { renderHook } from '@testing-library/react';

import { useRovoPostMessageToPubsub } from '@atlaskit/rovo-triggers/post-message-to-pubsub';
import { navigateToTeamsApp } from '@atlaskit/teams-app-config/utils/teams-app-navigation/navigate-to-teams-app';

import { encodeParamsToUrl } from '../../../../util/url';
import { fetchActivationId } from '../fetchActivationId';
import { fetchDuplicateAgentMutation } from '../fetchDuplicateAgentMutation';
import { useAgentUrlActions } from '../useAgentUrlActions';

const mockFireEvent = jest.fn();
jest.mock('@atlaskit/rovo-triggers/post-message-to-pubsub');
jest.mock('@atlaskit/teams-app-config/utils/teams-app-navigation/navigate-to-teams-app');
jest.mock('../../../../util/url');
jest.mock('../fetchActivationId');
jest.mock('../fetchDuplicateAgentMutation');

jest.mock('@atlaskit/teams-app-internal-analytics/use-analytics-events', () => ({
	...jest.requireActual('@atlaskit/teams-app-internal-analytics/use-analytics-events'),
	useAnalyticsEvents: jest.fn().mockImplementation(() => ({
		fireEvent: mockFireEvent,
	})),
}));

const useRovoPostMessageToPubsubMock = useRovoPostMessageToPubsub as jest.MockedFunction<
	typeof useRovoPostMessageToPubsub
>;

const navigateToTeamsAppMock = navigateToTeamsApp as jest.MockedFunction<typeof navigateToTeamsApp>;

const encodeParamsToUrlMock = encodeParamsToUrl as jest.MockedFunction<typeof encodeParamsToUrl>;

describe('useAgentUrlActions', () => {
	const cloudId = 'cloudId';
	const source = 'source';

	const publishWithPostMessageMock = jest.fn();
	let windowOpenSpy: jest.SpyInstance;
	const writeTextSpy = jest.fn();
	const onNavigateMock = jest.fn();

	const editAgentAnalyticsEvent = {
		action: 'clicked',
		actionSubject: 'button',
		actionSubjectId: 'editAgentButton',
		attributes: { agentId: 'test-agent-id', source },
	};

	const duplicateAgentAnalyticsEvent = {
		action: 'clicked',
		actionSubject: 'button',
		actionSubjectId: 'duplicateAgentButton',
		attributes: { agentId: 'test-agent-id', source },
	};

	const copyAgentAnalyticsEvent = {
		action: 'clicked',
		actionSubject: 'button',
		actionSubjectId: 'copyAgentLinkButton',
		attributes: { agentId: 'test-agent-id', source },
	};
	const viewAgentFullProfileAnalyticsEvent = {
		action: 'clicked',
		actionSubject: 'button',
		actionSubjectId: 'viewAgentFullProfileButton',
		attributes: { agentId: 'test-agent-id', source },
	};

	beforeEach(() => {
		jest.clearAllMocks();
		windowOpenSpy = jest.spyOn(window, 'open').mockReturnValue(null);
		useRovoPostMessageToPubsubMock.mockReturnValue({
			publishWithPostMessage: publishWithPostMessageMock,
			isWaitingForAck: false,
		});
		navigateToTeamsAppMock.mockReturnValue({
			onNavigate: onNavigateMock,
			href: 'https://example.com/agent/test-agent-id',
			target: '_blank',
		});
		encodeParamsToUrlMock.mockImplementation((url, _params) => `${url}?encoded=params`);

		// Mock clipboard API
		Object.defineProperty(navigator, 'clipboard', {
			value: {
				writeText: writeTextSpy,
			},
			writable: true,
		});
	});

	afterEach(() => {
		windowOpenSpy.mockRestore();
	});

	describe('onConversationStarter', () => {
		it('should call publishWithPostMessage', () => {
			const { result } = renderHook(() => useAgentUrlActions({ cloudId, source }));
			const { onConversationStarter } = result.current;

			const agentId = 'agentId';
			const prompt = 'This is an example prompt';
			onConversationStarter({ agentId, prompt });

			expect(publishWithPostMessageMock).toHaveBeenCalledWith({
				targetWindow: window,
				payload: {
					type: 'chat-new',
					source: 'AgentProfileCard',
					data: {
						prompt,
						dialogues: [],
						name: 'This is an example prompt',
						agentId,
					},
				},
				onAcknowledgeTimeout: expect.any(Function),
			});
		});
	});

	describe('onOpenChat', () => {
		it('should call publishWithPostMessage', () => {
			const { result } = renderHook(() => useAgentUrlActions({ cloudId, source }));
			const { onOpenChat } = result.current;

			const agentId = 'agentId';
			const agentName = 'agentName';
			onOpenChat(agentId, agentName);

			expect(publishWithPostMessageMock).toHaveBeenCalledWith({
				targetWindow: window,
				payload: {
					type: 'chat-new',
					source: 'AgentProfileCard',
					data: {
						name: `Chat with ${agentName}`,
						dialogues: [],
						agentId,
					},
				},
				onAcknowledgeTimeout: expect.any(Function),
			});
		});
	});

	describe('onEditAgent', () => {
		it('should open the correct URL and fire analytics event', () => {
			const { result } = renderHook(() => useAgentUrlActions({ cloudId, source }));
			const { onEditAgent } = result.current;

			const agentId = 'test-agent-id';
			onEditAgent(agentId);

			expect(windowOpenSpy).toHaveBeenCalledWith(
				'https://atlassian-studio.stg-east.frontend.public.atl-paas.net/s/cloudId/agents/enrich/rovo/agents/test-agent-id?redirect=%2F%3AagentId%2Foverview',
				'_blank',
				'noopener, noreferrer',
			);
			expect(mockFireEvent).toHaveBeenCalledWith(
				`ui.${editAgentAnalyticsEvent.actionSubject}.${editAgentAnalyticsEvent.action}.${editAgentAnalyticsEvent.actionSubjectId}`,
				editAgentAnalyticsEvent.attributes,
			);
		});
	});

	describe('onDuplicateAgent', () => {
		const location = window.location;
		const assign = jest.fn();

		beforeEach(() => {
			Object.defineProperty(window, 'location', { value: { ...location, assign }, writable: true });
		});

		afterEach(() => {
			Object.defineProperty(window, 'location', { value: location, writable: true });
		});

		it('opens the returned draft and records the duplicate click', async () => {
			jest.mocked(fetchActivationId).mockResolvedValueOnce('activation-id');
			jest.mocked(fetchDuplicateAgentMutation).mockResolvedValueOnce({
				success: true,
				newAgentAri: 'ari:new/agent',
			});
			const { result } = renderHook(() => useAgentUrlActions({ cloudId, source }));

			await expect(result.current.onDuplicateAgent('test-agent-id')).resolves.toBe(true);

			expect(fetchDuplicateAgentMutation).toHaveBeenCalledWith(
				'ari:cloud:rovo::agent/activation/activation-id/test-agent-id',
			);
			expect(assign).toHaveBeenCalledWith(
				expect.stringContaining('/s/cloudId/agents/ari%3Anew%2Fagent/v/draft/details'),
			);
			expect(mockFireEvent).toHaveBeenCalledWith(
				`ui.${duplicateAgentAnalyticsEvent.actionSubject}.${duplicateAgentAnalyticsEvent.action}.${duplicateAgentAnalyticsEvent.actionSubjectId}`,
				duplicateAgentAnalyticsEvent.attributes,
			);
		});

		it('stays on the page when there is no activation ID', async () => {
			jest.mocked(fetchActivationId).mockResolvedValueOnce(null);
			const { result } = renderHook(() => useAgentUrlActions({ cloudId, source }));

			await expect(result.current.onDuplicateAgent('test-agent-id')).resolves.toBe(false);

			expect(fetchDuplicateAgentMutation).not.toHaveBeenCalled();
			expect(windowOpenSpy).not.toHaveBeenCalled();
			expect(assign).not.toHaveBeenCalled();
		});

		it('stays on the page when the duplicate fails', async () => {
			jest.mocked(fetchActivationId).mockResolvedValueOnce('activation-id');
			jest.mocked(fetchDuplicateAgentMutation).mockResolvedValueOnce({ success: false });
			const { result } = renderHook(() => useAgentUrlActions({ cloudId, source }));

			await expect(result.current.onDuplicateAgent('test-agent-id')).resolves.toBe(false);

			expect(windowOpenSpy).not.toHaveBeenCalled();
			expect(assign).not.toHaveBeenCalled();
		});
	});

	describe('onCopyAgent', () => {
		it('should copy agent URL to clipboard and fire analytics event', () => {
			const { result } = renderHook(() => useAgentUrlActions({ cloudId, source }));
			const { onCopyAgent } = result.current;

			const agentId = 'test-agent-id';
			onCopyAgent(agentId);

			expect(writeTextSpy).toHaveBeenCalledWith(
				`${window.location.origin}/people/agent/test-agent-id?encoded=params`,
			);
			expect(mockFireEvent).toHaveBeenCalledWith(
				`ui.${copyAgentAnalyticsEvent.actionSubject}.${copyAgentAnalyticsEvent.action}.${copyAgentAnalyticsEvent.actionSubjectId}`,
				copyAgentAnalyticsEvent.attributes,
			);
		});
	});

	describe('onViewFullProfile', () => {
		it('should navigate to agent profile and fire analytics event', () => {
			const { result } = renderHook(() => useAgentUrlActions({ cloudId, source }));
			const { onViewFullProfile } = result.current;

			const agentId = 'test-agent-id';
			onViewFullProfile(agentId);

			expect(navigateToTeamsAppMock).toHaveBeenCalledWith({
				type: 'AGENT',
				payload: {
					agentId,
				},
				cloudId: 'cloudId',
				shouldOpenInSameTab: false,
			});
			expect(mockFireEvent).toHaveBeenCalledWith(
				`ui.${viewAgentFullProfileAnalyticsEvent.actionSubject}.${viewAgentFullProfileAnalyticsEvent.action}.${viewAgentFullProfileAnalyticsEvent.actionSubjectId}`,
				viewAgentFullProfileAnalyticsEvent.attributes,
			);
		});
	});
});
