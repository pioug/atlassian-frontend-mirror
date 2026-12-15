import React from 'react';

import { IconPlaceholder } from './icon-placeholder';
import type { IconComponent, IconSet, LoadableIconProps } from './types';
import { LazyIconBoundary } from './utils/lazy-icon-boundary';

type LoadableIconBaseProps = Omit<LoadableIconProps<IconSet>, 'name' | 'set'> & {
	/**
	 * The resolved RLL component, or `null` when `name` doesn't resolve in `set`.
	 */
	Icon: IconComponent | null;
	name: string;
	set: IconSet;
};

/**
 * Shared rendering for the loadable icon entry points. Each entry point resolves `Icon` from only
 * the registries it supports, so a core-only consumer never reaches the Icon Lab registry.
 */
export function LoadableIconBase({
	Icon,
	name,
	set,
	loadingFallback,
	fallback,
	onError,
	...iconProps
}: LoadableIconBaseProps): React.ReactNode {
	const placeholder = (
		<IconPlaceholder label={iconProps.label} size={iconProps.size} testId={iconProps.testId} />
	);

	return (
		<LazyIconBoundary
			loadingFallback={loadingFallback === undefined ? placeholder : loadingFallback}
			Icon={Icon}
			iconProps={iconProps}
			name={name}
			set={set}
			onError={onError}
			terminalFallback={fallback === undefined ? placeholder : fallback}
		/>
	);
}
