import React from 'react';

import { IntlProvider } from 'react-intl';

import { SmartCardProvider } from '@atlaskit/link-provider/smart-card-provider';
import { mockSimpleIntersectionObserver } from '@atlaskit/link-test-helpers/intersection-observer';
import { auth } from '@atlaskit/outbound-auth-flow-client/auth';
import { mockExpEnabled } from '@atlassian/experiment-test-utils/mock-exp-enabled';
import { passGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import { render } from '@atlassian/testing-library/render';
import { screen } from '@atlassian/testing-library/screen';
import { userEvent } from '@atlassian/testing-library/user-event';
import { waitFor } from '@atlassian/testing-library/wait-for';
import { within } from '@atlassian/testing-library/within';

import { fakeFactory } from '../../utils/fake-factory';
import { mocks } from '../../utils/mocks';
import { Card } from '../Card';

jest.mock('@atlaskit/outbound-auth-flow-client/auth', () => ({ auth: jest.fn() }));
jest.mock(
	'react-lazily-render',
	() =>
		({ content }: { content: React.ReactNode }) =>
			content,
);

const mockCoordinatorImport = jest.fn();
jest.mock('../PreConnectModal/PreConnectModalCoordinator', () => {
	mockCoordinatorImport();
	return jest.requireActual('../PreConnectModal/PreConnectModalCoordinator');
});

mockSimpleIntersectionObserver();

it('retries a failed dialog import on the next Connect click and opens OAuth only after Continue', async () => {
	mockCoordinatorImport.mockImplementationOnce(() => {
		throw new Error('The pre-connect dialog chunk failed to load');
	});
	passGate('platform_sl_3p_pre_connect_modal_fg');
	mockExpEnabled('platform_sl_3p_pre_connect_modal');
	jest.mocked(auth).mockReturnValue(new Promise<void>(() => {}));
	const user = userEvent.setup();
	const client = new (fakeFactory(async () => mocks.unauthorized))();
	render(
		<IntlProvider locale="en">
			<SmartCardProvider
				client={client}
				renderers={{ preConnectModal: ({ renderDialog }) => renderDialog() }}
			>
				<Card appearance="inline" url="https://example.com/retry" />
			</SmartCardProvider>
		</IntlProvider>,
	);

	const connect = await screen.findByRole('button', { name: /connect/i });
	await user.click(connect);
	await waitFor(() => expect(mockCoordinatorImport).toHaveBeenCalledTimes(1));
	expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
	expect(auth).not.toHaveBeenCalled();

	await user.click(connect);
	const dialog = await screen.findByRole('dialog');
	expect(mockCoordinatorImport).toHaveBeenCalledTimes(2);
	expect(auth).not.toHaveBeenCalled();
	await user.click(within(dialog).getByRole('button', { name: /^(continue to|connect$)/i }));
	expect(dialog).not.toBeInTheDocument();
	expect(auth).toHaveBeenCalledTimes(1);
});
