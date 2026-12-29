import React, { useState } from 'react';

import * as jestExtendedMatchers from 'jest-extended';
import { IntlProvider } from 'react-intl';

import ModalTransition from '@atlaskit/modal-dialog/modal-transition';
import { render } from '@atlassian/testing-library/render';
import { screen } from '@atlassian/testing-library/screen';
import { userEvent } from '@atlassian/testing-library/user-event';
import { waitFor } from '@atlassian/testing-library/wait-for';
import { within } from '@atlassian/testing-library/within';

import PreConnectModalCoordinator from '../PreConnectModalCoordinator';

expect.extend(jestExtendedMatchers);

const renderCoordinator = (
	props: Pick<
		React.ComponentProps<typeof PreConnectModalCoordinator>,
		'hostAdapter' | 'providerName' | 'providerIcon'
	> = {},
) => {
	const onShown = jest.fn();
	const onConfirm = jest.fn();
	const onDismiss = jest.fn();
	const onRelease = jest.fn();
	const DialogExample = () => {
		const [requestNumber, setRequestNumber] = useState(0);
		return (
			<>
				<button type="button" onClick={() => setRequestNumber((previous) => previous + 1)}>
					Open confirmation
				</button>
				{requestNumber > 0 && (
					<PreConnectModalCoordinator
						key={requestNumber}
						{...props}
						onShown={onShown}
						onConfirm={onConfirm}
						onDismiss={onDismiss}
						onRelease={onRelease}
					/>
				)}
			</>
		);
	};
	render(
		<IntlProvider locale="en">
			<DialogExample />
		</IntlProvider>,
	);
	const trigger = screen.getByRole('button', { name: 'Open confirmation' });
	return { onShown, onConfirm, onDismiss, onRelease, trigger };
};

