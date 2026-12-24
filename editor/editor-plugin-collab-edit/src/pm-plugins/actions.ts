// Ignored via go/ees005
// eslint-disable-next-line import/no-namespace
import * as allAdfSchemaSteps from '@atlaskit/adf-schema/steps';
// Ignored via go/ees005
// eslint-disable-next-line import/no-namespace
import * as allAtlaskitCustomSteps from '@atlaskit/custom-steps';
import { isAiXstateMigrationEnabled } from '@atlaskit/editor-common/ai-xstate-migration';
import type { EditorAnalyticsAPI } from '@atlaskit/editor-common/analytics/api';
import type {
	CollabEventConnectionData,
	CollabEventInitData,
	CollabEventPresenceData,
	CollabEventRemoteData,
	CollabSendableSelection,
	CollabTelepointerPayload,
} from '@atlaskit/editor-common/collab';
import { getAgentEditChangedRanges } from '@atlaskit/editor-common/collab-agent-edit-changed-ranges';
import {
	AGENT_EDIT_CHROME_DATA,
	getAgentEditChromeDynamicConfig,
	rovoEditProgressKey,
} from '@atlaskit/editor-common/collab-agent-edit-chrome';
import { AGENT_INVOCATION_REVIEW_BATCHES } from '@atlaskit/editor-common/collab-agent-invocation';
import { AGENT_REMOTE_EDIT_REVIEW_DATA } from '@atlaskit/editor-common/collab-agent-remote-edit-review';
import { logException } from '@atlaskit/editor-common/monitoring/error';
import type { Transaction } from '@atlaskit/editor-prosemirror/state';
import { AllSelection, NodeSelection, Selection } from '@atlaskit/editor-prosemirror/state';
import { Step } from '@atlaskit/editor-prosemirror/transform-override';
import type { EditorView } from '@atlaskit/editor-prosemirror/view';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { getCollabState, receiveTransaction, sendableSteps } from '@atlaskit/prosemirror-collab';
import { EXTERNAL_HISTORY_EVENT_META } from '@atlaskit/prosemirror-history/external-history-event';

import type { PrivateCollabEditOptions } from '../types';
import { getAgentEditShimmerNotShownPayload } from './analytics';
import {
	getAgentEditRequester,
	getLocalCollabUserId,
	isAgentStepWithInvocation,
	isStepWithInvocation,
} from './main/agent-edit-requester';
import {
	buildExternalHistoryMeta,
	recordExternalHistoryRejection,
} from './main/agent-external-history';
import { getAgentInvocationReviewBatches } from './main/agent-invocation-review-batches';
import { getAgentEditSegments } from './main/agent-review-segments';
import { getAgentEditChromeRanges, getMarkStepRange } from './main/agent-shimmer-ranges';
import { getRemoteAgentChromeIdentity } from './main/remote-agent-chrome-identity';
import { replaceDocument } from './utils';

/*
 * This is a non-op function to force ProseMirror to load and register all custom steps in the same bundle
 */
export const registerAllCustomSteps = (): void => {
	Object.entries(allAtlaskitCustomSteps).forEach(() => {});
	Object.entries(allAdfSchemaSteps).forEach(() => {});
};

export const handleInit = (
	initData: CollabEventInitData,
	view: EditorView,
	options?: PrivateCollabEditOptions,
	editorAnalyticsApi?: EditorAnalyticsAPI,
): void => {
	const { doc, json, version, reserveCursor } = initData;
	if (doc) {
		const { state } = view;
		const tr = replaceDocument(doc, state, version, options, reserveCursor, editorAnalyticsApi);
		tr.setMeta('isRemote', true);
		view.dispatch(tr);
	} else if (json) {
		applyRemoteSteps(json, view, undefined, options, editorAnalyticsApi);
	}
};

export const handleConnection = (
	connectionData: CollabEventConnectionData,
	view: EditorView,
): void => {
	const {
		state: { tr },
	} = view;
	view.dispatch(tr.setMeta('sessionId', connectionData));
};

export const handlePresence = (presenceData: CollabEventPresenceData, view: EditorView): void => {
	const {
		state: { tr },
	} = view;
	view.dispatch(tr.setMeta('presence', presenceData));
};

export const applyRemoteData = (
	remoteData: CollabEventRemoteData,
	view: EditorView,
	options: PrivateCollabEditOptions,
	editorAnalyticsApi?: EditorAnalyticsAPI,
): void => {
	const { json, userIds = [] } = remoteData;
	if (json) {
		applyRemoteSteps(json, view, userIds, options, editorAnalyticsApi);
	}
};

// The leading run of steps in a receive that the local client authored: its own unconfirmed
// steps coming back as an acknowledgement. Must be read before the receive is applied.
const getAcknowledgedStepCount = (
	state: EditorView['state'],
	userIds: (number | string)[] | undefined,
): number => {
	const localClientId = sendableSteps(state)?.clientID;
	let count = 0;
	if (localClientId != null && userIds) {
		while (userIds[count] != null && String(userIds[count]) === String(localClientId)) {
			count++;
		}
	}
	return count;
};

