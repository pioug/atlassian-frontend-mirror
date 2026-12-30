import { useCallback, useEffect, useMemo, useRef } from 'react';

import type { JsonLd } from '@atlaskit/json-ld-types/jsonld';
import { extractSmartLinkProvider } from '@atlaskit/link-extractors/extract-smart-link-provider';
import { extractSmartLinkTitle } from '@atlaskit/link-extractors/extract-smart-link-title';
import { useSmartLinkContext } from '@atlaskit/link-provider/use-smart-link-context';
import {
	ACTION_RESOLVING,
	ACTION_UPDATE_METADATA_STATUS,
	cardAction,
} from '@atlaskit/linking-common/actions';
import type { CardState } from '@atlaskit/linking-common/store';
import type { CardAppearance, MetadataStatus } from '@atlaskit/linking-common/types';
import { getStatus } from '@atlaskit/linking-common/utils/get-status';
import { auth } from '@atlaskit/outbound-auth-flow-client/auth';
import type { AuthError } from '@atlaskit/outbound-auth-flow-client/error';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { ROVO_POST_MESSAGE_EVENT_TYPE } from '@atlaskit/rovo-triggers/post-message-to-pubsub';
import { type ChatSmartLink3PPostAuthLaunchPayload } from '@atlaskit/rovo-triggers/types';

import { useAnalyticsEvents } from '../../common/analytics/generated/use-analytics-events';
import { SmartLinkStatus } from '../../constants';
import { type InvokeClientOpts, type InvokeServerOpts } from '../../model/invoke-opts';
import { getIsRovoChatEnabled } from '../../utils/rovo';
import { type CardInnerAppearance } from '../../view/Card/types';
import { startUfoExperience } from '../analytics/startUfoExperience';
import { useBeginConnectAuthPrompt } from '../connect-auth-prompt/context';
import {
	isConnectAuthFlagEnabled,
	isConnectAuthFlagHost,
} from '../connect-auth-prompt/eligibility';
import type { ConnectAuthPromptAttempt } from '../connect-auth-prompt/types';
import { getByDefinitionId } from '../getByDefinitionId';
import { getDefinitionId } from '../getDefinitionId';
import { getExtensionKey } from '../getExtensionKey';
import { getServices } from '../getServices';
import useActionFlags from '../hooks/use-action-flags';
import useInvokeClientAction from '../hooks/use-invoke-client-action';
import useResolve, { type ResolveUrlParams } from '../hooks/use-resolve';
import { getIsFirstPartyLink } from '../hooks/use-smart-link-cross-product-url-wrapper/getIsFirstPartyLink';
import {
	type AuthJourney,
	type AuthJourneyAttempt,
	type AuthStartTracking,
	createAuthAttempt,
	createAuthJourney,
	fireAuthStarted,
} from './auth-journey';
import { getSlackPostAuthChatEligibility } from './slack-post-auth-chat/get-slack-post-auth-chat-eligibility';
import { useOpenPreConnectModal } from './use-open-pre-connect-modal';

type LinkState = Pick<CardState, 'details' | 'status'>;

const isLinkEligibleForPreConnect = ({ details, status }: LinkState) =>
	status === SmartLinkStatus.Unauthorized &&
	Boolean(getServices(details)[0]?.url) &&
	!getIsFirstPartyLink(details);

type AuthorizationOptions = AuthStartTracking & {
	skipWinBack?: boolean;
};

const POST_AUTH_CHAT_EXTENSION_KEY = 'google-object-provider';
// Smart Card resolver key differs from the consumer-facing Rovo payload key.
const POST_AUTH_CHAT_PAYLOAD_EXTENSION_KEY = 'google-drive';
const SLACK_POST_AUTH_CHAT_PAYLOAD_EXTENSION_KEY = 'slack';
const SMART_LINK_3P_POST_AUTH_SOURCE = 'smart-link-3p-post-auth';

const getAuthServiceKey = (authUrl: string): string | undefined => {
	try {
		const keys = new URL(authUrl).searchParams.getAll('serviceKey');
		return keys.length === 1 && keys[0] ? keys[0] : undefined;
	} catch {
		return undefined;
	}
};

const getProviderIfAvailable = (details: Parameters<typeof extractSmartLinkProvider>[0]) => {
	try {
		return extractSmartLinkProvider(details);
	} catch {
		return undefined;
	}
};

