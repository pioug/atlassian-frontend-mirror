import type { Dispatch } from '@atlaskit/editor-common/event-dispatcher';
import { SafePlugin } from '@atlaskit/editor-common/safe-plugin';
import type { EditorState, ReadonlyTransaction } from '@atlaskit/editor-prosemirror/state';
import { PluginKey } from '@atlaskit/editor-prosemirror/state';
import { CellSelection } from '@atlaskit/editor-tables/cell-selection';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';

import { isAlignable } from '../editor-commands';
import type { AlignmentPluginState } from './types';
import { getActiveAlignment, getCellSelectionAlignment } from './utils';

function createInitialPluginState(
	editorState: EditorState,
	pluginConfig: AlignmentPluginState,
): AlignmentPluginState {
	if (editorState.selection instanceof CellSelection) {
		const alignment = getCellSelectionAlignment(editorState.selection);
		if (alignment) {
			return alignment;
		}
	}
	return {
		align: getActiveAlignment(editorState) || pluginConfig.align,
		isEnabled: true,
	};
}

export const pluginKey: PluginKey<AlignmentPluginState> = new PluginKey<AlignmentPluginState>(
	'alignmentPlugin',
);

export function createPlugin(
	dispatch: Dispatch,
	pluginConfig: AlignmentPluginState,
): SafePlugin<AlignmentPluginState> {
	return new SafePlugin<AlignmentPluginState>({
		key: pluginKey,
		state: {
			init(_: unknown, editorState: EditorState) {
				return createInitialPluginState(editorState, pluginConfig);
			},
			apply(
				tr: ReadonlyTransaction,
				state: AlignmentPluginState,
				prevState: EditorState,
				nextState: EditorState,
			) {
				if (
					isExperimentEnabled('platform_editor_inp_fixes') &&
					!tr.docChanged &&
					prevState.selection.eq(nextState.selection)
				) {
					return state;
				}
				// Ignored via go/ees005
				// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
				const nextPluginState = getActiveAlignment(nextState)!;
				const isEnabled = isAlignable(nextPluginState)(nextState);
				const newState = {
					...state,
					align: nextPluginState,
					isEnabled,
				};
				if (nextPluginState !== state.align || isEnabled !== state.isEnabled) {
					dispatch(pluginKey, newState);
				}
				return newState;
			},
		},
	});
}
