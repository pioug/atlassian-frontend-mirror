import { SafePlugin } from '@atlaskit/editor-common/safe-plugin';
import { atTheBeginningOfDoc } from '@atlaskit/editor-common/selection';
import { programmaticSelectionMetaKey } from '@atlaskit/editor-common/ufo/programmatic-selection-meta-key';
import { isEmptyDocument } from '@atlaskit/editor-common/utils';
import {
	type EditorState,
	PluginKey,
	type ReadonlyTransaction,
} from '@atlaskit/editor-prosemirror/state';
import type { EditorView } from '@atlaskit/editor-prosemirror/view';
import { abortAll, getActiveInteraction } from '@atlaskit/react-ufo/interaction-metrics';

/** Whether the state update being applied comes from a selection the editor placed itself, not the user. */
const programmaticSelectionKey = new PluginKey<boolean>('traceUFOInteractionOnFirstInteraction');

const isProgrammaticSelection = (tr: ReadonlyTransaction, previous: boolean): boolean => {
	if (tr.getMeta(programmaticSelectionMetaKey) === true) {
		return true;
	}
	// Transactions other plugins append to a programmatic one are part of the same update.
	return previous && tr.getMeta('appendedTransaction') !== undefined;
};

export const traceUFOInteractionOnFirstInteraction = (): SafePlugin => {
	return new SafePlugin({
		key: programmaticSelectionKey,
		state: {
			init: () => false,
			apply: isProgrammaticSelection,
		},
		view() {
			let aborted = false;
			return {
				update(view: EditorView, prevState: EditorState) {
					if (aborted) {
						// opt out of additional logic if already aborted
						return;
					}

					if (programmaticSelectionKey.getState(view.state)) {
						return;
					}

					if (
						!view.state.selection.eq(prevState.selection) &&
						!atTheBeginningOfDoc(view.state) &&
						!isEmptyDocument(view.state.doc)
					) {
						const activeInteraction = getActiveInteraction();

						if (
							activeInteraction &&
							['edit-page', 'live-edit'].includes(activeInteraction.ufoName)
						) {
							abortAll('new_interaction', `selection-changed-on-editor-element`);
						}
						aborted = true;
					}
				},
			};
		},
	});
};
