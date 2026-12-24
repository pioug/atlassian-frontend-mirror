import React from 'react';

import { hydrateRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { IntlProvider } from 'react-intl';

import { getSchemaBasedOnStage } from '@atlaskit/adf-schema/schema-default';
import combineExtensionProviders from '@atlaskit/editor-common/extensions/combine-extension-providers';
import type { ExtensionParams } from '@atlaskit/editor-common/extensions/extension-handler';
import type {
	ExtensionManifest,
	PreloadableExtensionModuleNode,
} from '@atlaskit/editor-common/extensions/extension-manifest';
import type { Parameters } from '@atlaskit/editor-common/extensions/extension-parameters';
import type { ExtensionProvider } from '@atlaskit/editor-common/extensions/extension-provider';
import ProviderFactory from '@atlaskit/editor-common/provider-factory/provider-factory';
// eslint-disable-next-line import/no-extraneous-dependencies -- Test helper, as in the sibling extension tests
import {
	createFakeExtensionManifest,
	createFakeExtensionProvider,
	createFakeModule,
} from '@atlaskit/editor-test-helpers/extensions';
import { act, render, waitFor } from '@atlassian/testing-library/testing-library/react';
import { within } from '@atlassian/testing-library/within';

import InlineExtension from '../../../react/nodes/inlineExtension';
import type { RendererContext } from '../../../react/types';
import { InlineNodeRendererWrapper } from '../../../ui/ExtensionRenderer';

/**
 * An inline extension sits in the inline node's `span`, inside a paragraph. The two flows of
 * `ExtensionRenderer` wrap it differently:
 *
 * - asynchronous (`ProviderFactory.setProvider`): `InlineNodeRendererWrapper`, a `div`. The node
 *   is never in server HTML on this flow, so the `div` is only ever built with the DOM API.
 * - synchronous (`ProviderFactory.setResolvedProvider`, for a provider that sets
 *   `hydrationSafeInlineExtension`): the node is in the server HTML, which an HTML parser reads before
 *   React hydrates it. A parser closes a paragraph at a `div`, so the wrapper on this flow has to
 *   be an element that can stay inside a paragraph.
 *
 * A resolved provider that does not set `hydrationSafeInlineExtension` is not asked about an inline
 * node: the node stays on the asynchronous flow, as it was before the synchronous one existed.
 *
 * Every hydration test here attaches the server markup with `innerHTML`, so that a real HTML
 * parser builds the tree. A tree built by React never breaks the paragraph, and the tests would
 * pass whatever the wrapper was.
 *
 * What the wrapper does not cover: an element that closes a paragraph inside the macro's own
 * markup. No wrapper that is ordinary phrasing content can keep it in the paragraph, so that case
 * needs the product to repair the parsed tree before it hydrates. The block element test below
 * shows both halves.
 */
describe('ExtensionRenderer - inline extension on the resolved extension provider', () => {
	const EXTENSION_TYPE = 'fake.confluence';
	const EXTENSION_KEY = 'macro';
	const LOCAL_ID = 'c145e554-f571-4208-a0f1-2170e1987722';
	const TEXT_BEFORE = 'Text before ';
	const TEXT_AFTER = ' text after';

	type MacroProps = { node: ExtensionParams<Parameters> };

	const rendererContext: RendererContext = {
		adDoc: { type: 'doc', version: 1, content: [] },
		schema: getSchemaBasedOnStage('stage0'),
	};

	// Phrasing content only, as an inline macro is meant to render.
	const InlineMacro = ({ node }: MacroProps) => (
		<span data-testid="macro">{`Inline macro: ${node.extensionKey}`}</span>
	);
	// Stands in for a product's lazy component. In Confluence an onboarded macro is a
	// `@confluence/loadable` component, which cannot be imported here: on the server it puts a
	// marker element before and after what it loaded, and it can put a wrapper element around it.
	const LazyMarkers = ({ children }: { children: React.ReactNode }) => (
		<>
			<input type="hidden" data-lazy-begin="macro" />
			{children}
			<input type="hidden" data-lazy-end="macro" />
		</>
	);
	const SelfWrappingMacro = ({ node }: MacroProps) => (
		<LazyMarkers>
			<span data-testid="lazy-wrapper">
				<InlineMacro node={node} />
			</span>
		</LazyMarkers>
	);
	// What some macros that are inserted inline render anyway: a block element.
	const BlockMacro = () => (
		<LazyMarkers>
			<div data-testid="macro">Block macro</div>
		</LazyMarkers>
	);
	const AsyncMacro = () => <span data-testid="macro">Async macro</span>;

	// `hydrationSafeInlineExtension` is the provider's opt-in to inline nodes. Every test of the
	// synchronous flow needs it, so it is on unless a test asks for a provider without it.
	const createResolvedProviders = (
		Component: React.ComponentType<MacroProps>,
		getManifest: (manifest: ExtensionManifest) => ExtensionManifest | undefined = (manifest) =>
			manifest,
		hydrationSafeInlineExtension: boolean | 'unset' = true,
	) => {
		const manifest = createFakeExtensionManifest({
			title: 'Inline macro',
			type: EXTENSION_TYPE,
			extensionKey: EXTENSION_KEY,
		});
		const resolvedNode: PreloadableExtensionModuleNode = {
			...manifest.modules.nodes!['default']!,
			render: createFakeModule(Component),
			renderSync: () => Component,
			preloadRender: () => Promise.resolve(),
		};
		manifest.modules.nodes!['default'] = resolvedNode;
		const getPreloadedExtension = jest.fn(() => getManifest(manifest));
		const resolvedProvider: ExtensionProvider = {
			getAutoConverter: () => Promise.resolve([]),
			getExtension: () => Promise.resolve(undefined),
			getExtensions: () => Promise.resolve([]),
			search: () => Promise.resolve([]),
			getPreloadedExtension,
			...(hydrationSafeInlineExtension === 'unset' ? {} : { hydrationSafeInlineExtension }),
		};
		const providers = ProviderFactory.create({});
		providers.setResolvedProvider('extensionProvider', resolvedProvider);
		return { providers, getPreloadedExtension };
	};

	const createAsyncProviders = () =>
		ProviderFactory.create({
			extensionProvider: Promise.resolve(
				combineExtensionProviders([
					createFakeExtensionProvider(EXTENSION_TYPE, EXTENSION_KEY, AsyncMacro),
				]),
			),
		});

	// The markup of the renderer's paragraph node, with the real inline extension node in it.
	const renderParagraph = (providers: ProviderFactory, parameters: object = {}) => (
		<IntlProvider locale="en">
			<p data-testid="paragraph">
				{TEXT_BEFORE}
				<InlineExtension
					providers={providers}
					rendererContext={rendererContext}
					extensionType={EXTENSION_TYPE}
					extensionKey={EXTENSION_KEY}
					parameters={parameters}
					localId={LOCAL_ID}
					text="Default content"
				/>
				{TEXT_AFTER}
			</p>
		</IntlProvider>
	);

	// The element `ExtensionRenderer` put around the macro.
	const getInlineWrapper = (container: HTMLElement): Element => {
		const wrapper = within(container).getByTestId('macro').closest('.inline-extension-renderer');
		if (!wrapper) {
			throw new Error('The macro has no inline wrapper around it');
		}
		return wrapper;
	};

	// Renders on the server, lets an HTML parser build the tree, and hydrates it. `beforeHydration`
	// runs on the parsed tree, where a product's scripts run.
	const hydrateServerMarkup = async (
		element: React.ReactElement,
		assert: (result: {
			container: HTMLElement;
			onRecoverableError: jest.Mock;
			parsedHtml: string;
		}) => void,
		beforeHydration: (container: HTMLElement) => void = () => {},
	) => {
		const container = document.createElement('div');
		container.innerHTML = renderToString(element);
		document.body.appendChild(container);
		const onRecoverableError = jest.fn();
		let root: Root | undefined;

		try {
			beforeHydration(container);
			const parsedHtml = container.innerHTML;
			await act(async () => {
				root = hydrateRoot(container, element, { onRecoverableError });
			});
			assert({ container, onRecoverableError, parsedHtml });
		} finally {
			await act(async () => root?.unmount());
			container.remove();
		}
	};

	// What a product does before hydration when its inline macro renders a block element: it puts
	// back what the parser moved out of the paragraph. Keyed on the markers of the product's lazy
	// component, the way Confluence's `fixUnbalancedPlaceholderCommentMarkers` is. It can only work
	// while the begin marker is still inside the paragraph, which is what the wrapper has to allow.
	const repairParsedTree = (container: HTMLElement) => {
		const begin = container.querySelector('[data-lazy-begin]');
		const end = container.querySelector('[data-lazy-end]');
		const paragraph = begin?.closest('p');
		if (!begin?.parentNode || !end || !paragraph || begin.parentNode === end.parentNode) {
			return;
		}
		let node = paragraph.nextSibling;
		// The macro's markup, up to its end marker, goes back after the begin marker.
		while (node) {
			const next = node.nextSibling;
			begin.parentNode.appendChild(node);
			node = next;
			if (begin.parentNode.lastChild === end) {
				break;
			}
		}
		// The rest of the paragraph's content goes back into the paragraph.
		while (node && node.nodeName !== 'P') {
			const next = node.nextSibling;
			paragraph.appendChild(node);
			node = next;
		}
		// The parser made an empty paragraph out of the closing tag it no longer had a match for.
		node?.parentNode?.removeChild(node);
	};

	it('an inline extension inside a paragraph hydrates with no recoverable error', async () => {
		const { providers } = createResolvedProviders(InlineMacro);

		await hydrateServerMarkup(
			renderParagraph(providers),
			({ container, onRecoverableError, parsedHtml }) => {
				expect(onRecoverableError).not.toHaveBeenCalled();
				expect(container.innerHTML).toBe(parsedHtml);
				// The parser kept the macro where the server put it: in the one paragraph.
				const paragraphs = container.querySelectorAll('p');
				expect(paragraphs).toHaveLength(1);
				expect(paragraphs[0]).toContainElement(within(container).getByTestId('macro'));
			},
		);
	});

	// The wrapper cannot keep a block element in the paragraph: the parser moves it out whatever
	// phrasing element is around it. What the wrapper can do is stay in the paragraph itself, with
	// the macro's begin marker in it, so that the product can put the macro back. With a `div`
	// wrapper the parser moves the wrapper and both markers out together, and there is nothing
	// left to repair from.
	it('an inline extension that renders a block element hydrates with no recoverable error once the product has repaired the parsed tree', async () => {
		const { providers } = createResolvedProviders(BlockMacro);
		let parsedMacro: HTMLElement | undefined;

		await hydrateServerMarkup(
			renderParagraph(providers),
			({ container, onRecoverableError, parsedHtml }) => {
				expect(onRecoverableError).not.toHaveBeenCalled();
				expect(container.innerHTML).toBe(parsedHtml);
				const paragraphs = container.querySelectorAll('p');
				expect(paragraphs).toHaveLength(1);
				expect(paragraphs[0]).toHaveTextContent('Text before Block macro text after');
				// The server's element was kept, not rendered again.
				expect(within(container).getByTestId('macro')).toBe(parsedMacro);
			},
			(container) => {
				parsedMacro = within(container).getByTestId('macro');
				// As parsed: the macro is outside the paragraph, and the wrapper is still in it.
				const paragraph = within(container).getByTestId('paragraph');
				expect(paragraph).not.toContainElement(parsedMacro);
				expect(
					paragraph.querySelector('.inline-extension-renderer [data-lazy-begin]'),
				).not.toBeNull();

				repairParsedTree(container);

				expect(paragraph).toContainElement(parsedMacro);
			},
		);
	});

	it('a paragraph with text before and after an inline extension keeps its text in place', async () => {
		const { providers } = createResolvedProviders(InlineMacro);
		const serverMarkup = renderToString(renderParagraph(providers));
		const container = document.createElement('div');
		container.innerHTML = serverMarkup;
		document.body.appendChild(container);
		const serverParagraph = within(container).getByTestId('paragraph');
		const serverNodes = Array.from(serverParagraph.childNodes);
		const serverMacro = within(container).getByTestId('macro');
		const onRecoverableError = jest.fn();
		let root: Root | undefined;

		try {
			// Before hydration: text, the inline node, text, all inside the paragraph.
			expect(serverNodes.map((node) => node.nodeName)).toEqual(['#text', 'SPAN', '#text']);
			expect(serverNodes[0]).toHaveTextContent(TEXT_BEFORE.trim());
			expect(serverNodes[2]).toHaveTextContent(TEXT_AFTER.trim());
			expect(serverParagraph).toHaveTextContent('Text before Inline macro: macro text after');

			await act(async () => {
				root = hydrateRoot(container, renderParagraph(providers), { onRecoverableError });
			});

			// After hydration: the same DOM nodes, in the same order. Nothing was re-created.
			expect(onRecoverableError).not.toHaveBeenCalled();
			expect(within(container).getByTestId('paragraph')).toBe(serverParagraph);
			expect(Array.from(serverParagraph.childNodes)).toEqual(serverNodes);
			expect(within(container).getByTestId('macro')).toBe(serverMacro);
			expect(container.querySelectorAll('p')).toHaveLength(1);
		} finally {
			await act(async () => root?.unmount());
			container.remove();
		}
	});

	it('an inline extension whose component renders its own wrapper element hydrates with no recoverable error', async () => {
		const { providers } = createResolvedProviders(SelfWrappingMacro);

		await hydrateServerMarkup(
			renderParagraph(providers),
			({ container, onRecoverableError, parsedHtml }) => {
				expect(onRecoverableError).not.toHaveBeenCalled();
				expect(container.innerHTML).toBe(parsedHtml);
				const paragraphs = container.querySelectorAll('p');
				expect(paragraphs).toHaveLength(1);
				// The component's markers and its wrapper stayed around the macro, in the paragraph.
				const lazyWrapper = within(container).getByTestId('lazy-wrapper');
				expect(paragraphs[0]).toContainElement(lazyWrapper);
				expect(lazyWrapper).toContainElement(within(container).getByTestId('macro'));
				expect(lazyWrapper.previousElementSibling).toHaveAttribute('data-lazy-begin', 'macro');
				expect(lazyWrapper.nextElementSibling).toHaveAttribute('data-lazy-end', 'macro');
			},
		);
	});

	// The wrapper of the synchronous flow is another element, and nothing else about it differs:
	// the class name that stylesheets select on and the layout are those of the asynchronous flow.
	it('an inline extension gets the class name and the layout of the asynchronous wrapper', async () => {
		const asyncView = render(renderParagraph(createAsyncProviders()));
		await waitFor(() => expect(asyncView.container).toHaveTextContent('Async macro'));
		const { providers } = createResolvedProviders(InlineMacro);

		const resolvedView = render(renderParagraph(providers));

		const asyncWrapper = getInlineWrapper(asyncView.container);
		const resolvedWrapper = getInlineWrapper(resolvedView.container);
		const layoutOf = (element: Element) => {
			const { display, maxWidth, verticalAlign } = window.getComputedStyle(element);
			return { display, maxWidth, verticalAlign };
		};
		expect(asyncWrapper.tagName).toBe('DIV');
		expect(resolvedWrapper.tagName).toBe('SPAN');
		expect(layoutOf(resolvedWrapper)).toEqual({
			display: 'inline-block',
			maxWidth: '100%',
			verticalAlign: 'middle',
		});
		expect(layoutOf(resolvedWrapper)).toEqual(layoutOf(asyncWrapper));
		expect(resolvedWrapper.parentElement?.tagName).toBe('SPAN');
		expect(resolvedWrapper.parentElement?.parentElement?.tagName).toBe('P');
	});

	it('a plain-text inline macro keeps its plain-text class name on the resolved provider', () => {
		const { providers } = createResolvedProviders(InlineMacro);

		const view = render(renderParagraph(providers, { macroParams: { __bodyContent: 'Body' } }));

		expect(getInlineWrapper(view.container)).toHaveClass('plain-text-macro');
	});

	// The markup the asynchronous flow has always produced, written out with the exported wrapper.
	const renderAsynchronousMarkup = () => (
		<p data-testid="paragraph">
			{TEXT_BEFORE}
			<span>
				<InlineNodeRendererWrapper isPlainTextMacro={false}>
					<AsyncMacro />
				</InlineNodeRendererWrapper>
			</span>
			{TEXT_AFTER}
		</p>
	);

	it('an inline extension on the asynchronous provider renders exactly as before', async () => {
		const expected = render(renderAsynchronousMarkup());

		const view = render(renderParagraph(createAsyncProviders()));
		await waitFor(() => expect(view.container).toHaveTextContent('Async macro'));

		expect(getInlineWrapper(view.container).tagName).toBe('DIV');
		expect(view.container.innerHTML).toBe(expected.container.innerHTML);
	});

	// A product that registered a resolved provider gets the old markup for every node that
	// provider returns nothing for.
	it('an inline extension the resolved provider returns nothing for renders exactly as before', async () => {
		const expected = render(renderAsynchronousMarkup());
		const providers = createAsyncProviders();
		const { providers: resolvedProviders, getPreloadedExtension } = createResolvedProviders(
			InlineMacro,
			() => undefined,
		);
		providers.setResolvedProvider(
			'extensionProvider',
			resolvedProviders.getResolvedProvider('extensionProvider')!,
		);

		const view = render(renderParagraph(providers));
		await waitFor(() => expect(view.container).toHaveTextContent('Async macro'));

		expect(getPreloadedExtension).toHaveBeenCalled();
		expect(getInlineWrapper(view.container).tagName).toBe('DIV');
		expect(view.container.innerHTML).toBe(expected.container.innerHTML);
	});

	// The opt-in. A product that registered a resolved provider for its block nodes keeps the
	// asynchronous flow for its inline nodes until that provider says it resolves them too, even
	// when the provider would have a manifest for the node's type and key.
	it.each([
		['does not set hydrationSafeInlineExtension', 'unset' as const],
		['sets hydrationSafeInlineExtension to false', false],
	])(
		'an inline extension of a resolved provider that %s renders exactly as before and the provider is not asked',
		async (_description, hydrationSafeInlineExtension) => {
			const expected = render(renderAsynchronousMarkup());
			const providers = createAsyncProviders();
			const { providers: resolvedProviders, getPreloadedExtension } = createResolvedProviders(
				InlineMacro,
				(manifest) => manifest,
				hydrationSafeInlineExtension,
			);
			providers.setResolvedProvider(
				'extensionProvider',
				resolvedProviders.getResolvedProvider('extensionProvider')!,
			);

			const view = render(renderParagraph(providers));
			await waitFor(() => expect(view.container).toHaveTextContent('Async macro'));

			expect(getPreloadedExtension).not.toHaveBeenCalled();
			expect(view.container).not.toHaveTextContent('Inline macro: macro');
			expect(getInlineWrapper(view.container).tagName).toBe('DIV');
			expect(view.container.innerHTML).toBe(expected.container.innerHTML);
		},
	);

	it('an inline extension of a resolved provider that sets hydrationSafeInlineExtension renders in the first render, in the span', () => {
		const providers = createAsyncProviders();
		const { providers: resolvedProviders, getPreloadedExtension } = createResolvedProviders(
			InlineMacro,
			(manifest) => manifest,
			true,
		);
		providers.setResolvedProvider(
			'extensionProvider',
			resolvedProviders.getResolvedProvider('extensionProvider')!,
		);

		const view = render(renderParagraph(providers));

		expect(getPreloadedExtension).toHaveBeenCalledWith(EXTENSION_TYPE, EXTENSION_KEY);
		expect(view.container).toHaveTextContent('Inline macro: macro');
		expect(getInlineWrapper(view.container).tagName).toBe('SPAN');
	});
});
