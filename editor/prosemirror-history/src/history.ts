// oxlint-disable-next-line no-restricted-imports -- Existing raw ProseMirror plugin.
import { Plugin } from '@atlaskit/editor-prosemirror/state';
import type {
	EditorState,
	SelectionBookmark,
	Transaction,
} from '@atlaskit/editor-prosemirror/state';
import type { Mapping, StepMap, Transform } from '@atlaskit/editor-prosemirror/transform';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';

import { Branch } from './branch';
import type {
	ExternalPromotionResult,
	UnconfirmedRunEntry,
	UnconfirmedRunRejected,
} from './branch';
import { closeHistoryKey } from './closeHistoryKey';
import { agentUndoDiagnostics } from './diagnostics/agent-undo-diagnostics';
import {
	EXTERNAL_HISTORY_EVENT_META,
	EXTERNAL_HISTORY_OUTCOME_META,
	EXTERNAL_HISTORY_PROMOTION_META,
} from './external-history-event';
import type {
	ExternalHistoryOutcomeMeta,
	ExternalHistoryPartition,
	ExternalHistoryPromotionMeta,
	ExternalHistoryTransactionMeta,
	UnconfirmedRunRejection,
} from './external-history-event';
import type { HistoryEventMeta } from './history-event';
import { HISTORY_EVENT_META } from './history-event';
import { historyKey } from './historyKey';
import { HistoryState } from './historyState';
import { redo } from './redo';
import type { HistoryOptions } from './types';
import { undo } from './undo';
import { createTransformFromSteps } from './utils/createTransformFromSteps';
import { InvertableStep } from './utils/InvertableStep';
import { mapInvertableSteps } from './utils/mapInvertableSteps';
import { mustPreserveItems } from './utils/mustPreserveItems';
import { stepMapMovesPositions } from './utils/stepMapMovesPositions';
import { transactionNumbers } from './utils/transactionNumbers';

/// Returns a plugin that enables the undo history for an editor. The
/// plugin will track undo and redo stacks, which can be used with the
/// [`undo`](#history.undo) and [`redo`](#history.redo) commands.
///
/// You can set an `"addToHistory"` [metadata
/// property](#state.Transaction.setMeta) of `false` on a transaction
/// to prevent it from being rolled back by undo.
export function history(config: HistoryOptions = {}): Plugin {
	config = { depth: config.depth || 100, newGroupDelay: config.newGroupDelay || 500 };

	return new Plugin({
		key: historyKey,

		state: {
			init() {
				return new HistoryState(Branch.empty, Branch.empty, null, 0, -1);
			},
			apply(tr, hist, state) {
				return applyTransaction(hist, state, tr, config as Required<HistoryOptions>);
			},
		},

		config,

		props: {
			handleDOMEvents: {
				beforeinput(view, e: Event) {
					const inputType = (e as InputEvent).inputType;
					const command =
						// To match existing behaviour of prosemirror-history
						// eslint-disable-next-line eqeqeq
						inputType == 'historyUndo' ? undo : inputType == 'historyRedo' ? redo : null;
					if (!command || !view.editable) {
						return false;
					}
					e.preventDefault();
					return command(view.state, view.dispatch);
				},
			},
		},
	});
}

