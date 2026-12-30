import React from 'react';

import { IntlProvider } from 'react-intl';

import FabricAnalyticsListeners from '@atlaskit/analytics-listeners/FabricAnalyticsListeners';
import type { AnalyticsWebClient } from '@atlaskit/analytics-listeners/types';
import FeatureGates from '@atlaskit/feature-gate-js-client/feature-gates';
import type { JsonLd } from '@atlaskit/json-ld-types/jsonld';
import { SMART_CARD_EXTERNAL_AUTH_EVENT } from '@atlaskit/link-provider/smart-card-external-auth-event';
import { SmartCardProvider } from '@atlaskit/link-provider/smart-card-provider';
import type { CardProviderRenderers } from '@atlaskit/link-provider/types';
import { mockSimpleIntersectionObserver } from '@atlaskit/link-test-helpers/intersection-observer';
import type { ProductType } from '@atlaskit/linking-common/types';
import { auth } from '@atlaskit/outbound-auth-flow-client/auth';
import { AuthError } from '@atlaskit/outbound-auth-flow-client/error';
import { mockExp } from '@atlassian/experiment-test-utils/mock-exp';
import { mockExpDisabled } from '@atlassian/experiment-test-utils/mock-exp-disabled';
import { mockExpEnabled } from '@atlassian/experiment-test-utils/mock-exp-enabled';
import { wasExperimentExposed } from '@atlassian/experiment-test-utils/was-experiment-exposed';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import { screen } from '@atlassian/testing-library/screen';
import { act, render } from '@atlassian/testing-library/testing-library/react';
import { userEvent } from '@atlassian/testing-library/user-event';
import { waitFor } from '@atlassian/testing-library/wait-for';

import type { ApplicationAccountAuthStartedAttributesType } from '../../common/analytics/generated/analytics.types';
import { useAnalyticsEvents } from '../../common/analytics/generated/use-analytics-events';
import { useSmartCardActions } from '../../state/actions';
import * as authJourney from '../../state/actions/auth-journey';
import { authorizeFromConnect } from '../../state/actions/use-connect-handler';
import { fakeFactory } from '../../utils/fake-factory';
import { mockContext, mocks } from '../../utils/mocks';
import BlockUnauthorizedView from '../BlockCard/views/UnauthorisedView';
import { Card, type CardAppearance } from '../Card';
import EmbedUnauthorizedView from '../EmbedCard/views/unauthorized-view';
import { TitleBlock } from '../FlexibleCard/components/blocks/title-block/TitleBlock';
import { HoverCard } from '../HoverCard';
import { InlineCardUnauthorizedView } from '../InlineCard/UnauthorisedView';

jest.mock('@atlaskit/outbound-auth-flow-client/auth', () => ({ auth: jest.fn() }));
jest.mock(
	'react-lazily-render',
	() =>
		({ content }: { content: React.ReactNode }) =>
			content,
);

mockSimpleIntersectionObserver();

const experiment = 'platform_sl_3p_pre_connect_modal';
const rollout = 'platform_sl_3p_pre_connect_modal_fg';
const winBack = 'platform_sl_connect_auth_winback_exp';
const winBackGate = 'platform_sl_connect_auth_winback_enabled_fg';
const url = 'https://example.com/shared-doc';
const authUrl = 'https://outbound-auth/flow';
const mockAuth = jest.mocked(auth);
const mockAnalyticsClient = {
	sendUIEvent: jest.fn().mockResolvedValue(undefined),
	sendOperationalEvent: jest.fn().mockResolvedValue(undefined),
	sendTrackEvent: jest.fn().mockResolvedValue(undefined),
	sendScreenEvent: jest.fn().mockResolvedValue(undefined),
} satisfies AnalyticsWebClient;

const unauthorizedResponse: JsonLd.Response = {
	meta: mocks.unauthorized.meta,
	data: {
		'@context': mockContext,
		'@type': 'Object',
		url,
		generator: { '@type': 'Application', name: 'Example App' },
	},
};

