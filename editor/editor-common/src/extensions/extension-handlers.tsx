import React from 'react';

import type { LoadingComponentProps } from 'react-loadable';
import Loadable from 'react-loadable';

import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';

import type { ACTION_SUBJECT } from '../analytics/types/enums';
import { ErrorBoundary } from '../ui/ErrorBoundary';
import { ExtensionLoading } from './ExtensionLoading';
import { getExtensionKeyAndNodeKey, resolveImport } from './manifest-helpers';
import { renderExtensionLoadingError } from './renderExtensionLoadingError';
import type { NodeRendererProps } from './renderExtensionLoadingError';
import { resolveImportSync } from './resolveImportSync';
import type {
	ExtensionParams,
	MultiBodiedExtensionActions,
	ReferenceEntity,
} from './types/extension-handler';
import type {
	ExtensionKey,
	ExtensionManifest,
	ExtensionModuleNode,
	ExtensionType,
	PreloadableExtensionModuleNode,
} from './types/extension-manifest';
import type { Parameters } from './types/extension-parameters';
import type { ExtensionProvider } from './types/extension-provider';

function getNodeFromManifest(
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	manifest: ExtensionManifest<any> | undefined,
	extKey: string,
	nodeKey: string,
	extensionType: ExtensionType,
	extensionKey: ExtensionKey,
) {
	if (!manifest) {
		throw new Error(`Extension with key "${extKey}" and type "${extensionType}" not found!`);
	}
	if (!manifest.modules.nodes) {
		throw new Error(
			`Couldn't find any node for extension type "${extensionType}" and key "${extensionKey}"!`,
		);
	}

	const node = manifest.modules.nodes[nodeKey];
	if (!node) {
		throw new Error(
			`Node with key "${extensionKey}" not found on manifest for extension type "${extensionType}" and key "${extensionKey}"!`,
		);
	}
	return node;
}

export async function getExtensionModuleNode(
	extensionProvider: ExtensionProvider,
	extensionType: ExtensionType,
	extensionKey: ExtensionKey,
	// eslint-disable-next-line @typescript-eslint/no-explicit-any -- Generic extension types; any required for provider compatibility
): Promise<ExtensionModuleNode<any>> {
	const [extKey, nodeKey] = getExtensionKeyAndNodeKey(extensionKey, extensionType);
	// @ts-expect-error TS2345 - extension key segments come from splitting the caller-supplied key
	const manifest = await extensionProvider.getExtension(extensionType, extKey);
	// @ts-expect-error TS2345 - extension key segments come from splitting the caller-supplied key
	return getNodeFromManifest(manifest, extKey, nodeKey, extensionType, extensionKey);
}

// eslint-disable-next-line @atlaskit/volt-strict-mode/no-multiple-exports
export function getExtensionModuleNodeMaybePreloaded(
	extensionProvider: ExtensionProvider,
	extensionType: ExtensionType,
	extensionKey: ExtensionKey,
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
): Promise<ExtensionModuleNode<any>> | ExtensionModuleNode<any> {
	const [extKey, nodeKey] = getExtensionKeyAndNodeKey(extensionKey, extensionType);
	// @ts-expect-error TS2345 - extension key segments come from splitting the caller-supplied key
	const manifest = extensionProvider?.getPreloadedExtension?.(extensionType, extKey);
	if (manifest) {
		// @ts-expect-error TS2345 - extension key segments come from splitting the caller-supplied key
		return getNodeFromManifest(manifest, extKey, nodeKey, extensionType, extensionKey);
	} else {
		return extensionProvider /* @ts-expect-error TS2345 - split extension key */
			.getExtension(extensionType, extKey)
			.then((manifest) =>
				// @ts-expect-error TS2345 - extension key segments come from splitting the caller-supplied key
				getNodeFromManifest(manifest, extKey, nodeKey, extensionType, extensionKey),
			);
	}
}

/**
 * Gets `__` prefixed properties from an extension node module definition
 */
// eslint-disable-next-line @atlaskit/volt-strict-mode/no-multiple-exports
export async function getExtensionModuleNodePrivateProps(
	extensionProvider: ExtensionProvider,
	extensionType: ExtensionType,
	extensionKey: ExtensionKey,
): Promise<{
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	[prop: string]: any;
}> {
	const moduleNode = await getExtensionModuleNode(extensionProvider, extensionType, extensionKey);
	return Object.keys(moduleNode)
		.filter((key) => key.startsWith('__'))
		.reduce(
			(acc, key) => {
				// Ignored via go/ees005
				// eslint-disable-next-line @typescript-eslint/no-explicit-any
				acc[key] = (moduleNode as any)[key];
				return acc;
			},
			{} as {
				// Ignored via go/ees005
				// eslint-disable-next-line @typescript-eslint/no-explicit-any
				[prop: string]: any;
			},
		);
}

