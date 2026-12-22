import { PluginKey } from '@atlaskit/editor-prosemirror/state';

export type AdvancedLayoutsState = {
	/** Resolved value of the layout plugin's `allowAdvancedLayouts` option. */
	allowAdvancedLayouts: boolean;
	/** Value of the layout plugin's `allowSingleColumnLayout` option. */
	allowSingleColumnLayout: boolean;
};

export const advancedLayoutsPluginKey: PluginKey<AdvancedLayoutsState> =
	new PluginKey<AdvancedLayoutsState>('advancedLayoutsPlugin');
