import type { Transform } from '@atlaskit/editor-prosemirror/transform';
import type { Step } from '@atlaskit/editor-prosemirror/transform-override';

export const EXTERNAL_HISTORY_EVENT_META = 'externalHistoryEvent';
export const EXTERNAL_HISTORY_OUTCOME_META = 'externalHistoryOutcome';

export type ExternalHistoryBlockedReason =
	| 'inconsistent-metadata'
	| 'mapped-step-failed'
	| 'required-step-unmappable'
	| 'selection-unresolvable';

export type ExternalHistoryPartition = {
	batch: { fromVersion: number; toVersion: number };
	invocationId: string;
	/**
	 * True when this tab had already accepted an earlier batch for the same invocation. Each batch
	 * is its own history event; this only measures how often an invocation arrives in more than one
	 * batch, which is the number that would justify grouping them.
	 */
	isFollowUp?: boolean;
	transactionIndexes: readonly number[];
};

export type ExternalHistoryRejection = {
	invocationId?: string;
	rawIndexes: readonly number[];
	reason:
		| 'batch-identity-missing'
		| 'index-translation-failed'
		| 'interleaved-step'
		| 'invocation-id-missing'
		/** The invocation is not registered in this tab, so another tab of the same user may own it. */
		| 'invocation-not-registered'
		/** The collaboration plugin has not yet learned this tab's own user id. */
		| 'local-user-unknown'
		/** The step belongs to a different user. */
		| 'not-owned'
		| 'overlapping-version';
};

export type ExternalHistoryTransactionMeta = {
	editorInstanceId: string;
	partitions: readonly ExternalHistoryPartition[];
	/** Present only with explicitly enabled debug recording. */
	receive?: ExternalHistoryReceiveContext;
	rejections: readonly ExternalHistoryRejection[];
	// Half-open transform interval [from, to).
	remoteTransformRange: { from: number; to: number };
	route: 'direct' | 'rebased';
	/**
	 * Rebased route only: true for a step the collab plugin never sends, so it has no queue entry.
	 * History uses it to tell the run's sent items from items such as a page-setting change.
	 * History calls it on the inverted steps its items hold. That works because
	 * `AnalyticsStep.invert` and `ExternalStateStep.invert` return the same class.
	 */
	isUnsentStep?: (step: Step) => boolean;
	/**
	 * Rebased route only: the `origin` of each entry of `rebasedData.unconfirmedSteps`, in queue
	 * order. History uses them to find the items that stand for the unconfirmed queue, because the
	 * collab plugin can merge several local steps into one entry.
	 */
	unconfirmedOrigins?: readonly Transform[];
};

export type UnconfirmedRunRejection =
	/** Rebased-route meta without `unconfirmedOrigins` or `isUnsentStep`, or with the wrong count. */
	| 'origins-missing'
	/** An origin is neither numbered nor position-free. */
	| 'origin-unknown'
	/** The walk stopped before reaching an item of the oldest origin. */
	| 'run-interrupted'
	/** Fewer sent items than numbered entries. */
	| 'run-shorter-than-queue';

export type ExternalHistoryOutcomeMeta = {
	editorInstanceId?: string;
	/**
	 * Set on a blocked operation whose event was dropped from its branch because it can never be
	 * applied, so the next undo or redo reaches the event beneath it instead of being blocked again.
	 */
	eventDiscarded?: boolean;
	invocationId?: string;
	operation: 'undo' | 'redo';
	outcome: 'blocked' | 'succeeded';
	reason?: ExternalHistoryBlockedReason;
};

export const EXTERNAL_HISTORY_PROMOTION_META = 'externalHistoryPromotion';

export type ExternalHistoryReceiveContext = {
	fromVersion?: number;
	producerRoute: 'direct' | 'rebased';
	rawStepCount: number;
	remoteStepCount: number;
	selectedStepCount: number;
	toVersion?: number;
};

/**
 * Counts from the branch builder before depth trimming, never classification acceptance. Every
 * promoted partition starts its own event, so `promotedEventCount` is the number of new undo events.
 */
export type ExternalHistoryPromotionMeta = {
	activeHistorySlice: boolean;
	promotedEventCount: number;
	promotedItemCount: number;
	route: 'direct' | 'rebased';
	/** Set when a rebased receive was not promoted because the unconfirmed run was unresolved. */
	unconfirmedRunRejected?: UnconfirmedRunRejection;
};

export type ExternalHistoryOwnershipOutcomeMeta = {
	editorInstanceId: string;
	invocationId?: string;
	reason?: 'expiry' | 'teardown';
	registrationCount: number;
	transition: 'registered' | 'refreshed' | 'released';
};

export const EXTERNAL_HISTORY_OWNERSHIP_META = 'externalHistoryOwnership';
