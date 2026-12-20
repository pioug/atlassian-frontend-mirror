import React, { useContext, useSyncExternalStore } from 'react';

import { act, renderHook } from '@testing-library/react';

import { mockExp } from '@atlassian/experiment-test-utils/mock-exp';
import { passGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import { screen } from '@atlassian/testing-library/screen';
import { fireEvent, render } from '@atlassian/testing-library/testing-library/react';

import {
	ConnectAuthPromptContext,
	useBeginConnectAuthPrompt,
	useConnectAuthPromptState,
} from '../context';
import { isConnectAuthFlagHost } from '../eligibility';
import { ConnectAuthPromptProvider } from '../provider';
import type { ConnectAuthPromptAttempt } from '../types';

const experiment = 'platform_sl_connect_auth_winback_exp';

const renderPrompt = () =>
	renderHook(
		() => {
			const store = useContext(ConnectAuthPromptContext)!;
			return {
				begin: store.begin,
				prompt: useSyncExternalStore(
					store.registerFlagDisplayHandler,
					store.getSnapshot,
					store.getSnapshot,
				),
			};
		},
		{ wrapper: ConnectAuthPromptProvider },
	);

const beginPrompt = (
	{ result }: ReturnType<typeof renderPrompt>,
	retry = jest.fn<void, [ConnectAuthPromptAttempt]>(),
) => {
	let attempt: ConnectAuthPromptAttempt | undefined;
	act(() => {
		attempt = result.current.begin?.({
			getProvider: () => ({ text: 'Test provider' }),
			retry,
		});
	});
	const { prompt } = result.current;
	if (!attempt || !prompt) {
		throw new Error('Expected the Connect prompt to be ready');
	}
	return { prompt, attempt, retry };
};

describe('Connect auth prompt state', () => {
	beforeEach(() => {
		passGate('platform_sl_connect_auth_winback_enabled_fg');
	});

	it('replaces each flag and ignores callbacks retained by earlier flags or attempts', () => {
		mockExp(experiment, { presentation: 'flag' });
		const setup = renderPrompt();
		const { prompt, attempt, retry } = beginPrompt(setup);
		act(() => {
			prompt.onFlagMounted();
			attempt.handleAuthFailure();
		});

		const failure = setup.result.current.prompt;
		expect(failure?.status).toBe('retryable');
		expect(failure?.id).not.toBe(prompt.id);
		act(() => {
			prompt.onDismiss();
			prompt.onRetry?.();
			prompt.onPresentationError();
			attempt.handleAuthFailure();
			expect(attempt.handleAuthSuccess()).toBe(true);
		});
		expect(setup.result.current.prompt).toBe(failure);
		expect(retry).not.toHaveBeenCalled();

		act(() => {
			failure?.onRetry?.();
			failure?.onRetry?.();
		});
		expect(retry).toHaveBeenCalledTimes(1);
		// @ts-expect-error - TS2488 - Value must be iterable.
		const [[nextAttempt]] = retry.mock.calls;
		expect(nextAttempt).not.toBe(attempt);
		const pending = setup.result.current.prompt;
		expect(pending?.status).toBe('pending');

		act(() => {
			failure?.onDismiss();
			expect(nextAttempt.handleAuthSuccess()).toBe(true);
		});
		const success = setup.result.current.prompt;
		expect(success?.status).toBe('success');
		expect(success?.onRetry).toBeUndefined();
		expect(new Set([prompt.id, failure?.id, pending?.id, success?.id]).size).toBe(4);

		act(() => {
			pending?.onDismiss();
			pending?.onRetry?.();
			pending?.onFlagMounted();
			pending?.onPresentationError();
			expect(nextAttempt.handleAuthSuccess()).toBe(true);
			nextAttempt.handleAuthFailure();
		});
		expect(setup.result.current.prompt).toBe(success);
		expect(retry).toHaveBeenCalledTimes(1);
	});

	it('publishes one success when authorization finishes before pending is presented', () => {
		mockExp(experiment, { presentation: 'flag' });
		const setup = renderPrompt();
		const { prompt, attempt } = beginPrompt(setup);

		act(() => expect(attempt.handleAuthSuccess()).toBe(true));

		expect(setup.result.current.prompt?.status).toBe('success');
		expect(setup.result.current.prompt?.id).not.toBe(prompt.id);
	});

	it('uses the ordinary success notification if the presentation has failed or unmounted', () => {
		mockExp(experiment, { presentation: 'flag' });
		const setup = renderPrompt();
		const failed = beginPrompt(setup);
		act(() => failed.prompt.onPresentationError());
		expect(setup.result.current.prompt).toBeNull();
		act(() => expect(failed.attempt.handleAuthSuccess()).toBe(false));
		expect(setup.result.current.prompt).toBeNull();

		const unmounted = beginPrompt(setup);
		setup.unmount();
		expect(unmounted.attempt.handleAuthSuccess()).toBe(false);
	});

	it.each([false, true])(
		'handles a late presentation error once according to whether the result was shown (%s)',
		(shown) => {
			mockExp(experiment, { presentation: 'flag' });
			const setup = renderPrompt();
			const { prompt, attempt } = beginPrompt(setup);
			const fallback = jest.fn();
			act(() => expect(attempt.handleAuthSuccess(fallback)).toBe(true));
			const success = setup.result.current.prompt;
			expect(success?.status).toBe('success');

			act(() => {
				prompt.onFlagMounted();
				prompt.onPresentationError();
				if (shown) {
					success?.onFlagMounted();
				}
				success?.onPresentationError();
				success?.onPresentationError();
			});

			expect(fallback).toHaveBeenCalledTimes(shown ? 0 : 1);
			expect(setup.result.current.prompt).toBeNull();
		},
	);

	it.each(['success', 'retryable'] as const)(
		'publishes %s after pending is dismissed',
		(status) => {
			mockExp(experiment, { presentation: 'flag' });
			const setup = renderPrompt();
			const { prompt, attempt, retry } = beginPrompt(setup);

			act(() => prompt.onDismiss());
			expect(setup.result.current.prompt).toBeNull();
			act(() => {
				prompt.onFlagMounted();
				prompt.onRetry?.();
				prompt.onPresentationError();
				if (status === 'success') {
					expect(attempt.handleAuthSuccess()).toBe(true);
				} else {
					attempt.handleAuthFailure();
				}
			});

			expect(setup.result.current.prompt?.status).toBe(status);
			expect(setup.result.current.prompt?.id).not.toBe(prompt.id);
			expect(retry).not.toHaveBeenCalled();
		},
	);

	it('keeps a superseded prompt from showing legacy success while its replacement is pending', () => {
		mockExp(experiment, { presentation: 'flag' });
		const setup = renderPrompt();
		const earlier = beginPrompt(setup);
		const current = beginPrompt(setup);

		act(() => {
			earlier.prompt.onFlagMounted();
			earlier.prompt.onDismiss();
			earlier.attempt.handleAuthFailure();
			expect(earlier.attempt.handleAuthSuccess()).toBe(true);
		});

		expect(setup.result.current.prompt).toBe(current.prompt);
		expect(current.prompt.id).not.toBe(earlier.prompt.id);
		act(() => expect(current.attempt.handleAuthSuccess()).toBe(true));
	});

	it('keeps the enrolled flag through a rerender and retry without reading the assignment again', () => {
		const readPresentation = jest.fn(() => 'off').mockReturnValueOnce('flag');
		mockExp(experiment, {
			get presentation() {
				return readPresentation();
			},
		});
		const setup = renderPrompt();
		const { prompt } = beginPrompt(setup);

		setup.rerender();
		act(() => prompt.onRetry?.());

		expect(readPresentation).toHaveBeenCalledTimes(1);
		expect(setup.result.current.prompt).toMatchObject({ id: prompt.id, status: 'pending' });
	});

	it.each(['off', 'modal', 'unrecognized'])(
		'keeps the prompt empty for the %s assignment',
		(presentation) => {
			mockExp(experiment, { presentation });
			const { result, rerender } = renderPrompt();
			const getProvider = jest.fn();

			act(() => {
				expect(result.current.begin?.({ getProvider, retry: jest.fn() })).toBeUndefined();
			});

			rerender();
			expect(getProvider).not.toHaveBeenCalled();
			expect(result.current.prompt).toBeNull();
		},
	);

	it('keeps results for simultaneous cards independent', () => {
		mockExp(experiment, { presentation: 'flag' });
		const firstCard = renderPrompt();
		const secondCard = renderPrompt();
		const first = beginPrompt(firstCard);
		const second = beginPrompt(secondCard);

		expect(first.prompt.id).not.toBe(second.prompt.id);
		act(() => first.prompt.onDismiss());
		act(() => expect(first.attempt.handleAuthSuccess()).toBe(true));
		const success = firstCard.result.current.prompt;
		expect(success?.status).toBe('success');
		expect(secondCard.result.current.prompt).toBe(second.prompt);
		act(() => second.attempt.handleAuthFailure());
		expect(secondCard.result.current.prompt?.status).toBe('retryable');
		expect(firstCard.result.current.prompt).toBe(success);
	});
});

it('accepts a Jira or Confluence host hint only when the Smart Card product is absent', () => {
	const renderers = { connectAuthFallbackProduct: 'jira' as const };

	expect(isConnectAuthFlagHost({ renderers })).toBe(true);
	expect(isConnectAuthFlagHost({ product: 'JPD' })).toBe(true);
	expect(isConnectAuthFlagHost({ product: 'CONFLUENCE', renderers })).toBe(true);
	expect(isConnectAuthFlagHost({ product: 'TRELLO', renderers })).toBe(false);
	expect(isConnectAuthFlagHost({})).toBe(false);
});

const Origin = () => {
	const begin = useBeginConnectAuthPrompt();
	return (
		<button
			onClick={() => {
				begin?.({
					getProvider: () => ({ text: 'Test provider' }),
					retry: () => {},
				});
			}}
			type="button"
		>
			Connect
		</button>
	);
};

const TestOutlet = () => {
	const prompt = useConnectAuthPromptState();
	return prompt ? <p>{prompt.provider?.text}</p> : null;
};

it('keeps the prepared prompt when its Connect control unmounts', () => {
	passGate('platform_sl_connect_auth_winback_enabled_fg');
	mockExp(experiment, { presentation: 'flag' });
	const card = (showOrigin: boolean) => (
		<ConnectAuthPromptProvider>
			{showOrigin && <Origin />}
			<TestOutlet />
		</ConnectAuthPromptProvider>
	);
	const { rerender } = render(card(true));

	fireEvent.click(screen.getByRole('button', { name: 'Connect' }));
	const outlet = screen.getByText('Test provider');
	rerender(card(false));

	expect(screen.queryByRole('button', { name: 'Connect' })).not.toBeInTheDocument();
	expect(screen.getByText('Test provider')).toBe(outlet);
});
