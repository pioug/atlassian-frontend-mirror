import type { EditorState } from '@atlaskit/editor-prosemirror/state';
import { fg } from '@atlaskit/platform-feature-flags/fg';

import { advancedLayoutsPluginKey } from './advanced-layouts-plugin-key';
import { isSingleColumnLayoutAllowed } from './is-single-column-layout-allowed';

/**
 * Returns `true` when single column layouts are on for this editor: the `single_column_layouts`
 * experiment is on and the editor has not opted out of advanced layouts.
 * Editors that opt out of advanced layouts always get the standard behaviour, whatever the
 * experiment returns for the product.
 * An editor without the layout plugin has no opt-out to read, so the experiment alone decides.
 */
export const isSingleColumnLayoutEnabled = (state: EditorState | undefined): boolean => {
	const hasOptedOutOfAdvancedLayouts =
		fg('platform_editor_advanced_layouts_opt_in') &&
		state !== undefined &&
		advancedLayoutsPluginKey.getState(state) === false;

	return isSingleColumnLayoutAllowed(!hasOptedOutOfAdvancedLayouts);
};
