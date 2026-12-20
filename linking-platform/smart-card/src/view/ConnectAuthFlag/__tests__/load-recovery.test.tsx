/* eslint-disable testing-library/prefer-user-event -- Assert that sign-in starts synchronously when Connect is clicked. */
import React from 'react';

import { IntlProvider } from 'react-intl';

import { mockExp } from '@atlassian/experiment-test-utils/mock-exp';
import { passGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import { act } from '@atlassian/testing-library/act';
import { fireEvent } from '@atlassian/testing-library/fire-event';
import { render } from '@atlassian/testing-library/render';
import { screen } from '@atlassian/testing-library/screen';
import { waitFor } from '@atlassian/testing-library/wait-for';

import {
	useBeginConnectAuthPrompt,
	useConnectAuthPromptState,
} from '../../../state/connect-auth-prompt/context';
import type { ConnectAuthPromptAttempt } from '../../../state/connect-auth-prompt/types';
import { SmartLinkModalProvider } from '../../../state/modal/SmartLinkModalProvider';
import { _resetFlagsForTesting } from '../../Flag';

const mockLoadFlag = jest.fn();
jest.mock('../index', () => {
	mockLoadFlag();
	return jest.requireActual('../index');
});

const ConnectTrigger = ({ onStart }: { onStart: (attempt: ConnectAuthPromptAttempt) => void }) => {
	const begin = useBeginConnectAuthPrompt();
	const prompt = useConnectAuthPromptState();

	return (
		<>
			<button
				type="button"
				onClick={() => {
					const attempt = begin?.({
						getProvider: () => ({ text: 'Google Drive' }),
						retry: jest.fn(),
					});
					if (attempt) {
						onStart(attempt);
					}
				}}
			>
				Connect
			</button>
			<span data-testid="prompt-status">{prompt?.status ?? 'closed'}</span>
		</>
	);
};

it('loads the flag on a fresh Connect after a chunk failure', async () => {
	passGate('platform_sl_connect_auth_winback_enabled_fg');
	mockExp('platform_sl_connect_auth_winback_exp', { presentation: 'flag' });
	const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
	mockLoadFlag.mockImplementationOnce(() => {
		throw Object.assign(new Error('Could not load the flag chunk'), { name: 'ChunkLoadError' });
	});
	const onStart = jest.fn<void, [ConnectAuthPromptAttempt]>();

	try {
		render(
			<IntlProvider locale="en">
				<SmartLinkModalProvider>
					<ConnectTrigger onStart={onStart} />
				</SmartLinkModalProvider>
			</IntlProvider>,
		);

		const trigger = screen.getByRole('button', { name: 'Connect' });
		const status = screen.getByTestId('prompt-status');
		fireEvent.click(trigger);
		expect(onStart).toHaveBeenCalledTimes(1);
		expect(status).toHaveTextContent('pending');

		await waitFor(() => expect(status).toHaveTextContent('closed'));
		expect(screen.queryByTestId('connect-auth-flag')).not.toBeInTheDocument();
		expect(mockLoadFlag).toHaveBeenCalledTimes(1);
		// @ts-expect-error - TS2488 - Value must be iterable.
		const [[firstAttempt]] = onStart.mock.calls;
		act(() => expect(firstAttempt.handleAuthSuccess()).toBe(false));

		fireEvent.click(trigger);
		expect(onStart).toHaveBeenCalledTimes(2);
		expect(
			await screen.findByRole('heading', { name: 'Finish connecting Google Drive' }),
		).toBeVisible();
		expect(mockLoadFlag).toHaveBeenCalledTimes(2);
	} finally {
		consoleError.mockRestore();
		act(() => _resetFlagsForTesting());
	}
});