// Record a transformation in undo history.
function applyTransaction(
	history: HistoryState,
	state: EditorState,
	tr: Transaction,
	options: Required<HistoryOptions>,
) {
	const historyTr = tr.getMeta(historyKey);
	let rebased;
	if (historyTr) {
		return historyTr.historyState;
	}

	/**
	 * ===
	 * FORK ADDITION START
	 * A blocked external undo or redo dispatches a step-free transaction carrying nothing but its
	 * outcome. It moved no event between branches. The one change it makes is to drop an event that
	 * can never be applied (`eventDiscarded`), so the stack does not stay blocked behind it.
	 *
	 * With no history slice open, `if (tr.steps.length == 0) return history` further down already
	 * leaves the state alone otherwise. The history-slice branch runs before it, though, and
	 * rebuilds the state whether or not the transaction changed anything; returning the same object
	 * here keeps both branches referentially identical for an outcome that discards nothing.
	 * FORK ADDITION END
	 * ===
	 */
	const outcomeMeta: ExternalHistoryOutcomeMeta | undefined = tr.getMeta(
		EXTERNAL_HISTORY_OUTCOME_META,
	);
	if (tr.steps.length === 0 && outcomeMeta) {
		if (outcomeMeta.outcome === 'blocked' && outcomeMeta.eventDiscarded) {
			// The refused event can never be applied, and leaving it on top would refuse every later
			// undo as well. Drop it, keeping its maps, so the next undo reaches the event beneath.
			const redoing = outcomeMeta.operation === 'redo';
			const discarded = (redoing ? history.undone : history.done).discardExternalEvent();
			if (discarded) {
				return new HistoryState(
					redoing ? history.done : discarded,
					redoing ? discarded : history.undone,
					history.prevRanges,
					history.prevTime,
					history.prevComposition,
					history.historySliceActive,
					history.trackedSteps,
					history.selectionBookmark,
					history.historySliceMetadata,
				);
			}
		}
		return history;
	}

	/**
	 * ===
	 * FORK ADDITION START
	 * Promote external (backend agent) batches into ordinary undoable history events.
	 *
	 * This runs before the history-slice branches, the zero-step return, and every ordinary
	 * branch, because an agent receive arrives with `addToHistory: false` and `isRemote: true` and
	 * would otherwise be flattened through `addMaps`.
	 *
	 * Running first also pre-empts the `closeHistory`, `startHistorySlice` and `endHistorySlice`
	 * branches for a transaction that carries both external metadata and one of those metas. None
	 * of those combinations is producible by `buildExternalHistoryMeta`, which only runs on
	 * collaboration receives, and the `closeHistory` overlap is almost inert because promotion
	 * performs the same grouping reset — only `prevComposition = -1` is missed. The
	 * `endHistorySlice` overlap is the one that would actually hurt: promotion forwards
	 * `historySliceActive` unchanged and re-maps `trackedSteps` rather than flushing them, so the
	 * slice would silently never end and the steps it tracked would never become an event. Do not
	 * reorder this below the history-slice branch without re-checking that the rebased route stays
	 * gated on `historySliceActive`, since that gate is what stops a rebase from rewriting
	 * confirmed history mid-slice.
	 *
	 * There is deliberately no `fg()` read here, and no gate registered in `package.json`. Gating
	 * is structural: this branch only runs for a transaction carrying
	 * `EXTERNAL_HISTORY_EVENT_META`, and that metadata is only ever produced inside a
	 * `isExperimentEnabled('platform_editor_agent_be_review_undo_exp')` branch in `editor-plugin-collab-edit`. Absent
	 * the metadata, behaviour is identical to before. `prosemirror-history` is also consumed
	 * outside collaboration, so reading the gate here would be actively wrong.
	 */
	const externalEvent: ExternalHistoryTransactionMeta | undefined = tr.getMeta(
		EXTERNAL_HISTORY_EVENT_META,
	);
	const promotable = externalEvent
		? externalEvent.partitions.filter((partition) => partition.transactionIndexes.length > 0)
		: [];
	// A receive that lands after the slice has already tracked steps cannot be promoted yet. The
	// slice's steps end up on top of the promoted item in `done`, but the item's inverse is framed
	// against a document that still contains them, so once the slice is undone the agent event's
	// undo applies at the wrong positions and silently does nothing. Fixing that means remapping the
	// items below a slice when it ends, which is outside promotion. Until then such a receive stays
	// map-only (exactly the pre-existing slice behaviour) rather than creating an event that can
	// never be undone. A slice with no tracked steps yet is safe: its later steps land above the
	// agent item in the right frame.
	// Steps that cannot move content (the collab plugin's appended analytics step is one) are
	// tracked by the slice too, but they leave the frame untouched, so they do not count.
	const sliceHasTrackedSteps =
		history?.historySliceActive === true &&
		(history.trackedSteps ?? []).some((tracked) => stepMapMovesPositions(tracked.step.getMap()));
	if (externalEvent && promotable.length > 0 && tr.steps.length > 0) {
		if (!sliceHasTrackedSteps) {
			return promoteExternalEvent(history, state, tr, options, externalEvent, promotable);
		}
		if (agentUndoDiagnostics.isEnabled()) {
			promotable.forEach((partition) => {
				agentUndoDiagnostics.record(
					'batch-rejected',
					externalEvent.editorInstanceId,
					partition.invocationId,
					undefined,
					{
						gate: 'enabled-by-producer',
						batch: partition.batch,
						receive: externalEvent.receive,
						transactionIndexes: partition.transactionIndexes,
						activeHistorySlice: true,
						rejectionReason: 'history-slice-has-tracked-steps' as const,
					},
				);
			});
		}
	}

	// A rebased receive whose batch is not promotable (an unowned batch, for instance one that beat
	// its registration) still leaves `rebased` counting queue entries, not items. Rebuild the
	// unconfirmed run so later undos stay framed. An active slice keeps the ordinary path.
	if (
		externalEvent?.unconfirmedOrigins &&
		promotable.length === 0 &&
		tr.steps.length > 0 &&
		tr.getMeta('rebased') &&
		history.historySliceActive !== true
	) {
		const rebuilt = rebuildUnconfirmedRun(history, state, tr, options, externalEvent);
		if (rebuilt) {
			return rebuilt;
		}
	}

	const appended = tr.getMeta('appendedTransaction');
	// Appended fixes inherit the originating event ID so they undo together.
	const historyEvent: HistoryEventMeta | undefined =
		tr.getMeta(HISTORY_EVENT_META) ?? appended?.getMeta(HISTORY_EVENT_META);
	const shouldRecordHistoryEvent =
		historyEvent &&
		isExperimentEnabled('platform_editor_ai_suggestion_history_events') &&
		!tr.doc.eq(tr.before) &&
		tr.getMeta('addToHistory') !== false &&
		appended?.getMeta('addToHistory') !== false &&
		!appended?.getMeta(historyKey);

	/**
	 * If history slicing is active, we want to continue the current slice
	 */

	if (
		(tr.getMeta('startHistorySlice') === true || history?.historySliceActive) &&
		tr.getMeta('endHistorySlice') !== true
	) {
		const shouldIgnoreChange = tr.getMeta('isRemote');
		if (shouldIgnoreChange) {
			// For addToHistory=false transactions during a slice, we need to:
			// 1. Update the mapping for done/undone branches
			// 2. Map the existing steps
			// 3. Update the document to rebaseline
			const mappedRanges = history.prevRanges ? mapRanges(history.prevRanges, tr.mapping) : null;
			return new HistoryState(
				history.done.addMaps(tr.mapping.maps),
				history.undone.addMaps(tr.mapping.maps),
				mappedRanges,
				history.prevTime,
				history.prevComposition,
				true,
				mapInvertableSteps(history.trackedSteps, tr),
				history.selectionBookmark,
				history.historySliceMetadata,
			);
		}
		// Keep the event ID until the slice is recorded.
		const historySliceMetadata = shouldRecordHistoryEvent
			? historyEvent
			: history.historySliceMetadata;
		const startHistorySlice = tr.getMeta('startHistorySlice') === true;
		const newTrackedSteps = [
			...(history.trackedSteps || []),
			// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
			...tr.steps.map((s, idx) => new InvertableStep(s, s.invert(tr.docs[idx]))),
		];
		const mappedRanges = history.prevRanges ? mapRanges(history.prevRanges, tr.mapping) : null;
		return new HistoryState(
			history.done,
			startHistorySlice ? Branch.empty : history.undone,
			mappedRanges,
			history.prevTime,
			history.prevComposition,
			true,
			newTrackedSteps,
			startHistorySlice ? state.selection.getBookmark() : history.selectionBookmark,
			historySliceMetadata,
		);
	} else if (tr.getMeta('endHistorySlice') === true && history.historySliceActive) {
		const trackedSteps = history.historySliceActive ? history.trackedSteps || [] : [];
		// Create transform that represents the changes made during the slice
		// Use the original slice document as the base
		const transform = createTransformFromSteps(trackedSteps, tr.doc);
		const mappedRanges = history.prevRanges ? mapRanges(history.prevRanges, tr.mapping) : null;
		return new HistoryState(
			history.done
				.addMaps(tr.mapping.maps)
				.addTransform(
					transform,
					history.selectionBookmark,
					options,
					mustPreserveItems(state),
					history.historySliceMetadata,
				),
			history.undone.addMaps(tr.mapping.maps),
			mappedRanges,
			history.prevTime,
			history.prevComposition,
		);
	}

	/**
	 * FORK ADDITION END
	 * ===
	 */

	if (tr.getMeta(closeHistoryKey)) {
		history = new HistoryState(history.done, history.undone, null, 0, -1);
	}

	// To match existing behaviour of prosemirror-history
	// eslint-disable-next-line eqeqeq
	if (tr.steps.length == 0) {
		return history;
	} else if (appended && appended.getMeta(historyKey)) {
		if (appended.getMeta(historyKey).redo) {
			return new HistoryState(
				history.done.addTransform(
					tr,
					undefined,
					options,
					mustPreserveItems(state),
					undefined,
					false,
					// FORK ADDITION: numbers the transaction so a later receive can find its items.
					numberForCollab(state, tr),
				),
				history.undone,
				rangesFor(tr.mapping.maps),
				history.prevTime,
				history.prevComposition,
			);
		} else {
			return new HistoryState(
				history.done,
				history.undone.addTransform(
					tr,
					undefined,
					options,
					mustPreserveItems(state),
					undefined,
					false,
					// FORK ADDITION: numbers the transaction so a later receive can find its items.
					numberForCollab(state, tr),
				),
				null,
				history.prevTime,
				history.prevComposition,
			);
		}
	} else if (
		tr.getMeta('addToHistory') !== false &&
		!(appended && appended.getMeta('addToHistory') === false)
	) {
		// Group transforms that occur in quick succession into one event.
		const composition = tr.getMeta('composition');
		const newGroup =
			// To match existing behaviour of prosemirror-history
			// eslint-disable-next-line eqeqeq
			history.prevTime == 0 ||
			(!appended &&
				// To match existing behaviour of prosemirror-history
				// eslint-disable-next-line eqeqeq
				history.prevComposition != composition &&
				(history.prevTime < (tr.time || 0) - options.newGroupDelay ||
					// To match existing behaviour of prosemirror-history
					// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
					!isAdjacentTo(tr, history.prevRanges!)));
		const prevRanges = appended
			? // To match existing behaviour of prosemirror-history
				// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
				mapRanges(history.prevRanges!, tr.mapping)
			: rangesFor(tr.mapping.maps);
		return new HistoryState(
			history.done.addTransform(
				tr,
				newGroup ? state.selection.getBookmark() : undefined,
				options,
				mustPreserveItems(state),
				shouldRecordHistoryEvent ? historyEvent : undefined,
				shouldRecordHistoryEvent,
				// FORK ADDITION: numbers the transaction so a later receive can find its items.
				numberForCollab(state, tr),
			),
			Branch.empty,
			prevRanges,
			tr.time,
			// To match existing behaviour of prosemirror-history
			composition == null ? history.prevComposition : composition,
		);
		// To match existing behaviour of prosemirror-history
	} else if ((rebased = tr.getMeta('rebased'))) {
		// Used by the collab module to tell the history that some of its
		// content has been rebased.
		return new HistoryState(
			history.done.rebased(tr, rebased),
			history.undone.rebased(tr, rebased),
			// To match existing behaviour of prosemirror-history
			// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
			mapRanges(history.prevRanges!, tr.mapping),
			history.prevTime,
			history.prevComposition,
		);
	} else {
		// FORK ADDITION: a local change that is not undoable and moves no positions can still sit in
		// the collab queue. Remember it, so a rebased receive can leave it non-undoable in place.
		// Ungated on purpose: reading the experiment on every transaction costs more than this does.
		// Remove it with `platform_editor_agent_be_review_undo_exp` if that experiment is abandoned.
		if (mustPreserveItems(state) && !tr.mapping.maps.some((map) => stepMapMovesPositions(map))) {
			transactionNumbers.markPositionFree(tr);
		}
		return new HistoryState(
			history.done.addMaps(tr.mapping.maps),
			history.undone.addMaps(tr.mapping.maps),
			// To match existing behaviour of prosemirror-history
			// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
			mapRanges(history.prevRanges!, tr.mapping),
			history.prevTime,
			history.prevComposition,
		);
	}
}

