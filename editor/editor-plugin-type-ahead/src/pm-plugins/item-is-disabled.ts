import { isOfflineMode } from '@atlaskit/editor-common/connectivity/isOfflineMode';
import type { Mode } from '@atlaskit/editor-common/connectivity/mode';
import type { ExtractInjectionAPI } from '@atlaskit/editor-common/types/next-editor-plugin';
import type { TypeAheadItem } from '@atlaskit/editor-common/types/type-ahead';

import type { TypeAheadPlugin } from '../typeAheadPluginType';

export const isItemDisabled = (
	item: TypeAheadItem | undefined,
	mode: Mode | undefined,
): boolean => {
	return (
		item?.isNonInteractive === true || (isOfflineMode(mode) && item?.isDisabledOffline === true)
	);
};

export const itemIsDisabled = (
	item: TypeAheadItem | undefined,
	api: ExtractInjectionAPI<TypeAheadPlugin> | undefined,
): boolean => {
	return isItemDisabled(item, api?.connectivity?.sharedState.currentState()?.mode);
};
