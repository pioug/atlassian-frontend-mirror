import {
	BLOCK_CONTROLS_SURFACE_INVALIDATION,
	type BlockControlsSurfaceInvalidation,
} from '@atlaskit/editor-common/block-controls/surface-candidate-invalidation';
import { SafePlugin } from '@atlaskit/editor-common/safe-plugin';
import type { ExtractInjectionAPI } from '@atlaskit/editor-common/types/next-editor-plugin';
import type { EditorState, ReadonlyTransaction } from '@atlaskit/editor-prosemirror/state';
import { PluginKey } from '@atlaskit/editor-prosemirror/state';
import { DecorationSet, type EditorView } from '@atlaskit/editor-prosemirror/view';
import { UNSAFE_expValNoExposure } from '@atlaskit/platform-feature-experiments/unsafe-exp-val-no-exposure';

import type { BlockControlsPlugin } from '../blockControlsPluginType';
import {
	createSparseSurfacesViewWithLifecycle,
	type SparseSurfacesPluginView,
} from '../surface-lifecycle/sparse-surfaces-view-with-lifecycle';
import { key as blockControlsKey } from './main';
import { emptySparseSurfaceCandidateState } from './utils/sparse-surface-candidates';
import {
	applySparseSurfacesTransaction,
	createInitialSparseSurfacesState,
	type SparseSurfacesMeta,
	type SparseSurfacesState,
} from './utils/sparse-surfaces-state';

export const sparseSurfacesKey: PluginKey<SparseSurfacesState> = new PluginKey<SparseSurfacesState>(
	'blockControlsSparseSurfaces',
);

/** Owns sparse anchors independently of drag/drop decorations and their lifecycle. */
export const createSparseSurfacesPlugin = (
	api: ExtractInjectionAPI<BlockControlsPlugin> | undefined,
): SafePlugin<SparseSurfacesState> => {
	let pluginView: SparseSurfacesPluginView | undefined;
	return new SafePlugin<SparseSurfacesState>({
		key: sparseSurfacesKey,
		state: {
			init: () => createInitialSparseSurfacesState(emptySparseSurfaceCandidateState),
			apply(
				tr: ReadonlyTransaction,
				previous: SparseSurfacesState,
				_oldState: EditorState,
				newState: EditorState,
			) {
				return applySparseSurfacesTransaction({
					invalidation: tr.getMeta(BLOCK_CONTROLS_SURFACE_INVALIDATION) as
						| BlockControlsSurfaceInvalidation
						| undefined,
					meta: tr.getMeta(sparseSurfacesKey) as SparseSurfacesMeta | undefined,
					newState,
					previous,
					tr,
				});
			},
		},
		props: {
			handleDOMEvents: {
				mousedown() {
					pluginView?.markPointerPress();
					return false;
				},
				mouseup() {
					pluginView?.markPointerRelease();
					return false;
				},
			},
			decorations(state: EditorState) {
				return (api?.limitedMode?.sharedState.currentState()?.enabled &&
					!UNSAFE_expValNoExposure(
						'platform_editor_block_controls_in_limited_mode',
						'isEnabled',
						false,
					)) ||
					blockControlsKey.getState(state)?.isDragging
					? DecorationSet.empty
					: sparseSurfacesKey.getState(state)?.decorations;
			},
		},
		view: (view: EditorView) => {
			const createdView = createSparseSurfacesViewWithLifecycle({
				api,
				pluginKey: sparseSurfacesKey,
				view,
			});
			pluginView = createdView;
			return {
				update: createdView.update,
				destroy: () => {
					createdView.destroy();
					if (pluginView === createdView) {
						pluginView = undefined;
					}
				},
			};
		},
	});
};
