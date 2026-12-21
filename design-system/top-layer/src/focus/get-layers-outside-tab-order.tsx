import { isNativeElementOpen } from '../internal/is-native-element-open';
import { getNestedLayers } from './get-nested-layers';
import { isFocusOwningLayer } from './is-focus-owning-layer';

/**
 * The nested layers in `container` whose content is not in its Tab order: they wrap their own
 * Tab, or are closed.
 */
export function getLayersOutsideTabOrder({ container }: { container: HTMLElement }): Element[] {
	return getNestedLayers({ container }).filter(
		(layer) =>
			isFocusOwningLayer({ layer }) ||
			!(layer instanceof HTMLElement && isNativeElementOpen({ element: layer })),
	);
}