/**
 * ===
 * FORK ADDITION START
 * Every promoted partition becomes its own undo event. A later batch of the same invocation is a
 * separate event too: one reconcile arrives as one receive, so a follow-up batch is rare, and
 * folding it into the previous event would need an adjacency state that every other history path
 * has to invalidate. `ExternalHistoryPartition.isFollowUp` measures how often that case occurs.
 */
function promoteExternalEvent(
	history: HistoryState,
	state: EditorState,
	tr: Transaction,
	options: Required<HistoryOptions>,
	meta: ExternalHistoryTransactionMeta,
	partitions: readonly ExternalHistoryPartition[],
): HistoryState {
	const selection = state.selection.getBookmark();
	const rebasedCount = tr.getMeta('rebased');
	// An active history slice breaks the correspondence between `rebasedCount` and the items of
	// `done`: in-slice steps are held in `trackedSteps` and add no items, while `prosemirror-collab`
	// still counts them as unconfirmed. Rebuilding would then rewrite items of confirmed history, so
	// a rebased receive during a slice takes the direct route instead.
	const sliceActive = history.historySliceActive === true;
	const rebasedRoute = Boolean(rebasedCount) && !sliceActive;

	let promotion: ExternalPromotionResult | undefined;
	let rejection: UnconfirmedRunRejection | undefined;
	if (rebasedRoute) {
		const rebuilt = rebaseUnconfirmedRun(history, tr, options, meta, partitions, selection);
		if ('rejected' in rebuilt) {
			rejection = rebuilt.rejected;
		} else {
			promotion = rebuilt;
		}
	} else {
		// Direct receive, or a rebased receive during a slice. Append one item per transform map,
		// which is the frame the slice's own `addMaps` path establishes for a remote receive, while
		// still attaching the inverse steps and metadata that make the owned run undoable.
		promotion = history.done.addDirectExternalEvents(
			tr,
			partitions,
			selection,
			meta.editorInstanceId,
			options,
		);
	}

	const nextHistory = new HistoryState(
		promotion
			? promotion.branch
			: // The unconfirmed run could not be found exactly. Record the receive as one plain event on
				// top, as the gate-off path does for the requester's receive, but always as its own event.
				history.done.addTransform(tr, selection, options, mustPreserveItems(state)),
		// A promotion changes the newest completed event, so it clears redo exactly as an ordinary
		// new history event does.
		Branch.empty,
		// Equivalent to the grouping effect of `closeHistory`: `prevTime == 0` forces `newGroup` on
		// the next human transaction, so immediate typing cannot join the agent's event.
		null,
		0,
		history.prevComposition,
		// An active history slice keeps running. Its tracked steps are mapped through the receive,
		// but the promotion neither joins nor ends the slice.
		history.historySliceActive,
		mapInvertableSteps(history.trackedSteps, tr),
		history.selectionBookmark,
		history.historySliceMetadata,
	);
	const outcome: ExternalHistoryPromotionMeta = {
		promotedEventCount: promotion ? promotion.events : 0,
		promotedItemCount: promotion ? promotion.promotedItems : 0,
		route: rebasedRoute ? 'rebased' : 'direct',
		activeHistorySlice: sliceActive,
		...(rejection ? { unconfirmedRunRejected: rejection } : {}),
	};
	tr.setMeta(EXTERNAL_HISTORY_PROMOTION_META, outcome);
	if (agentUndoDiagnostics.isEnabled()) {
		const historyCounts = {
			before: agentUndoDiagnostics.getHistoryCounts(history),
			after: agentUndoDiagnostics.getHistoryCounts(nextHistory),
		};
		partitions.forEach((partition, index) => {
			const promoted = promotion?.newEventPartitionIndexes.includes(index) === true;
			agentUndoDiagnostics.record(
				promoted ? 'batch-promoted' : 'batch-rejected',
				meta.editorInstanceId,
				partition.invocationId,
				undefined,
				{
					gate: 'enabled-by-producer',
					batch: partition.batch,
					receive: meta.receive,
					transactionIndexes: partition.transactionIndexes,
					route: outcome.route,
					activeHistorySlice: sliceActive,
					history: historyCounts,
					...(promoted ? {} : { rejectionReason: rejection ?? ('no-promotable-items' as const) }),
				},
			);
		});
	}
	return nextHistory;
}