describe('Smart Link pre-connection dialog', () => {
	it('shows the Google Drive connection details and starts authentication only when confirmed', async () => {
		const user = userEvent.setup();
		const { onShown, onConfirm, onDismiss, onRelease, trigger } = renderCoordinator({
			providerName: 'Google Drive',
		});
		expect(onShown).not.toHaveBeenCalled();
		await user.click(trigger);

		const dialog = await screen.findByRole('dialog', { name: 'Connect Google Drive' });
		expect(within(dialog).getByText('This page will redirect to Google')).toBeInTheDocument();
		expect(
			within(dialog).getByText(
				'Once connected, you can preview, search across, and get answers about linked content.',
			),
		).toBeInTheDocument();
		expect(within(dialog).getByText('Private and secure')).toBeInTheDocument();
		expect(within(dialog).getByText('You’re in control')).toBeInTheDocument();
		const privacyDetails = within(dialog).getByText(/Atlassian securely stores your connection/);
		const learnMore = within(privacyDetails).getByRole('link', { name: /^Learn more\b/ });
		expect(learnMore).toHaveAttribute(
			'href',
			'https://support.atlassian.com/platform-experiences/docs/what-data-is-sent-and-received-when-pasting-a-smart-link/',
		);
		expect(learnMore).toHaveAttribute('target', '_blank');
		const close = within(dialog).getByRole('button', { name: 'Close' });
		const continueToGoogle = within(dialog).getByRole('button', { name: 'Continue to Google' });
		expect(within(dialog).getAllByRole('button')).toEqual([close, continueToGoogle]);
		expect(onConfirm).not.toHaveBeenCalled();
		expect(onShown).toHaveBeenCalledTimes(1);
		await expect(dialog).toBeAccessible();

		await user.click(continueToGoogle);
		expect(onConfirm).toHaveBeenCalledTimes(1);
		expect(onDismiss).not.toHaveBeenCalled();
		await waitFor(() => expect(dialog).not.toBeInTheDocument());
		expect(onRelease).toHaveBeenCalledTimes(1);
		expect(onConfirm).toHaveBeenCalledBefore(onRelease);
	});

	it.each(['Google Drive', 'Figma'])('shows the icon supplied by %s', async (providerName) => {
		const user = userEvent.setup();
		const providerIcon = 'https://example.com/provider.svg';
		const { trigger } = renderCoordinator({ providerName, providerIcon });
		await user.click(trigger);

		const dialog = await screen.findByRole('dialog', { name: `Connect ${providerName}` });
		expect(within(dialog).getByAltText('')).toHaveAttribute('src', providerIcon);
	});

	it('lets a product hand presentation back to Smart Links when its modal host is missing', async () => {
		const user = userEvent.setup();
		const { trigger, onDismiss, onRelease } = renderCoordinator({
			providerName: 'Drive',
			hostAdapter: ({ renderDialog }) => renderDialog(),
		});
		await user.click(trigger);
		const dialog = await screen.findByRole('dialog', { name: 'Connect Drive' });
		await user.keyboard('{Escape}');
		await waitFor(() => expect(dialog).not.toBeInTheDocument());
		expect(onDismiss).toHaveBeenCalledTimes(1);
		expect(onRelease).toHaveBeenCalledTimes(1);
		expect(trigger).toHaveFocus();
	});

	it('releases the request on a managed close and lets the host finish the transition', async () => {
		const user = userEvent.setup();
		const onCloseComplete = jest.fn();
		const { trigger, onConfirm, onDismiss, onRelease } = renderCoordinator({
			providerName: 'Figma',
			hostAdapter: function Host({ renderDialog }) {
				const [open, setOpen] = useState(true);
				return (
					<ModalTransition>
						{open && renderDialog({ onClose: () => setOpen(false), onCloseComplete })}
					</ModalTransition>
				);
			},
		});
		await user.click(trigger);
		const dialog = await screen.findByRole('dialog', { name: 'Connect Figma' });
		await user.click(within(dialog).getByRole('button', { name: 'Close' }));
		expect(onDismiss).toHaveBeenCalledTimes(1);
		expect(onConfirm).not.toHaveBeenCalled();
		expect(onRelease).toHaveBeenCalledTimes(1);
		await waitFor(() => expect(onCloseComplete).toHaveBeenCalledTimes(1));
		expect(onRelease).toHaveBeenCalledBefore(onCloseComplete);
	});

	it('uses the named provider throughout the dialog for other apps', async () => {
		const user = userEvent.setup();
		const { trigger } = renderCoordinator({ providerName: 'Figma' });
		await user.click(trigger);

		const dialog = await screen.findByRole('dialog', { name: 'Connect Figma' });
		expect(within(dialog).getByText('This page will redirect to Figma')).toBeInTheDocument();
		expect(within(dialog).getByRole('button', { name: 'Continue to Figma' })).toBeInTheDocument();
	});

	it.each<[string, (user: ReturnType<typeof userEvent.setup>) => Promise<void>]>([
		['the close button', (user) => user.click(screen.getByRole('button', { name: 'Close' }))],
		['Escape', (user) => user.keyboard('{Escape}')],
		[
			'the backdrop',
			(user) =>
				user.click(
					screen.queryByTestId('smart-link-pre-connect-dialog--blanket') ??
						screen.getByRole('dialog'),
				),
		],
	])('dismisses without authenticating and restores focus after using %s', async (_, dismiss) => {
		const user = userEvent.setup();
		const { onConfirm, onDismiss, onRelease, trigger } = renderCoordinator();
		await user.click(trigger);

		const dialog = await screen.findByRole('dialog', { name: 'Connect your account' });
		expect(within(dialog).getByRole('button', { name: 'Connect' })).toBeInTheDocument();
		expect(within(dialog).getByRole('button', { name: 'Close' })).toHaveFocus();
		await dismiss(user);

		expect(onConfirm).not.toHaveBeenCalled();
		expect(onDismiss).toHaveBeenCalledTimes(1);
		await waitFor(() => expect(dialog).not.toBeInTheDocument());
		await waitFor(() => expect(trigger).toHaveFocus());
		expect(onRelease).toHaveBeenCalledTimes(1);
	});
});
