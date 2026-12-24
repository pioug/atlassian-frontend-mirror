import { uuid } from '@atlaskit/adf-schema/uuid';
import { MAX_ROVO_RANGES } from '@atlaskit/editor-common/collab';
import type {
	CollabEditProvider,
	RemoteRovoProgress,
	RovoProgressMessage,
} from '@atlaskit/editor-common/collab';
import {
	agentEditChromePluginKey,
	rovoEditProgressKey,
	rovoPresenceKey,
} from '@atlaskit/editor-common/collab-agent-edit-chrome';
import type { RovoPresenceState } from '@atlaskit/editor-common/collab-agent-edit-chrome';
import { mapRovoTarget } from '@atlaskit/editor-common/collab-map-rovo-target';
import { getPendingRovoTargets } from '@atlaskit/editor-common/collab-pending-rovo-target';
import { SafePlugin } from '@atlaskit/editor-common/safe-plugin';
import { DecorationSet } from '@atlaskit/editor-prosemirror/view';
import type { EditorView } from '@atlaskit/editor-prosemirror/view';
import { getCollabState } from '@atlaskit/prosemirror-collab';

import { createTelepointers } from './utils';

type PresenceChange = { key: string; progress?: RemoteRovoProgress };

type Provider = Pick<CollabEditProvider, 'sendRovoProgress' | 'onRovoProgress'>;

// Presence is lossy. A heartbeat also reaches editors who joined mid-request.
// Stop sending when the original request finishes; abandoned flags expire locally.
const REFRESH_MS = 3000;
const EXPIRE_MS = 12000;

function sameRanges(a: RovoProgressMessage['ranges'], b: RovoProgressMessage['ranges']) {
	return (
		a.length === b.length && a.every(({ from, to }, i) => from === b[i]?.from && to === b[i]?.to)
	);
}

function syncProgress(view: EditorView, provider: Provider) {
	let outgoing: { message: RovoProgressMessage; streamId: string } | undefined;
	let refresh: ReturnType<typeof setInterval> | undefined;
	const expiries = new Map<string, ReturnType<typeof setTimeout>>();

	const stop = () => {
		if (!outgoing) return;
		clearInterval(refresh);
		const { message } = outgoing;
		outgoing = undefined;
		provider.sendRovoProgress?.({ ...message, ranges: [] });
	};

	const publish = (heartbeat = false) => {
		if (!provider.sendRovoProgress) return;
		const progress = rovoEditProgressKey.getState(view.state);
		if (!progress?.pending || !progress.ranges.length || progress.ranges.length > MAX_ROVO_RANGES) {
			stop();
			return;
		}
		if (outgoing && outgoing.streamId !== progress.streamId) stop();

		// The peer cannot resolve coordinates that include unacknowledged local edits.
		const collab = getCollabState(view.state);
		if (!collab || collab.unconfirmed.length) return;
		if (!heartbeat && outgoing && sameRanges(outgoing.message.ranges, progress.ranges)) return;

		// Only display identity and positions leave this editor; Chat and invocation IDs stay local.
		const message = {
			...(progress.agent && { agent: progress.agent }),
			requestId:
				outgoing?.message.requestId ?? globalThis.crypto?.randomUUID?.() ?? uuid.generate(),
			ranges: progress.ranges,
			version: collab.version,
		};
		if (!outgoing) refresh = setInterval(() => publish(true), REFRESH_MS);
		outgoing = { streamId: progress.streamId, message };
		provider.sendRovoProgress?.(message);
	};

	const setRemote = (change: PresenceChange) => {
		if (!view.isDestroyed) {
			view.dispatch(view.state.tr.setMeta(rovoPresenceKey, change).setMeta('addToHistory', false));
		}
	};
	const clearRemote = (key: string) => {
		clearTimeout(expiries.get(key));
		expiries.delete(key);
		if (!view.isDestroyed && rovoPresenceKey.getState(view.state)?.has(key)) {
			setRemote({ key });
		}
	};
	const unsubscribe = provider.onRovoProgress?.((message) => {
		if (view.isDestroyed) return;
		const { state } = view;
		const key = `${message.sessionId}:${message.requestId}`;
		if (!message.ranges.length) {
			clearRemote(key);
			return;
		}
		const collab = getCollabState(state);
		// Never paint a guessed position. Retry on the sender's next heartbeat.
		if (!collab || message.version !== collab.version || collab.unconfirmed.length) return;
		if (
			message.ranges.some(({ from, to }) => {
				if (from < 1 || to > state.doc.content.size) return true;
				const start = state.doc.resolve(from);
				return !start.parent.isTextblock || !start.sameParent(state.doc.resolve(to));
			})
		)
			return;

		clearTimeout(expiries.get(key));
		expiries.set(
			key,
			setTimeout(() => clearRemote(key), EXPIRE_MS),
		);
		const current = rovoPresenceKey.getState(state)?.get(key);
		if (!current || !sameRanges(current.ranges, message.ranges)) {
			setRemote({ key, progress: message });
		}
	});
	publish();
	return {
		update: () => publish(),
		destroy: () => {
			unsubscribe?.();
			expiries.forEach((timer) => clearTimeout(timer));
			expiries.clear();
			stop();
		},
	};
}

/** Render remote progress independently of the requester’s Chat, selection and document history. */
export function createRovoPresencePlugin(
	providerPromise: Promise<Provider>,
): SafePlugin<RovoPresenceState> {
	return new SafePlugin<RovoPresenceState>({
		key: rovoPresenceKey,
		state: {
			init: () => new Map(),
			apply(tr, current) {
				const change = tr.getMeta(rovoPresenceKey) as PresenceChange | undefined;
				if (change) {
					const next = new Map(current);
					if (change.progress) next.set(change.key, change.progress);
					else next.delete(change.key);
					return next;
				}
				if (!current.size || !tr.docChanged) return current;
				// A step applied for one agent must still map every other pending target.
				const next = new Map<string, RemoteRovoProgress>();
				for (const [key, progress] of current) {
					const ranges = mapRovoTarget(tr, progress.ranges);
					if (ranges.length) next.set(key, { ...progress, ranges });
				}
				return next;
			},
		},
		props: {
			decorations(state) {
				// The AI plugin owns the same cursor before and after the edit.
				if (agentEditChromePluginKey.get(state)) return;
				const targets = getPendingRovoTargets(state);
				if (!targets?.size) return;
				const decorations = Array.from(targets).flatMap(([key, { ranges, agent }]) => {
					const lastRange = ranges[ranges.length - 1];
					if (!lastRange) return [];
					const displayName = agent?.agentName ?? 'Rovo';
					return createTelepointers(
						lastRange.to,
						lastRange.to,
						`rovo-progress-${key}`,
						false,
						displayName,
						agent?.agentId ?? 'rovo-progress',
						displayName,
						false,
						{ agentName: displayName, agentNamedId: agent?.agentNamedId },
					);
				});
				return DecorationSet.create(state.doc, decorations);
			},
		},
		view(view) {
			let disposed = false;
			let sync: ReturnType<typeof syncProgress> | undefined;
			void providerPromise.then((provider) => {
				if (!disposed && !view.isDestroyed && provider?.onRovoProgress) {
					sync = syncProgress(view, provider);
				}
			});
			return {
				update: () => sync?.update(),
				destroy() {
					disposed = true;
					sync?.destroy();
				},
			};
		},
	});
}
