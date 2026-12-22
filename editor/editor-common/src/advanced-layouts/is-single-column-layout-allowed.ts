/**
 * Single column layouts are on when advanced layouts are on and the editor opted in with the layout
 * plugin's `allowSingleColumnLayout` option. Use `isSingleColumnLayoutEnabled` when an editor state
 * is available.
 */
export const isSingleColumnLayoutAllowed = (
	allowAdvancedLayouts: boolean,
	allowSingleColumnLayout: boolean = false,
): boolean => allowAdvancedLayouts && allowSingleColumnLayout;
