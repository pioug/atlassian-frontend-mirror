import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

import merge from 'lodash/merge';
import { createStore, type Reducer } from 'redux';

import { extractSmartLinkEmbed } from '@atlaskit/link-extractors/extract-smart-link-embed';
import type { LinkPreview, CardPlatform } from '@atlaskit/link-extractors/types';
import { ACTION_RELOADING, ACTION_ERROR, cardAction } from '@atlaskit/linking-common/actions';
import { APIError } from '@atlaskit/linking-common/api-error';
import { type CardStore, getUrl } from '@atlaskit/linking-common/store';
import { fg } from '@atlaskit/platform-feature-flags/fg';

import CardClient from './client';
import { cardReducer } from './reducers';
import { SMART_CARD_EXTERNAL_AUTH_EVENT } from './smart-card-external-auth-event';
import { SmartCardContext } from './state/context';
import { type CardProviderProps } from './state/context/types';
import { PluginUI } from './state/plugins/plugin-error-boundary';

/**
 * Whether the error represents a URL the resolver does not support. This is an expected,
 * benign outcome (not a real failure) and must not be surfaced as an errored card.
 */
const isUnsupportedError = (error: APIError): boolean =>
	error.type === 'UnsupportedError' ||
	error.type === 'ResolveUnsupportedError' ||
	error.type === 'SearchUnsupportedError';

