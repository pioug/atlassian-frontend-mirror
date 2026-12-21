import {
	agentInvocationOwnershipKey,
	getAgentInvocationRegistration,
} from '@atlaskit/editor-common/collab-agent-invocation';
import type { EditorState, Transaction } from '@atlaskit/editor-prosemirror/state';
import type { Transform } from '@atlaskit/editor-prosemirror/transform';
import type { EditorView } from '@atlaskit/editor-prosemirror/view';
import { agentUndoDiagnostics } from '@atlaskit/prosemirror-history/diagnostics/agent-undo-diagnostics';
import type {
	ExternalHistoryPartition,
	ExternalHistoryRejection,
	ExternalHistoryTransactionMeta,
} from '@atlaskit/prosemirror-history/external-history-event';

import { isUnsentStep } from '../filterAnalytics';
import { getLocalCollabUserId, isStepWithInvocation } from './agent-edit-requester';

type NativeReceiveData = {
	remoteSteps: readonly unknown[];
	/** The queue as it was before the rebase. Each entry keeps the transaction that made it. */
	unconfirmedSteps: readonly { origin: Transform }[];
	versionBefore: number;
};

type EditorHistoryIdentity = {
	editorInstanceId: string;
	/** Highest native collaboration version already promoted, per invocation. */
	versionWatermarks: Map<string, number>;
};

let nextEditorInstance = 0;
const historyIdentities = new WeakMap<EditorView, EditorHistoryIdentity>();

const getHistoryIdentity = (view: EditorView): EditorHistoryIdentity => {
	let identity = historyIdentities.get(view);
	if (!identity) {
		identity = {
			editorInstanceId: `collab-edit-${nextEditorInstance++}`,
			versionWatermarks: new Map(),
		};
		historyIdentities.set(view, identity);
	}
	return identity;
};

/** A batch that never reaches history leaves no other trace, so say why it was left out. */
export const recordExternalHistoryRejection = (
	view: EditorView,
	reason: ExternalHistoryRejection['reason'],
	invocationId?: string,
): void => {
	if (agentUndoDiagnostics.isEnabled()) {
		agentUndoDiagnostics.record(
			'batch-rejected',
			getHistoryIdentity(view).editorInstanceId,
			invocationId,
			undefined,
			{ gate: 'enabled-by-producer', rejectionReason: reason },
		);
	}
};

/**
 * Puts each invocation this tab newly registered on the same diagnostics timeline as the batches,
 * so a batch that beat its registration can be told apart from one that never had one.
 */
export const recordInvocationRegistrations = (view: EditorView, previous: EditorState): void => {
	const registrations = agentInvocationOwnershipKey.getState(view.state);
	if (
		!registrations ||
		registrations === agentInvocationOwnershipKey.getState(previous) ||
		!agentUndoDiagnostics.isEnabled()
	) {
		return;
	}
	const known = agentInvocationOwnershipKey.getState(previous);
	registrations.forEach((_, invocationId) => {
		if (!known?.has(invocationId)) {
			agentUndoDiagnostics.recordOwnership({
				editorInstanceId: getHistoryIdentity(view).editorInstanceId,
				invocationId,
				registrationCount: registrations.size,
				transition: 'registered',
			});
		}
	});
};

type IndexGroup = [number, ...number[]];

type NotOwnedReason = Extract<
	ExternalHistoryRejection['reason'],
	'invocation-not-registered' | 'local-user-unknown' | 'not-owned'
>;

/**
 * Ownership needs the local participant's user id to match the step and this tab to have registered
 * the invocation. Returns why a step fails that, or `undefined` when this tab owns it.
 */
const getNotOwnedReason = (
	view: EditorView,
	step: { invocationId: string; userId?: unknown },
	localUserId: string | undefined,
): NotOwnedReason | undefined => {
	if (localUserId === undefined) {
		return 'local-user-unknown';
	}
	if (step.userId !== localUserId) {
		return 'not-owned';
	}
	return getAgentInvocationRegistration(view.state, step.invocationId) === undefined
		? 'invocation-not-registered'
		: undefined;
};

const pushTo = (groups: Map<string, IndexGroup>, key: string, value: number) => {
	const group = groups.get(key);
	if (group) {
		group.push(value);
	} else {
		groups.set(key, [value]);
	}
};

