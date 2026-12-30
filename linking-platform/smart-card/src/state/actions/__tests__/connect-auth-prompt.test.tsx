import React, { type PropsWithChildren, useContext, useSyncExternalStore } from 'react';

import { act, renderHook } from '@testing-library/react';

import type { JsonLd } from '@atlaskit/json-ld-types/jsonld';
import { SmartCardProvider } from '@atlaskit/link-provider/smart-card-provider';
import type { CardState } from '@atlaskit/linking-common/store';
import { auth } from '@atlaskit/outbound-auth-flow-client/auth';
import { AuthError } from '@atlaskit/outbound-auth-flow-client/error';
import { mockExp } from '@atlassian/experiment-test-utils/mock-exp';
import { mockExpDisabled } from '@atlassian/experiment-test-utils/mock-exp-disabled';
import { wasExperimentExposed } from '@atlassian/experiment-test-utils/was-experiment-exposed';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { useAnalyticsEvents } from '../../../common/analytics/generated/use-analytics-events';
import { fakeFactory } from '../../../utils/fake-factory';
import { mocks } from '../../../utils/mocks';
import { ConnectAuthPromptContext } from '../../connect-auth-prompt/context';
import { ConnectAuthPromptProvider } from '../../connect-auth-prompt/provider';
import useActionFlags from '../../hooks/use-action-flags';
import { createAuthJourney } from '../auth-journey';
import { useSmartCardActions } from '../index';

jest.mock('@atlaskit/outbound-auth-flow-client/auth');
jest.mock('../../../common/analytics/generated/use-analytics-events');
jest.mock('../../hooks/use-action-flags');

const url = 'https://example.com/link';
const experiment = 'platform_sl_connect_auth_winback_exp';

const deferredAuth = () => {
	let resolve!: () => void;
	let reject!: (reason: AuthError) => void;
	const promise = new Promise<void>((resolvePromise, rejectPromise) => {
		resolve = resolvePromise;
		reject = rejectPromise;
	});
	return { promise, reject, resolve };
};

const setup = (
	cardState: CardState = { status: 'unauthorized', details: mocks.unauthorized },
	providerProps: Pick<
		React.ComponentProps<typeof SmartCardProvider>,
		'onSmartLinkAuthFailed' | 'rovoOptions'
	> = {},
	hasFlagDisplayHandler = true,
	resourceUrl = url,
) => {
	const fireEvent = jest.fn();
	jest.mocked(useAnalyticsEvents).mockReturnValue({ fireEvent });
	const fetchData = jest.fn().mockResolvedValue(mocks.success);
	const client = new (fakeFactory(fetchData))();
	const showConnectFlag = jest.fn();
	const storeOptions = {
		initialState: { [resourceUrl]: cardState },
	};
	jest.mocked(useActionFlags).mockReturnValue({ showConnectFlag });

	const view = renderHook(
		() => {
			const store = useContext(ConnectAuthPromptContext)!;
			const { authorize, connect } = useSmartCardActions('connect-card', resourceUrl);
			return {
				authorize,
				connect,
				prompt: useSyncExternalStore(
					hasFlagDisplayHandler ? store.registerFlagDisplayHandler : store.subscribe,
					store.getSnapshot,
					store.getSnapshot,
				),
			};
		},
		{
			wrapper: ({ children }: PropsWithChildren) => (
				<SmartCardProvider
					client={client}
					product="CONFLUENCE"
					storeOptions={storeOptions}
					{...providerProps}
				>
					<ConnectAuthPromptProvider>{children}</ConnectAuthPromptProvider>
				</SmartCardProvider>
			),
		},
	);

	const eventCount = (event: string) =>
		fireEvent.mock.calls.filter(([name]) => name === event).length;
	return { ...view, eventCount, fetchData, fireEvent, showConnectFlag };
};

