import { getIconLoader as getLabIconLoader } from '@atlaskit/icon-lab/core-icon-loaders';
import { getIconLoader as getCoreIconLoader } from '@atlaskit/icon/core-icon-loaders';
import type { NewCoreIconProps } from '@atlaskit/icon/types';

import type { IconComponent, IconSet } from './types';
import { createIconApi, type IconApi } from './utils/create-icon-api';

const coreIconApi: IconApi<NewCoreIconProps> = createIconApi<NewCoreIconProps>(getCoreIconLoader);
const labIconApi: IconApi<NewCoreIconProps> = createIconApi<NewCoreIconProps>(getLabIconLoader);

/**
 * Loads an icon from the first package in `set` that has it: `@atlaskit/icon` before
 * `@atlaskit/icon-lab`. Names are unique across both packages, so the order never changes which
 * icon is returned.
 */
export function loadIcon(name: string, set: IconSet): Promise<IconComponent | null> {
	if (set !== 'lab' && getCoreIconLoader(name)) {
		return coreIconApi.load(name);
	}
	if (set !== 'core' && getLabIconLoader(name)) {
		return labIconApi.load(name);
	}
	return Promise.resolve(null);
}
