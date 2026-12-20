// eslint-disable-next-line import/order
import * as testMocks from './index.test.mock';

import { createElement, type ReactNode, useEffect, useState } from 'react';

import { act, waitFor } from '@testing-library/react';

import type { JsonLd } from '@atlaskit/json-ld-types/jsonld';
import CardClient from '@atlaskit/link-provider/client';
import { SmartCardProvider } from '@atlaskit/link-provider/smart-card-provider';
import type { CardContext } from '@atlaskit/link-provider/types';
import { useSmartLinkContext } from '@atlaskit/link-provider/use-smart-link-context';
import { flushPromises } from '@atlaskit/link-test-helpers/promise/flush-promises';
import { ACTION_RELOADING, ACTION_RESOLVING } from '@atlaskit/linking-common/actions';
import * as resolverApi from '@atlaskit/linking-common/api';
import { APIError, type APIErrorKind } from '@atlaskit/linking-common/api-error';
import type { CardState } from '@atlaskit/linking-common/store';
import { getStatus } from '@atlaskit/linking-common/utils/get-status';
import { asMockFunction } from '@atlaskit/media-test-helpers/jestHelpers';
import { auth } from '@atlaskit/outbound-auth-flow-client/auth';
import { mockExpDisabled } from '@atlassian/experiment-test-utils/mock-exp-disabled';
import { mockExpEnabled } from '@atlassian/experiment-test-utils/mock-exp-enabled';
import { wasExperimentExposed } from '@atlassian/experiment-test-utils/was-experiment-exposed';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import { render } from '@atlassian/testing-library/render';
import { renderHook } from '@atlassian/testing-library/render-hook';
import { screen } from '@atlassian/testing-library/screen';
import { userEvent } from '@atlassian/testing-library/user-event';

import { mocks } from '../../../utils/mocks';
import { usePreAuthValuePropositionModal } from '../../../view/PreAuthValuePropositionModal/use-pre-auth-value-proposition-modal';
import * as useActionFlags from '../../hooks/use-action-flags';
import * as useSocialProof from '../../hooks/use-social-proof';
import { preAuthValuePropositionModalService } from '../../services/pre-auth-value-proposition-modal';
import { useSmartCardActions } from '../index';