type ProviderOptions = {
	authFlow?: 'oauth2' | 'disabled';
	product?: ProductType;
	renderers?: CardProviderRenderers;
	response?: JsonLd.Response | (() => JsonLd.Response);
};

const renderWithProvider = (
	children: React.ReactElement,
	{ response = unauthorizedResponse, renderers, product, authFlow }: ProviderOptions = {},
) => {
	const client = new (fakeFactory(async () =>
		typeof response === 'function' ? response() : response,
	))();
	return render(children, {
		wrapper: ({ children: wrappedChildren }) => (
			<FabricAnalyticsListeners client={mockAnalyticsClient}>
				<IntlProvider locale="en">
					<SmartCardProvider
						client={client}
						product={product}
						authFlow={authFlow}
						renderers={renderers}
					>
						{wrappedChildren}
					</SmartCardProvider>
				</IntlProvider>
			</FabricAnalyticsListeners>
		),
	});
};

const connectClickEvents = () =>
	mockAnalyticsClient.sendUIEvent.mock.calls
		.filter(
			([event]) =>
				event.actionSubject === 'button' &&
				event.action === 'clicked' &&
				event.actionSubjectId === 'connectAccount',
		)
		.map(([event]) => event);

const authStartedEvents = () =>
	mockAnalyticsClient.sendTrackEvent.mock.calls
		.filter(
			([event]) => event.action === 'authStarted' && event.actionSubject === 'applicationAccount',
		)
		.map(([event]) => event.attributes);

const modalEvents = () =>
	mockAnalyticsClient.sendUIEvent.mock.calls
		.filter(
			([event]) =>
				event.actionSubject === 'modal' && event.actionSubjectId === 'smartLinkPreConnect',
		)
		.map(([event]) => event);

const connectOutcomes = () =>
	mockAnalyticsClient.sendOperationalEvent.mock.calls
		.filter(
			([event]) =>
				event.actionSubject === 'smartLink' &&
				(event.action === 'connectSucceeded' || event.action === 'connectFailed'),
		)
		.map(([event]) => event);

const expectModalJourney = (outcome: 'connect' | 'dismiss'): string => {
	const clicks = connectClickEvents();
	expect(clicks).toHaveLength(1);
	const { journeyId } = clicks[0].attributes;
	expect(journeyId).toMatch(/\S/);
	const modals = modalEvents();
	expect(modals.map(({ action, attributes }) => [action, attributes.outcome])).toEqual([
		['opened', undefined],
		['closed', outcome],
	]);
	for (const { attributes } of [...clicks, ...modals]) {
		expect(attributes.journeyId).toBe(journeyId);
		expect(attributes).not.toHaveProperty('attemptId');
	}
	return journeyId;
};

const expectNoJourney = () => {
	const clicks = connectClickEvents();
	const starts = authStartedEvents();
	expect(clicks).toHaveLength(1);
	expect(starts).toHaveLength(1);
	for (const attributes of [clicks[0].attributes, starts[0]]) {
		expect(attributes).not.toHaveProperty('journeyId');
		expect(attributes).not.toHaveProperty('attemptId');
	}
};

const initialAttempt = (journeyId: string, fromStage: 'connect_offer' | 'pre_connect_modal') => ({
	journeyId,
	attemptId: expect.stringMatching(/\S/),
	retryOfAttemptId: null,
	fromStage,
});

const expectOutcome = (
	action: 'connectSucceeded' | 'connectFailed',
	attempt: ApplicationAccountAuthStartedAttributesType,
) => {
	const { journeyId, attemptId, retryOfAttemptId, fromStage } = attempt;
	expect(connectOutcomes()).toMatchObject([
		{ action, attributes: { journeyId, attemptId, retryOfAttemptId, fromStage } },
	]);
};