/**
 * The one place that frames a rebased receive: it finds the unconfirmed run from the producer's
 * origins and rebuilds it above the remote steps, promoting `partitions` (none for a rebuild-only
 * receive). Promotion and the no-partition rebuild both go through it, so the two can't frame the
 * run differently. Each caller keeps its own fallback and diagnostics.
 *
 * Never flatten a rebased transaction through `addMaps`: that would double-count the inverted and
 * remapped local phases.
 */
function rebaseUnconfirmedRun(
	history: HistoryState,
	tr: Transaction,
	options: Required<HistoryOptions>,
	meta: ExternalHistoryTransactionMeta,
	partitions: readonly ExternalHistoryPartition[],
	selection: SelectionBookmark,
): ExternalPromotionResult | UnconfirmedRunRejected {
	const rebasedCount = tr.getMeta('rebased');
	const run = resolveUnconfirmedRun(meta, rebasedCount);
	if ('rejected' in run) {
		return run;
	}
	return history.done.rebaseWithExternalEvents(
		tr,
		rebasedCount,
		partitions,
		meta.remoteTransformRange,
		selection,
		meta.editorInstanceId,
		options,
		run,
	);
}

/**
 * The remote steps stay map-only and the unconfirmed run is rebuilt above them, so nothing new
 * becomes undoable. The state is the one promotion builds: `undone` is empty, and `prevTime` is 0 so
 * typing right after the receive starts its own event. When the run can't be found exactly this
 * returns undefined, and the receive takes the ordinary path, exactly as without the meta.
 */
