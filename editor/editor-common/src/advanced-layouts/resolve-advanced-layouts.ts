import { fg } from '@atlaskit/platform-feature-flags/fg';

/**
 * Resolves the layout plugin's `allowAdvancedLayouts` option.
 * Products opt in with `allowAdvancedLayouts: true`; when it is not set, they get standard layouts.
 * Before `platform_editor_advanced_layouts_opt_in` is on, advanced layouts are on everywhere.
 */
export const resolveAdvancedLayouts = (allowAdvancedLayouts?: boolean): boolean => {
	if (!fg('platform_editor_advanced_layouts_opt_in')) {
		return true;
	}

	return allowAdvancedLayouts ?? false;
};