const getPostAuthChatPayloadId = () => {
	if (typeof crypto !== 'undefined') {
		if (typeof crypto.randomUUID === 'function') {
			return crypto.randomUUID();
		}

		if (typeof crypto.getRandomValues === 'function') {
			const values = new Uint32Array(4);
			crypto.getRandomValues(values);

			return `smart-link-post-auth-chat-${Array.from(values, (value) => value.toString(16)).join(
				'-',
			)}`;
		}
	}

	return `smart-link-post-auth-chat-${Date.now()}`;
};

const sendPostAuthChatOpenMessage = (
	url: string,
	documentTitle?: string,
	provider: ChatSmartLink3PPostAuthLaunchPayload['data']['provider'] = 'Google Drive',
) => {
	if (typeof window === 'undefined' || typeof window.parent?.postMessage !== 'function') {
		return;
	}

	const payload: ChatSmartLink3PPostAuthLaunchPayload = {
		type: 'chat-smartlink-3p-post-auth-launch',
		source: SMART_LINK_3P_POST_AUTH_SOURCE,
		openChat: true,
		openChatMode: 'mini-modal',
		data: {
			extensionKey:
				provider === 'Slack'
					? SLACK_POST_AUTH_CHAT_PAYLOAD_EXTENSION_KEY
					: POST_AUTH_CHAT_PAYLOAD_EXTENSION_KEY,
			provider,
			projectContext: {
				projectId: url,
				projectName: documentTitle ?? provider,
				projectUrl: url,
			},
		},
	};

	window.parent.postMessage(
		{
			eventType: ROVO_POST_MESSAGE_EVENT_TYPE,
			payload,
			payloadId: getPostAuthChatPayloadId(),
		},
		'*',
	);
};

