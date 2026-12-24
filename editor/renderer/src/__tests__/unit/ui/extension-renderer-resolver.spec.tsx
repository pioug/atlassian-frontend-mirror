import React, { useEffect } from 'react';

import { hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { IntlProvider } from 'react-intl';

import { getSchemaBasedOnStage } from '@atlaskit/adf-schema/schema-default';
import combineExtensionProviders from '@atlaskit/editor-common/extensions/combine-extension-providers';
import type {
	ExtensionHandlers,
	ExtensionParams,
	MultiBodiedExtensionActions,
} from '@atlaskit/editor-common/extensions/extension-handler';
import type {
	ExtensionManifest,
	PreloadableExtensionModuleNode,
} from '@atlaskit/editor-common/extensions/extension-manifest';
import type { Parameters } from '@atlaskit/editor-common/extensions/extension-parameters';
import type { ExtensionProvider } from '@atlaskit/editor-common/extensions/extension-provider';
import ProviderFactory from '@atlaskit/editor-common/provider-factory/provider-factory';
import {
	createFakeExtensionManifest,
	createFakeExtensionProvider,
	createFakeModule,
} from '@atlaskit/editor-test-helpers/extensions';
import { screen } from '@atlassian/testing-library/screen';
import { act, render, waitFor } from '@atlassian/testing-library/testing-library/react';

import type { RendererContext } from '../../../react/types';
import ExtensionRenderer from '../../../ui/ExtensionRenderer';

/**
 * `ExtensionRenderer` has two ways to reach an extension provider:
 *
 * - asynchronous: the Promise set with `ProviderFactory.setProvider`, rendered through
 *   `getNodeRenderer`;
 * - synchronous: the provider set with `ProviderFactory.setResolvedProvider`, asked for the
 *   node's manifest through `getPreloadedExtension` and rendered through `getResolvedNodeRenderer`.
 *
 * These tests cover the synchronous one and pin the two against each other. A change to either
 * flow has to keep the parity test passing.
 */
describe('ExtensionRenderer - resolved extension provider', () => {
	const EXTENSION_TYPE = 'fake.confluence';
	const EXTENSION_KEY = 'macro';
	const LOCAL_ID = 'c145e554-f571-4208-a0f1-2170e1987722';
	const PARAMETERS = { macroParams: { title: { value: 'Hello' } } };

	type MacroProps = {
		actions?: MultiBodiedExtensionActions;
		node: ExtensionParams<Parameters>;
	};
	type NodeType = 'extension' | 'inlineExtension' | 'bodiedExtension' | 'multiBodiedExtension';

	const rendererContext: RendererContext = {
		adDoc: { type: 'doc', version: 1, content: [] },
		schema: getSchemaBasedOnStage('stage0'),
	};

	const ResolvedMacro = ({ node }: MacroProps) => (
		<div>{`Resolved macro: ${node.extensionKey}`}</div>
	);
	const AsyncMacro = () => <div>Async macro</div>;

	// A manifest whose node hands over its component without a Promise, the way a product's
	// preloaded manifest does.
	const createResolvedManifest = (
		Component: React.ComponentType<MacroProps> = ResolvedMacro,
		{
			renderSync = () => Component,
			withRenderSync = true,
		}: {
			renderSync?: PreloadableExtensionModuleNode['renderSync'];
			withRenderSync?: boolean;
		} = {},
	): ExtensionManifest => {
		const manifest = createFakeExtensionManifest({
			title: 'Resolved macro',
			type: EXTENSION_TYPE,
			extensionKey: EXTENSION_KEY,
		});
		const defaultNode = manifest.modules.nodes!['default'];
		if (withRenderSync) {
			// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
			const resolvedNode: PreloadableExtensionModuleNode = {
				...defaultNode,
				render: createFakeModule(Component),
				renderSync,
				preloadRender: () => Promise.resolve(),
			};
			manifest.modules.nodes!['default'] = resolvedNode;
		} else {
			// @ts-expect-error TS2322 (FUN-1770 migration; preserve existing behavior)
			manifest.modules.nodes!['default'] = { ...defaultNode, render: createFakeModule(Component) };
		}
		return manifest;
	};

	const createResolvedProvider = (
		getPreloadedExtension?: ExtensionProvider['getPreloadedExtension'],
	): ExtensionProvider => ({
		getAutoConverter: () => Promise.resolve([]),
		getExtension: () => Promise.resolve(undefined),
		getExtensions: () => Promise.resolve([]),
		search: () => Promise.resolve([]),
		getPreloadedExtension,
	});

	const createAsyncProviders = (Component: (props: MacroProps) => React.JSX.Element = AsyncMacro) =>
		ProviderFactory.create({
			extensionProvider: Promise.resolve(
				combineExtensionProviders([
					createFakeExtensionProvider(EXTENSION_TYPE, EXTENSION_KEY, Component),
				]),
			),
		});

	const renderExtension = ({
		providers,
		extensionHandlers,
		extensionKey = EXTENSION_KEY,
		type = 'extension',
		actions,
	}: {
		actions?: MultiBodiedExtensionActions;
		extensionHandlers?: ExtensionHandlers;
		extensionKey?: string;
		providers?: ProviderFactory;
		type?: NodeType;
	}) => (
		<IntlProvider locale="en">
			<ExtensionRenderer
				providers={providers}
				extensionHandlers={extensionHandlers}
				rendererContext={rendererContext}
				extensionType={EXTENSION_TYPE}
				extensionKey={extensionKey}
				parameters={PARAMETERS}
				localId={LOCAL_ID}
				text="Default content"
				type={type}
				actions={actions}
			>
				{({ result }) => <div data-testid="extension">{result ?? 'Default content'}</div>}
			</ExtensionRenderer>
		</IntlProvider>
	);

	// Waits for the Promise provider to settle and for the lazy wrapper of `getNodeRenderer` to
	// load the node.
	const waitForAsyncMacro = () =>
		waitFor(() => expect(screen.getByTestId('extension')).toHaveTextContent('Async macro'));

	it('renders the resolved node in the first render', async () => {
		const manifest = createResolvedManifest();
		const providers = ProviderFactory.create({});
		providers.setResolvedProvider(
			'extensionProvider',
			createResolvedProvider(() => manifest),
		);

		render(renderExtension({ providers }));

		// No act() and no preload before this assertion: the node is there synchronously.
		expect(screen.getByTestId('extension')).toHaveTextContent('Resolved macro: macro');
		await expect(document.body).toBeAccessible();
	});

	// The same arguments as the asynchronous `getExtension` gets: the key names the extension, and
	// the module node is picked from the manifest afterwards.
	it('asks the resolved provider by extension type and key, without the module node key', () => {
		const manifest = createResolvedManifest();
		const getPreloadedExtension = jest.fn(() => manifest);
		const providers = ProviderFactory.create({});
		providers.setResolvedProvider(
			'extensionProvider',
			createResolvedProvider(getPreloadedExtension),
		);

		render(renderExtension({ providers, extensionKey: `${EXTENSION_KEY}:zone` }));

		expect(getPreloadedExtension).toHaveBeenCalledWith(EXTENSION_TYPE, EXTENSION_KEY);
	});

	it('passes actions to a multi-bodied node', () => {
		const actions = {} as MultiBodiedExtensionActions;
		const macroSpy = jest.fn((_props: MacroProps) => <div>Multi-bodied macro</div>);
		const manifest = createResolvedManifest(macroSpy);
		const providers = ProviderFactory.create({});
		providers.setResolvedProvider(
			'extensionProvider',
			createResolvedProvider(() => manifest),
		);

		render(renderExtension({ providers, type: 'multiBodiedExtension', actions }));

		expect(screen.getByTestId('extension')).toHaveTextContent('Multi-bodied macro');
		// @ts-expect-error TS2532 (FUN-1770 migration; preserve existing behavior)
		expect(macroSpy.mock.calls[0][0].actions).toBe(actions);
	});

	it('falls through to the asynchronous provider when the resolved provider returns nothing', async () => {
		const getPreloadedExtension = jest.fn(() => undefined);
		const providers = createAsyncProviders();
		providers.setResolvedProvider(
			'extensionProvider',
			createResolvedProvider(getPreloadedExtension),
		);

		render(renderExtension({ providers }));

		expect(getPreloadedExtension).toHaveBeenCalled();
		expect(screen.getByTestId('extension')).toHaveTextContent('Default content');

		await waitForAsyncMacro();
	});

	it('falls through when the resolved node cannot render synchronously', async () => {
		const manifest = createResolvedManifest(ResolvedMacro, { withRenderSync: false });
		const providers = createAsyncProviders();
		providers.setResolvedProvider(
			'extensionProvider',
			createResolvedProvider(() => manifest),
		);

		render(renderExtension({ providers }));

		expect(screen.getByTestId('extension')).toHaveTextContent('Default content');

		await waitForAsyncMacro();
	});

	// The resolved provider is product code that runs while the node renders. When it fails, the
	// node loses its first-pass render only: it must still reach the Promise provider, as it did
	// before the product opted in.
	it('falls through to the asynchronous provider when the resolved provider throws', async () => {
		const getPreloadedExtension = jest.fn((): ExtensionManifest | undefined => {
			throw new Error('The resolved provider failed');
		});
		const providers = createAsyncProviders();
		providers.setResolvedProvider(
			'extensionProvider',
			createResolvedProvider(getPreloadedExtension),
		);

		render(renderExtension({ providers }));

		expect(getPreloadedExtension).toHaveBeenCalled();
		expect(screen.getByTestId('extension')).toHaveTextContent('Default content');

		await waitForAsyncMacro();
	});

	it('falls through to the asynchronous provider when the resolved node throws from renderSync', async () => {
		const renderSync = jest.fn((): never => {
			throw new Error('renderSync failed');
		});
		const manifest = createResolvedManifest(ResolvedMacro, { renderSync });
		const providers = createAsyncProviders();
		providers.setResolvedProvider(
			'extensionProvider',
			createResolvedProvider(() => manifest),
		);

		render(renderExtension({ providers }));

		expect(renderSync).toHaveBeenCalled();
		expect(screen.getByTestId('extension')).toHaveTextContent('Default content');

		await waitForAsyncMacro();
	});

	it('renders as before when only a Promise provider is set', async () => {
		const providers = createAsyncProviders();

		render(renderExtension({ providers }));

		expect(screen.getByTestId('extension')).toHaveTextContent('Default content');

		await waitForAsyncMacro();
	});

	it('renders as before when the resolved provider has no getPreloadedExtension', async () => {
		const providers = createAsyncProviders();
		providers.setResolvedProvider('extensionProvider', createResolvedProvider());

		render(renderExtension({ providers }));

		expect(screen.getByTestId('extension')).toHaveTextContent('Default content');

		await waitForAsyncMacro();
	});

	// The factory comes from the consumer, so it can be an instance from a copy of editor-common
	// that predates resolved providers. Such a consumer never opted in and must not break.
	it('renders as before when the provider factory has no getResolvedProvider', async () => {
		const providers = createAsyncProviders();
		Object.defineProperty(providers, 'getResolvedProvider', { value: undefined });

		render(renderExtension({ providers }));

		expect(screen.getByTestId('extension')).toHaveTextContent('Default content');

		await waitForAsyncMacro();
	});

	// An inline node joins the synchronous flow only for a provider that opts in with
	// `hydrationSafeInlineExtension`. Without it the provider is not asked, as before.
	it('does not ask a resolved provider without hydrationSafeInlineExtension about an inline node', () => {
		const manifest = createResolvedManifest();
		const getPreloadedExtension = jest.fn(() => manifest);
		const providers = ProviderFactory.create({});
		providers.setResolvedProvider(
			'extensionProvider',
			createResolvedProvider(getPreloadedExtension),
		);

		render(renderExtension({ providers, type: 'inlineExtension' }));

		expect(getPreloadedExtension).not.toHaveBeenCalled();
		expect(screen.getByTestId('extension')).toHaveTextContent('Default content');
	});

	// An inline node is wrapped in a `span` on this flow. `extension-renderer-resolver-inline.spec.tsx`
	// has the reason and the hydration tests.
	it('asks a resolved provider with hydrationSafeInlineExtension about an inline node and renders it in the first render', () => {
		const manifest = createResolvedManifest();
		const getPreloadedExtension = jest.fn(() => manifest);
		const providers = ProviderFactory.create({});
		providers.setResolvedProvider('extensionProvider', {
			...createResolvedProvider(getPreloadedExtension),
			hydrationSafeInlineExtension: true,
		});

		render(renderExtension({ providers, type: 'inlineExtension' }));

		expect(getPreloadedExtension).toHaveBeenCalledWith(EXTENSION_TYPE, EXTENSION_KEY);
		const extension = screen.getByTestId('extension');
		expect(extension).toHaveTextContent('Resolved macro: macro');
		expect(extension.firstElementChild?.tagName).toBe('SPAN');
		expect(extension.firstElementChild).toHaveClass('inline-extension-renderer');
	});

	it('prefers an extension handler result and does not ask the resolved provider', () => {
		const manifest = createResolvedManifest();
		const getPreloadedExtension = jest.fn(() => manifest);
		const providers = ProviderFactory.create({});
		providers.setResolvedProvider(
			'extensionProvider',
			createResolvedProvider(getPreloadedExtension),
		);
		const extensionHandlers: ExtensionHandlers = {
			[EXTENSION_TYPE]: () => <div>Handler macro</div>,
		};

		render(renderExtension({ providers, extensionHandlers }));

		expect(screen.getByTestId('extension')).toHaveTextContent('Handler macro');
		expect(getPreloadedExtension).not.toHaveBeenCalled();
	});

	it('asks the resolved provider when the extension handler declines the node', () => {
		const manifest = createResolvedManifest();
		const providers = ProviderFactory.create({});
		providers.setResolvedProvider(
			'extensionProvider',
			createResolvedProvider(() => manifest),
		);
		const extensionHandlers: ExtensionHandlers = {
			[EXTENSION_TYPE]: () => null,
		};

		render(renderExtension({ providers, extensionHandlers }));

		expect(screen.getByTestId('extension')).toHaveTextContent('Resolved macro: macro');
	});

	it('keeps the node mounted across re-renders', () => {
		const onMount = jest.fn();
		const CountingMacro = () => {
			useEffect(() => {
				onMount();
			}, []);
			return <div>Counting macro</div>;
		};
		const manifest = createResolvedManifest(CountingMacro);
		const providers = ProviderFactory.create({});
		providers.setResolvedProvider(
			'extensionProvider',
			createResolvedProvider(() => manifest),
		);

		const view = render(renderExtension({ providers }));
		view.rerender(renderExtension({ providers }));
		view.rerender(renderExtension({ providers }));

		expect(screen.getByTestId('extension')).toHaveTextContent('Counting macro');
		expect(onMount).toHaveBeenCalledTimes(1);
	});

	// Parity between the two flows.
	it('renders the same markup through the resolved provider and through the Promise provider', async () => {
		const SharedMacro = ({ node }: MacroProps) => <div>{`Shared macro: ${node.extensionKey}`}</div>;
		const asyncView = render(renderExtension({ providers: createAsyncProviders(SharedMacro) }));
		await waitFor(() => expect(asyncView.container).toHaveTextContent('Shared macro: macro'));
		const manifest = createResolvedManifest(SharedMacro);
		const resolvedProviders = ProviderFactory.create({});
		resolvedProviders.setResolvedProvider(
			'extensionProvider',
			createResolvedProvider(() => manifest),
		);

		const resolvedView = render(renderExtension({ providers: resolvedProviders }));

		expect(asyncView.container.innerHTML).toContain('Shared macro: macro');
		expect(resolvedView.container.innerHTML).toBe(asyncView.container.innerHTML);
	});

	it('hydrates the server markup of a resolved node without a recoverable error', async () => {
		const manifest = createResolvedManifest();
		const providers = ProviderFactory.create({});
		providers.setResolvedProvider(
			'extensionProvider',
			createResolvedProvider(() => manifest),
		);
		const container = document.createElement('div');
		container.innerHTML = renderToString(renderExtension({ providers }));
		document.body.appendChild(container);
		const serverHtml = container.innerHTML;
		const onRecoverableError = jest.fn();
		let root: Root | undefined;

		try {
			// A server render has one pass, so the node has to be in it.
			expect(serverHtml).toContain('Resolved macro: macro');

			await act(async () => {
				root = hydrateRoot(container, renderExtension({ providers }), { onRecoverableError });
			});

			expect(onRecoverableError).not.toHaveBeenCalled();
			expect(container.innerHTML).toBe(serverHtml);
		} finally {
			await act(async () => root?.unmount());
			container.remove();
		}
	});
});
