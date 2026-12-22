import type { EditorState } from '@atlaskit/editor-prosemirror/state';
import { fg } from '@atlaskit/platform-feature-flags/fg';

import { advancedLayoutsPluginKey } from './advanced-layouts-plugin-key';

/**
 * Returns `true` when advanced layouts are on for this editor.
 * Returns `false` when the layout plugin is not in the editor.
 */
export const isAdvancedLayoutsEnabled = (state: EditorState | undefined): boolean => {
	if (!fg('platform_editor_advanced_layouts_opt_in')) {
		return true;
	}

	return state ? advancedLayoutsPluginKey.getState(state)?.allowAdvancedLayouts === true : false;
};