function rebuildUnconfirmedRun(
	history: HistoryState,
	state: EditorState,
	tr: Transaction,
	options: Required<HistoryOptions>,
	meta: ExternalHistoryTransactionMeta,
): HistoryState | undefined {
	const rebuilt = rebaseUnconfirmedRun(
		history,
		tr,
		options,
		meta,
		[],
		state.selection.getBookmark(),
	);
	const outcome: ExternalHistoryPromotionMeta = {
		promotedEventCount: 0,
		promotedItemCount: 0,
		route: 'rebased',
		activeHistorySlice: false,
		...('rejected' in rebuilt ? { unconfirmedRunRejected: rebuilt.rejected } : {}),
	};
	tr.setMeta(EXTERNAL_HISTORY_PROMOTION_META, outcome);
	if ('rejected' in rebuilt) {
		if (agentUndoDiagnostics.isEnabled()) {
			// The producer already recorded one `batch-rejected` per invocation, so this one has none.
			agentUndoDiagnostics.record('batch-rejected', meta.editorInstanceId, undefined, undefined, {
				gate: 'enabled-by-producer',
				receive: meta.receive,
				route: 'rebased',
				activeHistorySlice: false,
				rejectionReason: rebuilt.rejected,
			});
		}
		return undefined;
	}
	const nextHistory = new HistoryState(
		rebuilt.branch,
		Branch.empty,
		null,
		0,
		history.prevComposition,
	);
	if (agentUndoDiagnostics.isEnabled()) {
		agentUndoDiagnostics.record(
			'unconfirmed-run-rebuilt',
			meta.editorInstanceId,
			undefined,
			undefined,
			{
				gate: 'enabled-by-producer',
				receive: meta.receive,
				route: 'rebased',
				history: {
					before: agentUndoDiagnostics.getHistoryCounts(history),
					after: agentUndoDiagnostics.getHistoryCounts(nextHistory),
				},
			},
		);
	}
	return nextHistory;
}

