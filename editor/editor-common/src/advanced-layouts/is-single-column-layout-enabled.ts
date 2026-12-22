import type { EditorState } from '@atlaskit/editor-prosemirror/state';

import { advancedLayoutsPluginKey } from './advanced-layouts-plugin-key';
import { isAdvancedLayoutsEnabled } from './is-advanced-layouts-enabled';
import { isSingleColumnLayoutAllowed } from './is-single-column-layout-allowed';

/**
 * Returns `true` when single column layouts are on for this editor: advanced layouts are on and the
 * layout plugin's `allowSingleColumnLayout` option is set.
 * Returns `false` when the layout plugin is not in the editor.
 */
export const isSingleColumnLayoutEnabled = (state: EditorState | undefined): boolean =>
	isSingleColumnLayoutAllowed(
		isAdvancedLayoutsEnabled(state),
		(state && advancedLayoutsPluginKey.getState(state)?.allowSingleColumnLayout) === true,
	);
