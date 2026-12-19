import React from 'react';

import type { ACTION_SUBJECT } from '../analytics/types/enums';
import { ErrorBoundary } from '../ui/ErrorBoundary';
import { getExtensionKeyAndNodeKey } from './manifest-helpers';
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
	ExtensionType,
	PreloadableExtensionModuleNode,
} from './types/extension-manifest';
import type { Parameters } from './types/extension-parameters';

/**
 * The synchronous counterpart of `getNodeRenderer`: returns the component for an extension whose
 * manifest is already in hand, so that it renders in the first pass.
 *
 * There are two supported ways to render an extension node from a manifest:
 * - asynchronous, `getNodeRenderer`: the manifest comes from `ExtensionProvider.getExtension`, so
 *   the node sits behind a lazy wrapper and shows a loading state first;
 * - synchronous, this function: the product has the manifest before rendering (a provider
 *   registered with `ProviderFactory.setResolvedProvider` returned it from
 *   `getPreloadedExtension`), so there is nothing to wait for and no lazy wrapper.
 *
 * Why this does not go through `getNodeRenderer`: its lazy wrapper cannot render in the first pass
 * in general (the `react-loosely-lazy` implementation is always asynchronous), and on the server a
 * lazy component is reported for preload although the client has no chunk to preload for it, which
 * costs the page its hydration. A resolved node needs neither, so `getNodeRenderer` is left as it
 * is and this stays a separate, opt-in entry.
 *
 * Returns `undefined` when the manifest has no node for the key or the node has no `renderSync`
 * result. The caller then falls back to the asynchronous flow.
 *
 * Both flows must render the same thing for the same node: the same component, the same props, the
 * same error fallback (`renderExtensionLoadingError`). `extension-handlers.spec.tsx` pins that.
 * Keep it passing when changing either one.
 *
 * Code splitting is the product's job on this path. `getNodeRenderer` puts the node behind a lazy
 * wrapper, so a manifest whose `render` is a dynamic import is split there. Here the component is
 * rendered as it is: the product returns a component that is split inside, or one that is static
 * on purpose. This function adds no Suspense boundary, so a component that is itself a
 * `React.lazy` component is not supported yet. `extension-handlers.spec.tsx` pins that ("the
 * synchronous flow puts no Suspense boundary around the component"). Whoever adds the boundary
 * changes that test with it and covers both flows.
 *
 * The result is a new component type on every call. Callers memoize on the manifest object, the
 * way they memoize `getNodeRenderer` on the provider.
 */
export function getResolvedNodeRenderer<T extends Parameters>(
	// eslint-disable-next-line @typescript-eslint/no-explicit-any -- Generic extension types; any required for provider compatibility
	manifest: ExtensionManifest<any>,
	extensionType: ExtensionType,
	extensionKey: ExtensionKey,
	errorActionSubject: ACTION_SUBJECT.EDITOR | ACTION_SUBJECT.RENDERER,
):
	| React.ComponentType<{
			actions?: MultiBodiedExtensionActions;
			isSelected?: boolean;
			node: ExtensionParams<T>;
			references?: ReferenceEntity[];
			showUnknownMacroPlaceholder?: boolean;
	  }>
	| undefined {
	const [, nodeKey] = getExtensionKeyAndNodeKey(extensionKey, extensionType);
	const moduleNode: Partial<PreloadableExtensionModuleNode> | undefined =
		// @ts-expect-error TS2538 (FUN-1770 migration; preserve existing behavior)
		manifest.modules.nodes?.[nodeKey];
	// Unlike on the asynchronous path, `renderSync` is called without `preloadRender` first. A
	// manifest returned by a resolved provider is expected to be renderable as it is.
	const preloaded = moduleNode?.renderSync?.();
	if (!preloaded) {
		return undefined;
	}

	const ResolvedComponent = resolveImportSync(
		preloaded,
	) as unknown as React.ComponentType<NodeRendererProps>;

	const ResolvedNodeRenderer = (props: NodeRendererProps): React.JSX.Element => {
		// The same boundary and fallback as the asynchronous flow, so that an extension that throws
		// looks the same whichever way it was resolved. Not memoized: it closes over `props`, which
		// is a new object on every render, and the boundary only calls it after an error.
		const errorFallback = (error: Error): React.JSX.Element =>
			renderExtensionLoadingError(error, props);

		return (
			<ErrorBoundary component={errorActionSubject} fallbackComponent={errorFallback}>
				{/* eslint-disable-next-line react/jsx-props-no-spreading */}
				<ResolvedComponent {...props} />
			</ErrorBoundary>
		);
	};
	ResolvedNodeRenderer.displayName = 'ResolvedNodeRenderer';

	return ResolvedNodeRenderer;
}
