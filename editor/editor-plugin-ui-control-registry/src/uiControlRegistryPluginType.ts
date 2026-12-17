import type { NextEditorPlugin } from '@atlaskit/editor-common/types/next-editor-plugin';
import type { RegisterOptions } from '@atlaskit/editor-ui-control-model/create-registry';
import type { SurfaceIdentifier } from '@atlaskit/editor-ui-control-model/surface-renderer/types';
import type {
	ComponentIdentifier,
	RegisterComponent,
	RegistryListener,
} from '@atlaskit/editor-ui-control-model/types';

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