export function SmartCardProvider(props: CardProviderProps): React.JSX.Element {
	const {
		linkNavigation,
		storeOptions,
		bridgeProduct,
		client: customClient,
		authFlow: customAuthFlow,
		children,
		renderers,
		isAdminHubAIEnabled,
		product,
		shouldControlDataExport,
		isPreviewPanelAvailable,
		isPreviewRestricted,
		openPreviewPanel,
		onSmartLinkAuthFailed,
		plugins,
		rovoOptions,
		choreographer,
		xpcProduct,
		xpcSubProduct,
	} = props;
	const parentContext = useContext(SmartCardContext);
	const getNavigationIdParam =
		'getNavigationIdParam' in props
			? props.getNavigationIdParam
			: parentContext?.getNavigationIdParam;
	const [connectFlags, setConnectFlags] = useState<React.ReactElement[]>([]);
	const mountConnectAuthFlag = useCallback((flag: React.ReactElement) => {
		setConnectFlags((current) => [...current, flag]);
		return () => setConnectFlags((current) => current.filter((entry) => entry !== flag));
	}, []);

	const defaultInitialState = useMemo(() => {
		return {};
	}, []);
	const { initialState } = storeOptions || {
		initialState: defaultInitialState,
	};

	const store = useMemo(() => {
		return createStore(cardReducer as Reducer<CardStore>, initialState);
	}, [initialState]);

	const rovoOptionsRef = useRef(rovoOptions);
	rovoOptionsRef.current = rovoOptions;
	const postAuthChatState = useMemo(() => ({ active: true, attempt: 0 }), [store]);
	useEffect(() => {
		postAuthChatState.active = true;
		return () => {
			postAuthChatState.active = false;
			postAuthChatState.attempt += 1;
		};
	}, [postAuthChatState]);
	const postAuthChat = useMemo(
		() => ({
			startAttempt: () => {
				const attempt = ++postAuthChatState.attempt;
				return () => postAuthChatState.active && attempt === postAuthChatState.attempt;
			},
			isRovoChatEnabled: () =>
				postAuthChatState.active &&
				Boolean(rovoOptionsRef.current?.isRovoEnabled && rovoOptionsRef.current?.isRovoLLMEnabled),
		}),
		[postAuthChatState],
	);

	const client = useMemo(() => {
		const c = customClient || new CardClient();
		if (product && c.setProduct) {
			c.setProduct(product);
		}
		return c;
	}, [customClient, product]);

	// Listen for external auth completion events and re-resolve any matching unauthorized cards in this store.
	useEffect(() => {
		if (typeof window === 'undefined') {
			return;
		}
		const handler = (event: Event) => {
			const detail = (event as CustomEvent).detail as { extensionKeys?: string[] } | undefined;
			if (!detail?.extensionKeys?.length) {
				return;
			}
			const targetKeys = new Set(detail.extensionKeys);
			const state = store.getState() as CardStore;
			for (const url of Object.keys(state)) {
				const cardState = state[url];
				if (!cardState || cardState.status !== 'unauthorized') {
					continue;
				}
				const cardExtensionKey = cardState.details?.meta?.key;
				if (!cardExtensionKey || !targetKeys.has(cardExtensionKey)) {
					continue;
				}
				// Fetch fresh data from ORS and dispatch new payload data
				client.fetchData(url, true).then(
					(response) => {
						store.dispatch(
							cardAction(ACTION_RELOADING, { url }, response, undefined, undefined, true),
						);
					},
					(err) => {
						// "Unsupported URL" is a benign, expected resolver outcome (ORS does not
						// support this link), surfaced as a fatal APIError. Turning it into an
						// errored card state causes non-flexible SmartLinks to re-throw it to their
						// error boundary and report it to Sentry. Leave the card in its prior
						// unauthorized state instead.
						if (err instanceof APIError && isUnsupportedError(err)) {
							return;
						}
						store.dispatch(cardAction(ACTION_ERROR, { url }, undefined, err, undefined, true));
					},
				);
			}
		};
		window.addEventListener(SMART_CARD_EXTERNAL_AUTH_EVENT, handler);
		return () => {
			window.removeEventListener(SMART_CARD_EXTERNAL_AUTH_EVENT, handler);
		};
	}, [store, client]);

	const arePluginsEnabled =
		fg('platform_sl_3p_auth_visualize_killswitch') ||
		fg('rovo_smartlink_enable_inferred_project_hover');
	const availablePlugins = useMemo(() => {
		if (!arePluginsEnabled) {
			return undefined;
		}
		if (parentContext) {
			return parentContext.plugins;
		}
		// Resolving is outside React's error boundaries. A faulty plugin must not prevent
		// the provider and its existing Smart Link children from rendering.
		try {
			return plugins?.resolve({ product, rovoOptions });
		} catch {
			return undefined;
		}
	}, [plugins, product, rovoOptions, parentContext, arePluginsEnabled]);

	const providerValue = useMemo(() => {
		const authFlow = customAuthFlow || 'oauth2';

		const getPreview = (
			url: string,
			// @deprecated The support for platform will be removed and default to `web`
			_platform?: CardPlatform,
		): LinkPreview | undefined => {
			const cardState = getUrl(store, url);

			return cardState.details ? extractSmartLinkEmbed(cardState.details) : undefined;
		};

		return {
			plugins: availablePlugins,
			mountConnectAuthFlag,
			renderers,
			store,
			prefetchStore: {},
			connections: {
				client,
			},
			config: { authFlow },
			extractors: {
				getPreview,
			},
			bridgeProduct,
			isAdminHubAIEnabled,
			product,
			shouldControlDataExport,
			isPreviewPanelAvailable,
			...(fg('preview_panel_unit_check') ? { isPreviewRestricted } : undefined),
			openPreviewPanel,
			onSmartLinkAuthFailed,
			rovoOptions,
			postAuthChat,
			choreographer,
			xpcProduct,
			xpcSubProduct,
		};
	}, [
		customAuthFlow,
		mountConnectAuthFlag,
		bridgeProduct,
		client,
		isAdminHubAIEnabled,
		isPreviewPanelAvailable,
		isPreviewRestricted,
		openPreviewPanel,
		onSmartLinkAuthFailed,
		availablePlugins,
		product,
		renderers,
		shouldControlDataExport,
		rovoOptions,
		postAuthChat,
		choreographer,
		store,
		xpcProduct,
		xpcSubProduct,
	]);

	const value = useMemo(
		() => ({
			...merge({}, parentContext || providerValue, {
				...(fg('confluence_ep_shim_macro_links_v2') ? { linkNavigation } : undefined),
				isPreviewPanelAvailable,
				...(fg('preview_panel_unit_check') ? { isPreviewRestricted } : undefined),
				openPreviewPanel,
				onSmartLinkAuthFailed,
			}),
			getNavigationIdParam,
		}),
		[
			parentContext,
			providerValue,
			getNavigationIdParam,
			isPreviewPanelAvailable,
			isPreviewRestricted,
			openPreviewPanel,
			onSmartLinkAuthFailed,
			linkNavigation,
		],
	);

	return (
		<SmartCardContext.Provider value={value}>
			{children}
			{/* Keep native registrations active when a connecting card suspends during refresh. */}
			{connectFlags}
			{/* Plugin UI follows the existing parent-first provider ownership. */}
			{arePluginsEnabled && !parentContext && availablePlugins && plugins ? (
				<PluginUI plugins={plugins} />
			) : null}
		</SmartCardContext.Provider>
	);
}
