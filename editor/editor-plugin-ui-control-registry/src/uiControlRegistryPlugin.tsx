import type { UiControlRegistryPlugin } from '@atlaskit/editor-common/preset/ui-control-registry-plugin/types';
import { createRegistry } from '@atlaskit/editor-ui-control-model/create-registry';

export const uiControlRegistryPlugin: UiControlRegistryPlugin = () => {
	const registry = createRegistry();

	return {
		name: 'uiControlRegistry',

		actions: {
			getComponent: registry.getComponent,
			register: registry.register,
			subscribe: registry.subscribe,
			unregister: registry.unregister,
			getComponents: registry.getComponents,
			setComponentFilter: registry.setComponentFilter,
		},
	};
};