describe('Smart Card: Actions', () => {
	let url: string;
	let id: string;
	let mockContext: CardContext;
	const mockFetchData = (response: Promise<JsonLd.Response | undefined>) => {
		let deferrable: Promise<JsonLd.Response | undefined> = Promise.resolve(undefined);

		const fn = async () => {
			deferrable = Promise.resolve(response);
			return response;
		};

		(mockContext.connections.client.fetchData as jest.Mock).mockImplementationOnce(fn);

		return {
			promise: deferrable,
			flush: () => new Promise((resolve) => process.nextTick(resolve)),
		};
	};
	const mockState = (state: CardState) => {
		(mockContext.store.getState as jest.Mock).mockImplementation(() => ({
			[url]: state,
		}));
	};

	beforeEach(() => {
		mockContext = testMocks.mockGetContext();
		asMockFunction(useSmartLinkContext).mockImplementation(() => mockContext);
		asMockFunction(auth).mockResolvedValue();

		url = 'https://some/url';
		id = 'my-id';
	});

	afterEach(() => {
		jest.clearAllMocks();
	});

	describe('register()', () => {
		it('dispatches pending action if card not in store', async () => {
			mockFetchData(Promise.resolve(mocks.success));

			const result = renderHook(() => {
				return useSmartCardActions(id, url);
			});
			await result.current.register();

			expect(mockContext.connections.client.fetchData).toHaveBeenCalledWith(url, false, undefined);
			expect(mockContext.store.dispatch).toHaveBeenCalledWith({
				payload: undefined,
				type: ACTION_RESOLVING,
				url: 'https://some/url',
			});
		});

		describe('register passes appearance to fetchData', () => {
			it('passes appearance parameter to fetchData when provided', async () => {
				mockFetchData(Promise.resolve(mocks.success));

				const result = renderHook(() => {
					return useSmartCardActions(id, url);
				});
				await result.current.register('inline');

				expect(mockContext.connections.client.fetchData).toHaveBeenCalledWith(url, false, 'inline');
			});

			it('requests appearance-specific block data without bypassing the ORS cache', async () => {
				mockFetchData(Promise.resolve(mocks.success));

				const result = renderHook(() => {
					return useSmartCardActions(id, url);
				});
				await result.current.register('block');

				expect(mockContext.connections.client.fetchData).toHaveBeenCalledWith(url, false, 'block');
			});
		});
	});

	describe('resolve()', () => {
		it('throws (allowing editor to handle) if resolving fails and there is no previous data', async () => {
			const mockError = new APIError('fatal', 'https://my.url', '0xBAADF00D');
			mockFetchData(Promise.reject(mockError));
			mockState({
				status: 'pending',
				details: undefined,
			});

			const result = renderHook(() => {
				return useSmartCardActions(id, url);
			});
			const promise = result.current.register();
			await expect(promise).rejects.toThrow(Error);
			await expect(promise).rejects.toHaveProperty('kind', 'fatal');

			expect(mockContext.connections.client.fetchData).toHaveBeenCalledWith(url, false, undefined);
			expect(mockContext.store.dispatch).toHaveBeenCalledTimes(3);
			expect(mockContext.store.dispatch).toHaveBeenCalledWith({
				payload: undefined,
				type: 'resolving',
				url: 'https://some/url',
			});
			// Assert that we dispatch an action to update card state to fatally errored
			expect(mockContext.store.dispatch).toHaveBeenCalledWith({
				payload: undefined,
				type: 'errored',
				url: 'https://some/url',
				error: new APIError('fatal', 'https://some/url', '0xBAADF00D'),
			});
		});

		it('dispatches resolved action when data successfully fetched', async () => {
			mockFetchData(Promise.resolve(mocks.success));
			mockState({
				status: 'pending',
				details: undefined,
			});

			const result = renderHook(() => {
				return useSmartCardActions(id, url);
			});
			await result.current.register();

			expect(mockContext.store.dispatch).toHaveBeenCalledTimes(4);
			expect(mockContext.store.dispatch).toHaveBeenCalledWith(
				expect.objectContaining({
					type: 'resolved',
					url: 'https://some/url',
					payload: mocks.success,
				}),
			);
		});

		it('should call fetch with force flag when reload API invoked', async () => {
			const deferrable = mockFetchData(Promise.resolve(mocks.success));
			mockState({
				status: 'resolved',
				details: mocks.success,
			});

			const result = renderHook(() => {
				return useSmartCardActions(id, url);
			});

			expect(result.current.reload()).toBeUndefined();
			await deferrable.promise;
			await deferrable.flush();

			expect(mockContext.connections.client.fetchData).toHaveBeenCalledWith(url, true, undefined);
			expect(mockContext.connections.client.fetchData).toHaveBeenCalledTimes(1);
		});

		it('dispatches reloading action when reload API invoked', async () => {
			const deferrable = mockFetchData(Promise.resolve(mocks.success));
			mockState({
				status: 'resolved',
				details: mocks.success,
			});

			const result = renderHook(() => {
				return useSmartCardActions(id, url);
			});

			result.current.reload();

			await deferrable.promise;
			await deferrable.flush();

			expect(mockContext.store.dispatch).toHaveBeenCalledTimes(2);
			expect(mockContext.store.dispatch).toHaveBeenCalledWith(
				expect.objectContaining({
					type: 'reloading',
					url: 'https://some/url',
					payload: mocks.success,
				}),
			);
		});

		it('resolves to authentication error data if resolving failed for auth reasons', async () => {
			const mockError = new APIError('auth', 'https://my.url', 'YOU SHALL NOT PASS');
			mockFetchData(Promise.reject(mockError));
			mockState({
				status: 'pending',
				details: undefined,
			});

			const result = renderHook(() => {
				return useSmartCardActions(id, url);
			});
			const promise = result.current.register();
			await expect(promise).resolves.toBeUndefined();

			expect(mockContext.connections.client.fetchData).toHaveBeenCalledWith(url, false, undefined);
			expect(mockContext.store.dispatch).toHaveBeenCalledTimes(3);
			expect(mockContext.store.dispatch).toHaveBeenCalledWith({
				payload: {
					meta: {
						access: 'unauthorized',
						auth: [],
						definitionId: 'provider-not-found',
						visibility: 'restricted',
					},
					data: {
						'@context': {
							'@vocab': 'https://www.w3.org/ns/activitystreams#',
							atlassian: 'https://schema.atlassian.com/ns/vocabulary#',
							schema: 'http://schema.org/',
						},
						'@type': 'Object',
					},
				},
				type: 'resolved',
				url: 'https://some/url',
			});
		});

		it('resolves to error data if no authFlow is available and authorisation is required (unauthorized)', async () => {
			mockContext = {
				...mockContext,
				config: {
					...mockContext.config,
					authFlow: 'disabled',
				},
			};
			mockFetchData(Promise.resolve(mocks.unauthorized));
			mockState({
				status: 'unauthorized',
				details: undefined,
			});

			const result = renderHook(() => {
				return useSmartCardActions(id, url);
			});

			const promise = result.current.register();
			await expect(promise).resolves.toBeUndefined();

			expect(mockContext.connections.client.fetchData).toHaveBeenCalledWith(url, false, undefined);
			expect(mockContext.store.dispatch).toHaveBeenCalledTimes(3);
			expect(mockContext.store.dispatch).toHaveBeenNthCalledWith(3, {
				type: 'fallback',
				url: 'https://some/url',
				error: new APIError('fallback', 'https://some', 'Provider.authFlow is not set to OAuth2.'),
				payload: mocks.unauthorized,
			});
		});

		it('resolves to error data if no authFlow is available and authorisation is required (forbidden)', async () => {
			mockContext = {
				...mockContext,
				config: {
					...mockContext.config,
					authFlow: 'disabled',
				},
			};
			mockFetchData(Promise.resolve(mocks.forbidden));
			mockState({
				status: 'forbidden',
				details: undefined,
			});

			const result = renderHook(() => {
				return useSmartCardActions(id, url);
			});

			const promise = result.current.register();
			await expect(promise).resolves.toBeUndefined();

			expect(mockContext.connections.client.fetchData).toHaveBeenCalledWith(url, false, undefined);
			expect(mockContext.store.dispatch).toHaveBeenCalledTimes(3);
			expect(mockContext.store.dispatch).toHaveBeenNthCalledWith(3, {
				type: 'fallback',
				url: 'https://some/url',
				error: new APIError('fallback', 'https://some', 'Provider.authFlow is not set to OAuth2.'),
				payload: mocks.forbidden,
			});
		});

		it('resolves to error data response is undefined', async () => {
			mockFetchData(Promise.resolve(undefined));
			mockState({
				status: 'pending',
				details: undefined,
			});

			const result = renderHook(() => {
				return useSmartCardActions(id, url);
			});

			const promise = result.current.register();
			expect(mockContext.connections.client.fetchData).toHaveBeenCalledWith(url, false, undefined);
			await expect(promise).rejects.toBeInstanceOf(Error);
			await expect(promise).rejects.toHaveProperty('kind', 'fatal');

			expect(mockContext.store.dispatch).toHaveBeenCalledWith({
				payload: undefined,
				type: 'errored',
				url: 'https://some/url',
				error: new APIError('fatal', 'https://some/url', 'Fatal error resolving URL'),
			});
		});
	});

	describe('loadMetadata()', () => {
		beforeEach(() => {
			mockState({
				status: 'resolved',
				details: mocks.success,
			});
		});

		it('does not fetch when metadataStatus is already resolved', async () => {
			mockState({
				status: 'resolved',
				details: mocks.success,
				metadataStatus: 'resolved',
			});
			mockFetchData(Promise.resolve(mocks.success));

			const result = renderHook(() => {
				return useSmartCardActions(id, url);
			});

			result.current.loadMetadata();

			expect(mockContext.connections.client.fetchData).not.toHaveBeenCalled();
		});

		describe('loadMetadata uses block appearance', () => {
			it('dispatches refreshed metadata state for a success response', async () => {
				mockFetchData(Promise.resolve(mocks.success));

				const result = renderHook(() => {
					return useSmartCardActions(id, url);
				});

				const promise = result.current.loadMetadata();
				await expect(promise).resolves.toBeUndefined();

				// ORS caches block responses independently from optimized inline responses.
				expect(mockContext.connections.client.fetchData).toHaveBeenCalledWith(url, false, 'block');
				expect(mockContext.store.dispatch).toHaveBeenCalledTimes(3);
				expect(mockContext.store.dispatch).toHaveBeenNthCalledWith(1, {
					payload: undefined,
					type: 'metadata',
					url: url,
					error: undefined,
					metadataStatus: 'pending',
				});
				expect(mockContext.store.dispatch).toHaveBeenNthCalledWith(2, {
					payload: undefined,
					type: 'metadata',
					url: url,
					error: undefined,
					metadataStatus: 'resolved',
				});
				expect(mockContext.store.dispatch).toHaveBeenNthCalledWith(3, {
					payload: mocks.success,
					type: 'reloading',
					url: url,
					error: undefined,
					metadataStatus: undefined,
					ignoreStatusCheck: undefined,
				});
			});

			const errorKinds: APIErrorKind[] = ['fatal', 'auth', 'error', 'fallback'];
			it.each(errorKinds)(
				'dispatches error metadata state if response is a %s error',
				async (errorKind) => {
					const mockError = new APIError(errorKind, url, 'error-message');
					mockFetchData(Promise.reject(mockError));

					const result = renderHook(() => {
						return useSmartCardActions(id, url);
					});

					const promise = result.current.loadMetadata();

					await expect(promise).resolves.toBeUndefined();
					// ORS caches block responses independently from optimized inline responses.
					expect(mockContext.connections.client.fetchData).toHaveBeenCalledWith(
						url,
						false,
						'block',
					);
					expect(mockContext.store.dispatch).toHaveBeenCalledTimes(2);
					expect(mockContext.store.dispatch).toHaveBeenNthCalledWith(1, {
						payload: undefined,
						type: 'metadata',
						url: url,
						error: undefined,
						metadataStatus: 'pending',
					});
					expect(mockContext.store.dispatch).toHaveBeenNthCalledWith(2, {
						payload: undefined,
						type: 'metadata',
						url: url,
						error: undefined,
						metadataStatus: 'errored',
					});
				},
			);

			const responseKinds: Array<[string, JsonLd.Response]> = [
				['forbidden', mocks.forbidden],
				['unauthorized', mocks.unauthorized],
				['notFound', mocks.notFound],
			];
			it.each(responseKinds)(
				'dispatches error metadata state if response is a %s response',
				async (name, responseKind) => {
					mockFetchData(Promise.resolve(responseKind));

					const result = renderHook(() => {
						return useSmartCardActions(id, url);
					});

					const promise = result.current.loadMetadata();

					await expect(promise).resolves.toBeUndefined();
					// ORS caches block responses independently from optimized inline responses.
					expect(mockContext.connections.client.fetchData).toHaveBeenCalledWith(
						url,
						false,
						'block',
					);
					expect(mockContext.store.dispatch).toHaveBeenCalledTimes(2);
					expect(mockContext.store.dispatch).toHaveBeenNthCalledWith(1, {
						payload: undefined,
						type: 'metadata',
						url: url,
						error: undefined,
						metadataStatus: 'pending',
					});
					expect(mockContext.store.dispatch).toHaveBeenNthCalledWith(2, {
						payload: undefined,
						type: 'metadata',
						url: url,
						error: undefined,
						metadataStatus: 'errored',
					});
				},
			);

			it('dispatches error metadata status if response is undefined', async () => {
				mockFetchData(Promise.resolve(undefined));

				const result = renderHook(() => {
					return useSmartCardActions(id, url);
				});

				const promise = result.current.loadMetadata();

				await expect(promise).resolves.toBeUndefined();
				// ORS caches block responses independently from optimized inline responses.
				expect(mockContext.connections.client.fetchData).toHaveBeenCalledWith(url, false, 'block');
				expect(mockContext.store.dispatch).toHaveBeenCalledTimes(2);
				expect(mockContext.store.dispatch).toHaveBeenNthCalledWith(1, {
					payload: undefined,
					type: 'metadata',
					url: url,
					error: undefined,
					metadataStatus: 'pending',
				});
				expect(mockContext.store.dispatch).toHaveBeenNthCalledWith(2, {
					payload: undefined,
					type: 'metadata',
					url: url,
					error: undefined,
					metadataStatus: 'errored',
				});
			});

			it('fetches with block appearance when metadataStatus is pending', async () => {
				mockState({
					status: 'resolved',
					details: mocks.success,
					metadataStatus: 'pending',
				});
				mockFetchData(Promise.resolve(mocks.success));

				const result = renderHook(() => {
					return useSmartCardActions(id, url);
				});

				const promise = result.current.loadMetadata();
				await expect(promise).resolves.toBeUndefined();

				expect(mockContext.connections.client.fetchData).toHaveBeenCalledWith(url, false, 'block');
			});
		});
	});

	describe('authorize()', () => {
		const setup = async (state: CardState) => {
			const mockShowConnectFlag = jest.fn();
			jest.spyOn(useActionFlags, 'default').mockImplementation(() => ({
				showConnectFlag: mockShowConnectFlag,
			}));
			mockState(state);
			mockFetchData(Promise.resolve(mocks.success));
			const result = renderHook(() => useSmartCardActions(id, url));

			result.current.authorize('inline');
			await flushPromises();

			return { mockShowConnectFlag };
		};

		it('trigger the connect account flag on unauthorized status', async () => {
			const { mockShowConnectFlag } = await setup({
				status: 'unauthorized',
				details: mocks.unauthorized,
			});

			expect(auth).toHaveBeenCalledWith('https://outbound-auth/flow');
			expect(mockShowConnectFlag).toHaveBeenCalledTimes(1);
		});
		it('does not trigger the connect account flag on forbidden status', async () => {
			const { mockShowConnectFlag } = await setup({
				status: 'forbidden',
				details: mocks.forbidden,
			});

			expect(auth).toHaveBeenCalledWith('https://outbound-auth/flow');
			expect(mockShowConnectFlag).not.toHaveBeenCalled();
		});

		const failAuth = () =>
			asMockFunction(auth).mockRejectedValueOnce({ type: 'auth_window_closed' });

		const withAuthUrl = (key: string, authUrl: string, generatorName?: string) => ({
			...mocks.unauthorized,
			meta: {
				...mocks.unauthorized.meta,
				key,
				auth: [{ key: 'flow', displayName: 'Flow', url: authUrl }],
			},
			data: {
				...mocks.unauthorized.data,
				...(generatorName && {
					generator: { '@type': 'Object', name: generatorName, icon: 'https://icon' },
				}),
			},
		});
		const dropboxAuthUrl =
			'https://id.atlassian.com/outboundAuth/start?containerId=c1&serviceKey=dropbox';

		it('reports the failed attempt with its service key and app name', async () => {
			const onFailed = jest.fn().mockResolvedValue(undefined);
			mockContext.onSmartLinkAuthFailed = onFailed;
			failAuth();
			await setup({
				status: 'unauthorized',
				details: withAuthUrl('dropbox-object-provider', dropboxAuthUrl, 'Dropbox'),
			} as CardState);
			expect(onFailed).toHaveBeenCalledWith({
				statusBeforeAuth: 'unauthorized',
				reason: 'auth_window_closed',
				extensionKey: 'dropbox-object-provider',
				serviceKey: 'dropbox',
				providerName: 'Dropbox',
			});
		});

		it.each([
			['no service key', 'https://outbound-auth/flow'],
			['two service keys', `${dropboxAuthUrl}&serviceKey=box`],
			['an invalid URL', 'not a url'],
		])('reports only the extension key when the auth URL has %s', async (_, authUrl) => {
			const onFailed = jest.fn();
			mockContext.onSmartLinkAuthFailed = onFailed;
			failAuth();
			await setup({
				status: 'unauthorized',
				details: withAuthUrl('onedrive-object-provider-v2', authUrl),
			} as CardState);
			expect(onFailed).toHaveBeenCalledWith({
				statusBeforeAuth: 'unauthorized',
				reason: 'auth_window_closed',
				extensionKey: 'onedrive-object-provider-v2',
			});
		});

		it('does not report a successful connection', async () => {
			const onFailed = jest.fn();
			mockContext.onSmartLinkAuthFailed = onFailed;
			await setup({
				status: 'unauthorized',
				details: withAuthUrl('google-object-provider', dropboxAuthUrl),
			} as CardState);
			expect(onFailed).not.toHaveBeenCalled();
		});

		it('still handles the failure when the host callback throws or rejects', async () => {
			mockContext.onSmartLinkAuthFailed = jest
				.fn()
				.mockImplementationOnce(() => {
					throw new Error('unavailable');
				})
				.mockRejectedValueOnce('offline');
			const details = withAuthUrl('slack-object-provider', dropboxAuthUrl);
			failAuth();
			await setup({ status: 'unauthorized', details } as CardState);
			failAuth();
			await setup({ status: 'unauthorized', details } as CardState);
			expect(mockContext.onSmartLinkAuthFailed).toHaveBeenCalledTimes(2);
		});

		it('reports a forbidden flow with its status so the host can decide', async () => {
			const onFailed = jest.fn();
			mockContext.onSmartLinkAuthFailed = onFailed;
			failAuth();
			await setup({ status: 'forbidden', details: mocks.forbidden });
			expect(onFailed).toHaveBeenCalledWith(
				expect.objectContaining({ statusBeforeAuth: 'forbidden', reason: 'auth_window_closed' }),
			);
		});

		it('omits the reason when the auth error has no type', async () => {
			const onFailed = jest.fn();
			mockContext.onSmartLinkAuthFailed = onFailed;
			asMockFunction(auth).mockRejectedValueOnce({});
			await setup({ status: 'unauthorized', details: mocks.unauthorized });
			expect(onFailed.mock.calls[0][0]).not.toHaveProperty('reason');
		});
	});

	describe('post-auth Chat auto-open', () => {
		const gdriveMockDetails = {
			meta: {
				access: 'unauthorized',
				visibility: 'restricted',
				definitionId: 'd1',
				key: 'google-object-provider',
				auth: [{ key: 'gdrive-oauth', displayName: 'Connect', url: 'https://outbound-auth/flow' }],
			},
			data: {
				'@context': {
					'@vocab': 'https://www.w3.org/ns/activitystreams#',
					atlassian: 'https://schema.atlassian.com/ns/vocabulary#',
					schema: 'http://schema.org/',
				},
				'@type': 'Object',
				name: 'Q3 Planning Notes',
			},
		} satisfies JsonLd.Response;

		const enabledRovoOptions = { isRovoEnabled: true, isRovoLLMEnabled: true };

		const setupPostAuthTest = () => {
			mockContext.rovoOptions = enabledRovoOptions;
			const mockPostMessage = jest.spyOn(window, 'postMessage').mockImplementation(jest.fn());
			const mockShowConnectFlag = jest.fn();
			jest.spyOn(useActionFlags, 'default').mockImplementation(() => ({
				showConnectFlag: mockShowConnectFlag,
			}));

			(mockContext.store.getState as jest.Mock).mockImplementation(() => ({
				[url]: { status: 'unauthorized', details: gdriveMockDetails },
			}));

			return { mockPostMessage, mockShowConnectFlag };
		};

		describe('Slack experiment', () => {
			let originalPageUrl: string;
			beforeEach(() => {
				originalPageUrl = window.location.href;
			});
			afterEach(() => {
				window.history.replaceState(null, '', originalPageUrl);
			});
			const gate = 'platform_sl_slack_post_auth_chat_open_fg';
			const experiment = 'platform_sl_slack_post_auth_chat_open_exp';
			const setupSlack = (
				key = 'slack-object-provider',
				status: CardState['status'] = 'unauthorized',
				candidateUrl = 'https://example.slack.com/archives/C123ABC/p1234567890123456?thread_ts=1234567890.123456&cid=C123ABC',
			) => {
				const spies = setupPostAuthTest();
				let sharedAttempt = 0;
				mockContext.postAuthChat = {
					startAttempt: () => {
						const attempt = ++sharedAttempt;
						return () => attempt === sharedAttempt;
					},
					isRovoChatEnabled: () =>
						Boolean(
							mockContext.rovoOptions?.isRovoEnabled && mockContext.rovoOptions?.isRovoLLMEnabled,
						),
				};
				url = candidateUrl;
				const slackUrl = url;
				const details = {
					...gdriveMockDetails,
					meta: { ...gdriveMockDetails.meta, key },
					data: { ...gdriveMockDetails.data, generator: { '@type': 'Application', name: 'Slack' } },
				} satisfies JsonLd.Response;
				asMockFunction(mockContext.store.getState).mockReturnValue({
					[slackUrl]: { status, details },
				});
				// Model the store update that happens before the resolve promise settles.
				asMockFunction(mockContext.store.dispatch).mockImplementation((action) => {
					if (action.type === ACTION_RELOADING && action.url === slackUrl) {
						asMockFunction(mockContext.store.getState).mockReturnValue({
							...mockContext.store.getState(),
							[slackUrl]: { status: getStatus(action.payload), details: action.payload },
						});
					}
					return action;
				});
				const resolvedDetails: JsonLd.Response = {
					...details,
					meta: { ...details.meta, access: 'granted' },
					data: { ...details.data, name: 'Resolved Slack conversation' },
				};
				return { ...spies, resolvedDetails };
			};

			it('opens Slack before a slow same-workspace sibling resolves through the real batch client', async () => {
				passGate(gate);
				mockExpEnabled(experiment);
				const { mockPostMessage, resolvedDetails } = setupSlack();
				const initiatingUrl = url;
				const siblingUrl = 'https://example.slack.com/archives/C123ABC/p9999999999999999';
				const originalState = mockContext.store.getState();
				asMockFunction(mockContext.store.getState).mockReturnValue({
					...originalState,
					// @ts-expect-error - TS2418 - Type of computed property's value is 'CardState | undefined', which is not assignable to type 'CardState'.
					[siblingUrl]: originalState[initiatingUrl],
				});
				let finishSibling!: () => void;
				const siblingResponse = new Promise<Array<{ body: JsonLd.Response; status: number }>>(
					(resolve) => {
						finishSibling = () => resolve([{ status: 200, body: resolvedDetails }]);
					},
				);
				const batches: string[][] = [];
				const requestSpy = jest.spyOn(resolverApi, 'request').mockImplementation((async (
					_method: unknown,
					_endpoint: unknown,
					resources: Array<{ resourceUrl: string }>,
				) => {
					const urls = resources.map((resource) => resource.resourceUrl);
					batches.push(urls);
					if (urls.includes(siblingUrl)) {
						return siblingResponse;
					}
					return [{ status: 200, body: resolvedDetails }];
				}) as typeof resolverApi.request);
				mockContext.connections.client = new CardClient('stg');
				try {
					const result = renderHook(() => useSmartCardActions(id, url));
					act(() => result.current.authorize('inline'));
					await waitFor(() => expect(mockPostMessage).toHaveBeenCalledTimes(1));
					expect(batches[0]).toEqual([initiatingUrl]);
					await waitFor(() => expect(batches).toContainEqual([siblingUrl]));
				} finally {
					finishSibling();
					await flushPromises();
					requestSpy.mockRestore();
				}
			});

			const AuthConsumer = ({
				resourceUrl,
				onReady,
			}: {
				onReady: (actions: ReturnType<typeof useSmartCardActions>) => void;
				resourceUrl: string;
			}) => {
				const actions = useSmartCardActions(resourceUrl, resourceUrl);
				useEffect(() => onReady(actions), [actions, onReady]);
				return null;
			};

			const setupRealProvider = (secondHasAuth = true) => {
				const spies = setupSlack();
				const initialState = mockContext.store.getState();
				const firstUrl = url;
				const secondUrl = 'https://example.slack.com/archives/C123ABC/p9999999999999999';
				// @ts-expect-error - TS2532 - Object is possibly undefined.
				const details = initialState[firstUrl].details!;
				// Independent cards: avoid sibling refreshes obscuring completion ordering.
				// @ts-expect-error - TS2322 - Type is not assignable.
				initialState[firstUrl] = {
					...initialState[firstUrl],
					details: { ...details, meta: { ...details.meta, definitionId: undefined } },
				};
				// @ts-expect-error - TS2322 - Type is not assignable.
				initialState[secondUrl] = {
					...initialState[firstUrl],
					details: {
						// @ts-expect-error - TS2532 - Object is possibly undefined.
						...initialState[firstUrl].details!,
						meta: {
							// @ts-expect-error - TS2532 - Object is possibly undefined.
							...initialState[firstUrl].details!.meta,
							auth: secondHasAuth ? details.meta.auth : [],
						},
					},
				};
				const storeOptions = { initialState };
				const client = mockContext.connections.client;
				const actualContext = jest.requireActual<
					typeof import('@atlaskit/link-provider/use-smart-link-context')
				>('@atlaskit/link-provider/use-smart-link-context');
				asMockFunction(useSmartLinkContext).mockImplementation(actualContext.useSmartLinkContext);
				const tree = (children: ReactNode, enabled = true) =>
					createElement(SmartCardProvider, {
						children,
						client,
						storeOptions,
						rovoOptions: { isRovoEnabled: enabled, isRovoLLMEnabled: enabled },
					});
				return { ...spies, client, firstUrl, secondUrl, tree };
			};

			it.each([
				{ phase: 'OAuth', secondHasAuth: true },
				{ phase: 'resolution', secondHasAuth: true },
				{ phase: 'OAuth', secondHasAuth: false },
				{ phase: 'resolution', secondHasAuth: false },
			])(
				'handles a newer auth call during $phase (new card can authenticate: $secondHasAuth)',
				async ({ phase, secondHasAuth }) => {
					passGate(gate);
					mockExpEnabled(experiment);
					const { mockPostMessage, resolvedDetails, client, firstUrl, secondUrl, tree } =
						setupRealProvider(secondHasAuth);
					let finishAuth!: () => void;
					const authCompletion = new Promise<void>((resolve) => {
						finishAuth = resolve;
					});
					asMockFunction(auth).mockReturnValue(authCompletion);
					let finishFirst!: (details: JsonLd.Response) => void;
					let finishSecond!: (details: JsonLd.Response) => void;
					const firstResolution = new Promise<JsonLd.Response>((resolve) => {
						finishFirst = resolve;
					});
					const secondResolution = new Promise<JsonLd.Response>((resolve) => {
						finishSecond = resolve;
					});
					asMockFunction(client.fetchData).mockImplementation((resourceUrl) =>
						resourceUrl === firstUrl ? firstResolution : secondResolution,
					);
					let firstActions!: ReturnType<typeof useSmartCardActions>;
					let secondActions!: ReturnType<typeof useSmartCardActions>;
					const { rerender } = render(
						tree(
							createElement(AuthConsumer, {
								key: 'first',
								resourceUrl: firstUrl,
								onReady: (actions) => {
									firstActions = actions;
								},
							}),
						),
					);
					act(() => firstActions.authorize('inline'));
					if (phase === 'resolution') {
						await act(async () => {
							finishAuth();
							await flushPromises();
						});
					}
					rerender(
						tree(
							createElement(AuthConsumer, {
								key: 'second',
								resourceUrl: secondUrl,
								onReady: (actions) => {
									secondActions = actions;
								},
							}),
						),
					);
					act(() => secondActions.authorize('inline'));
					await act(async () => {
						finishAuth();
						await flushPromises();
					});
					await act(async () => {
						finishSecond(resolvedDetails);
						await flushPromises();
					});
					await act(async () => {
						finishFirst(resolvedDetails);
						await flushPromises();
					});
					// Successful authentication must still refresh the original card, even if its
					// chat launch was superseded and it has no definition ID for sibling refreshes.
					expect(client.fetchData).toHaveBeenCalledWith(firstUrl, true, undefined);
					expect(auth).toHaveBeenCalledTimes(secondHasAuth ? 2 : 1);
					expect(mockPostMessage).toHaveBeenCalledTimes(1);
					expect(mockPostMessage).toHaveBeenCalledWith(
						expect.objectContaining({
							payload: expect.objectContaining({
								data: expect.objectContaining({
									projectContext: expect.objectContaining({
										projectUrl: secondHasAuth ? secondUrl : firstUrl,
									}),
								}),
							}),
						}),
						'*',
					);
				},
			);

			it.each(['OAuth', 'resolution'])(
				'uses live provider availability after dismissal during %s',
				async (phase) => {
					passGate(gate);
					mockExpEnabled(experiment);
					const { mockPostMessage, resolvedDetails, client, firstUrl, tree } = setupRealProvider();
					let finishAuth!: () => void;
					asMockFunction(auth).mockReturnValue(
						new Promise<void>((resolve) => {
							finishAuth = resolve;
						}),
					);
					let finishResolution!: (details: JsonLd.Response) => void;
					asMockFunction(client.fetchData).mockReturnValue(
						new Promise<JsonLd.Response>((resolve) => {
							finishResolution = resolve;
						}),
					);
					let actions!: ReturnType<typeof useSmartCardActions>;
					const { rerender } = render(
						tree(
							createElement(AuthConsumer, {
								resourceUrl: firstUrl,
								onReady: (value) => {
									actions = value;
								},
							}),
						),
					);
					act(() => actions.authorize('inline'));
					rerender(tree(null));
					if (phase === 'resolution') {
						await act(async () => {
							finishAuth();
							await flushPromises();
						});
					}
					rerender(tree(null, false));
					await act(async () => {
						finishAuth();
						finishResolution(resolvedDetails);
						await flushPromises();
					});
					expect(mockPostMessage).not.toHaveBeenCalled();
					expect(wasExperimentExposed(experiment)).toBe(false);
				},
			);

			it.each(['slack-object-provider', 'slack-object-provider-vnext'])(
				'waits for resolution and opens the exact Slack thread for %s',
				async (key) => {
					passGate(gate);
					mockExpEnabled(experiment);
					const { mockPostMessage, mockShowConnectFlag, resolvedDetails } = setupSlack(key);
					let finishResolution!: (details: JsonLd.Response) => void;
					mockFetchData(
						new Promise((resolve) => {
							finishResolution = resolve;
						}),
					);
					const result = renderHook(() => useSmartCardActions(id, url));
					result.current.authorize('inline');
					await flushPromises();
					expect(mockPostMessage).not.toHaveBeenCalled();
					finishResolution(resolvedDetails);
					await flushPromises();
					expect(mockPostMessage).toHaveBeenCalledTimes(1);
					expect(mockPostMessage).toHaveBeenCalledWith(
						expect.objectContaining({
							payload: expect.objectContaining({
								type: 'chat-smartlink-3p-post-auth-launch',
								openChatMode: 'mini-modal',
								data: {
									extensionKey: 'slack',
									provider: 'Slack',
									projectContext: {
										projectId: url,
										projectUrl: url,
										projectName: 'Resolved Slack conversation',
									},
								},
							}),
						}),
						'*',
					);
					expect(mockShowConnectFlag).not.toHaveBeenCalled();
				},
			);

			it.each([
				'gate off',
				'control',
				'Rovo disabled',
				'inaccessible',
				'unsupported URL',
				'legacy provider',
			])('keeps the success flag without opening chat for %s', async (scenario) => {
				const { mockPostMessage, mockShowConnectFlag, resolvedDetails } = setupSlack(
					undefined,
					undefined,
					scenario === 'unsupported URL' ? 'https://example.slack.com/archives/C123ABC' : undefined,
				);
				if (scenario === 'gate off') {
					failGate(gate);
				} else {
					passGate(gate);
				}
				if (scenario === 'control') {
					mockExpDisabled(experiment);
				} else {
					mockExpEnabled(experiment);
				}
				if (scenario === 'Rovo disabled') {
					mockContext.rovoOptions = { isRovoEnabled: true, isRovoLLMEnabled: false };
				}
				if (scenario === 'legacy provider') {
					mockContext.postAuthChat = undefined;
				}
				if (scenario === 'inaccessible') {
					resolvedDetails.meta.access = 'forbidden';
				}
				mockFetchData(Promise.resolve(resolvedDetails));
				const result = renderHook(() => useSmartCardActions(id, url));
				result.current.authorize('inline');
				await flushPromises();
				expect(mockPostMessage).not.toHaveBeenCalled();
				expect(mockShowConnectFlag).toHaveBeenCalledTimes(1);
				expect(wasExperimentExposed(experiment)).toBe(scenario === 'control');
				if (scenario === 'unsupported URL') {
					// @ts-expect-error - TS2532 - Object is possibly undefined.
					expect(mockContext.store.getState()[url].status).toBe('resolved');
				}
			});

			it('opens Slack onboarding after the pre-auth modal closes during OAuth', async () => {
				passGate(gate);
				mockExpEnabled(experiment);
				const { mockPostMessage, resolvedDetails } = setupSlack();
				const initiatingUrl = url;
				const socialProof = jest.spyOn(useSocialProof, 'default').mockReturnValue({
					connectedPct: undefined,
					isEnabled: false,
					isLoading: false,
				});
				const showLimit = jest
					.spyOn(preAuthValuePropositionModalService, 'hasReachedShowLimit')
					.mockReturnValue(false);
				const recordShow = jest
					.spyOn(preAuthValuePropositionModalService, 'recordShow')
					.mockImplementation(() => {});
				let finishAuth!: () => void;
				asMockFunction(auth).mockImplementationOnce(
					() =>
						new Promise<void>((resolve) => {
							finishAuth = resolve;
						}),
				);
				mockFetchData(Promise.resolve(resolvedDetails));
				const Modal = ({ onFinished }: { onFinished: () => void }) => {
					const { modal } = usePreAuthValuePropositionModal({ url: initiatingUrl, onFinished });
					return createElement('button', { onClick: modal.onConnect }, 'Connect Slack');
				};
				const Host = () => {
					const [open, setOpen] = useState(true);
					return open ? createElement(Modal, { onFinished: () => setOpen(false) }) : null;
				};
				try {
					const user = userEvent.setup();
					const { container } = render(createElement(Host));
					await expect(container).toBeAccessible();
					await user.click(screen.getByRole('button', { name: 'Connect Slack' }));
					expect(screen.queryByRole('button', { name: 'Connect Slack' })).not.toBeInTheDocument();
					expect(auth).toHaveBeenCalledTimes(1);
					await act(async () => {
						finishAuth();
						await flushPromises();
					});
					expect(mockPostMessage).toHaveBeenCalledTimes(1);
					expect(mockPostMessage).toHaveBeenCalledWith(
						expect.objectContaining({
							payload: expect.objectContaining({
								data: expect.objectContaining({
									projectContext: expect.objectContaining({ projectUrl: initiatingUrl }),
								}),
							}),
						}),
						'*',
					);
				} finally {
					socialProof.mockRestore();
					showLimit.mockRestore();
					recordShow.mockRestore();
				}
			});

			it.each(['page navigation', 'changed link', 'newer auth attempt', 'Rovo disabled'])(
				'cancels a pending launch after %s',
				async (scenario) => {
					passGate(gate);
					mockExpEnabled(experiment);
					const { mockPostMessage, mockShowConnectFlag, resolvedDetails } = setupSlack();
					let finishResolution!: (details: JsonLd.Response) => void;
					mockFetchData(
						new Promise((resolve) => {
							finishResolution = resolve;
						}),
					);
					const result = renderHook(() => useSmartCardActions(id, url));
					result.current.authorize('inline');
					await flushPromises();
					if (scenario === 'page navigation') {
						window.history.replaceState(null, '', '/another-page');
						result.unmount();
					}
					if (scenario === 'changed link') {
						url = 'https://example.slack.com/archives/C123ABC/p9999999999999999';
						result.update();
					}
					if (scenario === 'Rovo disabled') {
						mockContext.rovoOptions = { isRovoEnabled: false, isRovoLLMEnabled: false };
						result.update();
					}
					if (scenario === 'newer auth attempt') {
						asMockFunction(auth).mockImplementationOnce(() => new Promise(() => {}));
						result.current.authorize('inline');
					}
					finishResolution(resolvedDetails);
					await flushPromises();
					expect(mockPostMessage).not.toHaveBeenCalled();
					expect(mockShowConnectFlag).toHaveBeenCalledTimes(scenario === 'page navigation' ? 0 : 1);
					expect(wasExperimentExposed(experiment)).toBe(false);
				},
			);

			it.each(['resolved', 'forbidden'] as const)(
				'does not launch from a %s card',
				async (status) => {
					passGate(gate);
					mockExpEnabled(experiment);
					const { mockPostMessage, resolvedDetails } = setupSlack(undefined, status);
					mockFetchData(Promise.resolve(resolvedDetails));
					const result = renderHook(() => useSmartCardActions(id, url));
					result.current.authorize('inline');
					await flushPromises();
					expect(mockPostMessage).not.toHaveBeenCalled();
				},
			);

			it('does not enroll from cached data when the initiating refresh fails', async () => {
				passGate(gate);
				mockExpEnabled(experiment);
				const { mockPostMessage, mockShowConnectFlag, resolvedDetails } = setupSlack();
				let rejectRefresh!: (error: APIError) => void;
				mockFetchData(
					new Promise((_, reject) => {
						rejectRefresh = reject;
					}),
				);
				const result = renderHook(() => useSmartCardActions(id, url));
				result.current.authorize('inline');
				await flushPromises();
				// Another request resolves this URL before this refresh fails.
				asMockFunction(mockContext.store.getState).mockReturnValue({
					[url]: { status: 'resolved', details: resolvedDetails },
				});
				rejectRefresh(new APIError('fatal', url, 'refresh failed'));
				await flushPromises();
				expect(mockPostMessage).not.toHaveBeenCalled();
				expect(wasExperimentExposed(experiment)).toBe(false);
				expect(mockShowConnectFlag).toHaveBeenCalledTimes(1);
			});

			it('shows confirmation if Rovo becomes available after auth starts', async () => {
				passGate(gate);
				const { mockPostMessage, mockShowConnectFlag, resolvedDetails } = setupSlack();
				mockContext.rovoOptions = { isRovoEnabled: false, isRovoLLMEnabled: false };
				let finishAuth!: () => void;
				asMockFunction(auth).mockReturnValue(
					new Promise<void>((resolve) => {
						finishAuth = resolve;
					}),
				);
				mockFetchData(Promise.resolve(resolvedDetails));
				const result = renderHook(() => useSmartCardActions(id, url));
				result.current.authorize('inline');
				mockContext.rovoOptions = { isRovoEnabled: true, isRovoLLMEnabled: true };
				finishAuth();
				await flushPromises();
				expect(mockPostMessage).not.toHaveBeenCalled();
				expect(wasExperimentExposed(experiment)).toBe(false);
				expect(mockShowConnectFlag).toHaveBeenCalledTimes(1);
			});

			it.each([
				['#decisions', true],
				['?pageId=another-page', false],
			] as const)(
				'handles host navigation to %s while resolving',
				async (destination, shouldLaunch) => {
					passGate(gate);
					mockExpEnabled(experiment);
					const { mockPostMessage, resolvedDetails } = setupSlack();
					let finishResolution!: (response: JsonLd.Response) => void;
					mockFetchData(
						new Promise((resolve) => {
							finishResolution = resolve;
						}),
					);
					const result = renderHook(() => useSmartCardActions(id, url));
					result.current.authorize('inline');
					await flushPromises();
					window.history.replaceState(null, '', destination);
					finishResolution(resolvedDetails);
					await flushPromises();
					expect(mockPostMessage).toHaveBeenCalledTimes(shouldLaunch ? 1 : 0);
					expect(wasExperimentExposed(experiment)).toBe(shouldLaunch);
					if (shouldLaunch)
						expect(mockPostMessage).toHaveBeenCalledWith(
							expect.objectContaining({
								payload: expect.objectContaining({
									data: expect.objectContaining({
										projectContext: expect.objectContaining({ projectUrl: url }),
									}),
								}),
							}),
							'*',
						);
				},
			);

			it('does not expose the experiment when resolution fails', async () => {
				passGate(gate);
				mockExpEnabled(experiment);
				const { mockPostMessage, mockShowConnectFlag } = setupSlack();
				mockFetchData(Promise.reject(new APIError('fatal', url, 'resolution failed')));
				const result = renderHook(() => useSmartCardActions(id, url));
				result.current.authorize('inline');
				await flushPromises();
				expect(mockPostMessage).not.toHaveBeenCalled();
				expect(mockShowConnectFlag).toHaveBeenCalledTimes(1);
				expect(wasExperimentExposed(experiment)).toBe(false);
			});

			it.each(['pending', 'failed'])(
				'reloads each link once without waiting for a %s sibling or using its context',
				async (siblingState) => {
					passGate(gate);
					mockExpEnabled(experiment);
					const { mockPostMessage, resolvedDetails } = setupSlack();
					const siblingUrl = 'https://example.slack.com/archives/C123ABC/p9999999999999999';
					const initialState = mockContext.store.getState()[url];
					asMockFunction(mockContext.store.getState).mockReturnValue({
						[url]: initialState,
						// @ts-expect-error - TS2418 - Type of computed property's value is 'CardState | undefined', which is not assignable to type 'CardState'.
						[siblingUrl]: initialState,
					});
					asMockFunction(mockContext.connections.client.fetchData).mockImplementation(
						(resourceUrl) =>
							resourceUrl === url
								? Promise.resolve(resolvedDetails)
								: siblingState === 'failed'
									? Promise.reject(new APIError('fatal', resourceUrl, 'sibling failed'))
									: new Promise(() => {}),
					);
					const result = renderHook(() => useSmartCardActions(id, url));
					result.current.authorize('inline');
					await flushPromises();
					expect(mockContext.connections.client.fetchData).toHaveBeenCalledWith(
						siblingUrl,
						true,
						undefined,
					);
					expect(mockContext.connections.client.fetchData).toHaveBeenCalledTimes(2);
					expect(mockContext.connections.client.fetchData).toHaveBeenCalledWith(
						url,
						true,
						undefined,
					);
					expect(mockPostMessage).toHaveBeenCalledTimes(1);
					expect(mockPostMessage).toHaveBeenCalledWith(
						expect.objectContaining({
							payload: expect.objectContaining({
								data: expect.objectContaining({
									projectContext: {
										projectId: url,
										projectUrl: url,
										projectName: 'Resolved Slack conversation',
									},
								}),
							}),
						}),
						'*',
					);
				},
			);

			it('does not launch on cancelled auth', async () => {
				passGate(gate);
				mockExpEnabled(experiment);
				const { mockPostMessage, resolvedDetails } = setupSlack();
				asMockFunction(auth).mockRejectedValue({ type: 'auth_window_closed' });
				mockFetchData(Promise.resolve(resolvedDetails));
				const result = renderHook(() => useSmartCardActions(id, url));
				result.current.authorize('inline');
				await flushPromises();
				expect(mockPostMessage).not.toHaveBeenCalled();
				expect(wasExperimentExposed(experiment)).toBe(false);
			});
		});

		describe('eligible Google Drive authentication', () => {
			it('posts the post-auth chat launch message after successful GDrive auth', async () => {
				const { mockPostMessage, mockShowConnectFlag } = setupPostAuthTest();
				url = 'https://docs.google.com/document/d/abc123/edit';
				mockFetchData(Promise.resolve(mocks.success));

				const result = renderHook(() => useSmartCardActions(id, url));
				await result.current.authorize('inline');

				expect(mockPostMessage).toHaveBeenCalledWith(
					{
						eventType: 'rovo-post-message',
						payload: {
							type: 'chat-smartlink-3p-post-auth-launch',
							source: 'smart-link-3p-post-auth',
							data: {
								extensionKey: 'google-drive',
								provider: 'Google Drive',
								projectContext: {
									projectId: url,
									projectName: 'Q3 Planning Notes',
									projectUrl: url,
								},
							},
							openChat: true,
							openChatMode: 'mini-modal',
						},
						payloadId: expect.any(String),
					},
					'*',
				);

				expect(mockShowConnectFlag).not.toHaveBeenCalled();
			});
		});

		it('does NOT post chat-new message for non-GDrive providers', async () => {
			const { mockPostMessage, mockShowConnectFlag } = setupPostAuthTest();
			url = 'https://gitlab.com/project/repo';
			const gitlabDetails = {
				...gdriveMockDetails,
				meta: { ...gdriveMockDetails.meta, key: 'gitlab-object-provider' },
			};
			(mockContext.store.getState as jest.Mock).mockImplementation(() => ({
				[url]: { status: 'unauthorized', details: gitlabDetails },
			}));
			mockFetchData(Promise.resolve(mocks.success));

			const result = renderHook(() => useSmartCardActions(id, url));
			await result.current.authorize('inline');

			expect(mockPostMessage).not.toHaveBeenCalled();
			expect(mockShowConnectFlag).toHaveBeenCalled();
		});

		describe('Rovo availability', () => {
			it('does NOT post chat-new message on non-AI-enabled tenant', async () => {
				const { mockPostMessage, mockShowConnectFlag } = setupPostAuthTest();
				url = 'https://docs.google.com/document/d/abc123/edit';
				(mockContext.store.getState as jest.Mock).mockImplementation(() => ({
					[url]: { status: 'unauthorized', details: gdriveMockDetails },
				}));
				mockContext.rovoOptions = { isRovoEnabled: false, isRovoLLMEnabled: false };
				mockFetchData(Promise.resolve(mocks.success));

				const result = renderHook(() => useSmartCardActions(id, url));
				await result.current.authorize('inline');

				expect(mockPostMessage).not.toHaveBeenCalled();
				expect(mockShowConnectFlag).toHaveBeenCalled();
			});
		});

		it('does NOT post chat-new message for forbidden (try another account) status', async () => {
			const { mockPostMessage, mockShowConnectFlag } = setupPostAuthTest();
			url = 'https://docs.google.com/document/d/abc123/edit';
			const forbiddenDetails = {
				...gdriveMockDetails,
				meta: { ...gdriveMockDetails.meta, access: 'forbidden' },
			};
			(mockContext.store.getState as jest.Mock).mockImplementation(() => ({
				[url]: { status: 'forbidden', details: forbiddenDetails },
			}));
			mockFetchData(Promise.resolve(mocks.success));

			const result = renderHook(() => useSmartCardActions(id, url));
			await result.current.authorize('inline');

			expect(mockPostMessage).not.toHaveBeenCalled();
			expect(mockShowConnectFlag).not.toHaveBeenCalled();
		});

		it('does NOT post Smart Link post-auth launch message on auth failure', async () => {
			const { mockPostMessage } = setupPostAuthTest();
			url = 'https://docs.google.com/document/d/abc123/edit';
			asMockFunction(auth).mockRejectedValue({ type: 'auth_window_closed' });
			mockFetchData(Promise.resolve(mocks.success));

			const result = renderHook(() => useSmartCardActions(id, url));
			await result.current.authorize('inline');

			expect(mockPostMessage).not.toHaveBeenCalled();
		});
	});
});
