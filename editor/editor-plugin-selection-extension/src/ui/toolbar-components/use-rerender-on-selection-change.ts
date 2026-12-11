import type { ExtractInjectionAPI } from '@atlaskit/editor-common/types/next-editor-plugin';
import { useSharedPluginStateWithSelector } from '@atlaskit/editor-common/useSharedPluginStateWithSelector';

import type { SelectionExtensionPlugin } from '../../selectionExtensionPluginType';

/**
 * Re-renders the calling component when the selection changes, so that values it reads at render
 * (for example `getToolbarItem()` or `isDisabled`) are current without a new registration.
 */
export const useRerenderOnSelectionChange = (
	api: ExtractInjectionAPI<SelectionExtensionPlugin> | undefined,
): void => {
	useSharedPluginStateWithSelector(
		api,
		['selection'],
		(states) => states.selectionState?.selection,
	);
};
