import React from 'react';

import { IntlProvider } from 'react-intl';

import { AUTO_DISMISS_SECONDS } from '@atlaskit/flag/auto-dismiss-flag';
import { FlagGroup } from '@atlaskit/flag/flag-group';
import ExitingPersistence from '@atlaskit/motion/exiting-persistence';
import { act } from '@atlassian/testing-library/act';
import { fireEvent } from '@atlassian/testing-library/fire-event';
import { render } from '@atlassian/testing-library/render';
import { screen } from '@atlassian/testing-library/screen';
import { userEvent } from '@atlassian/testing-library/user-event';
import { within } from '@atlassian/testing-library/within';

import ConnectAuthFlagView, { type ConnectAuthFlagViewProps } from '../ConnectAuthFlagView';

const expiry = AUTO_DISMISS_SECONDS * 1000;
const advanceExpiry = () => act(() => jest.advanceTimersByTime(expiry));
const flag = (props: ConnectAuthFlagViewProps, onDismissed = jest.fn()) => (
	<IntlProvider locale="en">
		<FlagGroup onDismissed={onDismissed}>
			<ConnectAuthFlagView key={props.id} {...props} />
		</FlagGroup>
	</IntlProvider>
);

it.each([
	['pending', 'Finish connecting your account', 'Continue connecting'],
	['retryable', 'Your account isn’t connected yet', 'Connect your account'],
	['success', 'Your account is connected', undefined],
] as const)(
	'shows generic %s guidance when the provider name is blank',
	async (status, title, action) => {
		const user = userEvent.setup();
		const onRetry = jest.fn();
		render(flag({ id: 42, status, provider: { text: ' ' }, onRetry }));
		const alert = within(screen.getByRole('alert'));
		expect(alert.getByRole('heading', { name: title })).toBeVisible();
		if (action) {
			await user.click(alert.getByRole('button', { name: action }));
			expect(onRetry).toHaveBeenCalledTimes(1);
			const details = alert.getByRole('link', { name: /Access and privacy/ });
			expect(details.closest('p')).toHaveTextContent('preview and search across linked content');
			expect(details).toHaveAttribute(
				'href',
				'https://support.atlassian.com/platform-experiences/docs/what-data-is-sent-and-received-when-pasting-a-smart-link/',
			);
			expect(details).toHaveAttribute('rel', 'noopener noreferrer');
			expect(details).toHaveAttribute('target', '_blank');
		} else {
			expect(
				alert.getByText(
					'You can now preview linked files and find them all in one place with search.',
				),
			).toBeVisible();
			expect(alert.queryByRole('link')).not.toBeInTheDocument();
			expect(alert.getAllByRole('button')).toEqual([
				alert.getByRole('button', { name: 'Dismiss' }),
			]);
		}
	},
);