/**
 * Turns the producer's origins into one entry per queue entry. An entry is numbered when its origin
 * is an undoable local transaction, and position-free when it is a non-undoable change that moves
 * no positions. Any other origin (an undo or redo, a moved step, a `syncFromAnotherSource`
 * replace, a non-undoable change that moves positions) cannot be told apart from the items, so the
 * run is rejected.
 */
function resolveUnconfirmedRun(
	meta: ExternalHistoryTransactionMeta,
	rebasedCount: number,
):
	| { entries: UnconfirmedRunEntry[]; isUnsentStep: NonNullable<typeof meta.isUnsentStep> }
	| UnconfirmedRunRejected {
	const { unconfirmedOrigins, isUnsentStep } = meta;
	if (!unconfirmedOrigins || !isUnsentStep || unconfirmedOrigins.length !== rebasedCount) {
		return { rejected: 'origins-missing' };
	}
	const entries: UnconfirmedRunEntry[] = [];
	for (const origin of unconfirmedOrigins) {
		const number = transactionNumbers.get(origin);
		if (number !== undefined) {
			entries.push({ number });
		} else if (transactionNumbers.isPositionFree(origin)) {
			entries.push({});
		} else {
			return { rejected: 'origin-unknown' };
		}
	}
	return { entries, isUnsentStep };
}

