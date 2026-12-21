import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';
import type { DocBuilder } from '@atlaskit/editor-common/types/doc-builder';
import { Fragment, Slice } from '@atlaskit/editor-prosemirror/model';
import type { EditorState, Transaction } from '@atlaskit/editor-prosemirror/state';
import {
	EditorState as PMEditorState,
	// oxlint-disable-next-line no-restricted-imports -- Existing raw ProseMirror plugin.
	Plugin,
} from '@atlaskit/editor-prosemirror/state';
import { ReplaceStep, StepMap, StepResult } from '@atlaskit/editor-prosemirror/transform';
import { Step } from '@atlaskit/editor-prosemirror/transform-override';
import { doc, p } from '@atlaskit/editor-test-helpers/doc-builder';
import { mockExpEnabled } from '@atlassian/experiment-test-utils/mock-exp-enabled';

import { closeHistory, history, redo, undo, undoDepth } from '../../src';
import { Branch } from '../../src/branch';
import { agentUndoDiagnostics } from '../../src/diagnostics/agent-undo-diagnostics';
import {
	EXTERNAL_HISTORY_EVENT_META,
	EXTERNAL_HISTORY_OUTCOME_META,
	EXTERNAL_HISTORY_PROMOTION_META,
} from '../../src/external-history-event';
import type {
	ExternalHistoryPromotionMeta,
	ExternalHistoryTransactionMeta,
} from '../../src/external-history-event';
import { HISTORY_EVENT_META } from '../../src/history-event';
import { historyKey } from '../../src/historyKey';
import type { HistoryState } from '../../src/historyState';
import { transactionNumbers } from '../../src/utils/transactionNumbers';

/**
 * A step that changes nothing and moves no positions, like the `BatchAttrsStep` that local-id appends
 * after Enter. It never merges with another step.
 */
class PositionFreeStep extends Step {
	apply(document: Parameters<Step['apply']>[0]) {
		return StepResult.ok(document);
	}
	getMap() {
		return StepMap.empty;
	}
	invert() {
		return this;
	}
	map() {
		return this;
	}
	toJSON() {
		return { stepType: 'test-position-free' };
	}
}

/** A position-free step the test treats as never sent, like an `AnalyticsStep`. */
class UnsentStep extends PositionFreeStep {}

const isUnsentStep = (step: Step) => step instanceof UnsentStep;

type Entry = { inverted: Step; origin: Transaction; step: Step };

const insertStep = (pos: number, text: string) =>
	new ReplaceStep(pos, pos, new Slice(Fragment.from(schema.text(text)), 0, 0));

function mkState(docBuilder: DocBuilder = doc(p()), options: { depth?: number } = {}) {
	return PMEditorState.create({
		schema,
		plugins: [history(options), new Plugin({ historyPreserveItems: true } as never)],
		doc: docBuilder(schema),
	});
}

function historyOf(state: EditorState): HistoryState {
	return historyKey.getState(state) as HistoryState;
}

function entriesOf(tr: Transaction): Entry[] {
	return tr.steps.map((step, index) => ({
		// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
		inverted: step.invert(tr.docs[index]),
		origin: tr,
		step,
	}));
}

/** What the collab plugin's `mergeUnconfirmedSteps` does to adjacent entries. */
function mergeEntries(entries: readonly Entry[]): Entry[] {
	return entries.reduce<Entry[]>((merged, entry) => {
		const last = merged[merged.length - 1];
		const step = last?.step.merge(entry.step);
		const inverted = last && entry.inverted.merge(last.inverted);
		if (last && step && inverted) {
			merged[merged.length - 1] = { inverted, origin: last.origin, step };
		} else {
			merged.push(entry);
		}
		return merged;
	}, []);
}

type Local = { entries: Entry[]; state: EditorState; tr: Transaction };

/** A local transaction inserting `text` at `pos`. */
function localInsert(state: EditorState, pos: number, text: string): Local {
	const tr = state.tr.step(insertStep(pos, text));
	return { entries: entriesOf(tr), state: state.apply(tr), tr };
}

/** A local transaction with one position-free step. */
function localStep(state: EditorState, step: Step, options: { addToHistory?: false } = {}): Local {
	const tr = state.tr.step(step);
	if (options.addToHistory === false) {
		tr.setMeta('addToHistory', false);
	}
	return { entries: entriesOf(tr), state: state.apply(tr), tr };
}

type Received = { queue: Entry[]; state: EditorState; tr: Transaction };

/**
 * A receive the way `prosemirror-collab` builds it: invert the queue, apply the remote steps, then
 * reapply what still maps, mirroring each reapplied step to the step it replaces.
 */
