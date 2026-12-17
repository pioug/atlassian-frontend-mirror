import type {
	QuickInsertItem,
	QuickInsertOptions,
	QuickInsertProvider,
} from '@atlaskit/editor-common/provider-factory/quick-insert-provider';
import type { ExtractInjectionAPI } from '@atlaskit/editor-common/types/next-editor-plugin';
import type { RegisterMenuItem } from '@atlaskit/editor-ui-control-model/types';

import type { QuickInsertItemsAnalyticsOptions } from '../app-category-analytics';
import type { QuickInsertPlugin } from '../quickInsertPluginType';

type Registry = NonNullable<ExtractInjectionAPI<QuickInsertPlugin>['uiControlRegistry']>['actions'];
type ProviderRequest = {
	isStale: () => boolean;
	options: QuickInsertOptions<QuickInsertProvider>;
	registerDeferred: (analytics: QuickInsertItemsAnalyticsOptions) => Promise<void>;
};

/** One per plugin view. Late items belong to the registered menu, never to ProseMirror state. */
export function createDeferredMenuItems(
	registry: Registry | undefined,
	componentsFor: (
		provider: QuickInsertProvider,
		items: QuickInsertItem[],
	) => Promise<RegisterMenuItem[]>,
): { begin: () => ProviderRequest; destroy: () => void } {
	let currentRequest = 0;
	let lastDeferredRequest = 0;
	let destroyed = false;
	const registered: RegisterMenuItem[] = [];

	function clear(): void {
		if (registry && registered.length) {
			const owned = registered.filter((item) => registry.getComponent(item) === item);
			registered.length = 0;
			registry.unregister(owned);
		}
	}

	function begin(): ProviderRequest {
		const id = ++currentRequest;
		clear();
		const additions: Promise<QuickInsertProvider>[] = [];

		function deferQuickInsert(addition: Promise<QuickInsertProvider>) {
			additions.push(addition);
			// Invalidate a slower previous provider as soon as the current one opts in,
			// even while other sources in the combined provider are still loading.
			if (id === currentRequest) {
				lastDeferredRequest = id;
			}
		}

		// Preserve the existing completion order between ordinary providers. A deferred
		// provider, however, can only publish while it is still current.
		const isStale = () =>
			destroyed || id < lastDeferredRequest || (additions.length > 0 && id !== currentRequest);

		async function register(
			pending: Promise<QuickInsertProvider>,
			analytics: QuickInsertItemsAnalyticsOptions,
		) {
			const provider = await pending;
			if (!registry || isStale()) {
				return;
			}
			const items = await provider.getItems();
			if (!items.length || isStale()) {
				return;
			}
			const components = await componentsFor(provider, items);
			if (isStale()) {
				return;
			}
			const fresh = components.filter((component) => !registry.getComponent(component));
			if (fresh.length) {
				registered.push(...fresh);
				registry.register(fresh);
			}
			// Include late arrivals in the existing delayed census without dispatching a transaction.
			analytics.providedItems = [...analytics.providedItems, ...items];
		}

		return {
			options: { deferQuickInsert },
			isStale,
			async registerDeferred(analytics) {
				if (additions.length) {
					await Promise.all(additions.map((addition) => register(addition, analytics)));
				}
			},
		};
	}

	return {
		begin,
		destroy() {
			destroyed = true;
			clear();
		},
	};
}