/**
 * Describes which steps of a native collaboration receive belong to a backend agent batch that this
 * tab requested, so `prosemirror-history` can record each batch as its own undo event.
 *
 * Returns `undefined` when the receive carries no native batch identity (non-native transport, or
 * every step was our own) or nothing in it concerns an invocation. Every step it does not select
 * stays map-only. Advances the per-invocation version watermark for the partitions it accepts, so
 * call it once per receive, immediately before dispatch.
 */
export const buildExternalHistoryMeta = (
	json: ReadonlyArray<unknown>,
	tr: Transaction,
	view: EditorView,
	acknowledgedSteps: number,
): ExternalHistoryTransactionMeta | undefined => {
	const receive: NativeReceiveData | undefined = tr.getMeta('rebasedData');
	if (!receive) {
		recordExternalHistoryRejection(view, 'batch-identity-missing');
		return undefined;
	}
	const localUserId = getLocalCollabUserId(view);

	// `receiveTransaction` drops the leading run of our own steps before it applies the rest, so a
	// raw JSON index is only a remote index once that prefix is removed.
	const ownCount = acknowledgedSteps;
	const remoteCount = receive.remoteSteps.length;
	// Number of inverted unconfirmed local steps the transform starts with; zero on the direct route.
	const transformOffset: number = tr.getMeta('rebased');
	const firstVersion = receive.versionBefore - remoteCount;
	const { editorInstanceId, versionWatermarks } = getHistoryIdentity(view);

	const ownedIndexes = new Map<string, IndexGroup>();
	const notOwnedIndexes = new Map<NotOwnedReason, Map<string, IndexGroup>>();
	for (let remoteIndex = 0; remoteIndex < remoteCount; remoteIndex++) {
		const step = json[ownCount + remoteIndex];
		if (!isStepWithInvocation(step)) {
			continue;
		}
		const notOwnedReason = getNotOwnedReason(view, step, localUserId);
		if (notOwnedReason) {
			let byInvocation = notOwnedIndexes.get(notOwnedReason);
			if (!byInvocation) {
				byInvocation = new Map();
				notOwnedIndexes.set(notOwnedReason, byInvocation);
			}
			pushTo(byInvocation, step.invocationId, remoteIndex);
		} else {
			pushTo(ownedIndexes, step.invocationId, remoteIndex);
		}
	}

	const partitions: ExternalHistoryPartition[] = [];
	const rejections: ExternalHistoryRejection[] = [];
	const toRawIndexes = (remoteIndexes: IndexGroup) =>
		remoteIndexes.map((index) => ownCount + index);

	notOwnedIndexes.forEach((byInvocation, reason) => {
		byInvocation.forEach((remoteIndexes, invocationId) => {
			rejections.push({ invocationId, rawIndexes: toRawIndexes(remoteIndexes), reason });
		});
	});

	ownedIndexes.forEach((remoteIndexes, invocationId) => {
		const [first] = remoteIndexes;
		const last = first + remoteIndexes.length - 1;
		if (!remoteIndexes.every((index, n) => index === first + n)) {
			rejections.push({
				invocationId,
				rawIndexes: toRawIndexes(remoteIndexes),
				reason: 'interleaved-step',
			});
			return;
		}

		const batch = { fromVersion: firstVersion + first, toVersion: firstVersion + last + 1 };
		const watermark = versionWatermarks.get(invocationId);
		if (watermark !== undefined) {
			// A retried or replayed delivery of a batch already promoted is applied as map-only.
			if (batch.toVersion <= watermark) {
				return;
			}
			if (batch.fromVersion < watermark) {
				rejections.push({
					invocationId,
					rawIndexes: toRawIndexes(remoteIndexes),
					reason: 'overlapping-version',
				});
				return;
			}
		}

		versionWatermarks.set(invocationId, batch.toVersion);
		partitions.push({
			batch,
			invocationId,
			isFollowUp: watermark !== undefined,
			transactionIndexes: remoteIndexes.map((index) => transformOffset + index),
		});
	});

	if (!partitions.length && !rejections.length) {
		return undefined;
	}

	rejections.forEach(({ invocationId, reason }) =>
		recordExternalHistoryRejection(view, reason, invocationId),
	);

	return {
		editorInstanceId,
		partitions,
		rejections,
		remoteTransformRange: { from: transformOffset, to: transformOffset + remoteCount },
		route: transformOffset ? 'rebased' : 'direct',
		// On the rebased route the history cannot count the unconfirmed items, because the queue
		// merges entries. It reads these origins against its own items instead.
		...(transformOffset
			? {
					isUnsentStep,
					unconfirmedOrigins: receive.unconfirmedSteps.map((step) => step.origin),
				}
			: {}),
	};
};
