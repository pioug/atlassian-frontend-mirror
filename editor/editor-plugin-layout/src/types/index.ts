import type { EditorAppearance } from '@atlaskit/editor-common/types/editor-appearance';
import type { LongPressSelectionPluginOptions } from '@atlaskit/editor-common/types/selection';
import type { Slice } from '@atlaskit/editor-prosemirror/model';

export interface LayoutPluginOptions extends LongPressSelectionPluginOptions {
	/**
	 * Enables advanced layouts: up to 5 columns, column resizing, column drag handles and
	 * the column options toolbar. Off when not set.
	 * Takes effect when `platform_editor_advanced_layouts_opt_in` is on; before that,
	 * advanced layouts are on in every product.
	 */
	allowAdvancedLayouts?: boolean;
	allowBreakout?: boolean;
	editorAppearance?: EditorAppearance;
	UNSAFE_addSidebarLayouts?: boolean;
	/**
	 * @private
	 * @deprecated
	 * @see https://product-fabric.atlassian.net/browse/ED-26662
	 */
	UNSAFE_allowSingleColumnLayout?: boolean;
}

export type PresetLayout =
	| 'single'
	| 'two_equal'
	| 'three_equal'
	| 'two_right_sidebar'
	| 'two_left_sidebar'
	| 'three_with_sidebars'
	| 'three_left_sidebars'
	| 'three_right_sidebars'
	| 'four_equal'
	| 'five_equal';

export interface Change {
	from: number;
	slice: Slice;
	to: number;
}