function receive(
	state: EditorState,
	queue: readonly Entry[],
	remote: readonly Step[],
	options: {
		meta?: Partial<ExternalHistoryTransactionMeta> | false;
		/** A step the rebase adds right after the reapplied entry `afterEntry`, with no mirror. */
		moved?: { afterEntry: number; step: Step };
		owned?: readonly number[];
		trailing?: readonly Step[];
	} = {},
): Received {
	const count = queue.length;
	const tr = state.tr;
	for (let i = count - 1; i >= 0; i--) {
		// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
		tr.step(queue[i].inverted);
	}
	remote.forEach((step) => tr.step(step));
	const reapplied: Entry[] = [];
	for (let i = 0, mapFrom = count; i < count; i++) {
		// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
		const mapped = queue[i].step.map(tr.mapping.slice(mapFrom));
		mapFrom--;
		if (mapped && !tr.maybeStep(mapped).failed) {
			// @ts-expect-error Internal ProseMirror types
			tr.mapping.setMirror(mapFrom, tr.steps.length - 1);
			reapplied.push({
				// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
				inverted: mapped.invert(tr.docs[tr.docs.length - 1]),
				// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
				origin: queue[i].origin,
				step: mapped,
			});
		}
		if (options.moved?.afterEntry === i) {
			tr.step(options.moved.step);
		}
	}
	(options.trailing ?? []).forEach((step) => tr.step(step));
	tr.setMeta('addToHistory', false);
	tr.setMeta('isRemote', true);
	tr.setMeta('rebased', count);
	if (options.meta !== false) {
		const owned = options.owned ?? remote.map((_step, index) => count + index);
		tr.setMeta(EXTERNAL_HISTORY_EVENT_META, {
			editorInstanceId: 'tab-1',
			isUnsentStep,
			partitions: [
				{
					batch: { fromVersion: 1, toVersion: 2 },
					invocationId: `inv-${state.doc.nodeSize}-${tr.steps.length}`,
					transactionIndexes: owned,
				},
			],
			rejections: [],
			remoteTransformRange: { from: count, to: count + remote.length },
			route: 'rebased',
			unconfirmedOrigins: queue.map((entry) => entry.origin),
			...options.meta,
		} satisfies ExternalHistoryTransactionMeta);
	}
	return { queue: reapplied, state: state.apply(tr), tr };
}

const outcome = (tr: Transaction): ExternalHistoryPromotionMeta | undefined =>
	tr.getMeta(EXTERNAL_HISTORY_PROMOTION_META);

function undoOnce(state: EditorState) {
	let next = state;
	undo(state, (tr) => (next = state.apply(tr)));
	return next;
}

/** The document after each undo, `count` times. */
function undoDocs(state: EditorState, count: number): string[] {
	const docs: string[] = [];
	for (let i = 0; i < count; i++) {
		state = undoOnce(state);
		docs.push(state.doc.textContent);
	}
	return docs;
}

function bookmarkCount(state: EditorState) {
	let count = 0;
	historyOf(state).done.items.forEach((item) => {
		if (item.selection) {
			count++;
		}
	});
	return count;
}

function expectEventCountMatchesBookmarks(state: EditorState) {
	expect(historyOf(state).done.eventCount).toBe(bookmarkCount(state));
}

function externalItems(state: EditorState) {
	let count = 0;
	historyOf(state).done.items.forEach((item) => {
		if (item.externalMetadata) {
			count++;
		}
	});
	return count;
}

function itemsWithStep(state: EditorState, kind: typeof Step) {
	let count = 0;
	historyOf(state).done.items.forEach((item) => {
		if (item.step instanceof kind) {
			count++;
		}
	});
	return count;
}

const expectPlainEvent = (received: Received, reason: string) => {
	expect(outcome(received.tr)).toMatchObject({
		promotedEventCount: 0,
		promotedItemCount: 0,
		route: 'rebased',
		unconfirmedRunRejected: reason,
	});
	// The receive is recorded as one plain event: nothing is promoted and redo is cleared.
	expect(externalItems(received.state)).toBe(0);
	expect(historyOf(received.state).undone.eventCount).toBe(0);
	expect(historyOf(received.state).prevTime).toBe(0);
	expectEventCountMatchesBookmarks(received.state);
};

const shapeOf = (branch: Branch) => {
	const items: unknown[] = [];
	branch.items.forEach((item) => {
		items.push({
			hasSelection: Boolean(item.selection),
			mirrorOffset: item.mirrorOffset,
			ranges: (item.map as unknown as { ranges: number[] }).ranges,
			step: item.step?.toJSON(),
		});
	});
	return { eventCount: branch.eventCount, items };
};