it('updates the branded, localized flag in place and acknowledges its mount once', async () => {
	const user = userEvent.setup();
	const onFlagMounted = jest.fn();
	const onRetry = jest.fn();
	const messages = {
		'smart-card.connect-auth.pending-provider-title.ai-non-final':
			'Terminez la connexion à {providerName}',
		'smart-card.connect-auth.flag-retry-provider-title.ai-non-final':
			'Réessayez avec {providerName}',
		'smart-card.connect-auth.flag-success-provider-title.ai-non-final':
			'Connexion à {providerName} réussie',
		'smart-card.connect-auth.flag-pending-provider-guidance.ai-non-final':
			'Continuez dans le navigateur. {accessLink}',
		'smart-card.connect-auth.flag-retry-provider-guidance.ai-non-final':
			'Réessayez dans le navigateur. {accessLink}',
		'smart-card.connect-auth.flag-success-provider-guidance.ai-non-final':
			'Accédez aux fichiers {providerName}.',
		'smart-card.connect-auth.flag-continue-provider-action.ai-non-final':
			'Continuer vers {providerName}',
		'smart-card.connect-auth.flag-connect-provider-action.ai-non-final': 'Connecter {providerName}',
		'smart-card.connect-auth.access-privacy.ai-non-final': 'Accès et confidentialité',
		'smart-card.connect-auth.opens-new-window.ai-non-final': '(nouvelle fenêtre)',
		'smart-card.connect-auth.flag-dismiss.ai-non-final': 'Fermer',
	};
	const localized = (status: ConnectAuthFlagViewProps['status']) => (
		<IntlProvider locale="fr" messages={messages}>
			<FlagGroup onDismissed={jest.fn()}>
				<React.StrictMode>
					<ConnectAuthFlagView
						id={42}
						status={status}
						provider={{ text: ' Drive ', icon: '/drive.svg', iconLabel: 'Drive' }}
						onFlagMounted={onFlagMounted}
						onRetry={onRetry}
					/>
				</React.StrictMode>
			</FlagGroup>
		</IntlProvider>
	);
	const { rerender } = render(localized('pending'));
	const alert = await screen.findByRole('alert');
	expect(within(alert).getByRole('heading')).toHaveTextContent('Terminez la connexion à Drive');
	expect(within(alert).getByTestId('connect-auth-flag-provider-icon-image')).toHaveAttribute(
		'src',
		'/drive.svg',
	);
	expect(
		within(alert).getByRole('link', { name: /Accès et confidentialité.*nouvelle fenêtre/ }),
	).toBeVisible();
	await expect(document.body).toBeAccessible();
	await user.click(within(alert).getByRole('button', { name: 'Continuer vers Drive' }));
	rerender(localized('retryable'));
	expect(within(alert).getByRole('heading')).toHaveTextContent('Réessayez avec Drive');
	await user.click(within(alert).getByRole('button', { name: 'Connecter Drive' }));
	expect(onRetry).toHaveBeenCalledTimes(2);
	const dismiss = within(alert).getByRole('button', { name: 'Fermer' });
	act(() => dismiss.focus());
	rerender(localized('success'));
	expect(screen.getByRole('alert')).toBe(alert);
	expect(within(alert).getByRole('heading')).toHaveTextContent('Connexion à Drive réussie');
	expect(dismiss).toHaveFocus();
	expect(onFlagMounted).toHaveBeenCalledTimes(1);
});

it('lets the host handle fresh focused Escape, consumes repeats and activates Dismiss with Enter', async () => {
	const user = userEvent.setup();
	const onDismissed = jest.fn();
	const onHostKeyDown = jest.fn();
	render(
		<div role="presentation" onKeyDown={onHostKeyDown}>
			{flag({ id: 42, status: 'pending' }, onDismissed)}
		</div>,
	);
	const dismiss = screen.getByRole('button', { name: 'Dismiss' });
	await user.tab();
	expect(dismiss).toHaveFocus();
	await user.keyboard('{Escape>}');
	// eslint-disable-next-line testing-library/prefer-user-event -- user-event does not set KeyboardEvent.repeat for a held key.
	fireEvent.keyDown(dismiss, { key: 'Escape', repeat: true });
	await user.keyboard('{/Escape}');
	expect(onHostKeyDown).toHaveBeenCalledTimes(1);
	expect(onDismissed).toHaveBeenCalledTimes(1);
	expect(onDismissed).toHaveBeenCalledWith(42, expect.anything());
	await user.keyboard('{Enter}');
	expect(onDismissed).toHaveBeenCalledTimes(2);
});

