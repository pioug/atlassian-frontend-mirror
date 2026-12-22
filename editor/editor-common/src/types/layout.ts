import type { LongPressSelectionPluginOptions } from './selection';

export interface LayoutPluginOptions extends LongPressSelectionPluginOptions {
	/**
	 * Enables advanced layouts. Off when not set.
	 * Takes effect when `platform_editor_advanced_layouts_opt_in` is on.
	 */
	allowAdvancedLayouts?: boolean;
	allowBreakout?: boolean;
	/**
	 * Enables single column layouts: a layout can have one column, and the resizer, breakout
	 * guidelines and table full-width labels use the new layout behaviour. Off when not set.
	 * Only takes effect when advanced layouts are on.
	 * Not the same as `UNSAFE_allowSingleColumnLayout`, which only adds a toolbar button.
	 */
	allowSingleColumnLayout?: boolean;
	UNSAFE_addSidebarLayouts?: boolean;
	/**
	 * Adds a "single column" button to the layout toolbar's preset layout row. It does not
	 * enable single column layouts; use `allowSingleColumnLayout` for that.
	 * @private
	 * @deprecated Use `allowSingleColumnLayout`, which adds a "1 column" entry to the column
	 * options dropdown. This option is planned for removal.
	 * @see https://product-fabric.atlassian.net/browse/ED-26662
	 */
	UNSAFE_allowSingleColumnLayout?: boolean;
}
