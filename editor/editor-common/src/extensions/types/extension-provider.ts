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
	preload?: () => Promise<void>;
	search: (keyword: string) => Promise<ExtensionManifest<T>[]>;
}