// eslint-disable-next-line @atlaskit/volt-strict-mode/no-multiple-exports
export function getNodeRenderer<T extends Parameters>(
	extensionProvider: ExtensionProvider,
	extensionType: ExtensionType,
	extensionKey: ExtensionKey,
	errorActionSubject: ACTION_SUBJECT.EDITOR | ACTION_SUBJECT.RENDERER,
): React.ComponentType<{
	actions?: MultiBodiedExtensionActions;
	isSelected?: boolean;
	node: ExtensionParams<T>;
	references?: ReferenceEntity[];
	showUnknownMacroPlaceholder?: boolean;
}> &
	Loadable.LoadableComponent {
	// Returns a component when the preloaded renderer is available synchronously, or a promise otherwise.
	const loadNodeRenderer = () => {
		const maybePromise = getExtensionModuleNodeMaybePreloaded(
			extensionProvider,
			extensionType,
			extensionKey,
		);
		if (maybePromise instanceof Promise) {
			return maybePromise.then((node) => resolveImport(node.render()));
		}

		const preloaded = (maybePromise as PreloadableExtensionModuleNode)?.renderSync?.();
		// Only product implemented preloading will return sync result
		// However the out-of-box won't handle this. Confluence uses a custom implementation
		return preloaded ? resolveImportSync(preloaded) : resolveImport(maybePromise.render());
	};

	const loadNodeRendererNoWrappedPromise = () => {
		const maybePromise = getExtensionModuleNodeMaybePreloaded(
			extensionProvider,
			extensionType,
			extensionKey,
		);
		if (maybePromise instanceof Promise) {
			return maybePromise.then((node) => resolveImport(node.render()));
		}

		const preloaded = (maybePromise as PreloadableExtensionModuleNode)?.renderSync?.();
		// Only product implemented preloading will return sync result
		// However the out-of-box won't handle this. Confluence uses a custom implementation
		return preloaded
			? // eslint-disable-next-line @typescript-eslint/no-explicit-any
				(resolveImportSync(preloaded) as any)
			: resolveImport(maybePromise.render());
	};
	// Ignored via go/ees005
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	const getNodeRenderer = Loadable<NodeRendererProps, any>({
		loader: loadNodeRendererNoWrappedPromise,
		// react-loadable passes all props from <NodeRenderer> to the loading component at runtime,
		// but its TypeScript types only expect LoadingComponentProps. We cast here because
		// ExtensionLoading accepts additional props (node, showUnknownMacroPlaceholder) that
		// react-loadable will pass through but doesn't know about in its type definitions.
		loading: ExtensionLoading as React.ComponentType<LoadingComponentProps>,
	});
	// We have to make sure the Loadable is assigned the name "getNodeRenderer" by Babel.
	// This loadable name is used by Babel to inject _maybeSyncLoader: true.
	// confluence/next/tools/config/loadableBabelPluginOptions.config.js (see HOT-307098)
	const LoadableNodeRenderer = getNodeRenderer;
	type LoadedNodeRenderer =
		| React.ComponentType<NodeRendererProps>
		| React.LazyExoticComponent<React.ComponentType<NodeRendererProps>>;

	// Keep component identity and state if loadNodeRenderer() changes
	let CachedNodeRenderer: LoadedNodeRenderer | undefined;
	const LazyNodeRenderer = (props: NodeRendererProps): React.JSX.Element => {
		if (!CachedNodeRenderer) {
			const result = loadNodeRenderer();
			CachedNodeRenderer =
				result instanceof Promise
					? React.lazy(() => result.then((Component) => ({ default: Component })))
					: result;
		}

		// eslint-disable-next-line react/jsx-props-no-spreading
		return <CachedNodeRenderer {...props} />;
	};

	const NodeRenderer = (props: NodeRendererProps): React.JSX.Element => {
		const errorFallback = React.useCallback(
			(error: Error) => renderExtensionLoadingError(error, props),
			[props],
		);
		if (!isExperimentEnabled('platform_editor_loosely_lazy_migration')) {
			// eslint-disable-next-line react/jsx-props-no-spreading
			return <LoadableNodeRenderer {...props} />;
		}

		return (
			<ErrorBoundary component={errorActionSubject} fallbackComponent={errorFallback}>
				<React.Suspense fallback={props.loadingFallback ?? null}>
					{/* eslint-disable-next-line react/jsx-props-no-spreading */}
					<LazyNodeRenderer {...props} />
				</React.Suspense>
			</ErrorBoundary>
		);
	};

	NodeRenderer.preload = () =>
		isExperimentEnabled('platform_editor_loosely_lazy_migration')
			? undefined
			: LoadableNodeRenderer.preload();

	return NodeRenderer;
}
// eslint-disable-next-line @atlaskit/editor/no-re-export
export { getExtensionManifest } from './getExtensionManifest';
