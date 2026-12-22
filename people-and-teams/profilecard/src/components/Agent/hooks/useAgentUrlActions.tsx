import { useCallback } from 'react';

import { getATLContextUrl } from '@atlaskit/atlassian-context/get-atl-context-url';
import { useRovoPostMessageToPubsub } from '@atlaskit/rovo-triggers/post-message-to-pubsub';
import { navigateToTeamsApp } from '@atlaskit/teams-app-config/utils/teams-app-navigation/navigate-to-teams-app';
import { useAnalyticsEvents } from '@atlaskit/teams-app-internal-analytics/use-analytics-events';

import { encodeParamsToUrl } from '../../../util/url';
import { getAtlassianStudioAgentEditUrl } from '../utils/getAtlassianStudioAgentEditUrl';
import { getStudioPath } from '../utils/getStudioPath';
import { fetchActivationId } from './fetchActivationId';
import { fetchDuplicateAgentMutation } from './fetchDuplicateAgentMutation';
import { firstCharUpper } from './firstCharUpper';
import { ROVO_PARAM_PREFIX } from './useAgentActions';

const createRovoParams = (params: {
	agentId?: string;
	cloudId?: string;
	pathway?: string;
	prompt?: string;
}) => {
	const rovoParams: Record<string, string> = {};
	Object.entries(params).forEach(([key, value]) => {
		rovoParams[`${ROVO_PARAM_PREFIX}${firstCharUpper(key)}`] = encodeURIComponent(value);
	});
	return rovoParams;
};

export const useAgentUrlActions = ({
	cloudId,
	email,
	source,
}: {
	cloudId: string;
	email?: string;
	source: string;
}): {
	onEditAgent: (agentId: string) => void;
	onCopyAgent: (agentId: string) => void;
	onDuplicateAgent: (agentId: string) => Promise<boolean>;
	onOpenChat: (agentId: string, agentName: string) => void;
	onConversationStarter: ({ agentId, prompt }: { agentId: string; prompt: string }) => void;
	onViewFullProfile: (agentId: string) => void;
} => {
	const { publishWithPostMessage } = useRovoPostMessageToPubsub();
	const { fireEvent } = useAnalyticsEvents();

	const onEditAgent = useCallback(
		(agentId: string): void => {
			const url = getAtlassianStudioAgentEditUrl(cloudId, agentId, email);

			window.open(url, '_blank', 'noopener, noreferrer');

			fireEvent('ui.button.clicked.editAgentButton', {
				agentId,
				source,
			});
		},
		[cloudId, email, fireEvent, source],
	);

	const onCopyAgent = (agentId: string): void => {
		const url = `${window.location.origin}/people/agent/${agentId}`;
		const urlWithParams = encodeParamsToUrl(url, {
			cloudId,
		});
		navigator.clipboard.writeText(urlWithParams);

		fireEvent('ui.button.clicked.copyAgentLinkButton', {
			agentId,
			source,
		});
	};

	const onDuplicateAgent = useCallback(
		async (agentId: string): Promise<boolean> => {
			fireEvent('ui.button.clicked.duplicateAgentButton', {
				agentId,
				source,
			});

			const activationId = await fetchActivationId(cloudId);
			if (!activationId) {
				return false;
			}
			const agentAri = `ari:cloud:rovo::agent/activation/${activationId}/${agentId}`;
			const result = await fetchDuplicateAgentMutation(agentAri);
			if (!result.success || !result.newAgentAri) {
				return false;
			}

			window.location.assign(
				getStudioPath(
					`/s/${cloudId}/agents/${encodeURIComponent(result.newAgentAri)}/v/draft/details`,
				),
			);
			return true;
		},
		[cloudId, fireEvent, source],
	);

	const onConversationStarter = ({
		agentId,
		prompt,
	}: {
		agentId: string;
		prompt: string;
	}): void => {
		const startConversationInNewTab = () => {
			const baseUrl = `${getATLContextUrl('home')}/chat`;
			const urlWithParams = encodeParamsToUrl(baseUrl, {
				cloudId,
				...createRovoParams({ cloudId, agentId, prompt, pathway: 'chat' }),
			});
			window.open(urlWithParams, '_blank', 'noopener, noreferrer');
		};

		publishWithPostMessage({
			targetWindow: window,
			payload: {
				type: 'chat-new',
				source: 'AgentProfileCard',
				data: {
					name: prompt.slice(0, 50),
					prompt,
					agentId,
					dialogues: [],
				},
			},
			onAcknowledgeTimeout: () => {
				startConversationInNewTab();
			},
		});
	};

	const onOpenChat = (agentId: string, agentName: string): void => {
		const openChatInNewTab = () => {
			const baseUrl = `${getATLContextUrl('home')}/chat`;
			const urlWithParams = encodeParamsToUrl(baseUrl, {
				cloudId,
				...createRovoParams({ cloudId, agentId, pathway: 'chat' }),
			});
			window.open(urlWithParams, '_blank', 'noopener, noreferrer');
		};

		publishWithPostMessage({
			targetWindow: window,
			payload: {
				type: 'chat-new',
				source: 'AgentProfileCard',
				data: {
					agentId,
					dialogues: [],
					name: `Chat with ${agentName}`,
				},
			},
			onAcknowledgeTimeout: () => {
				openChatInNewTab();
			},
		});
	};

	const onViewFullProfile = (agentId: string): void => {
		const { onNavigate } = navigateToTeamsApp({
			type: 'AGENT',
			payload: {
				agentId,
			},
			cloudId,
			shouldOpenInSameTab: false,
		});

		onNavigate();

		fireEvent('ui.button.clicked.viewAgentFullProfileButton', {
			agentId,
			source,
		});
	};

	return {
		onEditAgent,
		onCopyAgent,
		onDuplicateAgent,
		onOpenChat,
		onConversationStarter,
		onViewFullProfile,
	};
};
