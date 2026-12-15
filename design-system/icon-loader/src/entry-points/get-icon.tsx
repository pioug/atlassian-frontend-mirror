import { loadIcon } from '../icon-api';
import type { IconComponent, IconName, IconSet } from '../types';

export type GetIconOptions<Set extends IconSet = 'both'> = {
	/**
	 * Which packages to resolve the name in. Defaults to `both`.
	 */
	set?: Set;
};

/**
 * Loads an `@atlaskit/icon` or `@atlaskit/icon-lab` icon selected at runtime. Resolves to `null`
 * for names that aren't in `set`. Prefer a static icon import when its identity is known at build
 * time.
 */
export function getIcon<Set extends IconSet = 'both'>(
	name: IconName<Set> | (string & {}),
	{ set = 'both' as Set }: GetIconOptions<Set> = {},
): Promise<IconComponent | null> {
	return loadIcon(name, set);
}
