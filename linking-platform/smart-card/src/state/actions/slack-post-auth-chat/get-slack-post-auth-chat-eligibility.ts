import type { CardState } from '@atlaskit/linking-common/store';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';

import { isSlackPostAuthChatEnabled } from './is-slack-post-auth-chat-enabled';

const SLACK_POST_AUTH_CHAT_EXTENSION_KEY = 'slack-object-provider';
const SLACK_POST_AUTH_CHAT_VNEXT_EXTENSION_KEY = 'slack-object-provider-vnext';

const isSlackConversationUrl = (url: string): boolean => {
	try {
		const parsed = new URL(url);
		return (
			parsed.protocol === 'https:' &&
			parsed.hostname.endsWith('.slack.com') &&
			/^\/archives\/[CGD][A-Z0-9]+\/p[0-9]+\/?$/.test(parsed.pathname)
		);
	} catch {
		return false;
	}
};

/**
 * Evaluate only in the successful-auth flow. The post-auth phase identifies links to reload
 * without exposing the experiment. Call post-resolution after that reload completes, using
 * the initiating link's fresh state and the host's current Rovo availability.
 */
export const getSlackPostAuthChatEligibility = ({
	phase,
	status,
	extensionKey,
	url,
	isRovoChatEnabled,
}: {
	extensionKey?: string;
	isRovoChatEnabled: boolean;
	phase: 'post-auth' | 'post-resolution';
	status: CardState['status'];
	url: string;
}): 'ineligible' | 'candidate' | 'control' | 'treatment' => {
	if (!isSlackPostAuthChatEnabled()) {
		return 'ineligible';
	}

	const expectedStatus = phase === 'post-auth' ? 'unauthorized' : 'resolved';
	const isSlackProvider =
		extensionKey === SLACK_POST_AUTH_CHAT_EXTENSION_KEY ||
		extensionKey === SLACK_POST_AUTH_CHAT_VNEXT_EXTENSION_KEY;
	if (
		status !== expectedStatus ||
		!isSlackProvider ||
		!isSlackConversationUrl(url) ||
		!isRovoChatEnabled
	) {
		return 'ineligible';
	}

	if (phase === 'post-auth') {
		return 'candidate';
	}

	return isExperimentEnabled('platform_sl_slack_post_auth_chat_open_exp') ? 'treatment' : 'control';
};
