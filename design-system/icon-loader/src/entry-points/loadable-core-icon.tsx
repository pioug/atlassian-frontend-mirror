import React from 'react';

import { LoadableIconBase } from '../loadable-icon-base';
import type { LoadableCoreIconProps } from '../types';
import { getLoadableCoreIcon } from '../utils/generated-core-loadable-icons';

export type { LoadableCoreIconProps } from '../types';

/**
 * Renders an `@atlaskit/icon` icon selected at runtime. It behaves like `LoadableIcon` with
 * `set="core"`, but only references the `@atlaskit/icon` registry, so neither bundles nor test
 * dependency graphs include `@atlaskit/icon-lab`.
 */
export function LoadableCoreIcon({
	name,
	label,
	size,
	color,
	testId,
	loadingFallback,
	fallback,
	onError,
}: LoadableCoreIconProps): React.ReactNode {
	return (
		<LoadableIconBase
			Icon={getLoadableCoreIcon(name)}
			name={name}
			set="core"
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
