import { SafePlugin } from '@atlaskit/editor-common/safe-plugin';
import type { ExtractInjectionAPI } from '@atlaskit/editor-common/types/next-editor-plugin';
import type { ReadonlyTransaction } from '@atlaskit/editor-prosemirror/state';

import type { BlockCollapsePlugin } from '../blockCollapsePluginType';
import { createExpandHeadingOnEnter, handleArrowKey } from './keyboard-navigation';
import { blockCollapsePluginKey } from './plugin-key';
import { createInitialPluginState, updatePluginState } from './plugin-state';
import type { BlockCollapseAction, BlockCollapsePluginState } from './types';

const apply = (
	tr: ReadonlyTransaction,
	pluginState: BlockCollapsePluginState,
): BlockCollapsePluginState => {
	const action = tr.getMeta(blockCollapsePluginKey) as BlockCollapseAction | undefined;
	if (!action && !tr.docChanged) {
		return pluginState;
	}

	return updatePluginState(tr, pluginState, action);
};

export const createPlugin = (
	api?: ExtractInjectionAPI<BlockCollapsePlugin>,
): SafePlugin<BlockCollapsePluginState> =>
	new SafePlugin<BlockCollapsePluginState>({
		key: blockCollapsePluginKey,
		state: {
			init: createInitialPluginState,
			apply,
		},
		props: {
			decorations: (state) => blockCollapsePluginKey.getState(state)?.decorations,
			// Expand before keymaps split the heading, without consuming Enter.
			handleDOMEvents: {
				keydown: createExpandHeadingOnEnter(api),
			},
			handleKeyDown: handleArrowKey,
		},
	});
