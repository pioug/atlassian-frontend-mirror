import { type CardProviderProps } from '../types';

jest.mock('@atlaskit/link-extractors/extract-preview', () => ({
	...jest.requireActual('@atlaskit/link-extractors/extract-preview'),
	extractPreview: () => 'some-link-preview',
}));
jest.mock('@atlaskit/link-extractors/extract-smart-link-embed', () => ({
	...jest.requireActual('@atlaskit/link-extractors/extract-smart-link-embed'),
	extractSmartLinkEmbed: () => 'some-live-embed-url',
}));

import React from 'react';

import { act, render } from '@testing-library/react';

import { APIError } from '@atlaskit/linking-common/api-error';
import type { CardStore } from '@atlaskit/linking-common/store';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { SmartCardContext as Context } from '..';
import type { CardContext } from '..';
import CardClient from '../../../client';
import { SMART_CARD_EXTERNAL_AUTH_EVENT } from '../../../smart-card-external-auth-event';
import { SmartCardProvider } from '../../../smart-card-provider';

describe('Provider', () => {
	it('should setup provider with default options', () => {
		const fn = jest.fn();
		const client = new CardClient();
		render(
			<SmartCardProvider client={client}>
				<Context.Consumer>{fn}</Context.Consumer>
			</SmartCardProvider>,
		);

		expect(fn).toHaveBeenCalledWith(
			expect.objectContaining({
				config: {
					authFlow: 'oauth2',
				},
				connections: {
					client,
				},
			}),
		);
	});

	it('should setup provider with custom options', () => {
		const fn = jest.fn();
		const client = new CardClient();
		render(
			<SmartCardProvider client={client}>
				<Context.Consumer>{fn}</Context.Consumer>
			</SmartCardProvider>,
		);
		expect(fn).toHaveBeenCalledWith(
			expect.objectContaining({
				config: {
					authFlow: 'oauth2',
				},
				connections: {
					client,
				},
			}),
		);
	});

	it('should reuse top-level provider when nested with other providers', () => {
		const fn = jest.fn();
		const client = new CardClient();
		render(
			<SmartCardProvider client={client}>
				<SmartCardProvider client={client}>
					<Context.Consumer>{fn}</Context.Consumer>
				</SmartCardProvider>
			</SmartCardProvider>,
		);
		expect(fn).toHaveBeenCalledWith(
			expect.objectContaining({
				config: {
					authFlow: 'oauth2',
				},
				connections: {
					client,
				},
			}),
		);
	});

	it.each([true, false])(
		'gates callback inheritance, changes, and removal (enabled=%s)',
		(enabled) => {
			if (enabled) passGate('confluence_ep_shim_macro_links_v2');
			else failGate('confluence_ep_shim_macro_links_v2');
			const inspect = jest.fn((_context?: CardContext) => null);
			const first = (url: string) => ({ url });
			const second = (url: string) => ({ url: `${url}/updated` });
			const renderProviders = (linkNavigation?: CardProviderProps['linkNavigation']) => (
				<SmartCardProvider linkNavigation={linkNavigation}>
					<SmartCardProvider linkNavigation={undefined}>
						<Context.Consumer>{inspect}</Context.Consumer>
					</SmartCardProvider>
				</SmartCardProvider>
			);
			const { rerender } = render(renderProviders(first));
			for (const callback of [first, second, undefined]) {
				rerender(renderProviders(callback));
				const context = inspect.mock.calls.at(-1)?.[0];
				expect(context?.linkNavigation).toBe(enabled ? callback : undefined);
				if (!enabled) expect(context).not.toHaveProperty('linkNavigation');
			}
		},
	);

	it('lets a nested provider inherit, override, or clear click attribution', () => {
		const inspect = jest.fn((_context?: CardContext) => null);
		const fromParent = () => 'parentId';
		const fromChild = () => 'childId';
		const providers = (childProps: Pick<CardProviderProps, 'getNavigationIdParam'>) => (
			<SmartCardProvider getNavigationIdParam={fromParent}>
				<SmartCardProvider {...childProps}>
					<SmartCardProvider>
						<Context.Consumer>{inspect}</Context.Consumer>
					</SmartCardProvider>
				</SmartCardProvider>
			</SmartCardProvider>
		);
		const { rerender } = render(providers({}));
		expect(inspect.mock.calls.at(-1)?.[0]?.getNavigationIdParam).toBe(fromParent);
		rerender(providers({ getNavigationIdParam: fromChild }));
		expect(inspect.mock.calls.at(-1)?.[0]?.getNavigationIdParam).toBe(fromChild);
		rerender(providers({ getNavigationIdParam: undefined }));
		expect(inspect.mock.calls.at(-1)?.[0]?.getNavigationIdParam).toBeUndefined();
		rerender(providers({}));
		expect(inspect.mock.calls.at(-1)?.[0]?.getNavigationIdParam).toBe(fromParent);
	});

	it('lets a child override the parent callback', () => {
		passGate('confluence_ep_shim_macro_links_v2');
		const inspect = jest.fn(() => null);
		const child = (url: string) => ({ url });
		render(
			<SmartCardProvider linkNavigation={() => ({ url: 'parent' })}>
				<SmartCardProvider linkNavigation={child}>
					<Context.Consumer>{inspect}</Context.Consumer>
				</SmartCardProvider>
			</SmartCardProvider>,
		);
		expect(inspect).toHaveBeenCalledWith(expect.objectContaining({ linkNavigation: child }));
	});

	it('shares post-auth attempts across nested providers and survives consumer dismissal', () => {
		let outerContext: CardContext | undefined;
		let innerContext: CardContext | undefined;
		const tree = (showConsumer: boolean, enabled = true) => (
			<SmartCardProvider rovoOptions={{ isRovoEnabled: enabled, isRovoLLMEnabled: enabled }}>
				{showConsumer && (
					<Context.Consumer>
						{(context) => {
							outerContext = context;
							return null;
						}}
					</Context.Consumer>
				)}
				<SmartCardProvider rovoOptions={{ isRovoEnabled: false, isRovoLLMEnabled: false }}>
					{showConsumer && (
						<Context.Consumer>
							{(context) => {
								innerContext = context;
								return null;
							}}
						</Context.Consumer>
					)}
				</SmartCardProvider>
			</SmartCardProvider>
		);
		const { rerender, unmount } = render(tree(true));
		const outer = outerContext!.postAuthChat!;
		const inner = innerContext!.postAuthChat!;
		const first = outer.startAttempt();
		expect(first()).toBe(true);
		const second = inner.startAttempt();
		expect(first()).toBe(false);
		expect(second()).toBe(true);
		expect(inner.isRovoChatEnabled()).toBe(true);
		rerender(tree(false));
		expect(second()).toBe(true);
		rerender(tree(false, false));
		expect(inner.isRovoChatEnabled()).toBe(false);
		unmount();
		expect(second()).toBe(false);
		expect(inner.isRovoChatEnabled()).toBe(false);
	});

	it('should expose extractors to consumers', () => {
		const fn = (context?: CardContext) => {
			const linkPreview = context && context.extractors.getPreview('some-url');
			expect(linkPreview).toEqual('some-live-embed-url');
			return <div></div>;
		};

		const client = new CardClient();
		const initialState: CardStore = {
			'some-url': {
				status: 'resolved',
				details: {} as any,
			},
		};

		render(
			<SmartCardProvider client={client} storeOptions={{ initialState }}>
				<Context.Consumer>{fn}</Context.Consumer>
			</SmartCardProvider>,
		);
	});

	it('should expose extractors to consumers', () => {
		const fn = (context?: CardContext) => {
			const linkPreview = context && context.extractors.getPreview('some-url');
			expect(linkPreview).toEqual('some-live-embed-url');
			return <div></div>;
		};

		const client = new CardClient();
		const initialState: CardStore = {
			'some-url': {
				status: 'resolved',
				details: {} as any,
			},
		};

		render(
			<SmartCardProvider client={client} storeOptions={{ initialState }}>
				<Context.Consumer>{fn}</Context.Consumer>
			</SmartCardProvider>,
		);
	});

	it('should expose isAdminHubAIEnabled to consumers', () => {
		const fn = jest.fn();
		render(
			<SmartCardProvider isAdminHubAIEnabled={true}>
				<Context.Consumer>{fn}</Context.Consumer>
			</SmartCardProvider>,
		);

		expect(fn).toHaveBeenCalledWith(
			expect.objectContaining({
				isAdminHubAIEnabled: true,
			}),
		);
	});

	it('should expose product to consumers', () => {
		const fn = jest.fn();
		render(
			<SmartCardProvider product="CONFLUENCE">
				<Context.Consumer>{fn}</Context.Consumer>
			</SmartCardProvider>,
		);

		expect(fn).toHaveBeenCalledWith(
			expect.objectContaining({
				product: 'CONFLUENCE',
			}),
		);
	});

	const initialState = {};
	it.each<[string, Partial<CardProviderProps>, Partial<CardProviderProps>]>([
		['card client is', {}, { client: new CardClient() }],
		['auth flow is', {}, { authFlow: 'disabled' }],
		['renderers are', {}, { renderers: {} }],
		[
			'whole store options outside object reference is',
			{ storeOptions: { initialState } },
			{ storeOptions: { initialState } },
		],
	])('should not re-create store when %s updated', (_, initialProviderProps, newProviderProps) => {
		const fn = jest.fn();
		const { rerender } = render(
			<SmartCardProvider {...initialProviderProps}>
				<Context.Consumer>{fn}</Context.Consumer>
			</SmartCardProvider>,
		);

		expect(fn).toHaveBeenCalledTimes(1);

		const { store } = fn.mock.calls[0][0] as CardContext;

		rerender(
			<SmartCardProvider {...newProviderProps}>
				<Context.Consumer>{fn}</Context.Consumer>
			</SmartCardProvider>,
		);

		expect(fn).toHaveBeenCalledTimes(2);

		const { store: newStore } = fn.mock.calls[1][0] as CardContext;

		expect(store).toStrictEqual(newStore);
	});

	it('should re-create redux store when initialState prop has updated', () => {
		const fn = jest.fn();
		const { rerender } = render(
			<SmartCardProvider storeOptions={{ initialState }}>
				<Context.Consumer>{fn}</Context.Consumer>
			</SmartCardProvider>,
		);

		expect(fn).toHaveBeenCalledTimes(1);

		const { store } = fn.mock.calls[0][0] as CardContext;

		rerender(
			<SmartCardProvider storeOptions={{ initialState: {} }}>
				<Context.Consumer>{fn}</Context.Consumer>
			</SmartCardProvider>,
		);

		expect(fn).toHaveBeenCalledTimes(2);

		const { store: newStore } = fn.mock.calls[1][0] as CardContext;

		expect(store).not.toBe(newStore);
	});

	it('should capture and report a11y violations', async () => {
		const fn = jest.fn();
		const client = new CardClient();
		const { container } = render(
			<SmartCardProvider client={client}>
				<Context.Consumer>{fn}</Context.Consumer>
			</SmartCardProvider>,
		);

		await expect(container).toBeAccessible();
	});

	describe('external auth completion listener', () => {
		const EXTENSION_KEY = 'figma-object-provider';
		const UNAUTHORIZED_URL = 'https://www.figma.com/file/some-file';

		const dispatchExternalAuthEvent = async () => {
			await act(async () => {
				window.dispatchEvent(
					new CustomEvent(SMART_CARD_EXTERNAL_AUTH_EVENT, {
						detail: { extensionKeys: [EXTENSION_KEY] },
					}),
				);
				// Flush the microtask queue so the fetchData promise settles.
				await Promise.resolve();
			});
		};

		const renderWithUnauthorizedCard = (client: CardClient) => {
			const fn = jest.fn();
			const initialState: CardStore = {
				[UNAUTHORIZED_URL]: {
					status: 'unauthorized',
					details: { meta: { key: EXTENSION_KEY } } as any,
				},
			};

			render(
				<SmartCardProvider client={client} storeOptions={{ initialState }}>
					<Context.Consumer>{fn}</Context.Consumer>
				</SmartCardProvider>,
			);

			const { store } = fn.mock.calls[0][0] as CardContext;
			return store;
		};

		it('does not turn an unauthorized card into a fatal error when the URL is unsupported', async () => {
			// Regression test for NAVX-5358.
			//
			// When an external auth event fires, the provider re-fetches every unauthorized
			// card. If the resolver reports the URL as unsupported (a benign, expected state),
			// fetchData rejects with a fatal `APIError` of type `UnsupportedError`. Writing that
			// error into the store flips the card to `errored`, which downstream non-flexible
			// smart-card rendering re-throws to the CardErrorBoundary -> Sentry
			// (`APIError: URL not supported`).
			//
			// The card should stay `unauthorized` and no error should be stored.
			const client = new CardClient();
			jest
				.spyOn(client, 'fetchData')
				.mockRejectedValue(
					new APIError('fatal', 'www.figma.com', 'URL not supported', 'UnsupportedError'),
				);

			const store = renderWithUnauthorizedCard(client);

			await dispatchExternalAuthEvent();

			const cardState = store.getState()[UNAUTHORIZED_URL];
			expect(client.fetchData).toHaveBeenCalledWith(UNAUTHORIZED_URL, true);
			// @ts-expect-error - TS18048 - FUN-1770: indexed values may be undefined under noUncheckedIndexedAccess.
			expect(cardState.status).toBe('unauthorized');
			// @ts-expect-error - TS18048 - FUN-1770: indexed values may be undefined under noUncheckedIndexedAccess.
			expect(cardState.error).toBeUndefined();
		});

		it('still errors an unauthorized card when the fetch fails with a non-unsupported error', async () => {
			const client = new CardClient();
			const error = new APIError('fatal', 'www.figma.com', 'Something went wrong', 'TimeoutError');
			jest.spyOn(client, 'fetchData').mockRejectedValue(error);

			const store = renderWithUnauthorizedCard(client);

			await dispatchExternalAuthEvent();

			const cardState = store.getState()[UNAUTHORIZED_URL];
			// @ts-expect-error - TS18048 - FUN-1770: indexed values may be undefined under noUncheckedIndexedAccess.
			expect(cardState.status).toBe('errored');
			// @ts-expect-error - TS18048 - FUN-1770: indexed values may be undefined under noUncheckedIndexedAccess.
			expect(cardState.error).toBe(error);
		});
	});
});

it('inherits the host choreographer through nested providers', () => {
	const inspect = jest.fn(() => null);
	const Choreographer = jest.fn();
	render(
		<SmartCardProvider choreographer={Choreographer}>
			<SmartCardProvider>
				<Context.Consumer>{inspect}</Context.Consumer>
			</SmartCardProvider>
		</SmartCardProvider>,
	);
	expect(inspect).toHaveBeenCalledWith(expect.objectContaining({ choreographer: Choreographer }));
	expect(Choreographer).not.toHaveBeenCalled();
});