describe('success expiry', () => {
	beforeEach(() => {
		jest.useFakeTimers();
	});

	afterEach(() => {
		jest.useRealTimers();
	});

	it('gives a newly mounted result eight seconds and dismisses its native ID', async () => {
		const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
		const onDismissed = jest.fn();
		const pending = { id: 'pending', status: 'pending' as const, onRetry: jest.fn() };
		const { rerender } = render(flag(pending, onDismissed));
		await user.click(screen.getByRole('button', { name: 'Continue connecting' }));
		advanceExpiry();
		expect(onDismissed).not.toHaveBeenCalled();
		rerender(flag({ id: 42, status: 'success' }, onDismissed));
		act(() => jest.advanceTimersByTime(expiry - 1));
		expect(onDismissed).not.toHaveBeenCalled();
		act(() => jest.advanceTimersByTime(1));
		expect(onDismissed).toHaveBeenCalledTimes(1);
		expect(onDismissed).toHaveBeenCalledWith(42, expect.anything());
	});

	it.each(['focus', 'hover'] as const)(
		'stays paused when %s leaves first and resumes after both leave',
		async (firstToLeave) => {
			const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
			const onDismissed = jest.fn();
			render(flag({ id: 42, status: 'success' }, onDismissed));
			const dismiss = screen.getByRole('button', { name: 'Dismiss' });
			await user.hover(dismiss);
			await user.tab();
			expect(dismiss).toHaveFocus();
			if (firstToLeave === 'focus') {
				await user.tab();
			} else {
				await user.unhover(dismiss);
			}
			advanceExpiry();
			expect(onDismissed).not.toHaveBeenCalled();
			if (firstToLeave === 'focus') {
				await user.unhover(dismiss);
			} else {
				await user.tab();
			}
			advanceExpiry();
			expect(onDismissed).toHaveBeenCalledWith(42, expect.anything());
		},
	);

	it('ignores touch as a source of hover, including while the mouse is over the flag', async () => {
		const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
		const onDismissed = jest.fn();
		render(flag({ id: 42, status: 'success' }, onDismissed));
		const alert = screen.getByRole('alert');
		await user.hover(alert);
		await user.pointer({ keys: '[TouchA]', target: alert });
		advanceExpiry();
		expect(onDismissed).not.toHaveBeenCalled();
		await user.unhover(alert);
		await user.pointer({ keys: '[TouchA>]', target: alert });
		advanceExpiry();
		expect(onDismissed).toHaveBeenCalledWith(42, expect.anything());
	});

	it('restarts when the success returns to the front after losing its focused Dismiss button', async () => {
		const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
		const onDismissed = jest.fn();
		const success = <ConnectAuthFlagView key="success" id={42} status="success" />;
		const pending = <ConnectAuthFlagView key="pending" id={43} status="pending" />;
		const stack = (covered: boolean) => (
			<IntlProvider locale="en">
				<FlagGroup onDismissed={onDismissed}>{covered ? [pending, success] : success}</FlagGroup>
			</IntlProvider>
		);
		const { rerender } = render(stack(false));
		const successFlag = within(screen.getByRole('alert'));
		const dismiss = successFlag.getByRole('button', { name: 'Dismiss' });
		await user.tab();
		expect(dismiss).toHaveFocus();
		rerender(stack(true));
		expect(dismiss).not.toBeInTheDocument();
		advanceExpiry();
		expect(onDismissed).not.toHaveBeenCalled();
		rerender(stack(false));
		expect(await successFlag.findByRole('button', { name: 'Dismiss' })).toBeVisible();
		advanceExpiry();
		expect(onDismissed).toHaveBeenCalledWith(42, expect.anything());
	});

	it('makes the retained success inert and cancels its timer during exit', () => {
		const onDismissed = jest.fn();
		const view = (show: boolean) => (
			<IntlProvider locale="en">
				<FlagGroup onDismissed={onDismissed}>
					<ExitingPersistence>
						{show && <ConnectAuthFlagView id="slot" status="success" />}
					</ExitingPersistence>
				</FlagGroup>
			</IntlProvider>
		);
		const { rerender } = render(view(true));
		const alert = screen.getByRole('alert');
		expect(alert).not.toHaveAttribute('inert');
		rerender(view(false));
		expect(alert).toHaveAttribute('inert');
		advanceExpiry();
		expect(onDismissed).not.toHaveBeenCalled();
	});
});
