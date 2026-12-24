import React from 'react';

import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';

import type { RegisterComponent } from '../../types';
import { SurfaceComponent } from './SurfaceComponent';
import type { SurfaceRenderingContext } from './types';
import { getComponentIdentity } from './utils';

type SurfaceComponentsProps = SurfaceRenderingContext & {
	components?: RegisterComponent[];
};

/**
 * Renders a list of registered components.
 * Returns null when there are no components to render.
 */
export const SurfaceComponents = ({
	components,
	childrenMap,
	fallbacks,
	parents,
	surfaceContext,
}: SurfaceComponentsProps): React.JSX.Element | null => {
	if (!components?.length) {
		return null;
	}

	return (
		<>
			{components.map((component) => (
				<SurfaceComponent
					key={getComponentIdentity(component)}
					component={component}
					childrenMap={childrenMap}
					fallbacks={fallbacks}
					parents={parents}
					surfaceContext={surfaceContext}
				/>
			))}
		</>
	);
};

/**
 * Returns the children of a registered component.
 *
 * With `platform_editor_ui_control_registry_migration` on, the result is one element for each
 * child, as the legacy toolbar and block menu renderers give. A parent that reads
 * `React.Children`, for example `ToolbarButtonGroup`, then gets one entry for each child.
 */
export const renderSurfaceComponents = ({
	components,
	childrenMap,
	fallbacks,
	parents,
	surfaceContext,
}: SurfaceComponentsProps): React.ReactNode => {
	if (!isExperimentEnabled('platform_editor_ui_control_registry_migration')) {
		return (
			<SurfaceComponents
				components={components}
				childrenMap={childrenMap}
				fallbacks={fallbacks}
				parents={parents}
				surfaceContext={surfaceContext}
			/>
		);
	}
	return components?.length
		? components.map((component) => (
				<SurfaceComponent
					key={getComponentIdentity(component)}
					component={component}
					childrenMap={childrenMap}
					fallbacks={fallbacks}
					parents={parents}
					surfaceContext={surfaceContext}
				/>
			))
		: null;
};