// The highlight spans whole blocks, including their closing tokens. Place the cursor
// inside the last surviving block, before any text left untouched by an inline edit.
function getAppliedCursorEnd(tr: Transaction, indexes: number[]): number | undefined {
	const ranges = getAgentEditChangedRanges(tr, indexes, { requireUniqueSourceIds: true });
	const block = ranges[ranges.length - 1];
	if (!block) return;

	let end: number | undefined;
	for (const index of indexes) {
		const step = tr.steps[index];
		if (!step) continue;
		const considerEnd = (pos: number) => {
			// Exclude later typing at the same boundary, including replayed local steps.
			const mapped = tr.mapping.slice(index + 1).mapResult(pos, -1);
			if (!mapped.deleted && mapped.pos > block.from && mapped.pos <= block.to) {
				end = Math.max(end ?? 0, mapped.pos);
			}
		};
		const mark = getMarkStepRange(step);
		if (mark) considerEnd(mark.to);
		step.getMap().forEach((_oldFrom, _oldTo, _from, to) => considerEnd(to));
	}

	const cursor = Selection.findFrom(tr.doc.resolve(end ?? block.to), -1, true);
	return cursor && cursor.from > block.from ? cursor.from : undefined;
}

export const applyRemoteSteps = (
	json: unknown[],
	view: EditorView,
	userIds?: (number | string)[],
	options?: PrivateCollabEditOptions,
	editorAnalyticsApi?: EditorAnalyticsAPI,
): void => {
	if (!json || !json.length) {
		return;
	}

	const {
		state,
		state: { schema },
	} = view;

	const steps = json.map((step) => Step.fromJSON(schema, step));

	let tr: Transaction;

	if (options && options.useNativePlugin && userIds) {
		tr = receiveTransaction(state, steps, userIds, {
			mapSelectionBackward: true,
		});
	} else {
		tr = state.tr;
		steps.forEach((step) => tr.step(step));
	}

	if (tr) {
		const agentEditRequester = getAgentEditRequester(json, view);
		let shouldRecordAgentEditInHistory = agentEditRequester?.isLocalUserRequester === true;
		const localUserId = getLocalCollabUserId(view);
		// With the local user id still unknown, any invocation step might be ours. Let the producer
		// record why it was left out instead of skipping it silently.
		const mayHaveLocalInvocationStep = json.some(
			(step) =>
				isStepWithInvocation(step) && (localUserId === undefined || step.userId === localUserId),
		);
		if (
			mayHaveLocalInvocationStep &&
			isExperimentEnabled('platform_editor_agent_be_review_undo_exp')
		) {
			// The same user can have several tabs open. Only the tab that registered the invocation
			// owns the edit, and history records it as its own event from the metadata instead of as
			// a plain local change. Steps without an invocation id can't be registered, so they keep
			// the user-level check. The experiment is read only here so plain edits don't log
			// exposures.
			shouldRecordAgentEditInHistory = false;
			// A step without an invocation (after our own acknowledged steps) keeps the whole batch
			// map-only. Steps of several invocations are told apart by `buildExternalHistoryMeta`.
			const acknowledgedSteps = getAcknowledgedStepCount(state, userIds);
			const isWholeBatchFromAgents = json
				.slice(acknowledgedSteps)
				.every((step) => isStepWithInvocation(step));
			if (!isWholeBatchFromAgents) {
				recordExternalHistoryRejection(view, 'invocation-id-missing');
			}
			const externalHistory = isWholeBatchFromAgents
				? buildExternalHistoryMeta(json, tr, view, acknowledgedSteps)
				: undefined;
			if (externalHistory) {
				tr.setMeta(EXTERNAL_HISTORY_EVENT_META, externalHistory);
			}
		}
		tr.setMeta('addToHistory', shouldRecordAgentEditInHistory);
		tr.setMeta('isRemote', true);

		const progress = rovoEditProgressKey.getState(state);
		if (progress?.invocationId && tr.docChanged) {
			const acknowledged = options?.useNativePlugin ? getAcknowledgedStepCount(state, userIds) : 0;
			const rolledBack = Number(tr.getMeta('rebased')) || 0;
			const indexes = json
				.slice(acknowledged)
				.flatMap((step, i) =>
					isStepWithInvocation(step) && step.invocationId === progress.invocationId
						? [rolledBack + i]
						: [],
				);
			if (indexes.length) {
				const end = getAppliedCursorEnd(tr, indexes);
				if (end !== undefined) {
					tr.setMeta(rovoEditProgressKey, { type: 'applied', streamId: progress.streamId, end });
				}
			}
		}

		let visualJson = json;
		let visualSteps = steps;
		if (
			options?.useNativePlugin &&
			userIds &&
			(isExperimentEnabled('platform_editor_ai_streaming_ux_experience_m1') ||
				isExperimentEnabled('platform_editor_agent_be_streaming'))
		) {
			// Read the client ID before applying the acknowledgement, while the local steps
			// are still unconfirmed. receiveTransaction removes this same local prefix.
			// Exclude it from visuals too: the originating FE stream already owns its UI.
			const acknowledgedSteps = getAcknowledgedStepCount(state, userIds);
			// Keep both remote inputs aligned after removing the acknowledged prefix.
			// Unified chrome accounts for local rollback steps in the applied transaction;
			// the full batch still participates in collaboration, presence and attribution.
			visualJson = json.slice(acknowledgedSteps);
			visualSteps = steps.slice(acknowledgedSteps);
		}
		const isM1StreamingEnabled = isExperimentEnabled(
			'platform_editor_ai_streaming_ux_experience_m1',
		);
		if (isM1StreamingEnabled || isExperimentEnabled('platform_editor_agent_be_streaming')) {
			const ranges = getAgentEditChromeRanges(
				visualJson,
				visualSteps,
				tr,
				view,
				(reason, agentType, error) =>
					editorAnalyticsApi?.attachAnalyticsEvent(
						getAgentEditShimmerNotShownPayload(reason, agentType, error),
					)(tr),
			);
			const requester = getAgentEditRequester(visualJson, view);
			if (ranges.length && requester) {
				// Collab supplies a machine agent type, not a display name; preserve the legacy
				// uppercase telepointer label as the fallback for observers that cannot resolve a
				// redesigned presentation from the forwarded identity.
				const telepointerLabel = requester.agentType.trim().toUpperCase();
				tr.setMeta(AGENT_EDIT_CHROME_DATA, {
					...(!isM1StreamingEnabled ? getAgentEditChromeDynamicConfig() : {}),
					...getRemoteAgentChromeIdentity(requester),
					...(telepointerLabel ? { telepointerLabel } : {}),
					ranges,
				});
			}
		}

		let legacyIndexes: number[] | undefined;
		if (fg('platform_editor_ai_backend_persisted_analytics')) {
			try {
				const invocationBatches = getAgentInvocationReviewBatches(json, tr);
				legacyIndexes = invocationBatches.legacyIndexes;
				if (invocationBatches.invocations.length) {
					tr.setMeta(AGENT_INVOCATION_REVIEW_BATCHES, invocationBatches.invocations);
				}
			} catch (error) {
				// A failed extraction must not route invocation-bearing steps back to per-tab analytics.
				legacyIndexes = json.flatMap((step, index) =>
					isAgentStepWithInvocation(step) ? [] : [index],
				);
				logException(error as Error, {
					location: 'editor-plugin-collab-edit/actions/getAgentInvocationReviewBatches',
				});
			}
		}

		// The watchmen use this metadata for legacy backend acceptance analytics.
		if (isAiXstateMigrationEnabled() && isM1StreamingEnabled) {
			const reviewData = getAgentEditSegments(json, steps, tr, view, legacyIndexes);
			if (reviewData) {
				tr.setMeta(AGENT_REMOTE_EDIT_REVIEW_DATA, reviewData);
			}
		}

		/*
		 * Persist marks across transactions. Fixes an issue where
		 * marks are lost if remote transactions are dispatched
		 * between a user creating the mark and typing.
		 */
		if (state.tr.storedMarks) {
			tr.setStoredMarks(state.tr.storedMarks);
		}

		view.dispatch(tr);
	}
};

