import type { RegisterOptions } from '@atlaskit/editor-ui-control-model/create-registry';
import type { SurfaceIdentifier } from '@atlaskit/editor-ui-control-model/surface-renderer/types';
import type {
	ComponentIdentifier,
	RegisterComponent,
	RegistryListener,
} from '@atlaskit/editor-ui-control-model/types';

import type { NextEditorPlugin } from '../../types/next-editor-plugin';

/**
 * editor-core adds this plugin to every editor, so its API is available to all plugins
 * as an optional `uiControlRegistry` property without declaring it as a dependency.
 */
export type UiControlRegistryPlugin = NextEditorPlugin<
	'uiControlRegistry',
	{
		actions: {
			getComponent: (component: ComponentIdentifier) => RegisterComponent | undefined;
			getComponents: (surface: string | SurfaceIdentifier) => RegisterComponent[];
			register: (components: RegisterComponent[], options?: RegisterOptions) => void;
			/**
			 * Sets a filter for one surface. `getComponents` applies it at read time to that surface
			 * only, so that it can react to runtime state. Pass `undefined` to remove the filter.
			 * A change in the filter result does not notify subscribers.
			 */
			setComponentFilter: (
				surfaceKey: string,
				filter: ((component: ComponentIdentifier) => boolean) | undefined,
			) => void;
			/** Observes registration changes without coupling the registry to a surface. */
			subscribe: (listener: RegistryListener) => () => void;
			unregister: (components: ComponentIdentifier[]) => void;
		};
	}
>;