/**
 * FORK ADDITION: only collab editors keep items one per step, so only they number transactions.
 * Everything else leaves no trace, which keeps a non-collab history exactly as upstream.
 *
 * Ungated on purpose: reading the experiment on every transaction costs more than numbering does,
 * and nothing reads a number without the receive meta. Remove it, `markPositionFree` and the item
 * stamps with `platform_editor_agent_be_review_undo_exp` if that experiment is abandoned.
 */
function numberForCollab(state: EditorState, tr: Transaction): number | undefined {
	// A receive is never a queue entry, even when it stays on the history path (`addToHistory: true`).
	if (tr.getMeta('isRemote') || tr.getMeta('rebased') !== undefined) {
		return undefined;
	}
	return mustPreserveItems(state) ? transactionNumbers.number(tr) : undefined;
}
/**
 * FORK ADDITION END
 * ===
 */

function isAdjacentTo(transform: Transform, prevRanges: readonly number[]) {
	if (!prevRanges) {
		return false;
	}
	if (!transform.docChanged) {
		return true;
	}
	let adjacent = false;
	// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
	transform.mapping.maps[0].forEach((start, end) => {
		for (let i = 0; i < prevRanges.length; i += 2) {
			// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
			if (start <= prevRanges[i + 1] && end >= prevRanges[i]) {
				adjacent = true;
			}
		}
	});
	return adjacent;
}

function rangesFor(maps: readonly StepMap[]) {
	const result: number[] = [];
	// To match existing behaviour of prosemirror-history
	// eslint-disable-next-line eqeqeq
	for (let i = maps.length - 1; i >= 0 && result.length == 0; i--) {
		// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
		maps[i].forEach((_from, _to, from, to) => result.push(from, to));
	}
	return result;
}

function mapRanges(ranges: readonly number[], mapping: Mapping) {
	if (!ranges) {
		return null;
	}
	const result: number[] = [];
	for (let i = 0; i < ranges.length; i += 2) {
		// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
		const from = mapping.map(ranges[i], 1),
			// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
			to = mapping.map(ranges[i + 1], -1);
		if (from <= to) {
			result.push(from, to);
		}
	}
	return result;
}