export const handleTelePointer = (
	telepointerData: CollabTelepointerPayload,
	view: EditorView,
): void => {
	const { documentVersion, selection } = telepointerData;
	// Only agent sessions send server-resolved positions. A version on a human
	// selection must not opt it into the agent gate or collapsed-cursor checks.
	if (documentVersion !== undefined && telepointerData.sessionId.startsWith('agent:')) {
		if (!fg('platform_editor_agent_telepointer_sync')) return;
		const collab = getCollabState(view.state);
		if (
			!collab ||
			collab.version !== documentVersion ||
			typeof selection.head !== 'number' ||
			!Number.isSafeInteger(selection.head) ||
			selection.head !== selection.anchor
		)
			return;
		let end = selection.head;
		// Local unacknowledged steps are already visible in this editor.
		for (const { step } of collab.unconfirmed) {
			const mapped = step.getMap().mapResult(end, -1);
			if (mapped.deleted) return;
			end = mapped.pos;
		}
		if (
			end < 1 ||
			end > view.state.doc.content.size ||
			!view.state.doc.resolve(end).parent.isTextblock
		)
			return;
		telepointerData = { ...telepointerData, selection: { ...selection, anchor: end, head: end } };
	}
	view.dispatch(view.state.tr.setMeta('telepointer', telepointerData));
};

function isAllSelection(selection: Selection) {
	return selection instanceof AllSelection;
}

function isNodeSelection(selection: Selection) {
	return selection instanceof NodeSelection;
}

export const getSendableSelection = (selection: Selection): CollabSendableSelection => {
	/**
	 * <kbd>CMD + A</kbd> triggers a AllSelection
	 * <kbd>escape</kbd> triggers a NodeSelection
	 */
	return {
		type: 'textSelection',
		anchor: selection.anchor,
		head:
			isAllSelection(selection) || isNodeSelection(selection) ? selection.head - 1 : selection.head,
	};
};
