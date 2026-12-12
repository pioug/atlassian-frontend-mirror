import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';

const DRAFT_TIMEOUT_MS = 60_000;
const drafts = new Map<string, Promise<string | null>>();

export function registerWorkItemChat(conversation: Promise<string | null>): string | undefined {
	if (!isExperimentEnabled('rovo_as_agent_v2_experiment')) {
		return undefined;
	}
	const id = crypto.randomUUID();
	// Keep each result available to delayed subscribers until the launch expires.
	const timeout = new Promise<null>((resolve) => {
		setTimeout(() => {
			drafts.delete(id);
			resolve(null);
		}, DRAFT_TIMEOUT_MS);
	});
	drafts.set(
		id,
		Promise.race([conversation, timeout]).catch(() => null),
	);
	return id;
}

export function getWorkItemChatConversation(id: string): Promise<string | null> {
	return drafts.get(id) ?? Promise.resolve(null);
}
