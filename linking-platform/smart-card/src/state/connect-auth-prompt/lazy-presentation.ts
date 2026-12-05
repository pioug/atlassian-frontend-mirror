import { type ComponentType, lazy, type LazyExoticComponent } from 'react';

/**
 * Share one lazy component until the import fails. Each presentation holds the returned
 * component until it closes, so only a new presentation can try the import again.
 */
const createLazyPresentation = <Props extends object>(
	load: () => Promise<{ default: ComponentType<Props> }>,
): (() => LazyExoticComponent<ComponentType<Props>>) => {
	let component: LazyExoticComponent<ComponentType<Props>> | undefined;

	return () => {
		component ??= lazy(() =>
			load().catch((error: unknown) => {
				component = undefined;
				throw error;
			}),
		);
		return component;
	};
};

export default createLazyPresentation;
