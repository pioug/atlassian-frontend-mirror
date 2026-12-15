import React from 'react';

import { LoadableIconBase } from '../loadable-icon-base';
import type { IconSet, LoadableIconProps } from '../types';
import { getLoadableIcon } from '../utils/get-loadable-icon';

export type { LoadableIconProps } from '../types';

/**
 * Renders an `@atlaskit/icon` or `@atlaskit/icon-lab` icon selected at runtime without eagerly
 * bundling every icon. Prefer a static icon import when its identity is known at build time. Use
 * `LoadableCoreIcon` from `@atlaskit/icon-loader/loadable-core-icon` when only `@atlaskit/icon`
 * names are needed, so the Icon Lab registry isn't bundled.
 */
export function LoadableIcon<Set extends IconSet = 'both'>({
	name,
	set = 'both' as Set,
	label,
	size,
	color,
	testId,
	loadingFallback,
	fallback,
	onError,
}: LoadableIconProps<Set>): React.ReactNode {
	return (
		<LoadableIconBase
			Icon={getLoadableIcon(name, set)}
			name={name}
			set={set}
			label={label}
			size={size}
			color={color}
			testId={testId}
			loadingFallback={loadingFallback}
			fallback={fallback}
			onError={onError}
		/>
	);
}
