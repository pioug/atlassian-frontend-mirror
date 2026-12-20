import React, { Suspense, useEffect, useState } from 'react';

import { IntlProvider } from 'react-intl';

import { AUTO_DISMISS_SECONDS } from '@atlaskit/flag/auto-dismiss-flag';
import { SmartCardProvider } from '@atlaskit/link-provider/smart-card-provider';
import type { ConnectAuthFlagRegistrationProps } from '@atlaskit/link-provider/types';
import { mockExp } from '@atlassian/experiment-test-utils/mock-exp';
import { passGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import { act } from '@atlassian/testing-library/act';
import { fireEvent } from '@atlassian/testing-library/fire-event';
import { render } from '@atlassian/testing-library/render';
import { screen } from '@atlassian/testing-library/screen';
import { userEvent } from '@atlassian/testing-library/user-event';
import { waitFor } from '@atlassian/testing-library/wait-for';
import { within } from '@atlassian/testing-library/within';

import { useBeginConnectAuthPrompt } from '../../../state/connect-auth-prompt/context';
import type { ConnectAuthPromptAttempt } from '../../../state/connect-auth-prompt/types';
import { SmartLinkModalProvider } from '../../../state/modal/SmartLinkModalProvider';
import { _resetFlagsForTesting, showFlag, showFlagContent } from '../../Flag';

function ConnectTrigger({
	onStart,
	onRetry,
}: {
	onRetry: (attempt: ConnectAuthPromptAttempt) => void;
	onStart: (attempt: ConnectAuthPromptAttempt) => void;
}): React.JSX.Element {
	const begin = useBeginConnectAuthPrompt();
	return (
		<button
			type="button"
			onClick={() => {
				const attempt = begin?.({
					getProvider: () => ({ icon: '/drive.svg', text: 'Google Drive' }),
					retry: onRetry,
				});
				if (attempt) {
					onStart(attempt);
				}
			}}
		>
			Connect
		</button>
	);
}

let nextNativeFlagId = 42;

function NativeFlagRegistration({
	releasePrompt,
	renderFlagContent,
}: ConnectAuthFlagRegistrationProps): null {
	const [hostId] = useState(() => nextNativeFlagId++);
	useEffect(() => {
		return showFlagContent({
			id: hostId,
			content: renderFlagContent(hostId),
			onDismiss: releasePrompt,
		});
	}, [hostId, releasePrompt, renderFlagContent]);
	return null;
}

const renderNativeFlag = (request: ConnectAuthFlagRegistrationProps) => (
	<NativeFlagRegistration key={request.smartLinkFlagId} {...request} />
);
const RefreshingCard = React.lazy(() => new Promise<never>(() => {}));

async function findReplacementFlag(previous: HTMLElement, title: string) {
	await waitFor(() => expect(previous).not.toBeInTheDocument());
	const flag = await screen.findByTestId('connect-auth-flag');
	expect(within(flag).getByRole('heading', { name: title })).toBeVisible();
	return flag;
}

describe('Connect flag presentation', () => {
	beforeEach(() => {
		passGate('platform_sl_connect_auth_winback_enabled_fg');
		mockExp('platform_sl_connect_auth_winback_exp', { presentation: 'flag' });
	});

	afterEach(() => {
		act(() => _resetFlagsForTesting());
	});

	it('relaunches sign-in from the retryable flag and shows one confirmation', async () => {
		const user = userEvent.setup();
		const onStart = jest.fn<void, [ConnectAuthPromptAttempt]>();
		const onRetry = jest.fn<void, [ConnectAuthPromptAttempt]>();
		render(
			<IntlProvider locale="en">
				<SmartLinkModalProvider>
					<ConnectTrigger onStart={onStart} onRetry={onRetry} />
				</SmartLinkModalProvider>
			</IntlProvider>,
		);

		const trigger = screen.getByRole('button', { name: 'Connect' });
		await user.click(trigger);
		expect(onStart).toHaveBeenCalledTimes(1);
		const flag = await screen.findByTestId('connect-auth-flag');
		expect(
			within(flag).getByRole('heading', { name: 'Finish connecting Google Drive' }),
		).toBeVisible();
		expect(within(flag).getByTestId('connect-auth-flag-provider-icon-image')).toHaveAttribute(
			'src',
			'/drive.svg',
		);
		expect(trigger).toHaveFocus();

		// @ts-expect-error - TS2488 - Value must be iterable.
		const [[firstAttempt]] = onStart.mock.calls;
		act(() => firstAttempt.handleAuthFailure());
		const failed = await findReplacementFlag(flag, 'Google Drive isn’t connected yet');
		await user.click(within(failed).getByRole('button', { name: 'Connect Google Drive' }));
		expect(onRetry).toHaveBeenCalledTimes(1);
		const pending = await findReplacementFlag(failed, 'Finish connecting Google Drive');
		expect(within(pending).getByRole('button', { name: 'Continue to Google Drive' })).toBeVisible();

		// @ts-expect-error - TS2488 - Value must be iterable.
		const [[retryAttempt]] = onRetry.mock.calls;
		expect(retryAttempt).not.toBe(firstAttempt);
		act(() => {
			expect(retryAttempt.handleAuthSuccess()).toBe(true);
		});
		await findReplacementFlag(pending, 'Google Drive is connected');
	});

	it.each(['input composition', 'a native dialog'] as const)(
		'keeps standalone Retry for %s and dismisses it on an unclaimed Escape',
		async (owner) => {
			const user = userEvent.setup();
			const onStart = jest.fn<void, [ConnectAuthPromptAttempt]>();
			render(
				<IntlProvider locale="en">
					<SmartLinkModalProvider>
						<ConnectTrigger onStart={onStart} onRetry={jest.fn()} />
					</SmartLinkModalProvider>
					<input aria-label="Search" />
					<dialog aria-label="Details" />
				</IntlProvider>,
			);
			act(() => showFlag({ id: 'saved', title: 'Changes saved' }));
			const saved = await screen.findByRole('heading', { name: 'Changes saved' });
			const connect = screen.getByRole('button', { name: 'Connect' });
			await user.click(connect);
			const pending = await screen.findByTestId('connect-auth-flag');
			// @ts-expect-error - TS2532 - Object is possibly undefined.
			act(() => onStart.mock.calls[0][0].handleAuthFailure());
			const failed = await findReplacementFlag(pending, 'Google Drive isn’t connected yet');
			expect(connect).toHaveFocus();

			if (owner === 'input composition') {
				const input = screen.getByRole('textbox', { name: 'Search' });
				await user.click(input);
				// eslint-disable-next-line testing-library/prefer-user-event -- user-event cannot set KeyboardEvent.isComposing.
				expect(fireEvent.keyDown(input, { key: 'Escape', isComposing: true })).toBe(true);
			} else {
				const dialog = screen.getByRole<HTMLDialogElement>('dialog', { hidden: true });
				act(() => dialog.showModal());
				await user.keyboard('{Escape}');
				expect(dialog.open).toBe(false);
			}
			window.addEventListener('keydown', (event) => event.preventDefault(), { once: true });
			await user.keyboard('{Escape}');
			expect(within(failed).getByRole('button', { name: 'Connect Google Drive' })).toBeVisible();
			expect(failed).not.toHaveAttribute('inert');
			await user.keyboard('{Escape}');
			await waitFor(() => expect(failed).not.toBeInTheDocument());
			expect(saved).toBeVisible();
		},
	);

	describe.each(['standalone', 'native'] as const)('the %s flag stack', (stack) => {
		const messages = {
			'smart-card.connect-auth.pending-provider-title.ai-non-final': 'Sign in to {providerName}',
			'smart-card.connect-auth.flag-success-provider-title.ai-non-final':
				'Connected to {providerName}',
		};

		const renderCardWithFlag = async (user = userEvent.setup()) => {
			const onStart = jest.fn<void, [ConnectAuthPromptAttempt]>();
			const onRetry = jest.fn<void, [ConnectAuthPromptAttempt]>();
			const nativeRenderer = jest.fn(renderNativeFlag);
			const renderers =
				stack === 'native' ? { createConnectAuthFlagRegistration: nativeRenderer } : undefined;
			const card = (refreshing: boolean, host = renderers) => (
				<IntlProvider locale="en-AU" defaultLocale="en-AU" messages={messages}>
					<SmartCardProvider renderers={host}>
						<Suspense fallback={<span>Refreshing card</span>}>
							<SmartLinkModalProvider>
								<ConnectTrigger onStart={onStart} onRetry={onRetry} />
							</SmartLinkModalProvider>
							{refreshing && <RefreshingCard />}
						</Suspense>
					</SmartCardProvider>
				</IntlProvider>
			);
			const { rerender } = render(card(false));
			const trigger = screen.getByRole('button', { name: 'Connect' });
			await user.click(trigger);
			const flag = await screen.findByTestId('connect-auth-flag');
			expect(within(flag).getByRole('heading', { name: 'Sign in to Google Drive' })).toBeVisible();
			const suspendCard = () => {
				rerender(card(true));
				expect(screen.getByText('Refreshing card')).toBeVisible();
				expect(trigger).not.toBeVisible();
				expect(flag).toBeVisible();
			};
			return {
				flag,
				// @ts-expect-error - TS2532 - Object is possibly undefined.
				firstAttempt: onStart.mock.calls[0][0],
				changeHost: (createConnectAuthFlagRegistration: typeof nativeRenderer) =>
					rerender(card(false, { createConnectAuthFlagRegistration })),
				nativeRenderer,
				onRetry,
				suspendCard,
				user,
			};
		};

		it('uses a changed host renderer starting with the next Connect', async () => {
			const { flag, firstAttempt, changeHost, user } = await renderCardWithFlag();
			const nextHost = jest.fn(renderNativeFlag);
			changeHost(nextHost);
			act(() => expect(firstAttempt.handleAuthSuccess()).toBe(true));
			const success = await findReplacementFlag(flag, 'Connected to Google Drive');
			expect(nextHost).not.toHaveBeenCalled();

			await user.click(screen.getByRole('button', { name: 'Connect' }));
			await findReplacementFlag(success, 'Sign in to Google Drive');
			expect(nextHost).toHaveBeenCalled();
		});

		it('shows success above other flags while the card is suspended', async () => {
			const { flag, firstAttempt, suspendCard, user } = await renderCardWithFlag();
			suspendCard();
			act(() => showFlag({ id: 'other-notification', title: 'Other notification' }));
			const other = await screen.findByText('Other notification');
			act(() => expect(firstAttempt.handleAuthSuccess()).toBe(true));
			const success = await findReplacementFlag(flag, 'Connected to Google Drive');
			await user.click(within(success).getByRole('button', { name: 'Dismiss' }));
			await waitFor(() => expect(success).not.toBeInTheDocument());
			expect(screen.getByText('Other notification')).toBe(other);
		});

		it('replaces failure with pending on retry while the card is suspended', async () => {
			const { flag, firstAttempt, nativeRenderer, onRetry, suspendCard, user } =
				await renderCardWithFlag();
			suspendCard();
			act(() => firstAttempt.handleAuthFailure());
			const failed = await findReplacementFlag(flag, 'Google Drive isn’t connected yet');
			if (stack === 'native') {
				// @ts-expect-error - TS2488 - Value must be iterable.
				const [[pendingRequest]] = nativeRenderer.mock.calls;
				expect(nativeRenderer.mock.lastCall?.[0].smartLinkFlagId).not.toBe(
					pendingRequest.smartLinkFlagId,
				);
				// The host finishes dismissing pending after it has mounted the failure flag.
				act(pendingRequest.releasePrompt);
			}
			await user.click(within(failed).getByRole('button', { name: 'Connect Google Drive' }));
			const pending = await findReplacementFlag(failed, 'Sign in to Google Drive');
			// @ts-expect-error - TS2488 - Value must be iterable.
			const [[retryAttempt]] = onRetry.mock.calls;
			act(() => expect(firstAttempt.handleAuthSuccess()).toBe(true));
			await user.click(within(pending).getByRole('button', { name: 'Continue to Google Drive' }));
			expect(onRetry).toHaveBeenCalledTimes(2);
			// @ts-expect-error - TS2532 - Object is possibly undefined.
			const continuedAttempt = onRetry.mock.calls[1][0];
			expect(continuedAttempt).not.toBe(retryAttempt);
			act(() => retryAttempt.handleAuthFailure());
			expect(
				within(pending).getByRole('heading', { name: 'Sign in to Google Drive' }),
			).toBeVisible();
			act(() => expect(continuedAttempt.handleAuthSuccess()).toBe(true));
			await findReplacementFlag(pending, 'Connected to Google Drive');
		});

		it.each([
			['success', 'Connected to Google Drive'],
			['retryable failure', 'Google Drive isn’t connected yet'],
		] as const)(
			'shows a fresh %s flag after the user dismisses pending',
			async (outcome, title) => {
				const { flag, firstAttempt, suspendCard, user } = await renderCardWithFlag();
				suspendCard();
				await user.click(within(flag).getByRole('button', { name: 'Dismiss' }));
				await waitFor(() => expect(flag).not.toBeInTheDocument());
				expect(screen.queryByTestId('connect-auth-flag')).not.toBeInTheDocument();
				act(() => {
					if (outcome === 'success') {
						expect(firstAttempt.handleAuthSuccess()).toBe(true);
					} else {
						firstAttempt.handleAuthFailure();
					}
				});
				const result = await screen.findByTestId('connect-auth-flag');
				expect(result).not.toBe(flag);
				expect(within(result).getByRole('heading', { name: title })).toBeVisible();
			},
		);

		it.each(['manual', 'automatic'] as const)(
			'keeps the last visible guidance during %s dismissal until the host finishes the exit',
			async (dismissal) => {
				if (dismissal === 'automatic') {
					passGate('platform-dst-motion-uplift-labels');
				}
				jest.useFakeTimers();
				try {
					const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
					const { flag: pending, firstAttempt, suspendCard } = await renderCardWithFlag(user);
					let flag = pending;
					if (dismissal === 'manual') {
						await user.click(within(flag).getByRole('button', { name: 'Dismiss' }));
					} else {
						suspendCard();
						act(() => expect(firstAttempt.handleAuthSuccess()).toBe(true));
						flag = await findReplacementFlag(pending, 'Connected to Google Drive');
						act(() => jest.advanceTimersByTime(AUTO_DISMISS_SECONDS * 1000));
					}

					expect(screen.getByTestId('connect-auth-flag')).toBe(flag);
					expect(flag).toHaveAttribute('inert');
					expect(flag).toHaveTextContent(
						dismissal === 'manual' ? 'Sign in to Google Drive' : 'Connected to Google Drive',
					);
					await waitFor(() => expect(flag).not.toBeInTheDocument());
				} finally {
					jest.useRealTimers();
				}
			},
		);
	});

	it.each(['dismissed', 'replaced'] as const)(
		'keeps a %s request empty when its host first renders the registered content',
		async (ended) => {
			const user = userEvent.setup();
			const register = jest.fn((_request: ConnectAuthFlagRegistrationProps) => null);
			render(
				<IntlProvider locale="en">
					<SmartCardProvider renderers={{ createConnectAuthFlagRegistration: register }}>
						<SmartLinkModalProvider>
							<ConnectTrigger onStart={jest.fn()} onRetry={jest.fn()} />
						</SmartLinkModalProvider>
					</SmartCardProvider>
				</IntlProvider>,
			);
			const trigger = screen.getByRole('button', { name: 'Connect' });
			await user.click(trigger);
			await waitFor(() => expect(register).toHaveBeenCalled());
			// @ts-expect-error - TS2488 - Value must be iterable.
			const [[request]] = register.mock.calls;
			if (ended === 'dismissed') {
				act(() => request.releasePrompt());
			} else {
				await user.click(trigger);
				expect(register.mock.lastCall?.[0].smartLinkFlagId).not.toBe(request.smartLinkFlagId);
			}
			act(() => {
				showFlagContent({
					id: 42,
					onDismiss: request.releasePrompt,
					content: <div data-testid="native-slot">{request.renderFlagContent(42)}</div>,
				});
			});
			const slot = await screen.findByTestId('native-slot');
			expect(within(slot).queryByTestId('connect-auth-flag')).not.toBeInTheDocument();
		},
	);
});
