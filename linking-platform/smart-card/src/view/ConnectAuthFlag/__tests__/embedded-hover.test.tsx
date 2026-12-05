import React, { type PropsWithChildren } from 'react';

import { IntlProvider } from 'react-intl';

import { FlagGroup } from '@atlaskit/flag/flag-group';
import { SmartCardProvider } from '@atlaskit/link-provider/smart-card-provider';
import type { ConnectAuthFlagRegistrationProps } from '@atlaskit/link-provider/types';
import { mockSimpleIntersectionObserver } from '@atlaskit/link-test-helpers/intersection-observer';
import { auth } from '@atlaskit/outbound-auth-flow-client/auth';
import { mockExp } from '@atlassian/experiment-test-utils/mock-exp';
import { passGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import { screen } from '@atlassian/testing-library/screen';
import { act, render } from '@atlassian/testing-library/testing-library/react';
import { userEvent } from '@atlassian/testing-library/user-event';
import { waitFor } from '@atlassian/testing-library/wait-for';
import { within } from '@atlassian/testing-library/within';

import { fakeFactory } from '../../../utils/fake-factory';
import { mocks } from '../../../utils/mocks';
import { Card } from '../../Card';
import { _resetFlagsForTesting } from '../../Flag';

jest.mock('@atlaskit/outbound-auth-flow-client/auth');
jest.mock(
	'react-lazily-render',
	() =>
		({ content }: { content: React.ReactNode }) =>
			content,
);
jest.mock(
	'react-transition-group/Transition',
	() =>
		({ children }: PropsWithChildren) =>
			children,
);

mockSimpleIntersectionObserver();

const createConnectAuthFlagRegistration = ({
	smartLinkFlagId,
	releasePrompt,
	renderFlagContent,
}: ConnectAuthFlagRegistrationProps) => (
	<FlagGroup key={smartLinkFlagId} onDismissed={releasePrompt}>
		{renderFlagContent(smartLinkFlagId)}
	</FlagGroup>
);

afterEach(() => {
	act(() => _resetFlagsForTesting());
});

it('shows a fresh success flag after sign-in replaces the embedded hover preview', async () => {
	passGate('platform_sl_connect_auth_winback_enabled_fg');
	mockExp('platform_sl_connect_auth_winback_exp', { presentation: 'flag' });
	let connected = false;
	const client = new (fakeFactory(async () => (connected ? mocks.success : mocks.unauthorized)))();
	let finishAuthorization!: () => void;
	jest.mocked(auth).mockReturnValueOnce(
		new Promise<void>((resolve) => {
			finishAuthorization = resolve;
		}),
	);
	const user = userEvent.setup();
	render(
		<IntlProvider locale="en">
			<SmartCardProvider
				client={client}
				product="CONFLUENCE"
				renderers={{ createConnectAuthFlagRegistration }}
			>
				<Card appearance="inline" url="https://example.com/link" testId="card" showHoverPreview />
			</SmartCardProvider>
		</IntlProvider>,
	);

	const inlineCard = await screen.findByTestId('card-unauthorized-view', undefined, {
		timeout: 10_000,
	});
	await user.hover(inlineCard);
	const hover = await screen.findByTestId('hover-card-unauthorised-view');
	await user.click(within(hover).getByTestId('smart-action'));
	expect(auth).toHaveBeenCalledTimes(1);
	const pending = await screen.findByTestId('connect-auth-flag');
	expect(
		within(pending).getByRole('heading', { name: 'Finish connecting your account' }),
	).toBeVisible();

	await act(async () => {
		connected = true;
		finishAuthorization();
	});
	await screen.findByTestId('card-resolved-view');

	expect(hover).not.toBeInTheDocument();
	await waitFor(() => expect(pending).not.toBeInTheDocument());
	const success = await screen.findByTestId('connect-auth-flag');
	expect(within(success).getByRole('heading', { name: 'Your account is connected' })).toBeVisible();
	expect(screen.queryByText('Shared links now display rich previews.')).not.toBeInTheDocument();
	expect(document.getElementById('smart-link-flags-mount')).toBeNull();
});
