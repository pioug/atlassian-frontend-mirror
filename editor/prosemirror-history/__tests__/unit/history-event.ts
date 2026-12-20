import { defaultSchema as schema } from '@atlaskit/adf-schema/schema-default';
import { SafePlugin } from '@atlaskit/editor-common/safe-plugin';
import { EditorState, type Transaction } from '@atlaskit/editor-prosemirror/state';
import { mockExpEnabled } from '@atlassian/experiment-test-utils/mock-exp-enabled';

import { EXTERNAL_HISTORY_OUTCOME_META } from '../../src/external-history-event';
import { history } from '../../src/history';
import { HISTORY_EVENT_META } from '../../src/history-event';
import { historyKey } from '../../src/historyKey';
import { redo } from '../../src/redo';
import { undo } from '../../src/undo';
import { undoDepth } from '../../src/undoDepth';

const experiment = 'platform_editor_ai_suggestion_history_events';
const setup = (plugins: SafePlugin[] = []) => {
	let state = EditorState.create({ schema, plugins: [history(), ...plugins] });
	let lastTransaction: Transaction;
	const dispatch = (tr: Transaction) => {
		lastTransaction = tr;
		state = state.apply(tr);
	};
	return {
		state: () => state,
		dispatch,
		undo: () => undo(state, dispatch),
		redo: () => redo(state, dispatch),
		ids: () => lastTransaction.getMeta(EXTERNAL_HISTORY_OUTCOME_META),
	};
};

it('preserves identity when collaboration rebases local steps', () => {
	mockExpEnabled(experiment);
	const h = setup();
	const base = h.state().doc;
	const local = h
		.state()
		.tr.insertText('L', 1)
		.setMeta(HISTORY_EVENT_META, { editorInstanceId: 'tab-1', invocationId: 'acceptance' });
	h.dispatch(local);
	const rebase = h.state().tr;
	// @ts-expect-error - TS2532: noUncheckedIndexedAccess may make this indexed value undefined.
	rebase.step(local.steps[0].invert(base));
	rebase.insertText('R', 1);
	// @ts-expect-error - TS2532: noUncheckedIndexedAccess may make this indexed value undefined.
	rebase.step(local.steps[0].map(rebase.mapping.slice(1))!);
	// @ts-expect-error Internal ProseMirror types
	rebase.mapping.setMirror(0, rebase.steps.length - 1);
	h.dispatch(rebase.setMeta('addToHistory', false).setMeta('rebased', 1));
	h.undo();
	expect(h.state().doc.textContent).toBe('R');
	expect(h.ids()).toEqual({
		editorInstanceId: 'tab-1',
		invocationId: 'acceptance',
		operation: 'undo',
		outcome: 'succeeded',
	});
	h.redo();
	expect(h.ids()).toEqual({
		editorInstanceId: 'tab-1',
		invocationId: 'acceptance',
		operation: 'redo',
		outcome: 'succeeded',
	});
});

it('groups adjacent edits and preserves the ID through compression after remote changes', () => {
	mockExpEnabled(experiment);
	for (const addToHistory of [true, false]) {
		const h = setup([
			new SafePlugin({
				appendTransaction(transactions, _oldState, state) {
					if (transactions.some((tr) => tr.getMeta(HISTORY_EVENT_META))) {
						return state.tr.insertText('!').setTime(100).setMeta('addToHistory', addToHistory);
					}
					return null;
				},
			}),
		]);
		h.dispatch(h.state().tr.insertText('b').setTime(100));
		h.dispatch(
			h
				.state()
				.tr.insertText('a')
				.setTime(100)
				.setMeta(HISTORY_EVENT_META, { editorInstanceId: 'tab-1', invocationId: 'acceptance' }),
		);
		// Type beside the recorded edit, before the appended '!'.
		h.dispatch(h.state().tr.insertText('c', 3).setTime(100));
		expect(undoDepth(h.state())).toBe(1);
		for (let i = 0; i < 510; i++) {
			h.dispatch(h.state().tr.insertText('x', 1).setMeta('addToHistory', false));
		}
		const hist = historyKey.getState(h.state())!;
		const compressed = hist.done.compress();
		expect(compressed.items.length).toBeLessThan(hist.done.items.length);
		const popped = compressed.popExternalEvent(h.state(), false)!;
		expect(popped.ok).toBe(true);
		if (popped.ok) {
			expect(popped.transform.doc.textContent).toBe('x'.repeat(510) + (addToHistory ? '' : '!'));
			expect(popped.externalMetadata).toEqual({
				editorInstanceId: 'tab-1',
				invocationId: 'acceptance',
			});
		}
	}
});

it('keeps an identified edit in its slice and reports its ID on undo and redo', () => {
	mockExpEnabled(experiment);
	const h = setup();
	h.dispatch(h.state().tr.setMeta('startHistorySlice', true));
	h.dispatch(h.state().tr.insertText('a'));
	h.dispatch(
		h.state().tr.insertText('b').setMeta(HISTORY_EVENT_META, {
			editorInstanceId: 'tab-1',
			invocationId: 'acceptance',
		}),
	);
	h.dispatch(h.state().tr.insertText('c'));
	expect(undoDepth(h.state())).toBe(0);
	h.dispatch(h.state().tr.insertText('d'));
	h.dispatch(h.state().tr.setMeta('endHistorySlice', true));
	expect(undoDepth(h.state())).toBe(1);
	h.undo();
	expect(h.state().doc.textContent).toBe('');
	expect(h.ids()).toEqual({
		editorInstanceId: 'tab-1',
		invocationId: 'acceptance',
		operation: 'undo',
		outcome: 'succeeded',
	});
	h.redo();
	expect(h.state().doc.textContent).toBe('abcd');
	expect(h.ids()).toEqual({
		editorInstanceId: 'tab-1',
		invocationId: 'acceptance',
		operation: 'redo',
		outcome: 'succeeded',
	});
});
