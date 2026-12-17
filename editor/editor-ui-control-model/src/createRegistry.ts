import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';

import type { ComponentIdentifier, RegisterComponent, RegistryListener } from './types';
import type { SurfaceIdentifier } from './ui/surface-renderer/types';
import { resolveSurface } from './ui/surface-renderer/utils';

export type RegisterOptions = {
	replaceExisting?: boolean;
};

const getComponentKey = ({ type, key }: ComponentIdentifier): string => `${type}:${key}`;

/**
 * Create a registry for UI control components (toolbar buttons, menu items, etc.).
 *
 * Follows the same pattern as `createBlockMenuRegistry` from `editor-plugin-block-menu`
 * but uses generic types to support any surface (toolbars, menus, etc.).
 *
 * Each component should have a unique `type` + `key` combination. The parent-child
 * model relies on key-based lookup.
 *
 * @returns A registry object with a `register` method and a `components` array.
 *
 * @example
 * ```ts
 * const registry = createRegistry();
 *
 * registry.register([
 *   {
 *     type: 'toolbar',
 *     key: 'primary-toolbar',
 *     component: ({ children }) => <div>{children}</div>,
 *   },
 *   {
 *     type: 'section',
 *     key: 'section-1',
 *     parents: [{ type: 'toolbar', key: 'primary-toolbar', rank: 1 }],
 *     component: ({ children }) => <div>{children}</div>,
 *   },
 * ]);
 * ```
 */
export const createRegistry = (): {
	components: RegisterComponent[];
	getComponent: (component: ComponentIdentifier) => RegisterComponent | undefined;
	getComponents: (surface: string | SurfaceIdentifier) => RegisterComponent[];
	register: (newComponents: RegisterComponent[], options?: RegisterOptions) => void;
	/**
	 * Sets a filter for one surface. `getComponents` applies it at read time to that surface
	 * only, so that it can react to runtime state. Pass `undefined` to remove the filter.
	 * A change in the filter result does not notify subscribers.
	 */
	setComponentFilter: (
		surfaceKey: string,
		filter: ((component: ComponentIdentifier) => boolean) | undefined,
	) => void;
	subscribe: (listener: RegistryListener) => () => void;
	unregister: (components: ComponentIdentifier[]) => void;
} => {
	const components: RegisterComponent[] = [];
	const registeredComponents = new Map<string, RegisterComponent>();
	const surfaceCache = new Map<string, RegisterComponent[]>();
	const listeners = new Set<RegistryListener>();
	const componentFilters = new Map<string, (component: ComponentIdentifier) => boolean>();
	const filteredSurfaces = new Map<string, RegisterComponent[]>();
	// Replacement and deduplication are part of the slash-command registration contract, and of the
	// toolbar and block menu contracts that move onto this registry (EDITOR-10005).
	const supportsMutableRegistration =
		isExperimentEnabled('platform_editor_slash_command') ||
		isExperimentEnabled('platform_editor_ui_control_registry_migration');
	// The element toolbar host looks up toolbar roots by identity with getComponent.
	const supportsComponentIndex =
		supportsMutableRegistration || isExperimentEnabled('platform_editor_table_element_toolbar');

	const updateIndexes = (): void => {
		registeredComponents.clear();
		components.forEach((component) => {
			registeredComponents.set(getComponentKey(component), component);
		});
	};

	const invalidateSurfaceCache = (): void => {
		surfaceCache.clear();
	};

	const notifyListeners = (): void => {
		listeners.forEach((listener) => listener());
	};

	const register = (
		newComponents: RegisterComponent[],
		{ replaceExisting = false }: RegisterOptions = {},
	): void => {
		if (!supportsMutableRegistration) {
			components.push(...newComponents);
			if (supportsComponentIndex) {
				updateIndexes();
			}
			invalidateSurfaceCache();
			if (newComponents.length > 0) {
				notifyListeners();
			}
			return;
		}

		let hasChanged = false;
		const componentKeys = new Set(registeredComponents.keys());
		const componentsToRegister = newComponents.filter((component) => {
			const componentKey = getComponentKey(component);
			if (componentKeys.has(componentKey)) {
				if (replaceExisting) {
					const index = components.findIndex(
						(existing) => getComponentKey(existing) === componentKey,
					);
					if (index !== -1) {
						components[index] = component;
						hasChanged = true;
					}
				} else if (
					process.env.NODE_ENV !== 'production' &&
					isExperimentEnabled('platform_editor_ui_control_registry_migration')
				) {
					// eslint-disable-next-line no-console
					console.warn(`UI control "${componentKey}" is already registered. Skipped.`);
				}
				return false;
			}

			hasChanged = true;
			componentKeys.add(componentKey);
			return true;
		});

		components.push(...componentsToRegister);
		if (hasChanged) {
			updateIndexes();
			invalidateSurfaceCache();
			notifyListeners();
		}
	};

	const resolveSurfaceIdentifier = (
		surface: string | SurfaceIdentifier,
	): SurfaceIdentifier | undefined => {
		if (typeof surface !== 'string') {
			return surface;
		}
		const root = components.find(
			(component) =>
				component.key === surface &&
				(component.type === 'toolbar' || component.type === 'menu') &&
				(!component.parents || component.parents.length === 0),
		);
		return root ? { key: root.key, type: root.type as SurfaceIdentifier['type'] } : undefined;
	};

	const getSurfaceComponents = (identifier: SurfaceIdentifier): RegisterComponent[] => {
		const surfaceIdentity = getComponentKey(identifier);
		const cached = surfaceCache.get(surfaceIdentity);
		if (cached) {
			return cached;
		}
		const surfaceComponents = resolveSurface(components, identifier).components;
		surfaceCache.set(surfaceIdentity, surfaceComponents);
		return surfaceComponents;
	};

	const getComponents = (surface: string | SurfaceIdentifier): RegisterComponent[] => {
		const identifier = resolveSurfaceIdentifier(surface);
		if (!identifier) {
			return [];
		}
		const surfaceComponents = getSurfaceComponents(identifier);
		const componentFilter = componentFilters.get(identifier.key);
		if (!componentFilter) {
			return surfaceComponents;
		}
		// The filter can change its result at runtime, so it runs on each read. The read returns
		// the previous array when the result is the same, so that readers get a stable snapshot.
		const filtered = surfaceComponents.filter(componentFilter);
		const surfaceIdentity = getComponentKey(identifier);
		const previous = filteredSurfaces.get(surfaceIdentity);
		if (
			previous?.length === filtered.length &&
			previous.every((component, index) => component === filtered[index])
		) {
			return previous;
		}
		filteredSurfaces.set(surfaceIdentity, filtered);
		return filtered;
	};

	return {
		getComponent: (component) => registeredComponents.get(getComponentKey(component)),
		getComponents,
		register,
		setComponentFilter: (surfaceKey, filter) => {
			if (filter) {
				componentFilters.set(surfaceKey, filter);
			} else {
				componentFilters.delete(surfaceKey);
			}
		},
		subscribe: (listener) => {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		},
		unregister: (componentsToRemove) => {
			let hasChanged = false;
			componentsToRemove.forEach((component) => {
				const componentKey = getComponentKey(component);
				const index = components.findIndex(
					(existing) => getComponentKey(existing) === componentKey,
				);
				if (index !== -1) {
					components.splice(index, 1);
					hasChanged = true;
				}
			});
			if (hasChanged) {
				if (supportsComponentIndex) {
					updateIndexes();
				}
				invalidateSurfaceCache();
				notifyListeners();
			}
		},
		components,
	};
};
