import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';

const DRAFT_TIMEOUT_MS = 60_000;
const rejected = Symbol('work item session rejected');
const drafts = new Map<string, Promise<string | null | typeof rejected>>();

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
		Promise.race([conversation, timeout]).catch((): typeof rejected => rejected),
	);
	return id;
}

export async function getWorkItemChatConversation(
	id: string,
	onRejected?: () => void,
): Promise<string | null> {
	const result = await drafts.get(id);
	if (result === rejected) {
		onRejected?.();
		return null;
	}
	return result ?? null;
}
