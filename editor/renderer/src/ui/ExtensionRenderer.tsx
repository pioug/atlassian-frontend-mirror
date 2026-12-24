/**
 * @jsxRuntime classic
 * @jsx jsx
 */

import React from 'react';

// eslint-disable-next-line @typescript-eslint/consistent-type-imports, @atlaskit/ui-styling-standard/use-compiled -- emotion jsx pragma; go/DSP-18766
import { css, jsx } from '@emotion/react';
// oxlint-ignore @typescript-eslint/consistent-type-imports -- classic @jsx jsx factory + jsx.JSX.Element types
import memoizeOne from 'memoize-one';

import type { Layout as ExtensionLayout } from '@atlaskit/adf-schema/extensions';
import { ACTION_SUBJECT } from '@atlaskit/editor-common/analytics/types/enums';
import type {
	ExtensionHandlers,
	ExtensionParams,
	MultiBodiedExtensionActions,
} from '@atlaskit/editor-common/extensions/extension-handler';
import { getNodeRenderer } from '@atlaskit/editor-common/extensions/extension-handlers';
import type { Parameters } from '@atlaskit/editor-common/extensions/extension-parameters';
import type { ExtensionProvider } from '@atlaskit/editor-common/extensions/extension-provider';
import { getResolvedNodeRenderer } from '@atlaskit/editor-common/extensions/get-resolved-node-renderer';
import { getExtensionKeyAndNodeKey } from '@atlaskit/editor-common/extensions/manifest-helpers';
import type ProviderFactory from '@atlaskit/editor-common/provider-factory/provider-factory';
import { WithProviders } from '@atlaskit/editor-common/provider-factory/with-providers';
import { getExtensionRenderer } from '@atlaskit/editor-common/utils/extension-handler';
import type { Mark as PMMark } from '@atlaskit/editor-prosemirror/model';
import { token } from '@atlaskit/tokens';

import type { RendererContext } from '../react/types';

interface Props {
	actions?: MultiBodiedExtensionActions;
	children: ({
		isExtensionProviderPending,
		node,
		result,
	}: {
		isExtensionProviderPending: boolean;
		node: ExtensionParams<Parameters>;
		result?: JSX.Element | null;
	}) => JSX.Element;
	extensionHandlers?: ExtensionHandlers;
	extensionKey: string;
	extensionType: string;
	// Ignored via go/ees005
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	getContent?: () => any;
	layout?: ExtensionLayout;
	localId?: string;
	marks?: PMMark[];
	// Ignored via go/ees005
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	parameters?: any;
	providers?: ProviderFactory;
	rendererContext: RendererContext;
	text?: string;
	type: 'extension' | 'inlineExtension' | 'bodiedExtension' | 'multiBodiedExtension';
}

interface State {
	extensionProvider?: ExtensionProvider | null;
}

const inlineExtensionStyle = css({
	display: 'inline-block',
	maxWidth: '100%',
	verticalAlign: 'middle',
	// 0px margin top is important here.
	// When running on server-side emotion will generate style tags before elements.
	// This caused packages/editor/editor-common/src/styles/shared/block-marks.ts to override the margin-top.
	// However as soon as the styles are extracted to <head> it adds back the margin.
	// The timing is tricky as it happens to be when UFO collects the dimension for the placeholder for TTVC calculation.
	// This resulted 1px mismatch on the image. Further cause everything on page to shift by 1px.
	// es-lint-disable-next-line @atlaskit/design-system/ensure-design-token-usage
	margin: `0px 1px ${token('space.050')}`,
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors -- Ignored via go/DSP-18766
	'& .rich-media-item': {
		maxWidth: '100%',
	},
});

const plainTextMacroStyle = css({
	display: 'inline',
	verticalAlign: 'baseline',

	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors
	'[data-macro-body]': {
		display: 'inline',
	},
});

