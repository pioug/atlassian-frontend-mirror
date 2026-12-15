import type { LazyComponent } from 'react-loosely-lazy';

import type { IconComponent, IconSet } from '../types';
import { getLoadableCoreIcon } from './generated-core-loadable-icons';
import { getLoadableLabIcon } from './generated-lab-loadable-icons';

/**
 * Returns the RLL component for a name from the first package in `set` that has it:
 * `@atlaskit/icon` before `@atlaskit/icon-lab`. Names are unique across both packages, so the
 * order never changes which icon is returned.
 */
export function getLoadableIcon(name: string, set: IconSet): LazyComponent<IconComponent> | null {
	return (
		(set !== 'lab' ? getLoadableCoreIcon(name) : null) ??
		(set !== 'core' ? getLoadableLabIcon(name) : null)
	);
}