describe('Connect prompt authorization callbacks', () => {
	const enableAssignment = (presentation: 'flag' | 'modal') => {
		passGate('platform_sl_connect_auth_winback_enabled_fg');
		mockExp(experiment, { presentation });
	};

	afterEach(() => {
		jest.clearAllMocks();
		jest.restoreAllMocks();
	});

	const setupSlack = (treatment: boolean) => {
		enableAssignment('flag');
		passGate('platform_sl_slack_post_auth_chat_open_fg');
		mockExp('platform_sl_slack_post_auth_chat_open_exp', { isEnabled: treatment });
		const details = {
			...mocks.unauthorized,
			meta: { ...mocks.unauthorized.meta, key: 'slack-object-provider' },
		};
		const resolvedDetails: JsonLd.Response = {
			...mocks.success,
			meta: { ...mocks.success.meta, key: 'slack-object-provider' },
		};
		const view = setup(
			{ status: 'unauthorized', details },
			{ rovoOptions: { isRovoEnabled: true, isRovoLLMEnabled: true } },
			true,
			'https://example.slack.com/archives/C123ABC/p1234567890123456',
		);
		view.fetchData.mockResolvedValue(resolvedDetails);
		const postMessage = jest.spyOn(window, 'postMessage').mockImplementation(() => {});
		return { ...view, postMessage, resolvedDetails };
	};

	it.each([true, false])(
		'completes the connect prompt without duplicate flags for Slack (treatment: %s)',
		async (treatment) => {
			const authorization = deferredAuth();
			jest.mocked(auth).mockReturnValueOnce(authorization.promise);
			const { result, showConnectFlag, postMessage } = setupSlack(treatment);
			act(() => result.current.authorize('inline'));
			expect(result.current.prompt?.status).toBe('pending');
			await act(async () => authorization.resolve());
			expect(result.current.prompt?.status).toBe('success');
			expect(showConnectFlag).not.toHaveBeenCalled();
			expect(postMessage).toHaveBeenCalledTimes(treatment ? 1 : 0);
		},
	);

	it('clears the Slack retry as soon as OAuth succeeds while resolution is pending', async () => {
		const authorization = deferredAuth();
		jest.mocked(auth).mockReturnValueOnce(authorization.promise);
		const { result, fetchData, postMessage, resolvedDetails, showConnectFlag } = setupSlack(true);
		let finishResolution!: (details: JsonLd.Response) => void;
		fetchData.mockReturnValueOnce(
			new Promise((resolve) => {
				finishResolution = resolve;
			}),
		);
		act(() => result.current.authorize('inline'));
		const staleRetry = result.current.prompt?.onRetry;
		await act(async () => authorization.resolve());
		expect(result.current.prompt?.status).toBe('success');
		expect(result.current.prompt?.onRetry).toBeUndefined();
		act(() => staleRetry?.());
		expect(auth).toHaveBeenCalledTimes(1);
		expect(postMessage).not.toHaveBeenCalled();
		await act(async () => finishResolution(resolvedDetails));
		expect(postMessage).toHaveBeenCalledTimes(1);
		expect(showConnectFlag).not.toHaveBeenCalled();
	});

	it('links the click, OAuth start and success without win-back', async () => {
		failGate('platform_sl_connect_auth_winback_enabled_fg');
		const authorization = deferredAuth();
		jest.mocked(auth).mockReturnValueOnce(authorization.promise);
		const { result, fireEvent } = setup();
		const fireOriginEvent = jest.fn();
		const journey = createAuthJourney();
		expect(journey?.journeyId).toMatch(/\S/);

		act(() =>
			result.current.authorize('inline', {
				fireEvent: fireOriginEvent,
				journey,
				fromStage: 'offer',
			}),
		);

		expect(fireEvent).toHaveBeenCalledWith('ui.button.clicked.connectAccount', {
			display: 'inline',
			definitionId: 'd1',
			...journey,
		});
		expect(fireOriginEvent).toHaveBeenCalledTimes(1);
		const attempt = fireOriginEvent.mock.calls[0]?.[1];
		expect(fireOriginEvent).toHaveBeenCalledWith('track.applicationAccount.authStarted', {
			...journey,
			attemptId: expect.stringMatching(/\S/),
			retryOfAttemptId: null,
			fromStage: 'offer',
		});
		expect(attempt.attemptId).not.toBe(journey?.journeyId);

		await act(async () => authorization.resolve());
		expect(fireEvent).toHaveBeenCalledWith('operational.smartLink.connectSucceeded', {
			definitionId: 'd1',
			...attempt,
		});
		expect(wasExperimentExposed(experiment)).toBe(false);
	});

	it('links a failure even when the caller only tracks auth starts on enrollment', async () => {
		failGate('platform_sl_connect_auth_winback_enabled_fg');
		const authorization = deferredAuth();
		jest.mocked(auth).mockReturnValueOnce(authorization.promise);
		const { result, fireEvent, eventCount } = setup();
		const journey = { journeyId: 'supplied-journey' };

		act(() => result.current.authorize('flexible', { fireEvent, journey, onlyWhenEnrolled: true }));
		await act(async () => authorization.reject(new AuthError('Denied', 'access_denied')));

		expect(eventCount('track.applicationAccount.authStarted')).toBe(0);
		expect(fireEvent).toHaveBeenCalledWith('operational.smartLink.connectFailed', {
			definitionId: 'd1',
			reason: 'access_denied',
			...journey,
			attemptId: expect.stringMatching(/\S/),
			retryOfAttemptId: null,
			fromStage: 'connect_offer',
		});
	});

	it('preserves the original events when no journey is supplied', async () => {
		failGate('platform_sl_connect_auth_winback_enabled_fg');
		jest.mocked(auth).mockResolvedValueOnce(undefined);
		const { result, fireEvent } = setup();

		await act(async () => result.current.authorize('inline', { fireEvent }));

		expect(fireEvent).toHaveBeenCalledWith('ui.button.clicked.connectAccount', {
			display: 'inline',
			definitionId: 'd1',
		});
		expect(fireEvent).toHaveBeenCalledWith('track.applicationAccount.authStarted', {});
		expect(fireEvent).toHaveBeenCalledWith('operational.smartLink.connectSucceeded', {
			definitionId: 'd1',
		});
	});

	it('records the click without creating an attempt when no auth service is available', () => {
		const { result, fireEvent } = setup({ status: 'unauthorized' });
		const journey = { journeyId: 'supplied-journey' };

		act(() => result.current.authorize('inline', { fireEvent, journey }));

		expect(fireEvent).toHaveBeenCalledWith('ui.button.clicked.connectAccount', {
			display: 'inline',
			definitionId: null,
			...journey,
		});
		expect(fireEvent).toHaveBeenCalledWith('track.applicationAccount.authStarted', {});
		expect(auth).not.toHaveBeenCalled();
	});

	it('keeps win-back retries on the supplied journey', () => {
		enableAssignment('flag');
		jest
			.mocked(auth)
			.mockReturnValueOnce(deferredAuth().promise)
			.mockReturnValueOnce(deferredAuth().promise);
		const { result, fireEvent } = setup();
		const fireOriginEvent = jest.fn();
		const journey = { journeyId: 'supplied-journey' };

		act(() => result.current.authorize('inline', { fireEvent: fireOriginEvent, journey }));
		act(() => result.current.prompt?.onRetry?.());

		expect(auth).toHaveBeenCalledTimes(2);
		expect(fireEvent).toHaveBeenCalledWith('track.applicationAccount.authStarted', {
			...journey,
			attemptId: expect.stringMatching(/\S/),
			retryOfAttemptId: fireOriginEvent.mock.calls[0]?.[1].attemptId,
			fromStage: 'auth_pending',
		});
	});

	it('uses the caller’s journey for an eligible Connect click and the resulting OAuth attempt', () => {
		failGate('platform_sl_connect_auth_winback_enabled_fg');
		passGate('platform_sl_3p_pre_connect_modal_fg');
		mockExpDisabled('platform_sl_3p_pre_connect_modal');
		jest.mocked(auth).mockReturnValueOnce(deferredAuth().promise);
		const { result, fireEvent } = setup();
		const journey = { journeyId: 'supplied-journey' };

		act(() => result.current.connect('inline', { fireEvent, journey }));

		expect(wasExperimentExposed('platform_sl_3p_pre_connect_modal')).toBe(true);
		expect(fireEvent).toHaveBeenCalledWith('ui.button.clicked.connectAccount', {
			display: 'inline',
			definitionId: 'd1',
			...journey,
		});
		expect(fireEvent).toHaveBeenCalledWith('track.applicationAccount.authStarted', {
			...journey,
			attemptId: expect.stringMatching(/\S/),
			retryOfAttemptId: null,
			fromStage: 'connect_offer',
		});
	});

	it('launches before presentation and publishes just the success result when OAuth finishes first', async () => {
		enableAssignment('flag');
		const authorization = deferredAuth();
		jest.mocked(auth).mockReturnValueOnce(authorization.promise);
		const { result, fetchData, showConnectFlag } = setup();

		act(() => {
			result.current.authorize('inline');
			expect(auth).toHaveBeenCalledWith('https://outbound-auth/flow');
		});
		expect(result.current.prompt?.status).toBe('pending');

		await act(async () => {
			authorization.resolve();
		});

		expect(auth).toHaveBeenCalledTimes(1);
		expect(result.current.prompt?.status).toBe('success');
		expect(showConnectFlag).not.toHaveBeenCalled();
		expect(fetchData).toHaveBeenCalledTimes(1);
	});

	it('keeps the legacy confirmation when only an ordinary observer is mounted', async () => {
		enableAssignment('flag');
		const authorization = deferredAuth();
		jest.mocked(auth).mockReturnValueOnce(authorization.promise);
		const { result, showConnectFlag } = setup(undefined, {}, false);
		act(() => result.current.authorize('inline'));

		await act(async () => authorization.resolve());

		expect(result.current.prompt).toBeNull();
		expect(showConnectFlag).toHaveBeenCalledTimes(1);
	});

	it('shows the legacy confirmation once if the success flag fails to render', async () => {
		enableAssignment('flag');
		const authorization = deferredAuth();
		jest.mocked(auth).mockReturnValueOnce(authorization.promise);
		const { result, showConnectFlag } = setup();
		act(() => result.current.authorize('inline'));
		await act(async () => authorization.resolve());
		const success = result.current.prompt;
		expect(success?.status).toBe('success');
		expect(showConnectFlag).not.toHaveBeenCalled();

		act(() => {
			success?.onPresentationError();
			success?.onPresentationError();
		});

		expect(result.current.prompt).toBeNull();
		expect(showConnectFlag).toHaveBeenCalledTimes(1);
	});

	it('skips OAuth and enrollment when an unauthorized card has no auth service', () => {
		const { result, eventCount } = setup({ status: 'unauthorized' });

		act(() => result.current.authorize('inline'));

		expect(eventCount('ui.button.clicked.connectAccount')).toBe(1);
		expect(eventCount('track.applicationAccount.authStarted')).toBe(0);
		expect(auth).not.toHaveBeenCalled();
		expect(wasExperimentExposed(experiment)).toBe(false);
		expect(result.current.prompt).toBeNull();
	});

	it('opens OAuth for a forbidden card without enrolling the user', () => {
		jest.mocked(auth).mockReturnValueOnce(deferredAuth().promise);
		const { result, eventCount } = setup({ status: 'forbidden', details: mocks.forbidden });

		act(() => result.current.authorize('inline'));

		expect(eventCount('ui.smartLink.clicked.tryAnotherAccount')).toBe(1);
		expect(eventCount('ui.button.clicked.connectAccount')).toBe(0);
		expect(auth).toHaveBeenCalledTimes(1);
		expect(wasExperimentExposed(experiment)).toBe(false);
		expect(result.current.prompt).toBeNull();
	});

	it.each([
		{ condition: 'the rollout gate is off', enabled: false, presentation: 'flag' },
		{ condition: 'the assignment is control', enabled: true, presentation: 'off' },
		{ condition: 'the assignment is unsupported', enabled: true, presentation: 'modal' },
	])('uses ordinary OAuth when $condition', async ({ enabled, presentation }) => {
		(enabled ? passGate : failGate)('platform_sl_connect_auth_winback_enabled_fg');
		mockExp(experiment, { presentation });
		const authorization = deferredAuth();
		jest.mocked(auth).mockReturnValueOnce(authorization.promise);
		const { result, fetchData, showConnectFlag } = setup();

		act(() => {
			result.current.authorize('inline');
			expect(auth).toHaveBeenCalledTimes(1);
		});
		expect(result.current.prompt).toBeNull();

		await act(async () => authorization.resolve());
		expect(showConnectFlag).toHaveBeenCalledTimes(1);
		expect(fetchData).toHaveBeenCalledTimes(1);
	});

	it.each(['success', 'failure'] as const)(
		'handles one shared-window %s after Continue starts a second pending OAuth attempt',
		async (outcome) => {
			enableAssignment('flag');
			const first = deferredAuth();
			const next = deferredAuth();
			jest.mocked(auth).mockReturnValueOnce(first.promise).mockReturnValueOnce(next.promise);
			const onSmartLinkAuthFailed = jest.fn();
			const postMessage = jest.spyOn(window, 'postMessage').mockImplementation(() => {});
			const { result, eventCount, fetchData } = setup(
				{
					status: 'unauthorized',
					details: {
						...mocks.unauthorized,
						meta: { ...mocks.unauthorized.meta, key: 'google-object-provider' },
					},
				},
				{ onSmartLinkAuthFailed, rovoOptions: { isRovoEnabled: true, isRovoLLMEnabled: true } },
			);

			act(() => result.current.authorize('inline'));
			act(() => {
				result.current.prompt?.onFlagMounted();
				result.current.prompt?.onRetry?.();
			});
			expect(auth).toHaveBeenCalledTimes(2);
			expect(eventCount('screen.consentModal.viewed')).toBe(2);

			// Both listeners can receive the same result from the reused provider window.
			const error = new AuthError('Window closed', 'auth_window_closed');
			const settle = (attempt: ReturnType<typeof deferredAuth>) =>
				outcome === 'success' ? attempt.resolve() : attempt.reject(error);
			await act(async () => settle(first));
			expect(fetchData).not.toHaveBeenCalled();
			expect(onSmartLinkAuthFailed).not.toHaveBeenCalled();
			expect(postMessage).not.toHaveBeenCalled();
			expect(result.current.prompt?.status).toBe('pending');

			await act(async () => settle(next));
			expect(fetchData).toHaveBeenCalledTimes(1);
			expect(eventCount('track.applicationAccount.authStarted')).toBe(1);
			if (outcome === 'success') {
				expect(result.current.prompt?.status).toBe('success');
				expect(eventCount('track.applicationAccount.connected')).toBe(1);
				expect(eventCount('operational.smartLink.connectSucceeded')).toBe(1);
				expect(postMessage).toHaveBeenCalledTimes(1);
				expect(postMessage).toHaveBeenCalledWith(
					expect.objectContaining({
						payload: expect.objectContaining({ type: 'chat-smartlink-3p-post-auth-launch' }),
					}),
					'*',
				);
				expect(onSmartLinkAuthFailed).not.toHaveBeenCalled();
			} else {
				expect(result.current.prompt?.status).toBe('retryable');
				expect(eventCount('operational.smartLink.connectFailed')).toBe(1);
				expect(eventCount('ui.consentModal.closed')).toBe(1);
				expect(onSmartLinkAuthFailed).toHaveBeenCalledTimes(1);
				expect(postMessage).not.toHaveBeenCalled();
			}
		},
	);

	it('keeps the auth outcome for a dismissed flag when a new independent Connect starts', async () => {
		enableAssignment('flag');
		const first = deferredAuth();
		const second = deferredAuth();
		jest.mocked(auth).mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise);
		const { result, eventCount } = setup();

		act(() => result.current.authorize('inline'));
		act(() => result.current.prompt?.onDismiss());
		act(() => result.current.authorize('inline'));
		await act(async () => first.resolve());
		expect(eventCount('track.applicationAccount.connected')).toBe(1);
		expect(result.current.prompt?.status).toBe('pending');
		await act(async () => second.resolve());
		expect(eventCount('track.applicationAccount.connected')).toBe(2);
	});
	it('opens OAuth again on Retry and replaces the failure and pending flags', async () => {
		enableAssignment('flag');
		const original = deferredAuth();
		const retried = deferredAuth();
		jest.mocked(auth).mockReturnValueOnce(original.promise).mockReturnValueOnce(retried.promise);
		const { result, eventCount, fetchData, showConnectFlag } = setup();
		act(() => result.current.authorize('inline'));
		const prompt = result.current.prompt;
		expect(prompt).toBeTruthy();

		await act(async () => {
			prompt?.onFlagMounted();
			original.reject(new AuthError('Window closed', 'auth_window_closed'));
		});
		const failure = result.current.prompt;
		expect(failure?.status).toBe('retryable');
		expect(failure?.id).not.toBe(prompt?.id);

		act(() => {
			failure?.onRetry?.();
			expect(auth).toHaveBeenCalledTimes(2);
		});
		const pending = result.current.prompt;
		expect(pending?.status).toBe('pending');
		expect(pending?.id).not.toBe(failure?.id);

		await act(async () => {
			retried.resolve();
		});

		expect(result.current.prompt?.status).toBe('success');
		expect(result.current.prompt?.id).not.toBe(pending?.id);
		expect(showConnectFlag).not.toHaveBeenCalled();
		expect(fetchData).toHaveBeenCalledTimes(2);
		expect(eventCount('track.applicationAccount.authStarted')).toBe(1);
	});
});