const DiscoverConnectButton = () => {
	const { authorize } = useSmartCardActions('pre-auth-value-proposition-modal', url);
	const { fireEvent } = useAnalyticsEvents();
	return (
		<button type="button" onClick={() => authorizeFromConnect(authorize, 'inline', fireEvent)}>
			Connect from discovery
		</button>
	);
};

describe('Smart Link pre-connect modal', () => {
	let getTargetApp: jest.SpiedFunction<typeof FeatureGates.getTargetApp>;

	beforeEach(() => {
		getTargetApp = jest.spyOn(FeatureGates, 'getTargetApp').mockReturnValue('confluence_web');
		mockAuth.mockImplementation(() => new Promise<void>(() => {}));
	});

	afterEach(() => {
		getTargetApp.mockRestore();
	});

	it.each(['confluence_web', 'jira_web', 'atlas_web', 'jsm-portal_web', undefined])(
		'uses the standalone dialog without an adapter when the target app is %s',
		async (targetApp) => {
			passGate(rollout);
			mockExpEnabled(experiment);
			const user = userEvent.setup();
			getTargetApp.mockReturnValue(targetApp);
			renderWithProvider(<Card appearance="inline" url={url} />);
			const connect = await screen.findByTestId('button-connect-account');
			expect(wasExperimentExposed(experiment)).toBe(false);

			await user.click(connect);
			expect(await screen.findByRole('dialog', { name: 'Connect Example App' })).toBeVisible();
			expect(wasExperimentExposed(experiment)).toBe(true);
			expect(mockAuth).not.toHaveBeenCalled();

			await user.click(screen.getByRole('button', { name: 'Continue to Example App' }));
			expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
			expect(mockAuth).toHaveBeenCalledTimes(1);
			expect(mockAuth).toHaveBeenCalledWith(authUrl);
			expect(authStartedEvents()).toHaveLength(1);
		},
	);

	it.each(['jira_web', undefined])(
		'uses the registered host adapter when the target app is %s',
		async (targetApp) => {
			getTargetApp.mockReturnValue(targetApp);
			passGate(rollout);
			mockExpEnabled(experiment);
			const user = userEvent.setup();
			const onClose = jest.fn();
			renderWithProvider(<Card appearance="inline" url={url} />, {
				renderers: {
					preConnectModal: ({ renderDialog }) => renderDialog({ onClose }),
				},
			});

			await user.click(await screen.findByTestId('button-connect-account'));
			expect(await screen.findByRole('dialog', { name: 'Connect Example App' })).toBeVisible();
			expect(screen.getAllByRole('dialog')).toHaveLength(1);
			await user.click(screen.getByRole('button', { name: 'Continue to Example App' }));
			expect(onClose).toHaveBeenCalledTimes(1);
			expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
			expect(mockAuth).toHaveBeenCalledTimes(1);
			expectModalJourney('connect');
		},
	);

	it.each<[CardAppearance, string]>([
		['inline', 'button-connect-account'],
		['block', 'smart-action-connect-account'],
		['embed', 'connect-account'],
	])('waits for confirmation on %s Connect', async (appearance, buttonId) => {
		passGate(rollout);
		mockExpEnabled(experiment);
		const user = userEvent.setup();
		renderWithProvider(<Card appearance={appearance} url={url} />);

		const connect = await screen.findByTestId(buttonId);
		expect(wasExperimentExposed(experiment)).toBe(false);

		await user.click(connect);
		expect(await screen.findByRole('dialog', { name: 'Connect Example App' })).toBeInTheDocument();
		expect(wasExperimentExposed(experiment)).toBe(true);
		expect(mockAuth).not.toHaveBeenCalled();
		expect(authStartedEvents()).toHaveLength(0);
		expect(connectClickEvents()).toHaveLength(1);
		expect(modalEvents()).toMatchObject([{ action: 'opened' }]);

		await user.click(screen.getByRole('button', { name: 'Continue to Example App' }));

		expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
		expect(mockAuth).toHaveBeenCalledTimes(1);
		expect(mockAuth).toHaveBeenCalledWith(authUrl);
		const journeyId = expectModalJourney('connect');
		expect(authStartedEvents()).toMatchObject([initialAttempt(journeyId, 'pre_connect_modal')]);
		expect(authStartedEvents()[0].attemptId).not.toBe(journeyId);
		expect(wasExperimentExposed(winBack)).toBe(false);
	});

	it('continues from a Flexible Card with its existing auth-start tracking policy', async () => {
		passGate(rollout);
		mockExpEnabled(experiment);
		mockAuth.mockRejectedValueOnce(new AuthError('Window closed', 'auth_window_closed'));
		const user = userEvent.setup();
		renderWithProvider(
			<Card appearance="block" url={url}>
				<TitleBlock />
			</Card>,
		);

		await user.click(
			await screen.findByRole('button', { name: 'Connect your Example App account' }),
		);

		expect(await screen.findByRole('dialog', { name: 'Connect Example App' })).toBeInTheDocument();
		expect(mockAuth).not.toHaveBeenCalled();
		await user.click(screen.getByRole('button', { name: 'Continue to Example App' }));
		expect(mockAuth).toHaveBeenCalledTimes(1);
		expect(authStartedEvents()).toHaveLength(0);
		const journeyId = expectModalJourney('connect');
		expectOutcome('connectFailed', initialAttempt(journeyId, 'pre_connect_modal'));
	});

	it.each(['close', 'escape'])(
		'does not start authentication when dismissed with %s',
		async (method) => {
			passGate(rollout);
			mockExpEnabled(experiment);
			const user = userEvent.setup();
			renderWithProvider(<Card appearance="inline" url={url} />);

			await user.click(await screen.findByTestId('button-connect-account'));
			const close = await screen.findByRole('button', { name: 'Close' });
			if (method === 'close') {
				await user.click(close);
			} else {
				await user.keyboard('{Escape}');
			}
			expectModalJourney('dismiss');
			expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
			expect(mockAuth).not.toHaveBeenCalled();
			expect(authStartedEvents()).toHaveLength(0);
			expect(connectOutcomes()).toHaveLength(0);
		},
	);

	it('opens OAuth without exposure or journey IDs when the rollout is off', async () => {
		failGate(rollout);
		mockExpEnabled(experiment);
		const user = userEvent.setup();
		renderWithProvider(<Card appearance="inline" url={url} />, { product: 'CONFLUENCE' });

		await user.click(await screen.findByRole('button', { name: /connect/i }));

		expect(mockAuth).toHaveBeenCalledTimes(1);
		expect(wasExperimentExposed(experiment)).toBe(false);
		expect(modalEvents()).toHaveLength(0);
		expectNoJourney();
	});

	it('starts a new journey and OAuth attempt for each control Connect click', async () => {
		failGate(winBackGate);
		passGate(rollout);
		mockExpDisabled(experiment);
		const user = userEvent.setup();
		renderWithProvider(<Card appearance="inline" url={url} />, { product: 'CONFLUENCE' });

		const connect = await screen.findByTestId('button-connect-account');
		await user.click(connect);

		expect(wasExperimentExposed(experiment)).toBe(true);
		expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
		expect(mockAuth).toHaveBeenCalledWith(authUrl);
		expect(connectClickEvents()).toHaveLength(1);
		expect(authStartedEvents()).toHaveLength(1);

		mockAuth.mockRejectedValueOnce(new AuthError('Window closed', 'auth_window_closed'));
		await user.click(connect);

		expect(mockAuth).toHaveBeenCalledTimes(2);
		expect(modalEvents()).toHaveLength(0);
		const clicks = connectClickEvents();
		expect(clicks).toHaveLength(2);
		const attempts = authStartedEvents();
		expect(attempts).toMatchObject(
			clicks.map(({ attributes }) => initialAttempt(attributes.journeyId, 'connect_offer')),
		);
		for (const { attributes } of clicks) {
			expect(attributes.journeyId).toMatch(/\S/);
			expect(attributes).not.toHaveProperty('attemptId');
		}
		expect(attempts[1].journeyId).not.toBe(attempts[0].journeyId);
		expect(attempts[1].attemptId).not.toBe(attempts[0].attemptId);
		expect(attempts[1].attemptId).not.toBe(attempts[1].journeyId);
		expectOutcome('connectFailed', attempts[1]);
		expect(wasExperimentExposed(winBack)).toBe(false);
	});

	it.each([
		{ product: 'CONFLUENCE', targetApp: 'confluence_web', presentation: 'off' },
		{ product: 'JSW', targetApp: 'jira_web', presentation: 'flag' },
		{ product: 'CONFLUENCE', targetApp: 'confluence_web', presentation: 'modal' },
	] as const)(
		'skips pre-connect with the win-back gate on for presentation $presentation in $targetApp',
		async ({ product, targetApp, presentation }) => {
			getTargetApp.mockReturnValue(targetApp);
			passGate(winBackGate);
			mockExp(winBack, { presentation });
			passGate(rollout);
			mockExpEnabled(experiment);
			const user = userEvent.setup();
			renderWithProvider(<Card appearance="inline" url={url} />, { product });

			await user.click(await screen.findByTestId('button-connect-account'));

			expect(wasExperimentExposed(winBack)).toBe(true);
			expect(wasExperimentExposed(experiment)).toBe(false);
			expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
			expect(mockAuth).toHaveBeenCalledTimes(1);
			expect(authStartedEvents()).toHaveLength(1);
			expect(connectClickEvents()).toHaveLength(1);
			expect(modalEvents()).toHaveLength(0);
		},
	);

	it('excludes Atlas if the win-back gate turns on before Connect, even without an assignment', async () => {
		getTargetApp.mockReturnValue('atlas_web');
		passGate(rollout);
		mockExpEnabled(experiment);
		const user = userEvent.setup();
		renderWithProvider(<Card appearance="inline" url={url} />, { product: 'ATLAS' });
		const connect = await screen.findByTestId('button-connect-account');
		expect(wasExperimentExposed(experiment)).toBe(false);

		passGate(winBackGate);
		await user.click(connect);

		expect(wasExperimentExposed(experiment)).toBe(false);
		expect(wasExperimentExposed(winBack)).toBe(false);
		expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
		expect(modalEvents()).toHaveLength(0);
		expect(mockAuth).toHaveBeenCalledTimes(1);
		expectNoJourney();
	});

	it('keeps a registered host outside pre-connect when the win-back gate is enabled', async () => {
		getTargetApp.mockReturnValue(undefined);
		passGate(winBackGate);
		passGate(rollout);
		mockExpEnabled(experiment);
		const user = userEvent.setup();
		renderWithProvider(<Card appearance="inline" url={url} />, {
			renderers: { preConnectModal: ({ renderDialog }) => renderDialog() },
		});

		await user.click(await screen.findByTestId('button-connect-account'));

		expect(wasExperimentExposed(experiment)).toBe(false);
		expect(wasExperimentExposed(winBack)).toBe(false);
		expect(modalEvents()).toHaveLength(0);
		expect(mockAuth).toHaveBeenCalledWith(authUrl);
	});

	it('continues directly to the provider window when win-back becomes enabled while the dialog is open', async () => {
		passGate(rollout);
		mockExpEnabled(experiment);
		mockExp(winBack, { presentation: 'flag' });
		const user = userEvent.setup();
		const popup: Window = Object.create(Window, { close: { value: jest.fn() } });
		const openWindow = jest.spyOn(window, 'open').mockReturnValue(popup);
		mockAuth.mockImplementationOnce(
			jest.requireActual<typeof import('@atlaskit/outbound-auth-flow-client/auth')>(
				'@atlaskit/outbound-auth-flow-client/auth',
			).auth,
		);
		try {
			renderWithProvider(<Card appearance="inline" url={url} />, { product: 'CONFLUENCE' });
			await user.click(await screen.findByTestId('button-connect-account'));
			const confirm = await screen.findByRole('button', { name: 'Continue to Example App' });
			expect(openWindow).not.toHaveBeenCalled();
			passGate(winBackGate);
			await user.click(confirm);

			expect(openWindow).toHaveBeenCalledTimes(1);
			expect(openWindow).toHaveBeenCalledWith(authUrl, authUrl, undefined);
			expect(wasExperimentExposed(winBack)).toBe(false);
			const journeyId = expectModalJourney('connect');
			const attempts = authStartedEvents();
			expect(attempts).toMatchObject([initialAttempt(journeyId, 'pre_connect_modal')]);
			await act(async () => {
				window.dispatchEvent(
					new MessageEvent('message', {
						source: popup,
						data: { type: 'outbound-auth:success' },
					}),
				);
			});
			expect(popup.close).toHaveBeenCalledTimes(1);
			expectOutcome('connectSucceeded', attempts[0]);
			await user.click(await screen.findByTestId('button-connect-account'));
			expect(wasExperimentExposed(winBack)).toBe(true);
		} finally {
			openWindow.mockRestore();
		}
	});

	it('keeps confirmation out of win-back when the gate changes and no journey ID is available', async () => {
		passGate(rollout);
		mockExpEnabled(experiment);
		mockExp(winBack, { presentation: 'flag' });
		const user = userEvent.setup();
		const createJourney = jest
			.spyOn(authJourney, 'createAuthJourney')
			.mockReturnValueOnce(undefined);
		try {
			renderWithProvider(<Card appearance="inline" url={url} />, { product: 'CONFLUENCE' });
			await user.click(await screen.findByTestId('button-connect-account'));
			const confirm = await screen.findByRole('button', { name: 'Continue to Example App' });
			passGate(winBackGate);
			await user.click(confirm);

			expect(mockAuth).toHaveBeenCalledTimes(1);
			expect(wasExperimentExposed(winBack)).toBe(false);
			expectNoJourney();

			await user.click(await screen.findByTestId('button-connect-account'));
			expect(wasExperimentExposed(winBack)).toBe(true);
		} finally {
			createJourney.mockRestore();
		}
	});

	it('skips OAuth if another flow connects the link while the dialog is open', async () => {
		passGate(rollout);
		mockExpEnabled(experiment);
		let response = unauthorizedResponse;
		const user = userEvent.setup();
		renderWithProvider(<Card appearance="inline" url={url} testId="refreshed-card" />, {
			response: () => response,
		});
		await user.click(await screen.findByTestId('button-connect-account'));
		const confirm = await screen.findByRole('button', { name: 'Continue to Example App' });

		response = mocks.success;
		await act(async () => {
			window.dispatchEvent(
				new CustomEvent(SMART_CARD_EXTERNAL_AUTH_EVENT, {
					detail: { extensionKeys: ['object-provider'] },
				}),
			);
		});
		await screen.findByTestId('refreshed-card-resolved-view');
		await user.click(confirm);

		expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
		expect(mockAuth).not.toHaveBeenCalled();
		expect(authStartedEvents()).toHaveLength(0);
	});

	it('continues directly to OAuth without exposure for a first-party link', async () => {
		passGate(rollout);
		mockExpEnabled(experiment);
		const user = userEvent.setup();
		renderWithProvider(<Card appearance="inline" url={url} />, {
			product: 'JSW',
			response: {
				...unauthorizedResponse,
				meta: { ...unauthorizedResponse.meta, is1PLink: true },
			},
		});

		await user.click(await screen.findByTestId('button-connect-account'));

		expect(wasExperimentExposed(experiment)).toBe(false);
		expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
		expect(mockAuth).toHaveBeenCalledWith(authUrl);
		expectNoJourney();
	});

	it('offers no Connect action or exposure when the host disables authentication', async () => {
		mockExpEnabled(experiment);
		renderWithProvider(<Card appearance="inline" url={url} />, { authFlow: 'disabled' });
		await screen.findByTestId('inline-card-errored-view');
		expect(screen.queryByRole('button', { name: /connect/i })).not.toBeInTheDocument();
		expect(wasExperimentExposed(experiment)).toBe(false);
		expect(mockAuth).not.toHaveBeenCalled();
	});

	it.each<[string, string, (onAuthorize: () => void) => React.ReactElement]>([
		[
			'inline',
			'button-connect-account',
			(onAuthorize) => <InlineCardUnauthorizedView url={url} onAuthorise={onAuthorize} />,
		],
		[
			'block',
			'smart-action-connect-account',
			(onAuthorize) => (
				<BlockUnauthorizedView
					cardState={{ status: 'unauthorized', details: unauthorizedResponse }}
					url={url}
					onAuthorize={onAuthorize}
				/>
			),
		],
		[
			'embed',
			'connect-account',
			(onAuthorize) => (
				<EmbedUnauthorizedView
					url={url}
					context={{ text: 'Example App' }}
					onAuthorize={onAuthorize}
				/>
			),
		],
	])(
		'preserves auth-start analytics for standalone %s callbacks',
		async (_, buttonId, makeView) => {
			mockExpEnabled(experiment);
			const user = userEvent.setup();
			const onAuthorize = jest.fn();
			renderWithProvider(makeView(onAuthorize));

			await user.click(await screen.findByTestId(buttonId));

			expect(onAuthorize).toHaveBeenCalledWith();
			expect(authStartedEvents()).toHaveLength(1);
			expect(wasExperimentExposed(experiment)).toBe(false);
		},
	);

	it('does not intercept Try another account on forbidden links', async () => {
		mockExpEnabled(experiment);
		const user = userEvent.setup();
		renderWithProvider(<Card appearance="inline" url={url} />, { response: mocks.forbidden });

		await user.click(await screen.findByTestId('button-connect-other-account'));

		expect(wasExperimentExposed(experiment)).toBe(false);
		expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
		expect(mockAuth).toHaveBeenCalledWith(authUrl);
		expect(connectClickEvents()).toHaveLength(0);
	});

	it('starts authorization directly when the user connects from discovery', async () => {
		mockExpEnabled(experiment);
		const user = userEvent.setup();
		renderWithProvider(
			<>
				<Card appearance="inline" url={url} />
				<DiscoverConnectButton />
			</>,
		);
		await screen.findByTestId('button-connect-account');

		await user.click(screen.getByRole('button', { name: 'Connect from discovery' }));

		expect(wasExperimentExposed(experiment)).toBe(false);
		expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
		expect(mockAuth).toHaveBeenCalledWith(authUrl);
		expectNoJourney();
	});

	it('keeps the dialog open when the hover popup closes', async () => {
		passGate(rollout);
		mockExpEnabled(experiment);
		const user = userEvent.setup();
		const hover = (canOpen: boolean) => (
			<HoverCard url={url} canOpen={canOpen}>
				<a href={url}>Preview this link</a>
			</HoverCard>
		);
		const { rerender } = renderWithProvider(hover(true));

		await user.hover(screen.getByRole('link', { name: 'Preview this link' }));
		await screen.findByTestId('hover-card-unauthorised-view');
		await user.click(screen.getByTestId('smart-action'));

		expect(await screen.findByRole('dialog', { name: 'Connect Example App' })).toBeInTheDocument();
		expect(mockAuth).not.toHaveBeenCalled();
		rerender(hover(false));
		await waitFor(() =>
			expect(screen.queryByTestId('hover-card-unauthorised-view')).not.toBeInTheDocument(),
		);

		await user.click(screen.getByRole('button', { name: 'Continue to Example App' }));

		expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
		expect(mockAuth).toHaveBeenCalledWith(authUrl);
		const journeyId = expectModalJourney('connect');
		expect(authStartedEvents()).toMatchObject([initialAttempt(journeyId, 'pre_connect_modal')]);
	});
});
