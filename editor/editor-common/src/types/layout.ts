import type { LongPressSelectionPluginOptions } from './selection';

export interface LayoutPluginOptions extends LongPressSelectionPluginOptions {
	/**
	 * Enables advanced layouts. Off when not set.
	 * Takes effect when `platform_editor_advanced_layouts_opt_in` is on.
	 */
	allowAdvancedLayouts?: boolean;
	allowBreakout?: boolean;
	UNSAFE_addSidebarLayouts?: boolean;
	UNSAFE_allowSingleColumnLayout?: boolean;
}
