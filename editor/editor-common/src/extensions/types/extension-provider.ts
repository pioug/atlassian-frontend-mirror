import type { QuickInsertOptions } from '../../provider-factory/quick-insert-provider';
import type {
	ExtensionAutoConvertHandler,
	ExtensionKey,
	ExtensionManifest,
	ExtensionType,
} from './extension-manifest';
import type { Parameters } from './extension-parameters';

// Ignored via go/ees005
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export interface ExtensionProvider<T extends Parameters = any> {
	getAutoConverter: () => Promise<ExtensionAutoConvertHandler[]>;
	getExtension: (
		type: ExtensionType,
		key: ExtensionKey,
	) => Promise<ExtensionManifest<T> | undefined>;
	/**
	 * Returns the complete catalogue by default. A consumer that can start without
	 * Quick Insert-only manifests may collect those separately before this resolves.
	 */
	getExtensions: (
		options?: QuickInsertOptions<ExtensionManifest<T>[]>,
	) => Promise<ExtensionManifest<T>[]>;
	getPreloadedExtension?: (
		type: ExtensionType,
		key: ExtensionKey,
	) => ExtensionManifest<T> | undefined;
	/**
	 * A promise by a provider registered with `ProviderFactory.setResolvedProvider`, and what the
	 * renderer does in return.
	 *
	 * The promise: an inline extension of this provider hydrates from server HTML inside its
	 * paragraph. The component of every manifest it returns for an inline node renders phrasing
	 * content, or the product repairs the parsed tree before it hydrates. An element that closes a
	 * paragraph (a `div`, for one) is moved out of it by the HTML parser, and hydration fails for
	 * the content around it.
	 *
	 * In return the renderer offers inline extension nodes to this provider too, through
	 * `getPreloadedExtension`, and renders the ones it answers for in the first pass, on the server
	 * and on the client. Unset, the renderer asks it about every other kind of extension node only,
	 * and an inline node renders through the asynchronous extension provider, as it does with no
	 * resolved provider.
	 *
	 * What follows from setting it:
	 * - The value has to be the same during the server render and the hydrating client render.
	 * - The provider is asked by extension type and key and cannot see the kind of node. So the
	 *   promise covers every key it returns a manifest for: such a key is answered for its inline
	 *   nodes too.
	 *
	 * Read off the provider registered with `setResolvedProvider` only. `combineExtensionProviders`
	 * does not carry it over from its members: a provider built with it sets the property itself.
	 */
	hydrationSafeInlineExtension?: boolean;
	preload?: () => Promise<void>;
	search: (keyword: string) => Promise<ExtensionManifest<T>[]>;
}