/**
 * Renders extension (macro) nodes inside the ADF renderer.
 *
 * A node is resolved in this order, and the first step that produces a result wins:
 *
 * 1. `extensionHandlers[extensionType]`: a product handler, synchronous.
 * 2. The resolved extension provider (`ProviderFactory.setResolvedProvider`), asked for the
 *    node's manifest with `getPreloadedExtension`: synchronous, opt-in, and controlled by the
 *    product through what that provider returns. An inline node is offered to it only when the
 *    provider sets `hydrationSafeInlineExtension`, a second opt-in: its promise that the node
 *    hydrates from server HTML inside its paragraph.
 * 3. The extension provider Promise (`ProviderFactory.setProvider`): asynchronous, so the node
 *    renders after the Promise settles and never during a server render.
 *
 * Steps 2 and 3 are the two supported flows for manifest-based extensions. They have to render the
 * same thing for the same node; `extension-renderer-resolver.spec.tsx` pins that. A change to one
 * of them has to account for the other.
 *
 * The one intended difference is the element that wraps an inline node: a `div` in step 3, a
 * `span` in step 2 (`ResolvedInlineNodeRendererWrapper` says why).
 * `extension-renderer-resolver-inline.spec.tsx` pins both, and that step 2 is skipped for an
 * inline node of a provider without `hydrationSafeInlineExtension`.
 */
