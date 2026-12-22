import { SafePlugin } from '../safe-plugin';
import type { AdvancedLayoutsState } from './advanced-layouts-plugin-key';
import { advancedLayoutsPluginKey } from './advanced-layouts-plugin-key';

/**
 * Set to "false" on the editor root when advanced layouts are off, so that page-wide styles can
 * target only that editor.
 */
export const ADVANCED_LAYOUTS_ATTR = 'data-advanced-layouts';

/**
 * Stores the resolved advanced layouts value and the single column layout option in the editor
 * state, so that plugins which cannot depend on the layout plugin (block controls) can read them.
 */
export const createAdvancedLayoutsPlugin = (
	allowAdvancedLayouts: boolean,
	allowSingleColumnLayout: boolean = false,
): SafePlugin<AdvancedLayoutsState> =>
	new SafePlugin<AdvancedLayoutsState>({
		key: advancedLayoutsPluginKey,
		state: {
			init: () => ({ allowAdvancedLayouts, allowSingleColumnLayout }),
			apply: (_tr, value) => value,
		},
		props: {
			attributes: allowAdvancedLayouts ? undefined : { [ADVANCED_LAYOUTS_ATTR]: 'false' },
		},
	});
