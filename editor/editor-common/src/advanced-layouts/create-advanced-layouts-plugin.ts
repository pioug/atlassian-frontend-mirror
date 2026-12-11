import { SafePlugin } from '../safe-plugin';
import { advancedLayoutsPluginKey } from './advanced-layouts-plugin-key';

/**
 * Set to "false" on the editor root when advanced layouts are off, so that page-wide styles can
 * target only that editor.
 */
export const ADVANCED_LAYOUTS_ATTR = 'data-advanced-layouts';

/**
 * Stores the resolved advanced layouts value in the editor state, so that plugins which
 * cannot depend on the layout plugin (block controls) can read it.
 */
export const createAdvancedLayoutsPlugin = (allowAdvancedLayouts: boolean): SafePlugin<boolean> =>
	new SafePlugin<boolean>({
		key: advancedLayoutsPluginKey,
		state: {
			init: () => allowAdvancedLayouts,
			apply: (_tr, value) => value,
		},
		props: {
			attributes: allowAdvancedLayouts ? undefined : { [ADVANCED_LAYOUTS_ATTR]: 'false' },
		},
	});