export default function ExtensionRenderer(props: Props): jsx.JSX.Element {
	const {
		extensionHandlers,
		rendererContext,
		extensionType,
		extensionKey,
		parameters,
		getContent,
		text,
		type,
		localId,
		marks,
		actions,
		children,
	} = props;

	const isMounted = React.useRef(true);
	const localGetNodeRenderer = React.useMemo(() => memoizeOne(getNodeRenderer), []);
	// Memoized on the manifest object, so the component type stays the same across re-renders for
	// as long as the resolver returns the same manifest. A new component type would remount the
	// extension.
	const localGetResolvedNodeRenderer = React.useMemo(() => memoizeOne(getResolvedNodeRenderer), []);
	// Read during render, not subscribed to: unlike the Promise provider it has to be usable in the
	// first pass, including on the server, where no state update ever arrives. `undefined` unless a
	// product registered one, which is what keeps this flow opt-in.
	//
	// The method itself is called optionally: the factory is the consumer's, so it can be an
	// instance from a copy of editor-common that predates resolved providers. A consumer that
	// never opted in must not fail here.
	const resolvedExtensionProvider = props.providers?.getResolvedProvider?.('extensionProvider');
	/**
	 * null -> provider promise not yet settled (pending)
	 * undefined -> provider promise rejected (settled, no provider available)
	 * <provider> -> provider promise resolved
	 */
	const [extensionProvider, setExtensionProvider] = React.useState<
		ExtensionProvider | null | undefined
	>(null);

	const handleProvider = React.useCallback(
		(_name: keyof State, providerPromise?: Promise<ExtensionProvider>) => {
			providerPromise?.then(
				(provider) => {
					if (isMounted.current) {
						setExtensionProvider(provider);
					}
				},
				() => {
					// Consumers can use this to distinguish a rejected provider from a pending one
					if (isMounted.current) {
						setExtensionProvider(undefined);
					}
				},
			);
		},
		[],
	);

	const renderExtensionNode = React.useCallback(
		(
			extensionProvider: ExtensionProvider | null | undefined,
			isExtensionProviderPending: boolean,
		) => {
			const fragmentLocalId = marks?.find((m) => m.type.name === 'fragment')?.attrs?.localId;

			// Extension handlers read the macro body off `node.content`, so this is the one place that
			// always has to serialize. `getContent` is what makes it a single pass instead of one per
			// ancestor node.
			const node = {
				type,
				extensionKey,
				extensionType,
				parameters,
				content: getContent?.() || text,
				localId,
				fragmentLocalId,
			};

			const isPlainTextMacro = Boolean(node?.parameters?.macroParams?.__bodyContent);

			let result: JSX.Element | null = null;

			try {
				if (extensionHandlers && extensionHandlers[extensionType]) {
					const render = getExtensionRenderer(extensionHandlers[extensionType]);
					result = render(node, rendererContext.adDoc);
				}

				// Synchronous, product-controlled resolution.
				//
				// Intent: let a product that already has its extension manifests render an extension
				// in the first pass, so the server HTML contains it and the client hydrates the same
				// tree instead of swapping a handler for the provider after the manifest loads.
				//
				// Control: there is deliberately no platform feature gate here. This branch runs only
				// when a product registered a resolved provider AND that provider's
				// `getPreloadedExtension` returns a manifest for this extension. The product decides
				// both, behind its own experiment (the first adopter is Confluence's unified extension
				// rendering, rolled out in phases `confluence_unified_ext_phase_N`). When the provider
				// is absent, returns nothing or throws, the code below runs exactly as it did before
				// this branch existed.
				//
				// What a registered provider has to keep to:
				// - Return the same manifest object for the same type and key on every call. The
				//   component type is keyed on it, and a new object remounts the extension.
				// - Give the same answer during the server render and the hydrating client render, or
				//   hydration fails for the surrounding content.
				// - The module node has to implement `renderSync` (`PreloadableExtensionModuleNode`).
				//   Without it the node takes the asynchronous path below.
				// - Code-split what the module node renders. This branch renders the component that
				//   `renderSync` returns as it is. There is no lazy wrapper around it, unlike on
				//   the asynchronous path below, so the platform does not split it. Return a
				//   component that loads its heavy part lazily inside, or one that is static on
				//   purpose. `React.lazy` with its own Suspense boundary is the default for code
				//   that runs in every product; a product may use its own lazy mechanism
				//   (Confluence uses `@confluence/loadable`). A component that is itself a
				//   `React.lazy` component is not supported yet: nothing here puts a Suspense
				//   boundary around it. Add one to `getResolvedNodeRenderer` first, with tests for
				//   both flows.
				//
				// Upcoming work (tracked in CCP-10411):
				// - A provider may answer with a manifest whose node renders a pending or not-found
				//   state of its own. That is the product's concern and needs nothing here.
				//
				// Inline nodes:
				// - An inline node takes this path only when the resolved provider sets
				//   `hydrationSafeInlineExtension`: its promise that an inline extension of it hydrates
				//   from server HTML inside its paragraph (`ExtensionProvider` documents it).
				//   Without it the provider is not asked about the node, whatever it would answer,
				//   and the node takes the asynchronous path below, as it did before this branch
				//   existed. The provider is asked by type and key and cannot tell an inline node
				//   from a block one, so the node kind is decided here, from that property.
				// - An inline node on this path is wrapped in `ResolvedInlineNodeRendererWrapper`, a
				//   `span`, and not in `InlineNodeRendererWrapper`, a `div`. This path puts the node
				//   into server HTML, and an HTML parser closes the paragraph at a `div`.
				// - The `span` is an element and nothing else: no lazy wrapper and no Suspense
				//   boundary. What the list above says about code splitting holds for an inline
				//   node as it does for a block one.
				// - The wrapper covers itself only. A component that renders a `div`, or any other
				//   element that closes a paragraph, breaks the paragraph the same way. A provider
				//   that returns a manifest for an inline node either gives it a component that
				//   renders phrasing content, or repairs the parsed tree before it hydrates.
				if (
					!result &&
					(node.type !== 'inlineExtension' ||
						resolvedExtensionProvider?.hydrationSafeInlineExtension)
				) {
					try {
						// The same arguments `getExtension` gets on the asynchronous path: the key
						// without its module node part, which `getResolvedNodeRenderer` reads itself.
						const [resolvedExtensionKey] = getExtensionKeyAndNodeKey(extensionKey, extensionType);
						const resolvedManifest = resolvedExtensionProvider?.getPreloadedExtension?.(
							extensionType,
							// @ts-expect-error TS2345 (FUN-1770 migration; preserve existing behavior)
							resolvedExtensionKey,
						);
						// `undefined` when the manifest's node cannot render synchronously: fall through
						// to the asynchronous provider below.
						const ResolvedNodeRenderer =
							resolvedManifest &&
							localGetResolvedNodeRenderer(
								resolvedManifest,
								extensionType,
								extensionKey,
								ACTION_SUBJECT.RENDERER,
							);

						if (ResolvedNodeRenderer) {
							if (node.type === 'multiBodiedExtension') {
								result = <ResolvedNodeRenderer node={node} actions={actions} />;
							} else if (node.type === 'inlineExtension') {
								result = (
									<ResolvedInlineNodeRendererWrapper isPlainTextMacro={isPlainTextMacro}>
										<ResolvedNodeRenderer node={node} />
									</ResolvedInlineNodeRendererWrapper>
								);
							} else {
								result = <ResolvedNodeRenderer node={node} />;
							}
						}
					} catch {
						// `getPreloadedExtension` is product code and `renderSync` belongs to the manifest it
						// returned; both run while this node renders. A failure in either must cost the
						// node its first-pass render only. Caught here, not by the outer `catch`, which
						// would skip the asynchronous provider below too, and on every later render.
					}
				}

				if (!result && extensionProvider) {
					const NodeRenderer = localGetNodeRenderer(
						extensionProvider,
						extensionType,
						extensionKey,
						ACTION_SUBJECT.RENDERER,
					);
					if (node.type === 'multiBodiedExtension') {
						result = <NodeRenderer node={node} actions={actions} />;
					} else if (node.type === 'inlineExtension') {
						result = (
							<InlineNodeRendererWrapper isPlainTextMacro={isPlainTextMacro}>
								<NodeRenderer node={node} />
							</InlineNodeRendererWrapper>
						);
					} else {
						result = <NodeRenderer node={node} />;
					}
				}
			} catch {
				/** We don't want this error to block renderer */
				/** We keep rendering the default content */
			}

			return children({ isExtensionProviderPending, node, result });
		},
		[
			actions,
			children,
			getContent,
			extensionHandlers,
			extensionKey,
			extensionType,
			localGetNodeRenderer,
			localGetResolvedNodeRenderer,
			localId,
			marks,
			parameters,
			rendererContext?.adDoc,
			resolvedExtensionProvider,
			text,
			type,
		],
	);

	const setupAndRenderExtensionNode = React.useCallback(
		(providers: { extensionProvider?: Promise<ExtensionProvider> }) => {
			if (extensionProvider === null && providers.extensionProvider) {
				handleProvider('extensionProvider', providers.extensionProvider);
			}

			return renderExtensionNode(
				extensionProvider,
				Boolean(providers.extensionProvider) && extensionProvider === null,
			);
		},
		[extensionProvider, handleProvider, renderExtensionNode],
	);

	React.useEffect(() => {
		isMounted.current = true;
		return () => {
			isMounted.current = false;
		};
	}, []);

	if (!props.providers) {
		return setupAndRenderExtensionNode({});
	}

	return (
		<WithProviders
			// eslint-disable-next-line @atlassian/perf-linting/no-unstable-inline-props -- Ignored via go/ees017 (to be fixed)
			providers={['extensionProvider']}
			providerFactory={props.providers}
			renderNode={setupAndRenderExtensionNode}
		/>
	);
}