export const useSmartCardActions = (
	id: string,
	url: string,
): {
	authorize: (appearance: CardInnerAppearance, startTracking?: AuthStartTracking) => void;
	connect: (appearance: CardInnerAppearance, tracking: AuthStartTracking) => void;
	invoke: (
		opts: InvokeClientOpts | InvokeServerOpts,
		appearance: CardInnerAppearance,
	) => Promise<JsonLd.Response | void>;
	loadMetadata: () => Promise<void> | undefined;
	register: (appearance?: CardAppearance) => Promise<void>;
	reload: (appearance?: CardAppearance) => void;
} => {
	const resolveUrl = useResolve();
	const invokeClientAction = useInvokeClientAction({});
	const { fireEvent } = useAnalyticsEvents();

	const flags = useActionFlags();
	const beginConnectAuthPrompt = useBeginConnectAuthPrompt();
	const openPreConnectModal = useOpenPreConnectModal(fireEvent);

	const context = useSmartLinkContext();
	const { store, rovoOptions, onSmartLinkAuthFailed, postAuthChat } = context;
	const isFlagHost = isConnectAuthFlagHost(context);
	const rovoOptionsRef = useRef(rovoOptions);
	rovoOptionsRef.current = rovoOptions;
	const { getState, dispatch } = store;
	const postAuthAttempt = useRef(0);
	useEffect(() => {
		// A changed link invalidates the attempt, but closing a transient auth UI does not.
		postAuthAttempt.current += 1;
	}, [url]);

	const getSmartLinkState = useCallback(() => {
		const { details, status, metadataStatus } = getState()[url] ?? {
			status: SmartLinkStatus.Pending,
		};
		return { details, status, metadataStatus };
	}, [getState, url]);

	const setMetadataStatus = useCallback(
		(metadataStatus: MetadataStatus) => {
			dispatch(
				cardAction(ACTION_UPDATE_METADATA_STATUS, { url }, undefined, undefined, metadataStatus),
			);
		},
		[dispatch, url],
	);

	// Resolve function accepting ResolveUrlParams (minus 'id' which is closed over).
	// Passes appearance to ORS so it can optimize the response payload.
	const resolveNew = useCallback(
		async (params: Partial<Omit<ResolveUrlParams, 'id'>> = {}) => {
			const {
				url: resourceUrl = url,
				isReloading = false,
				isMetadataRequest = false,
				appearance,
				onResolved,
			} = params;
			return resolveUrl({
				url: resourceUrl,
				isReloading,
				isMetadataRequest,
				id,
				appearance,
				onResolved,
			});
		},
		[id, resolveUrl, url],
	);

	/**
	 * Register a smart link for resolution.
	 * @param appearance - Card appearance hint for ORS to optimize response payload.
	 *                     When 'inline', ORS returns minimal data (title, status).
	 *                     When 'block' or 'embed', ORS returns full data including summary.
	 */
	const register = useCallback(
		(appearance?: CardAppearance) => {
			const { details } = getSmartLinkState();
			if (!details) {
				dispatch(cardAction(ACTION_RESOLVING, { url }));
				// Always set metadataStatus to 'pending' during registration to prevent
				// loadMetadata from firing a duplicate concurrent fetch if a hover card
				// mounts while registration is in-flight. This matches pre-PR behaviour.
				setMetadataStatus('pending');
			}
			return resolveNew({ url, appearance });
		},
		[getSmartLinkState, resolveNew, dispatch, url, setMetadataStatus],
	);

	// Refresh sibling cards independently; only the initiating link supplies the response.
	const reloadWithResponse = useCallback(
		async (
			definitionId?: string,
			appearance?: CardAppearance,
			isolateInitiatingLink = false,
		): Promise<JsonLd.Response | undefined> => {
			const refreshSiblings = () => {
				if (definitionId) {
					getByDefinitionId(definitionId, getState())
						.filter((reloadUrl) => reloadUrl !== url)
						.forEach((reloadUrl) => {
							void resolveNew({ url: reloadUrl, isReloading: true, appearance }).catch(() => {});
						});
				}
			};
			if (!isolateInitiatingLink) {
				refreshSiblings();
			}

			let resolvedDetails: JsonLd.Response | undefined;
			try {
				await resolveNew({
					url,
					isReloading: true,
					appearance,
					onResolved: (response) => {
						resolvedDetails = response;
					},
				});
			} catch {
				// The resolver handles card errors. Cached fallback data is not a fresh response.
			}
			if (isolateInitiatingLink) {
				refreshSiblings();
			}
			return resolvedDetails;
		},
		[url, getState, resolveNew],
	);

	const reload = useCallback(
		(appearance?: CardAppearance) => {
			const { details } = getSmartLinkState();
			void reloadWithResponse(getDefinitionId(details), appearance);
		},
		[getSmartLinkState, reloadWithResponse],
	);

	/**
	 * Load metadata for hover card preview.
	 * This always requests 'block' appearance to get full data including summary.
	 *
	 * Inline optimized and SSR-resolved links keep metadataStatus pending until hover
	 * requests the full block response.
	 */
	const loadMetadata = useCallback(() => {
		const { metadataStatus } = getSmartLinkState();
		const needsBlockData = metadataStatus === undefined || metadataStatus === 'pending';

		if (needsBlockData) {
			setMetadataStatus('pending');
			// Always request 'block' appearance for hover card metadata to get full data
			return resolveNew({ url, isMetadataRequest: true, appearance: 'block' });
		}
	}, [getSmartLinkState, resolveNew, setMetadataStatus, url]);

	const authorize = useCallback(
		(
			appearance: CardInnerAppearance,
			{ details, status }: LinkState,
			options?: AuthorizationOptions,
		) => {
			const pageUrl =
				typeof window !== 'undefined' ? window.location.href.split('#')[0] : undefined;
			const definitionId = getDefinitionId(details);
			const extensionKey = getExtensionKey(details);
			const isSupportedPostAuthChatExtensionKey = extensionKey === POST_AUTH_CHAT_EXTENSION_KEY;
			const [service] = getServices(details);
			if (status === 'forbidden') {
				fireEvent('ui.smartLink.clicked.tryAnotherAccount', {
					display: appearance,
					definitionId: definitionId ?? null,
				});
			}
			if (!service) {
				if (options && !options.onlyWhenEnrolled) {
					fireAuthStarted(options.fireEvent);
				}
				return;
			}

			let lastTrackedAttempt: AuthJourneyAttempt | undefined;
			// A pending retry can reuse the provider window, so its message can settle both launches.
			let currentAttempt: ConnectAuthPromptAttempt | undefined;
			const launchProviderAuth = (
				promptAttempt?: ConnectAuthPromptAttempt,
				journeyAttempt?: AuthJourneyAttempt,
			) => {
				currentAttempt = promptAttempt;
				// Only an actual auth flow can supersede a pending Slack launch.
				const attempt = ++postAuthAttempt.current;
				const isCurrentSharedAttempt =
					getSlackPostAuthChatEligibility({
						phase: 'post-auth',
						status,
						extensionKey,
						url,
						isRovoChatEnabled: postAuthChat?.isRovoChatEnabled() ?? false,
					}) === 'candidate'
						? postAuthChat?.startAttempt()
						: undefined;
				fireEvent('screen.consentModal.viewed', {
					definitionId: definitionId ?? null,
				});

				// Host reporting failures must not interrupt auth-error handling.
				const reportAuthFailure = (err: AuthError) => {
					if (!onSmartLinkAuthFailed) {
						return;
					}
					const serviceKey = getAuthServiceKey(service.url);
					const providerName = getProviderIfAvailable(details)?.text;
					try {
						void Promise.resolve(
							onSmartLinkAuthFailed({
								statusBeforeAuth: status,
								...(err?.type && { reason: err.type }),
								...(extensionKey && { extensionKey }),
								...(serviceKey && { serviceKey }),
								...(providerName && { providerName }),
							}),
						).catch(() => {});
					} catch {}
				};

				auth(service.url).then(
					async () => {
						if (currentAttempt !== promptAttempt) {
							return;
						}
						fireEvent('track.applicationAccount.connected', {
							definitionId: definitionId ?? null,
						});
						startUfoExperience('smart-link-authenticated', id, {
							extensionKey,
							status: 'success',
						});
						fireEvent('operational.smartLink.connectSucceeded', {
							definitionId: definitionId ?? null,
							...journeyAttempt,
						});

						if (isCurrentSharedAttempt) {
							const showDefaultSuccessFlag = () =>
								flags.showConnectFlag({
									id: `smart-link-connect-success-${extensionKey}`,
									provider: extractSmartLinkProvider(details),
								});
							// OAuth is complete: remove the retry action before waiting for the link.
							const suppressDefaultSuccessFlag =
								promptAttempt?.handleAuthSuccess(showDefaultSuccessFlag);
							// Refresh even if a newer attempt superseded this launch.
							const resolvedDetails = await reloadWithResponse(definitionId, undefined, true);
							// The auth attempt can outlive its modal/hover card. Cancel on actual page
							// navigation even when that component has already unmounted.
							if (typeof window !== 'undefined' && window.location.href.split('#')[0] !== pageUrl) {
								return;
							}
							if (attempt !== postAuthAttempt.current || !isCurrentSharedAttempt()) {
								if (!suppressDefaultSuccessFlag) {
									showDefaultSuccessFlag();
								}
								return;
							}
							if (
								resolvedDetails &&
								getSlackPostAuthChatEligibility({
									phase: 'post-resolution',
									status: getStatus(resolvedDetails),
									extensionKey: getExtensionKey(resolvedDetails),
									url,
									isRovoChatEnabled: postAuthChat?.isRovoChatEnabled() ?? false,
								}) === 'treatment'
							) {
								sendPostAuthChatOpenMessage(url, extractSmartLinkTitle(resolvedDetails), 'Slack');
							} else if (!suppressDefaultSuccessFlag) {
								showDefaultSuccessFlag();
							}
							return;
						}

						// Post-auth Chat onboarding: auto-open Rovo Chat mini-modal with the
						// authed 3P link as context, for supported providers (e.g. Google Drive).
						// Provider eligibility is derived from the pre-auth SmartLink state.
						const isEligibleForPostAuthChat =
							status === 'unauthorized' &&
							isSupportedPostAuthChatExtensionKey &&
							getIsRovoChatEnabled(rovoOptionsRef.current);

						if (status === 'unauthorized' && !isEligibleForPostAuthChat) {
							const showDefaultSuccessFlag = () =>
								flags.showConnectFlag({
									id: `smart-link-connect-success-${extensionKey}`,
									provider: extractSmartLinkProvider(details),
								});
							const suppressDefaultSuccessFlag =
								promptAttempt?.handleAuthSuccess(showDefaultSuccessFlag);
							if (!suppressDefaultSuccessFlag) {
								showDefaultSuccessFlag();
							}
						} else {
							promptAttempt?.handleAuthSuccess();
						}

						reload();

						if (isEligibleForPostAuthChat) {
							sendPostAuthChatOpenMessage(url, extractSmartLinkTitle(details));
						}
					},
					(err: AuthError) => {
						if (currentAttempt !== promptAttempt) {
							return;
						}
						promptAttempt?.handleAuthFailure();
						startUfoExperience('smart-link-authenticated', id, {
							extensionKey,
							status: err.type,
						});
						fireEvent('operational.smartLink.connectFailed', {
							definitionId: definitionId ?? null,
							reason: err.type ?? null,
							...journeyAttempt,
						});
						reportAuthFailure(err);
						if (err.type === 'auth_window_closed') {
							fireEvent('ui.consentModal.closed', {
								display: appearance,
								definitionId: definitionId ?? null,
							});
						}
						reload();
					},
				);
			};

			let enrolled = false;
			const promptAttempt =
				!options?.skipWinBack && status === 'unauthorized' && isFlagHost
					? beginConnectAuthPrompt?.({
							getProvider: () => getProviderIfAvailable(details),
							onEnrolled: () => {
								enrolled = true;
							},
							retry: (promptAttempt, fromStage) => {
								lastTrackedAttempt =
									lastTrackedAttempt && createAuthAttempt(fromStage, lastTrackedAttempt);
								fireAuthStarted(fireEvent, lastTrackedAttempt);
								launchProviderAuth(promptAttempt, lastTrackedAttempt);
							},
						})
					: undefined;

			if (options?.journey) {
				lastTrackedAttempt = createAuthAttempt(
					options.fromStage ?? 'connect_offer',
					options.journey,
				);
			} else if (enrolled && options) {
				lastTrackedAttempt = createAuthAttempt('connect_offer');
			}
			if (options && (enrolled || !options.onlyWhenEnrolled)) {
				fireAuthStarted(options.fireEvent, lastTrackedAttempt);
			}
			launchProviderAuth(promptAttempt, lastTrackedAttempt);
		},
		[
			id,
			reload,
			fireEvent,
			flags,
			url,
			onSmartLinkAuthFailed,
			beginConnectAuthPrompt,
			isFlagHost,
			postAuthChat,
			reloadWithResponse,
		],
	);

	const recordConnectClick = useCallback(
		(display: CardInnerAppearance, state: LinkState, journey?: AuthJourney) => {
			if (state.status === SmartLinkStatus.Unauthorized) {
				fireEvent('ui.button.clicked.connectAccount', {
					display,
					definitionId: getDefinitionId(state.details) ?? null,
					...journey,
				});
			}
		},
		[fireEvent],
	);

	const authorizeDirectly = useCallback(
		(appearance: CardInnerAppearance, tracking?: AuthStartTracking) => {
			const state = getSmartLinkState();
			recordConnectClick(appearance, state, tracking?.journey);
			authorize(appearance, state, tracking);
		},
		[authorize, getSmartLinkState, recordConnectClick],
	);

	const connect = useCallback(
		(appearance: CardInnerAppearance, tracking: AuthStartTracking) => {
			const state = getSmartLinkState();
			// The win-back gate excludes every app, even when the host cannot show a flag.
			const eligible =
				// eslint-disable-next-line @atlaskit/platform/no-preconditioning -- Existing violation exposed by feature-gate subpath linting.
				fg('platform_sl_3p_pre_connect_modal_fg') &&
				!isConnectAuthFlagEnabled() &&
				context.config?.authFlow !== 'disabled' &&
				isLinkEligibleForPreConnect(state);
			const journey = tracking.journey ?? (eligible ? createAuthJourney() : undefined);
			recordConnectClick(appearance, state, journey);

			if (!eligible) {
				authorize(appearance, state, tracking);
				return;
			}
			if (!isExperimentEnabled('platform_sl_3p_pre_connect_modal')) {
				authorize(appearance, state, {
					...tracking,
					journey,
					skipWinBack: true,
				});
				return;
			}

			const provider = getProviderIfAvailable(state.details);
			openPreConnectModal({
				hostAdapter: context.renderers?.preConnectModal,
				providerName: provider?.text,
				providerIcon: provider?.icon,
				journey,
				onConfirm: () => {
					const current = getSmartLinkState();
					if (isLinkEligibleForPreConnect(current)) {
						// Keep this click out of win-back even if its gate changed while the dialog was open.
						authorize(appearance, current, {
							...tracking,
							journey,
							fromStage: 'pre_connect_modal',
							skipWinBack: true,
						});
					}
				},
			});
		},
		[authorize, context, getSmartLinkState, openPreConnectModal, recordConnectClick],
	);

	const invoke = useCallback(
		async (
			opts: InvokeClientOpts | InvokeServerOpts,
			appearance: CardInnerAppearance,
		): Promise<JsonLd.Response | void> => {
			const { key, action } = opts;
			const source = opts.source || appearance;
			if (opts.type === 'client') {
				return await invokeClientAction({
					actionFn: opts.action.promise,
					actionType: action.type,
					display: source,
					extensionKey: key,
				});
			}
		},
		[invokeClientAction],
	);

	return useMemo(
		() => ({
			register,
			reload,
			authorize: authorizeDirectly,
			connect,
			invoke,
			loadMetadata,
		}),
		[register, reload, authorizeDirectly, connect, invoke, loadMetadata],
	);
};
