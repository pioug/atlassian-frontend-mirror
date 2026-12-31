import { ToolbarSize } from '@atlaskit/editor-common/types';

import { IconTypes } from './types';

export const ToolbarButtonsStrong: IconTypes[] = [IconTypes.strong];

/**
 * Minimal toolbar is with Bold as single button, and Italic as a dropdown button.
 */
export const ResponsiveCustomButtonToolbarMinimal: Record<ToolbarSize, IconTypes[]> = {
	[ToolbarSize.XXL]: ToolbarButtonsStrong,
	[ToolbarSize.XL]: ToolbarButtonsStrong,
	[ToolbarSize.L]: ToolbarButtonsStrong,
	[ToolbarSize.M]: ToolbarButtonsStrong,
	[ToolbarSize.S]: ToolbarButtonsStrong,
	[ToolbarSize.XXXS]: [],
};