export const InlineNodeRendererWrapper = ({
	children,
	isPlainTextMacro,
	ssrPlaceholder,
	ssrPlaceholderReplace,
}: React.PropsWithChildren<{
	isPlainTextMacro?: boolean;
	ssrPlaceholder?: string;
	ssrPlaceholderReplace?: string;
}>): jsx.JSX.Element => {
	return (
		<div
			// eslint-disable-next-line @atlaskit/ui-styling-standard/no-classname-prop -- Ignored via go/DSP-18766
			className={`inline-extension-renderer ${isPlainTextMacro ? 'plain-text-macro' : ''}`}
			css={[inlineExtensionStyle, isPlainTextMacro && plainTextMacroStyle]}
			data-ssr-placeholder={ssrPlaceholder}
			data-ssr-placeholder-replace={ssrPlaceholderReplace}
		>
			{children}
		</div>
	);
};

/**
 * Wraps an inline extension that the resolved extension provider answered for. Only a provider
 * that sets `hydrationSafeInlineExtension` is asked about one.
 *
 * The same class names and styles as `InlineNodeRendererWrapper`, on a `span` and not a `div`. The
 * wrapper sits in the inline node's `span`, inside a paragraph. On the asynchronous path the node
 * never reaches server HTML, so its `div` is only ever created with the DOM API, which accepts a
 * `div` anywhere. On this path the node is in the server HTML: an HTML parser ends the paragraph
 * at the `div` and moves it out, the tree no longer matches what React renders, and hydration
 * fails for all of the content around it. A `span` stays where the server put it.
 *
 * `InlineNodeRendererWrapper` is exported and used by products, so it keeps its element: changing
 * it would change the markup of consumers that never registered a resolved provider.
 *
 * Not exported. It has no placeholder props: those exist for a product's server-side placeholder,
 * which this path does not have, because the node itself is in the server HTML.
 */
const ResolvedInlineNodeRendererWrapper = ({
	children,
	isPlainTextMacro,
}: React.PropsWithChildren<{
	isPlainTextMacro?: boolean;
}>): jsx.JSX.Element => {
	return (
		<span
			// eslint-disable-next-line @atlaskit/ui-styling-standard/no-classname-prop -- Ignored via go/DSP-18766
			className={`inline-extension-renderer ${isPlainTextMacro ? 'plain-text-macro' : ''}`}
			css={[inlineExtensionStyle, isPlainTextMacro && plainTextMacroStyle]}
		>
			{children}
		</span>
	);
};
