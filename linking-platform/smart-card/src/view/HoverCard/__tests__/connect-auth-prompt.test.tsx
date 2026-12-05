import React, {
	type PropsWithChildren,
	useContext,
	useLayoutEffect,
	useSyncExternalStore,
} from 'react';

import { IntlProvider } from 'react-intl';

import { SmartCardProvider } from '@atlaskit/link-provider/smart-card-provider';
import { mockSimpleIntersectionObserver } from '@atlaskit/link-test-helpers/intersection-observer';
import { auth } from '@atlaskit/outbound-auth-flow-client/auth';
import { mockExp } from '@atlassian/experiment-test-utils/mock-exp';
import { passGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import { screen } from '@atlassian/testing-library/screen';
import { act, render } from '@atlassian/testing-library/testing-library/react';
import { userEvent } from '@atlassian/testing-library/user-event';

import { HoverCard } from '../../../entry-points/hover';
import {
	ConnectAuthPromptContext,
	useBeginConnectAuthPrompt,
} from '../../../state/connect-auth-prompt/context';
import { SmartLinkModalProvider } from '../../../state/modal/SmartLinkModalProvider';
import { fakeFactory } from '../../../utils/fake-factory';
import { mocks } from '../../../utils/mocks';
import { Card } from '../../Card';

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
jest.mock('../../../state/connect-auth-prompt/provider', () => {
	const { ConnectAuthPromptProvider } = jest.requireActual<
		typeof import('../../../state/connect-auth-prompt/provider')
	>('../../../state/connect-auth-prompt/provider');

	return {
		ConnectAuthPromptProvider: ({ children }: PropsWithChildren) => (
			<ConnectAuthPromptProvider>
				{children}
				<MockPromptOutlet />
			</ConnectAuthPromptProvider>
		),
	};
});

const MockPromptOutlet = () => {
	const store = useContext(ConnectAuthPromptContext)!;
	const prompt = useSyncExternalStore(
		store.registerFlagDisplayHandler,
		store.getSnapshot,
		store.getSnapshot,
	);
	const onFlagMounted = prompt?.onFlagMounted;

	useLayoutEffect(() => {
		onFlagMounted?.();
	}, [onFlagMounted]);

	return (
		prompt && (
			<output key={prompt.id} aria-label="Connect prompt">
				{prompt.status}
			</output>
		)
	);
};

mockSimpleIntersectionObserver();

beforeEach(() => {
	jest.mocked(auth).mockReset();
	passGate('platform_sl_connect_auth_winback_enabled_fg');
	mockExp('platform_sl_connect_auth_winback_exp', { presentation: 'flag' });
});

it('replaces the pending flag after authorization closes its inline hover preview', async () => {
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
			<SmartCardProvider client={client} product="CONFLUENCE">
				<Card appearance="inline" url="https://example.com/link" testId="card" showHoverPreview />
			</SmartCardProvider>
		</IntlProvider>,
	);

	await user.hover(await screen.findByTestId('card-unauthorized-view'));
	await screen.findByTestId('hover-card-unauthorised-view');
	await user.click(screen.getByTestId('smart-action'));
	expect(auth).toHaveBeenCalledTimes(1);
	const prompt = screen.getByRole('status', { name: 'Connect prompt' });
	expect(prompt).toHaveTextContent('pending');

	await act(async () => {
		connected = true;
		finishAuthorization();
	});
	await screen.findByTestId('card-resolved-view');

	expect(screen.queryByTestId('hover-card-unauthorised-view')).not.toBeInTheDocument();
	expect(prompt).not.toBeInTheDocument();
	expect(screen.getByRole('status', { name: 'Connect prompt' })).toHaveTextContent('success');
});

const RequestParentPrompt = () => {
	const begin = useBeginConnectAuthPrompt();
	return (
		<button
			onClick={() => {
				begin?.({
					getProvider: () => undefined,
					retry: () => {},
				});
			}}
			type="button"
		>
			Connect parent
		</button>
	);
};

const renderWithParentPrompt = async (child: React.ReactNode) => {
	const client = new (fakeFactory(async () => mocks.unauthorized))();
	jest.mocked(auth).mockReturnValueOnce(new Promise<void>(() => {}));
	const user = userEvent.setup();
	render(
		<IntlProvider locale="en">
			<SmartCardProvider client={client} product="CONFLUENCE">
				<SmartLinkModalProvider>
					<RequestParentPrompt />
					{child}
				</SmartLinkModalProvider>
			</SmartCardProvider>
		</IntlProvider>,
	);

	await user.click(screen.getByRole('button', { name: 'Connect parent' }));
	return { parent: screen.getByRole('status', { name: 'Connect prompt' }), user };
};

it('keeps a nested Card prompt independent of the parent prompt', async () => {
	const { parent, user } = await renderWithParentPrompt(
		<Card appearance="inline" url="https://example.com/other-link" />,
	);
	await user.click(await screen.findByTestId('button-connect-account'));

	expect(auth).toHaveBeenCalledTimes(1);
	const prompts = screen.getAllByRole('status', { name: 'Connect prompt' });
	expect(prompts).toHaveLength(2);
	expect(prompts).toContain(parent);
});

it('replaces the parent prompt when a nested HoverCard starts authorization', async () => {
	const { parent, user } = await renderWithParentPrompt(
		<HoverCard url="https://example.com/other-link" hoverPreviewOptions={{ fadeInDelay: 0 }}>
			<button type="button">Preview other link</button>
		</HoverCard>,
	);
	await user.hover(screen.getByRole('button', { name: 'Preview other link' }));
	await user.click(await screen.findByTestId('smart-action'));

	expect(auth).toHaveBeenCalledTimes(1);
	expect(parent).not.toBeInTheDocument();
	expect(screen.getByRole('status', { name: 'Connect prompt' })).toHaveTextContent('pending');
});