describe('unconfirmed run on the rebased route', () => {
	describe('finding the run', () => {
		it('promotes beneath every typed item when the queue merged them into one entry', () => {
			let state = mkState();
			const typed: Local[] = [];
			for (const [index, char] of ['U', 's', 'e', 'r'].entries()) {
				const local = localInsert(state, 1 + index, char);
				typed.push(local);
				state = local.state;
			}
			const queue = mergeEntries(typed.flatMap((local) => local.entries));
			expect(queue).toHaveLength(1);

			const received = receive(state, queue, [insertStep(1, 'Agent ')]);

			expect(received.state.doc.textContent).toBe('Agent User');
			expect(outcome(received.tr)).toMatchObject({ promotedEventCount: 1, route: 'rebased' });
			expect(outcome(received.tr)?.unconfirmedRunRejected).toBeUndefined();
			expect(undoDepth(received.state)).toBe(2);
			expectEventCountMatchesBookmarks(received.state);
			expect(undoDocs(received.state, 2)).toEqual(['Agent ', '']);
		});

		it('promotes beneath the typed items when the queue kept one entry per step', () => {
			let state = mkState();
			const typed: Local[] = [];
			for (const [index, char] of ['U', 's', 'e', 'r'].entries()) {
				const local = localInsert(state, 1 + index, char);
				typed.push(local);
				state = local.state;
			}
			const queue = typed.flatMap((local) => local.entries);

			const received = receive(state, queue, [insertStep(1, 'Agent ')]);

			expect(received.state.doc.textContent).toBe('Agent User');
			expect(undoDepth(received.state)).toBe(2);
			expectEventCountMatchesBookmarks(received.state);
			expect(undoDocs(received.state, 2)).toEqual(['Agent ', '']);
		});

		it('collapses several unconfirmed events into one', () => {
			let state = mkState();
			const one = localInsert(state, 1, 'one');
			state = one.state.apply(closeHistory(one.state.tr));
			const two = localInsert(state, 4, 'two');
			state = two.state;
			expect(undoDepth(state)).toBe(2);

			const received = receive(state, [...one.entries, ...two.entries], [insertStep(1, 'Agent ')]);

			expect(received.state.doc.textContent).toBe('Agent onetwo');
			expect(undoDepth(received.state)).toBe(2);
			expectEventCountMatchesBookmarks(received.state);
			expect(undoDocs(received.state, 2)).toEqual(['Agent ', '']);
		});

		it('splits an event at the confirmation point when the run starts inside it', () => {
			let state = mkState();
			const hello = localInsert(state, 1, 'Hello ');
			state = hello.state;
			// `Hello ` is confirmed, so only `world` stays in the queue. It joins the same event.
			const world = localInsert(state, 7, 'world');
			state = world.state;
			expect(undoDepth(state)).toBe(1);

			const received = receive(state, world.entries, [insertStep(1, 'Agent ')]);

			expect(received.state.doc.textContent).toBe('Agent Hello world');
			expect(undoDepth(received.state)).toBe(3);
			expectEventCountMatchesBookmarks(received.state);
			expect(undoDocs(received.state, 3)).toEqual(['Agent Hello ', 'Hello ', '']);
		});

		it('finds the right threshold on a second receive after partial confirmation', () => {
			let state = mkState();
			const first = localInsert(state, 1, 'a');
			state = first.state.apply(closeHistory(first.state.tr));
			const second = localInsert(state, 2, 'b');
			state = second.state;

			const one = receive(state, [...first.entries, ...second.entries], [insertStep(1, 'X')]);
			expect(one.state.doc.textContent).toBe('Xab');
			expect(one.queue).toHaveLength(2);

			// `a` is confirmed. Only the reapplied `b` is still in the queue.
			const two = receive(one.state, one.queue.slice(1), [insertStep(1, 'Y')]);

			expect(outcome(two.tr)?.unconfirmedRunRejected).toBeUndefined();
			expect(two.state.doc.textContent).toBe('YXab');
			expect(undoDocs(two.state, 4)).toEqual(['YXa', 'Xa', 'X', '']);
			expectEventCountMatchesBookmarks(two.state);
		});

		it('keeps stamps when the rebase drops the oldest entry', () => {
			let state = mkState(doc(p('zz')));
			const first = localInsert(state, 2, 'a');
			state = first.state.apply(closeHistory(first.state.tr));
			const second = localInsert(state, 4, 'b');
			state = second.state;

			// A remote change deletes the text around `a`, so only `b` survives the rebase.
			const one = receive(
				state,
				[...first.entries, ...second.entries],
				[insertStep(1, 'X'), new ReplaceStep(2, 4, Slice.empty)],
				{ owned: [2] },
			);
			expect(one.queue.map((entry) => entry.origin)).toEqual([second.tr]);

			const two = receive(one.state, one.queue, [insertStep(1, 'Y')]);

			expect(outcome(two.tr)?.unconfirmedRunRejected).toBeUndefined();
			expectEventCountMatchesBookmarks(two.state);
		});

		it('leaves no item behind when the rebase drops every unconfirmed step', () => {
			let state = mkState(doc(p('zz')));
			const typed = localInsert(state, 2, 'abc');
			state = typed.state;
			expect(undoDepth(state)).toBe(1);

			const received = receive(
				state,
				typed.entries,
				[insertStep(1, 'X'), new ReplaceStep(2, 4, Slice.empty)],
				{ owned: [1] },
			);

			expect(received.queue).toHaveLength(0);
			expect(received.state.doc.textContent).toBe('X');
			expect(undoDepth(received.state)).toBe(1);
			expectEventCountMatchesBookmarks(received.state);
			expect(undoDocs(received.state, 1)).toEqual(['']);
		});

		it('is not stopped by a position-free item a previous receive left on top', () => {
			let state = mkState();
			const typed = localInsert(state, 1, 'User');
			state = typed.state;

			const one = receive(state, typed.entries, [insertStep(1, 'A1 ')], {
				trailing: [new PositionFreeStep()],
			});
			const two = receive(one.state, one.queue, [insertStep(1, 'A2 ')]);

			expect(outcome(two.tr)?.unconfirmedRunRejected).toBeUndefined();
			expect(two.state.doc.textContent).toBe('A2 A1 User');
			expect(undoDocs(two.state, 3)).toEqual(['A2 A1 ', 'A1 ', '']);
			expectEventCountMatchesBookmarks(two.state);
		});
	});

	describe('items that are not part of the queue', () => {
		it('carries an unsent item into the rebuilt event without a bookmark', () => {
			let state = mkState();
			const base = localInsert(state, 1, 'base');
			state = base.state.apply(closeHistory(base.state.tr));
			// An unsent step is part of the same transaction, as the collab plugin appends an analytics step.
			const aTr = state.tr.step(insertStep(5, 'a')).step(new UnsentStep());
			state = state.apply(aTr);
			const aEntries = entriesOf(aTr).filter((entry) => !isUnsentStep(entry.step));
			const b = localInsert(state, 6, 'b');
			state = b.state;
			expect(undoDepth(state)).toBe(2);

			// The unsent step never reaches the queue, and `a` and `b` merge.
			const queue = mergeEntries([...aEntries, ...b.entries]);
			const received = receive(state, queue, [insertStep(1, 'Agent ')]);

			expect(outcome(received.tr)?.unconfirmedRunRejected).toBeUndefined();
			expect(itemsWithStep(received.state, UnsentStep)).toBe(1);
			expectEventCountMatchesBookmarks(received.state);
			expect(undoDepth(received.state)).toBe(3);
			// One undo reverts the whole run, and the next ones reach the agent and the base event.
			expect(undoDocs(received.state, 3)).toEqual(['Agent base', 'base', '']);
		});

		it('keeps a non-undoable position-free change non-undoable', () => {
			let state = mkState();
			const a = localInsert(state, 1, 'a');
			state = a.state;
			const free = localStep(state, new PositionFreeStep(), { addToHistory: false });
			state = free.state;
			const b = localInsert(state, 2, 'b');
			state = b.state;

			const received = receive(
				state,
				[...a.entries, ...free.entries, ...b.entries],
				[insertStep(1, 'Agent ')],
			);

			expect(outcome(received.tr)?.unconfirmedRunRejected).toBeUndefined();
			expect(outcome(received.tr)).toMatchObject({ promotedEventCount: 1 });
			// The change stays where it was, as a map-only item that no undo can revert.
			expect(itemsWithStep(received.state, PositionFreeStep)).toBe(0);
			expectEventCountMatchesBookmarks(received.state);
			expect(undoDocs(received.state, 2)).toEqual(['Agent ', '']);
		});

		it('promotes with an empty run when every entry is position-free', () => {
			let state = mkState(doc(p('base')));
			const free = localStep(state, new PositionFreeStep(), { addToHistory: false });
			state = free.state;

			const received = receive(state, free.entries, [insertStep(1, 'Agent ')]);

			expect(outcome(received.tr)).toMatchObject({ promotedEventCount: 1 });
			expect(outcome(received.tr)?.unconfirmedRunRejected).toBeUndefined();
			expectEventCountMatchesBookmarks(received.state);
			expect(undoDocs(received.state, 1)).toEqual(['base']);
		});

		it('promotes typing, Enter with the appended local id, then more typing as one run', () => {
			let state = mkState();
			const one = localInsert(state, 1, 'one');
			state = one.state;
			const enter = state.tr.step(
				new ReplaceStep(
					4,
					4,
					new Slice(
						Fragment.from([schema.nodes.paragraph.create(), schema.nodes.paragraph.create()]),
						1,
						1,
					),
				),
			);
			state = state.apply(enter);
			// local-id appends a non-undoable change that moves no positions.
			const localId = localStep(state, new PositionFreeStep(), { addToHistory: false });
			state = localId.state;
			const two = localInsert(state, 6, 'two');
			state = two.state;

			const received = receive(
				state,
				mergeEntries([...one.entries, ...entriesOf(enter), ...localId.entries, ...two.entries]),
				[insertStep(1, 'Agent ')],
			);

			expect(outcome(received.tr)?.unconfirmedRunRejected).toBeUndefined();
			expect(outcome(received.tr)).toMatchObject({ promotedEventCount: 1 });
			expectEventCountMatchesBookmarks(received.state);
			expect(undoDocs(received.state, 2)).toEqual(['Agent ', '']);
		});
	});

	describe('rejecting the run', () => {
		it('rejects without origins as origins-missing', () => {
			let state = mkState();
			const typed = localInsert(state, 1, 'User');
			state = typed.state;

			const received = receive(state, typed.entries, [insertStep(1, 'Agent ')], {
				meta: { unconfirmedOrigins: undefined },
			});

			expectPlainEvent(received, 'origins-missing');
		});

		it('rejects origins of the wrong length as origins-missing', () => {
			let state = mkState();
			const typed = localInsert(state, 1, 'User');
			state = typed.state;

			const received = receive(state, typed.entries, [insertStep(1, 'Agent ')], {
				meta: { unconfirmedOrigins: [] },
			});

			expectPlainEvent(received, 'origins-missing');
		});

		it('rejects a non-undoable change that moves positions as origin-unknown', () => {
			let state = mkState();
			const typed = localInsert(state, 1, 'abc');
			state = typed.state;
			const moving = state.tr.step(insertStep(4, 'M')).setMeta('addToHistory', false);
			state = state.apply(moving);

			const received = receive(
				state,
				[...typed.entries, ...entriesOf(moving)],
				[insertStep(1, 'Agent ')],
			);

			expectPlainEvent(received, 'origin-unknown');
		});

		it('rejects an undo in the window as origin-unknown', () => {
			let state = mkState();
			const typed = localInsert(state, 1, 'abc');
			state = typed.state;
			let undone: Transaction | undefined;
			undo(state, (tr) => {
				undone = tr;
				state = state.apply(tr);
			});
			expect(state.doc.textContent).toBe('');

			const received = receive(
				state,
				[...typed.entries, ...entriesOf(undone as Transaction)],
				[insertStep(1, 'Agent ')],
			);

			expectPlainEvent(received, 'origin-unknown');
		});

		it('rejects when a collaborator rebase rewrote the items as run-interrupted', () => {
			let state = mkState();
			const typed = localInsert(state, 1, 'User');
			state = typed.state;

			// A collaborator's step lands first. It is an ordinary rebase, so history rebuilds the items
			// without stamps.
			const peer = receive(state, typed.entries, [insertStep(1, 'Peer ')], { meta: false });
			expect(peer.state.doc.textContent).toBe('Peer User');

			const agent = receive(peer.state, peer.queue, [insertStep(1, 'Agent ')]);

			expectPlainEvent(agent, 'run-interrupted');
		});

		it('rejects when no item belongs to the oldest transaction as run-interrupted', () => {
			// A transaction numbered before everything on this branch, whose items are not here.
			const ghost = localInsert(mkState(), 1, 'g');
			let state = mkState();
			const typed = localInsert(state, 1, 'User');
			state = typed.state;

			const received = receive(state, ghost.entries, [insertStep(1, 'Agent ')], {
				meta: { unconfirmedOrigins: [ghost.tr] },
			});

			expectPlainEvent(received, 'run-interrupted');
		});

		it('rejects fewer sent items than numbered entries as run-shorter-than-queue', () => {
			let state = mkState();
			const typed = localInsert(state, 1, 'a');
			state = typed.state;
			const unsent = localStep(state, new UnsentStep());
			state = unsent.state;

			// The queue claims an entry for a step that history knows is never sent.
			const received = receive(
				state,
				[...typed.entries, ...unsent.entries],
				[insertStep(1, 'Agent ')],
			);

			expectPlainEvent(received, 'run-shorter-than-queue');
		});
	});

	describe('numbering', () => {
		it('numbers an undoable transaction only in a collab editor, and only once', () => {
			const collab = mkState();
			const local = localInsert(collab, 1, 'a');
			const number = transactionNumbers.get(local.tr);
			expect(number).toBeGreaterThan(0);
			// Applying the same transaction again keeps its first number.
			collab.apply(local.tr);
			expect(transactionNumbers.get(local.tr)).toBe(number);

			const plain = PMEditorState.create({ schema, plugins: [history()], doc: doc(p())(schema) });
			const plainTr = plain.tr.step(insertStep(1, 'a'));
			plain.apply(plainTr);
			expect(transactionNumbers.get(plainTr)).toBeUndefined();
		});

		it('does not number a transaction that is not undoable', () => {
			const state = mkState();
			const free = localStep(state, new PositionFreeStep(), { addToHistory: false });
			expect(transactionNumbers.get(free.tr)).toBeUndefined();
		});

		it('does not number a receive that stays on the history path', () => {
			const state = mkState();
			const direct = state.tr.step(insertStep(1, 'a')).setMeta('isRemote', true);
			state.apply(direct);
			const rebased = state.tr.step(insertStep(1, 'b')).setMeta('rebased', 0);
			state.apply(rebased);

			expect(transactionNumbers.get(direct)).toBeUndefined();
			expect(transactionNumbers.get(rebased)).toBeUndefined();
		});

		it('rejects the next owned receive when a requester receive was recorded between', () => {
			let state = mkState();
			const typed = localInsert(state, 1, 'User');
			state = typed.state;
			// The requester's own receive, kept on the user-level check with `addToHistory: true`.
			const first = receive(state, typed.entries, [insertStep(1, 'Peer ')], { meta: false });
			first.tr.setMeta('addToHistory', true);
			const kept = state.apply(first.tr);

			const second = receive(kept, first.queue, [insertStep(1, 'Agent ')]);

			expect(outcome(second.tr)).toMatchObject({ unconfirmedRunRejected: 'run-interrupted' });
		});

		it('does not number a syncFromAnotherSource replace, so a later owned receive rejects', () => {
			let state = mkState(doc(p('base')));
			const typed = localInsert(state, 5, 'User');
			state = typed.state;
			// `syncFromAnotherSource` replaces what it syncs and reapplies the queue in the same
			// transaction, so every new queue entry has the sync as its origin.
			const sync = state.tr.replaceWith(1, 5, schema.text('synced'));
			// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
			const reapplied = typed.entries[0].step.map(sync.mapping);
			expect(reapplied).not.toBeNull();
			const docBeforeReapply = sync.doc;
			sync.step(reapplied as Step).setMeta('addToHistory', false);
			state = state.apply(sync);

			expect(transactionNumbers.get(sync)).toBeUndefined();
			expect(transactionNumbers.isPositionFree(sync)).toBe(false);

			const received = receive(
				state,
				[
					{
						inverted: (reapplied as Step).invert(docBeforeReapply),
						origin: sync,
						step: reapplied as Step,
					},
				],
				[insertStep(1, 'Agent ')],
			);

			expectPlainEvent(received, 'origin-unknown');
		});

		it('records a moved step as an unstamped map-only item between the rebuilt items', () => {
			let state = mkState();
			const a = localInsert(state, 1, 'a');
			state = a.state.apply(closeHistory(a.state.tr));
			const b = localInsert(state, 2, 'b');
			state = b.state;

			// The rebase adds a moved step after `a`. It has no mirror, so it has no queue entry.
			const received = receive(state, [...a.entries, ...b.entries], [insertStep(1, 'Agent ')], {
				moved: { afterEntry: 0, step: insertStep(1, 'M') },
			});

			expect(outcome(received.tr)?.unconfirmedRunRejected).toBeUndefined();
			expect(received.state.doc.textContent).toBe('MAgent ab');
			expectEventCountMatchesBookmarks(received.state);
			// Entries follow the mirrors, not the order: `b` is rebuilt above the moved step.
			const { items } = historyOf(received.state).done;
			expect(items.get(items.length - 1).step).toBeDefined();
			expect(items.get(items.length - 2).step).toBeUndefined();
			// One undo reverts the whole run and leaves the moved step in the document.
			expect(undoDocs(received.state, 2)).toEqual(['MAgent ', 'M']);
		});

		it('rejects a later owned receive when a moved step is in the queue', () => {
			let state = mkState();
			const typed = localInsert(state, 1, 'a');
			state = typed.state;
			const one = receive(state, typed.entries, [insertStep(1, 'A1 ')], {
				moved: { afterEntry: 0, step: insertStep(1, 'M') },
			});

			// The moved step joins the queue with the first receive as its origin.
			const movedEntry: Entry = {
				inverted: insertStep(1, 'M').invert(one.state.doc),
				origin: one.tr,
				step: insertStep(1, 'M'),
			};
			const two = receive(one.state, [...one.queue, movedEntry], [insertStep(1, 'A2 ')]);

			// The first receive's agent event stays. This one is recorded as a plain event.
			expect(outcome(two.tr)).toMatchObject({
				promotedEventCount: 0,
				unconfirmedRunRejected: 'origin-unknown',
			});
		});

		describe('trimming and compressing below the run', () => {
			it('promotes after depth trimming dropped older events', () => {
				let state = mkState(doc(p()), { depth: 1 });
				const closedEvents = 30;
				for (let i = 0; i < closedEvents; i++) {
					const local = localInsert(state, state.doc.content.size - 1, 'x');
					state = local.state.apply(closeHistory(local.state.tr));
				}
				// Trimming ran: addTransform cuts once the overflow passes `DEPTH_OVERFLOW`.
				expect(undoDepth(state)).toBeLessThan(closedEvents);
				const typed = localInsert(state, state.doc.content.size - 1, 'RUN');
				state = typed.state;
				const depth = undoDepth(state);

				// The run is one event before and after, so each receive adds exactly the agent's event.
				const one = receive(state, typed.entries, [insertStep(1, 'A1 ')]);
				expect(outcome(one.tr)).toMatchObject({ promotedEventCount: 1 });
				expect(outcome(one.tr)?.unconfirmedRunRejected).toBeUndefined();
				expect(undoDepth(one.state)).toBe(depth + 1);

				const two = receive(one.state, one.queue, [insertStep(1, 'A2 ')]);
				expect(outcome(two.tr)).toMatchObject({ promotedEventCount: 1 });
				expect(outcome(two.tr)?.unconfirmedRunRejected).toBeUndefined();
				expect(undoDepth(two.state)).toBe(depth + 2);
				expect(undoDocs(two.state, 3).slice(0, 2)).toEqual([
					`A2 A1 ${'x'.repeat(closedEvents)}`,
					`A1 ${'x'.repeat(closedEvents)}`,
				]);
			});

			it('promotes after compress ran on a branch with many map-only items below the run', () => {
				let state = mkState(doc(p('base')));
				// `addMaps` only records items once the branch has an event.
				const base = localInsert(state, 5, 'x');
				state = base.state;
				// More than `max_empty_items` (500) map-only items below the run.
				for (let i = 0; i < 510; i++) {
					state = state.apply(state.tr.step(insertStep(1, 'y')).setMeta('addToHistory', false));
				}
				const typed = localInsert(state, 1, 'RUN');
				state = typed.state;

				const compress = jest.spyOn(Branch.prototype, 'compress');
				try {
					const one = receive(state, typed.entries, [insertStep(1, 'A1 ')]);
					expect(compress).toHaveBeenCalled();
					expect(outcome(one.tr)).toMatchObject({ promotedEventCount: 1 });
					expect(outcome(one.tr)?.unconfirmedRunRejected).toBeUndefined();
					expectEventCountMatchesBookmarks(one.state);

					// The items above the run kept their stamps through compress, so this one still frames it.
					const two = receive(one.state, one.queue, [insertStep(1, 'A2 ')]);
					expect(outcome(two.tr)).toMatchObject({ promotedEventCount: 1 });
					expect(outcome(two.tr)?.unconfirmedRunRejected).toBeUndefined();
					expectEventCountMatchesBookmarks(two.state);
					expect(two.state.doc.textContent.startsWith('A2 A1 RUN')).toBe(true);
				} finally {
					compress.mockRestore();
				}
			});
		});

		// The queues below are simplified to reach the walk: a real queue would also hold the undo,
		// redo or in-slice origin, which rejects earlier as `origin-unknown`.
		it('rejects as run-interrupted when an addToHistory:false replace merged into a typing entry', () => {
			let state = mkState(doc(p('abc')));
			const typed = localInsert(state, 4, 'x');
			state = typed.state;
			// A replace that moves positions but is not undoable, directly after the typing.
			const replace = state.tr
				.step(new ReplaceStep(5, 5, new Slice(Fragment.from(schema.text('y')), 0, 0)))
				.setMeta('addToHistory', false);
			state = state.apply(replace);

			// Collab merges the adjacent inserts into one entry whose origin is the typing.
			const queue = mergeEntries([...typed.entries, ...entriesOf(replace)]);
			expect(queue).toHaveLength(1);
			const received = receive(state, queue, [insertStep(1, 'Agent ')]);

			expectPlainEvent(received, 'run-interrupted');
		});

		it('rejects as run-interrupted after a redo stamped nothing in the window', () => {
			let state = mkState();
			const typed = localInsert(state, 1, 'abc');
			state = typed.state;
			state = undoOnce(state);
			// Redo rebuilds the items without a stamp.
			let redone = false;
			redo(state, (tr: Transaction) => {
				redone = true;
				state = state.apply(tr);
			});
			expect(redone).toBe(true);
			expect(state.doc.textContent).toBe('abc');

			const received = receive(state, typed.entries, [insertStep(1, 'Agent ')]);

			expectPlainEvent(received, 'run-interrupted');
		});

		it('rejects as run-interrupted when a history slice ended after the typing', () => {
			let state = mkState();
			const typed = localInsert(state, 1, 'abc');
			state = typed.state;
			state = state.apply(state.tr.setMeta('startHistorySlice', true));
			state = state.apply(state.tr.step(insertStep(4, 'S')));
			state = state.apply(state.tr.setMeta('endHistorySlice', true));

			const received = receive(state, typed.entries, [insertStep(1, 'Agent ')]);

			expectPlainEvent(received, 'run-interrupted');
		});

		it('rejects as run-interrupted when a discarded external event left map-only items in the run', () => {
			let state = mkState();
			const typed = localInsert(state, 1, 'abc');
			state = typed.state;
			// A direct receive puts an external event on top of the still unconfirmed typing.
			const direct = receive(state, [], [insertStep(4, 'Agent')]);
			state = direct.state;
			expect(externalItems(state)).toBeGreaterThan(0);
			state = state.apply(
				state.tr.setMeta(EXTERNAL_HISTORY_OUTCOME_META, {
					eventDiscarded: true,
					operation: 'undo',
					outcome: 'blocked',
				}),
			);
			expect(externalItems(state)).toBe(0);

			const second = receive(state, typed.entries, [insertStep(1, 'A2 ')]);

			expectPlainEvent(second, 'run-interrupted');
		});

		it('rejects as run-interrupted when an AI-suggestion event sits in the run', () => {
			mockExpEnabled('platform_editor_ai_suggestion_history_events');
			let state = mkState();
			const typed = localInsert(state, 1, 'abc');
			state = typed.state;
			const suggestion = state.tr
				.step(insertStep(4, 'AI'))
				.setMeta(HISTORY_EVENT_META, { editorInstanceId: 'tab-1', invocationId: 'ai-1' });
			state = state.apply(suggestion);
			// A suggestion transaction is numbered, so only its external metadata stops the walk.
			expect(transactionNumbers.get(suggestion)).toBeDefined();
			expect(externalItems(state)).toBeGreaterThan(0);

			const received = receive(
				state,
				[...typed.entries, ...entriesOf(suggestion)],
				[insertStep(1, 'Agent ')],
			);

			expect(outcome(received.tr)).toMatchObject({
				promotedEventCount: 0,
				unconfirmedRunRejected: 'run-interrupted',
			});
			// The suggestion's own event stays what it was.
			expect(externalItems(received.state)).toBe(externalItems(state));
		});

		describe('without the receive meta', () => {
			function runScenario() {
				let state = mkState(doc(p('base')));
				const typed = localInsert(state, 5, 'abc');
				state = typed.state;
				const replace = state.tr
					.step(new ReplaceStep(8, 8, new Slice(Fragment.from(schema.text('y')), 0, 0)))
					.setMeta('addToHistory', false);
				state = state.apply(replace);
				const free = localStep(state, new PositionFreeStep(), { addToHistory: false });
				state = free.state;
				state = receive(
					state,
					[...typed.entries, ...entriesOf(replace), ...free.entries],
					[insertStep(1, 'R')],
					{ meta: false },
				).state;
				state = undoOnce(state);
				redo(state, (tr: Transaction) => (state = state.apply(tr)));
				const { done, undone } = historyOf(state);
				return { done: shapeOf(done), text: state.doc.textContent, undone: shapeOf(undone) };
			}

			it('leaves the branch items as they are without numbering and stamping', () => {
				const withBookkeeping = runScenario();

				const number = jest
					.spyOn(transactionNumbers, 'number')
					.mockImplementation(() => undefined as never);
				const markPositionFree = jest
					.spyOn(transactionNumbers, 'markPositionFree')
					.mockImplementation(() => {});
				try {
					expect(runScenario()).toEqual(withBookkeeping);
					expect(number).toHaveBeenCalled();
					expect(markPositionFree).toHaveBeenCalled();
				} finally {
					number.mockRestore();
					markPositionFree.mockRestore();
				}
			});

			it('returns the same history state for step-free and outcome-only transactions', () => {
				const state = mkState();
				const typed = localInsert(state, 1, 'abc');
				const before = historyOf(typed.state);

				const stepFree = typed.state.apply(typed.state.tr);
				const outcomeOnly = typed.state.apply(
					typed.state.tr.setMeta(EXTERNAL_HISTORY_OUTCOME_META, {
						operation: 'undo',
						outcome: 'blocked',
					}),
				);

				expect(historyOf(stepFree)).toBe(before);
				expect(historyOf(outcomeOnly)).toBe(before);
			});

			it('returns the same history state for an outcome-only transaction inside a slice', () => {
				const typed = localInsert(mkState(), 1, 'abc');
				const inSlice = typed.state.apply(typed.state.tr.setMeta('startHistorySlice', true));
				const before = historyOf(inSlice);

				const outcomeOnly = inSlice.apply(
					inSlice.tr.setMeta(EXTERNAL_HISTORY_OUTCOME_META, {
						operation: 'undo',
						outcome: 'blocked',
					}),
				);
				const stepFree = inSlice.tr;
				inSlice.apply(stepFree);

				expect(historyOf(outcomeOnly)).toBe(before);
				expect(transactionNumbers.get(stepFree)).toBeUndefined();
			});
		});
	});

	describe('a rebased receive with no promotable batch', () => {
		// An unowned batch, for instance one that beat its registration, carries origins and no partition.
		const noBatch = { partitions: [] } as const;

		beforeEach(() => {
			window.__EDITOR_AGENT_UNDO_DEBUG__ = true;
		});
		afterEach(() => {
			agentUndoDiagnostics.clear();
			delete window.__EDITOR_AGENT_UNDO_DEBUG__;
		});

		const stagesOf = (stage: string) =>
			agentUndoDiagnostics.exportArtifact().events.filter((event) => event.stage === stage);

		it('rebuilds the run above map-only remote items, so undo reverts the typing and never throws', () => {
			let state = mkState();
			const typed = localInsert(state, 1, 'User');
			state = typed.state;

			const receiveContext = {
				producerRoute: 'rebased',
				rawStepCount: 2,
				remoteStepCount: 1,
				selectedStepCount: 0,
			} as const;
			const before = agentUndoDiagnostics.getHistoryCounts(historyOf(state));
			const received = receive(state, typed.entries, [insertStep(1, 'Agent ')], {
				meta: { ...noBatch, receive: receiveContext },
			});

			expect(received.state.doc.textContent).toBe('Agent User');
			expect(outcome(received.tr)).toMatchObject({
				promotedEventCount: 0,
				promotedItemCount: 0,
				route: 'rebased',
			});
			expect(outcome(received.tr)?.unconfirmedRunRejected).toBeUndefined();
			expect(externalItems(received.state)).toBe(0);
			expect(undoDepth(received.state)).toBe(1);
			expectEventCountMatchesBookmarks(received.state);
			// The remote steps are never undoable, and a second undo does nothing instead of throwing.
			expect(undoDocs(received.state, 2)).toEqual(['Agent ', 'Agent ']);

			const rebuilt = stagesOf('unconfirmed-run-rebuilt');
			expect(rebuilt).toHaveLength(1);
			// The typing stays one event. The map-only remote item adds one item and no event.
			expect(rebuilt[0]).toMatchObject({
				route: 'rebased',
				receive: receiveContext,
				history: {
					before,
					after: { ...before, doneItems: before.doneItems + 1 },
				},
			});
			// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
			expect(rebuilt[0].invocationAlias).toBeUndefined();
			expect(stagesOf('batch-rejected')).toHaveLength(0);
		});

		it('empties a non-empty redo stack when a window of only position-free changes is rebuilt', () => {
			let state = mkState();
			state = localInsert(state, 1, 'Hi ').state;
			state = state.apply(closeHistory(state.tr));
			state = localInsert(state, 4, 'User').state;
			// The undo is confirmed, so it is not in the queue. Only the position-free change is.
			state = undoOnce(state);
			expect(historyOf(state).undone.eventCount).toBe(1);
			const free = localStep(state, new PositionFreeStep(), { addToHistory: false });
			state = free.state;

			const received = receive(state, free.entries, [insertStep(1, 'Agent ')], { meta: noBatch });

			expect(outcome(received.tr)?.unconfirmedRunRejected).toBeUndefined();
			expect(stagesOf('unconfirmed-run-rebuilt')).toHaveLength(1);
			expect(historyOf(received.state).undone.eventCount).toBe(0);
			expect(historyOf(received.state).prevRanges).toBeNull();
			expect(historyOf(received.state).prevTime).toBe(0);
		});

		it('clears redo and starts a new event for typing right after the receive', () => {
			let state = mkState();
			const typed = localInsert(state, 1, 'User');
			state = typed.state;

			const received = receive(state, typed.entries, [insertStep(1, 'Agent ')], { meta: noBatch });

			expect(historyOf(received.state).undone.eventCount).toBe(0);
			expect(historyOf(received.state).prevRanges).toBeNull();
			expect(historyOf(received.state).prevTime).toBe(0);
			const afterwards = received.state.apply(received.state.tr.step(insertStep(11, ' more')));
			expectEventCountMatchesBookmarks(afterwards);
			expect(undoDocs(afterwards, 2)).toEqual(['Agent User', 'Agent ']);
		});

		it('leaves the ordinary path in place when the run is rejected, and records why', () => {
			const scenario = (meta: Partial<ExternalHistoryTransactionMeta> | false) => {
				let state = mkState();
				const typed = localInsert(state, 1, 'abc');
				state = typed.state;
				let undone: Transaction | undefined;
				undo(state, (tr) => {
					undone = tr;
					state = state.apply(tr);
				});
				return receive(
					state,
					[...typed.entries, ...entriesOf(undone as Transaction)],
					[insertStep(1, 'Agent ')],
					{ meta },
				);
			};

			const withMeta = scenario(noBatch);
			const without = scenario(false);

			expect(shapeOf(historyOf(withMeta.state).done)).toEqual(
				shapeOf(historyOf(without.state).done),
			);
			expect(shapeOf(historyOf(withMeta.state).undone)).toEqual(
				shapeOf(historyOf(without.state).undone),
			);
			expect(outcome(withMeta.tr)).toMatchObject({
				promotedEventCount: 0,
				promotedItemCount: 0,
				route: 'rebased',
				unconfirmedRunRejected: 'origin-unknown',
			});
			const rejected = stagesOf('batch-rejected');
			expect(rejected).toHaveLength(1);
			expect(rejected[0]).toMatchObject({ rejectionReason: 'origin-unknown' });
			// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
			expect(rejected[0].invocationAlias).toBeUndefined();
			expect(stagesOf('unconfirmed-run-rebuilt')).toHaveLength(0);
		});

		it('takes the ordinary path without origins, and during an active history slice', () => {
			let state = mkState();
			const typed = localInsert(state, 1, 'User');
			state = typed.state;

			const noOrigins = receive(state, typed.entries, [insertStep(1, 'Agent ')], {
				meta: { ...noBatch, unconfirmedOrigins: undefined },
			});
			expect(outcome(noOrigins.tr)).toBeUndefined();

			const sliced = state.apply(state.tr.setMeta('startHistorySlice', true));
			const inSlice = receive(sliced, typed.entries, [insertStep(1, 'Agent ')], { meta: noBatch });
			expect(outcome(inSlice.tr)).toBeUndefined();
			expect(stagesOf('unconfirmed-run-rebuilt')).toHaveLength(0);
		});
	});
});
