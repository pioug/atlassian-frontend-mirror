jest.mock('../../../utils/shouldSample');
import './unauthorized.test.mock';
import React from 'react';

import * as jestExtendedMatchers from 'jest-extended';
import { IntlProvider } from 'react-intl';
// eslint-disable-next-line @atlaskit/platform/prefer-crypto-random-uuid -- Use crypto.randomUUID instead
import { v4 as uuid } from 'uuid';

import FabricAnalyticsListeners from '@atlaskit/analytics-listeners/FabricAnalyticsListeners';
import type { AnalyticsWebClient } from '@atlaskit/analytics-listeners/types';
import AnalyticsContext from '@atlaskit/analytics-next/AnalyticsContext';
import type CardClient from '@atlaskit/link-provider/client';
import { SmartCardProvider as Provider } from '@atlaskit/link-provider/smart-card-provider';
import { mockSimpleIntersectionObserver } from '@atlaskit/link-test-helpers/intersection-observer';
import { asMockFunction, type JestFunction } from '@atlaskit/media-test-helpers/jestHelpers';
import { auth } from '@atlaskit/outbound-auth-flow-client/auth';
import { AuthError } from '@atlaskit/outbound-auth-flow-client/error';
import { skipAutoA11yFile } from '@atlassian/a11y-jest-testing/skip-file-decorator';
import { mockExp } from '@atlassian/experiment-test-utils/mock-exp';
import { mockExpDisabled } from '@atlassian/experiment-test-utils/mock-exp-disabled';
import { mockExpEnabled } from '@atlassian/experiment-test-utils/mock-exp-enabled';
import { wasExperimentExposed } from '@atlassian/experiment-test-utils/was-experiment-exposed';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import { screen } from '@atlassian/testing-library/screen';
import { act, fireEvent, render, waitFor } from '@atlassian/testing-library/testing-library/react';
import { userEvent } from '@atlassian/testing-library/user-event';
import { within } from '@atlassian/testing-library/within';

import type { ApplicationAccountAuthStartedAttributesType } from '../../../common/analytics/generated/analytics.types';
import * as startUfoExperienceModule from '../../../state/analytics/startUfoExperience';
import * as succeedUfoExperienceModule from '../../../state/analytics/succeedUfoExperience';
import { fakeFactory } from '../../../utils/fake-factory';
import { mocks } from '../../../utils/mocks';
import { Card, type CardAppearance } from '../../Card';
import { _resetFlagsForTesting } from '../../Flag';
import TitleBlock from '../../FlexibleCard/components/blocks/title-block';
// ShouldSample needs to be loaded for beforeEach inside to be picked up before test runs
import '../../../utils/shouldSample';

mockSimpleIntersectionObserver();

expect.extend(jestExtendedMatchers);

// This file exposes one or more accessibility violations. Testing is currently skipped but violations need to
// be fixed in a timely manner or result in escalation. Once all violations have been fixed, you can remove
// the next line and associated import. For more information, see go/afm-a11y-tooling:jest
skipAutoA11yFile();

describe('smart-card: unauthorized analytics', () => {
	let mockClient: CardClient;
	let mockFetch: jest.Mock;
	let mockWindowOpen: jest.Mock;

	const mockUuid = uuid as JestFunction<typeof uuid>;
	const mockStartUfoExperience = jest.spyOn(startUfoExperienceModule, 'startUfoExperience');
	const mockSucceedUfoExperience = jest.spyOn(succeedUfoExperienceModule, 'succeedUfoExperience');
	const mockAnalyticsClient = {
		sendUIEvent: jest.fn().mockResolvedValue(undefined),
		sendOperationalEvent: jest.fn().mockResolvedValue(undefined),
		sendTrackEvent: jest.fn().mockResolvedValue(undefined),
		sendScreenEvent: jest.fn().mockResolvedValue(undefined),
	} satisfies AnalyticsWebClient;

	beforeEach(() => {
		mockFetch = jest.fn(async () => mocks.success);
		mockClient = new (fakeFactory(mockFetch))();
		mockWindowOpen = jest.fn();
		mockUuid.mockReturnValue('some-uuid-1');
		global.open = mockWindowOpen;
	});

	afterEach(() => {
		asMockFunction(auth).mockReset();
		jest.clearAllMocks();
	});

	describe('Connect prompt enrollment', () => {
		const promptGate = 'platform_sl_connect_auth_winback_enabled_fg';
		const promptExperiment = 'platform_sl_connect_auth_winback_exp';
		const initialAttempt = {
			journeyId: expect.stringMatching(/\S/),
			attemptId: expect.stringMatching(/\S/),
			retryOfAttemptId: null,
			fromStage: 'connect_offer',
		};

		beforeEach(() => {
			jest.mocked(auth).mockImplementation(() => new Promise(() => {}));
		});

		afterEach(() => {
			act(() => _resetFlagsForTesting());
		});

		const renderConnectOffer = async (
			host: Pick<React.ComponentProps<typeof Provider>, 'product' | 'renderers'> = {
				product: 'CONFLUENCE',
			},
			children?: React.ReactNode,
		) => {
			mockFetch.mockResolvedValue(mocks.unauthorized);

			const card = () => (
				<FabricAnalyticsListeners client={mockAnalyticsClient}>
					<IntlProvider locale="en">
						<Provider client={mockClient} {...host}>
							<Card url="https://example.com/link" appearance="inline">
								{children}
							</Card>
						</Provider>
					</IntlProvider>
				</FabricAnalyticsListeners>
			);
			const view = render(card());
			const offer = within(view.container);
			const connect = children
				? await offer.findByRole('button', { name: /^Connect\b/i }, { timeout: 10000 })
				: await offer.findByTestId('button-connect-account', {}, { timeout: 10000 });

			return { connect, rerender: () => view.rerender(card()), unmount: view.unmount };
		};

		const accountEventAttributes = (action: 'authStarted' | 'connected') =>
			mockAnalyticsClient.sendTrackEvent.mock.calls
				.filter(
					([event]) => event.actionSubject === 'applicationAccount' && event.action === action,
				)
				.map(([event]) => event.attributes);

		const attemptFields = ({
			journeyId,
			attemptId,
			retryOfAttemptId,
			fromStage,
		}: ApplicationAccountAuthStartedAttributesType) => ({
			journeyId,
			attemptId,
			retryOfAttemptId,
			fromStage,
		});

		const expectOutcome = (
			action: 'connectSucceeded' | 'connectFailed',
			attempt: ApplicationAccountAuthStartedAttributesType,
		) => {
			const outcomes = mockAnalyticsClient.sendOperationalEvent.mock.calls
				.filter(([event]) => event.actionSubject === 'smartLink' && event.action === action)
				.map(([event]) => event.attributes);
			expect(outcomes).toEqual([expect.objectContaining(attempt)]);
		};

		const expectNoAttemptFields = (attributes: Record<string, unknown>) => {
			for (const field of Object.keys(initialAttempt)) {
				expect(attributes).not.toHaveProperty(field);
			}
		};

		const expectAuthStarts = (oauthStarts: number, trackedStarts = oauthStarts) => {
			expect(auth).toHaveBeenCalledTimes(oauthStarts);
			expect(accountEventAttributes('authStarted')).toHaveLength(trackedStarts);
		};

		const expectNoPrompt = () => {
			expect(screen.queryByTestId('connect-auth-flag')).not.toBeInTheDocument();
		};

		it('opens OAuth on Connect without reading the experiment when the gate is off', async () => {
			failGate(promptGate);
			mockExp(promptExperiment, { presentation: 'flag' });
			const { connect, rerender } = await renderConnectOffer();

			expectAuthStarts(0);
			fireEvent.click(connect);
			expectAuthStarts(1);
			expectNoAttemptFields(accountEventAttributes('authStarted')[0]);
			expectNoPrompt();

			rerender();
			expectAuthStarts(1);
			expectNoPrompt();
			expect(wasExperimentExposed(promptExperiment)).toBe(false);
		});

		const flagButton = (name: string) =>
			waitFor(() => within(screen.getByTestId('connect-auth-flag')).getByRole('button', { name }));

		it.each(['off', 'flag'])(
			'links independent %s Connect clicks to their own outcomes when they finish out of order',
			async (presentation) => {
				passGate(promptGate);
				mockExp(promptExperiment, { presentation });
				const { connect } = await renderConnectOffer();
				let finishFirst!: () => void;
				jest
					.mocked(auth)
					.mockReturnValueOnce(
						new Promise<void>((resolve) => {
							finishFirst = resolve;
						}),
					)
					.mockRejectedValueOnce(new AuthError('Window closed', 'auth_window_closed'));

				await userEvent.click(connect);
				expectAuthStarts(1);
				if (presentation === 'flag') {
					await userEvent.click(await flagButton('Dismiss'));
				}
				await userEvent.click(connect);
				expectAuthStarts(2);
				const [first, second] = accountEventAttributes('authStarted').map(attemptFields);
				expect([first, second]).toEqual([initialAttempt, initialAttempt]);
				expect(second.journeyId).not.toBe(first.journeyId);
				expect(second.attemptId).not.toBe(first.attemptId);
				expectOutcome('connectFailed', second);

				await act(async () => finishFirst());
				expectOutcome('connectSucceeded', first);
				const [connected] = accountEventAttributes('connected');
				expectNoAttemptFields(connected);
			},
		);

		it('links Continue and recovery clicks to the preceding attempts in the same journey', async () => {
			passGate(promptGate);
			mockExp(promptExperiment, { presentation: 'flag' });
			const { connect } = await renderConnectOffer();
			await userEvent.click(connect);

			jest.mocked(auth).mockRejectedValueOnce(new AuthError('Window closed', 'auth_window_closed'));
			await userEvent.click(await flagButton('Continue connecting'));
			const recovery = await flagButton('Connect your account');
			jest.mocked(auth).mockResolvedValueOnce(undefined);
			await userEvent.click(recovery);

			expectAuthStarts(3);
			const [offer, continued, retried] = accountEventAttributes('authStarted').map(attemptFields);
			expect(offer).toEqual(initialAttempt);
			expect(continued).toEqual({
				...initialAttempt,
				journeyId: offer.journeyId,
				retryOfAttemptId: offer.attemptId,
				fromStage: 'auth_pending',
			});
			expect(retried).toEqual({
				...initialAttempt,
				journeyId: offer.journeyId,
				retryOfAttemptId: continued.attemptId,
				fromStage: 'auth_recovery',
			});
			expect(new Set([offer.attemptId, continued.attemptId, retried.attemptId]).size).toBe(3);
			expectOutcome('connectFailed', continued);
			expectOutcome('connectSucceeded', retried);
		});

		it('reads the control assignment once on Connect and opens OAuth on that click', async () => {
			passGate(promptGate);
			const readPresentation = jest.fn(() => 'off');
			mockExp(promptExperiment, {
				get presentation() {
					return readPresentation();
				},
			});
			const { connect, rerender } = await renderConnectOffer();

			expect(wasExperimentExposed(promptExperiment)).toBe(false);
			expectAuthStarts(0);
			fireEvent.click(connect);

			expectAuthStarts(1);
			expect(wasExperimentExposed(promptExperiment)).toBe(true);
			expect(readPresentation).toHaveBeenCalledTimes(1);
			expectNoPrompt();

			rerender();
			expectAuthStarts(1);
			expect(readPresentation).toHaveBeenCalledTimes(1);
			expectNoPrompt();
		});

		it.each(['off', 'flag'])(
			'tracks an enrolled Flexible Card %s assignment only once',
			async (presentation) => {
				passGate(promptGate);
				const readPresentation = jest.fn(() => presentation);
				mockExp(promptExperiment, {
					get presentation() {
						return readPresentation();
					},
				});
				const { connect, rerender } = await renderConnectOffer(
					{ renderers: { connectAuthFallbackProduct: 'jira' } },
					<TitleBlock />,
				);

				expectAuthStarts(0);
				expect(readPresentation).not.toHaveBeenCalled();
				await userEvent.click(connect);
				expectAuthStarts(1);
				expect(readPresentation).toHaveBeenCalledTimes(1);
				rerender();
				expectAuthStarts(1);
				expect(readPresentation).toHaveBeenCalledTimes(1);
			},
		);

		it('keeps the legacy Flexible Card measurement when the rollout gate is off', async () => {
			failGate(promptGate);
			mockExp(promptExperiment, { presentation: 'flag' });
			const { connect } = await renderConnectOffer({ product: 'CONFLUENCE' }, <TitleBlock />);

			await userEvent.click(connect);
			expectAuthStarts(1, 0);
			expect(wasExperimentExposed(promptExperiment)).toBe(false);
		});

		it('excludes an unsupported Flexible Card host even when the gate is enabled', async () => {
			passGate(promptGate);
			const readPresentation = jest.fn(() => 'flag');
			mockExp(promptExperiment, {
				get presentation() {
					return readPresentation();
				},
			});
			const eligible = await renderConnectOffer({ product: 'CONFLUENCE' }, <TitleBlock />);
			await userEvent.click(eligible.connect);
			expectAuthStarts(1);
			expect(readPresentation).toHaveBeenCalledTimes(1);
			eligible.unmount();

			const excluded = await renderConnectOffer(
				{ product: 'TRELLO', renderers: { connectAuthFallbackProduct: 'jira' } },
				<TitleBlock />,
			);
			await userEvent.click(excluded.connect);
			expectAuthStarts(2, 1);
			expect(readPresentation).toHaveBeenCalledTimes(1);
		});

		it('keeps the legacy Flexible Card measurement for an unsupported assignment', async () => {
			passGate(promptGate);
			mockExp(promptExperiment, { presentation: 'modal' });
			const { connect } = await renderConnectOffer({ product: 'CONFLUENCE' }, <TitleBlock />);

			await userEvent.click(connect);
			expectAuthStarts(1, 0);
			expect(wasExperimentExposed(promptExperiment)).toBe(true);
		});

		it('enrolls an explicit Jira host when the project has no Smart Card product', async () => {
			passGate(promptGate);
			mockExp(promptExperiment, { presentation: 'flag' });
			const { connect } = await renderConnectOffer({
				renderers: { connectAuthFallbackProduct: 'jira' },
			});

			expect(wasExperimentExposed(promptExperiment)).toBe(false);
			fireEvent.click(connect);

			expectAuthStarts(1);
			expect(wasExperimentExposed(promptExperiment)).toBe(true);
		});
	});

	describe('unauthorized', () => {
		it('should capture and report a11y violations', async () => {
			const mockUrl = 'https://https://this.is.a.url';
			mockFetch.mockImplementationOnce(async () => mocks.unauthorized);
			const { container } = render(
				<FabricAnalyticsListeners client={mockAnalyticsClient}>
					<IntlProvider locale="en">
						<Provider client={mockClient}>
							<Card testId="unauthorizedCard1" appearance="inline" url={mockUrl} />
						</Provider>
					</IntlProvider>
				</FabricAnalyticsListeners>,
			);

			await expect(container).toBeAccessible();
		});

		it('should fire clicked event when the link is clicked', async () => {
			const mockUrl = 'https://https://this.is.a.url';
			mockFetch.mockImplementationOnce(async () => mocks.unauthorized);
			render(
				<FabricAnalyticsListeners client={mockAnalyticsClient}>
					<IntlProvider locale="en">
						<Provider client={mockClient}>
							<Card testId="unauthorizedCard1" appearance="inline" url={mockUrl} />
						</Provider>
					</IntlProvider>
				</FabricAnalyticsListeners>,
			);

			const unauthorizedLink = await waitFor(
				() =>
					screen.getByTestId('unauthorizedCard1-unauthorized-view').getElementsByTagName('a')[0],

				{ timeout: 10000 },
			);
			expect(unauthorizedLink).toBeTruthy();
			await userEvent.click(unauthorizedLink);
			expect(mockAnalyticsClient.sendUIEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					action: 'clicked',
					actionSubject: 'smartLink',
					attributes: expect.objectContaining({
						display: 'inline',
						status: 'unauthorized',
						definitionId: 'd1',
						id: 'some-uuid-1',
						extensionKey: 'object-provider',
						isModifierKeyPressed: false,
					}),
				}),
			);
		});

		it.each<CardAppearance>(['block', 'embed'])(
			'should fire "learn more" clicked event when the button is clicked',
			async (appearance) => {
				const mockUrl = 'https://https://this.is.a.url';
				mockFetch.mockImplementationOnce(async () => mocks.unauthorized);
				render(
					<FabricAnalyticsListeners client={mockAnalyticsClient}>
						<IntlProvider locale="en">
							<Provider client={mockClient}>
								<Card appearance={appearance as CardAppearance} url={mockUrl} testId="test" />
							</Provider>
						</IntlProvider>
					</FabricAnalyticsListeners>,
				);

				const learnMoreButton = await screen.findByTestId(
					'test-learn-more',
					{},
					{ timeout: 10000 },
				);
				expect(learnMoreButton).toBeTruthy();
				await userEvent.click(learnMoreButton!);
				expect(mockAnalyticsClient.sendUIEvent).toHaveBeenCalledWith(
					expect.objectContaining({
						actionSubject: 'button',
						action: 'clicked',
						actionSubjectId: 'learnMore',
						attributes: expect.objectContaining({
							display: appearance,
							id: 'some-uuid-1',
							status: 'unauthorized',
							extensionKey: 'object-provider',
						}),
					}),
				);
			},
		);

		async function expectUnauthorisedHoverLearnMoreClickFiresAnalytics(
			rovoOptions?: React.ComponentProps<typeof Provider>['rovoOptions'],
		) {
			const mockUrl = 'https://this.is.a.url';
			mockFetch.mockImplementationOnce(async () => mocks.unauthorized);
			render(
				<FabricAnalyticsListeners client={mockAnalyticsClient}>
					<IntlProvider locale="en">
						<Provider client={mockClient} rovoOptions={rovoOptions}>
							<Card
								url={mockUrl}
								appearance="inline"
								testId="unauthorized-inline-card"
								showHoverPreview={true}
							/>
						</Provider>
					</IntlProvider>
				</FabricAnalyticsListeners>,
			);

			const unauthorizedLink = await screen.findByTestId(
				'unauthorized-inline-card-unauthorized-view',
				{},
				{ timeout: 10000 },
			);

			await userEvent.hover(unauthorizedLink);
			const authTooltip = await screen.findByTestId('hover-card-unauthorised-view');

			expect(authTooltip).toBeTruthy();

			const learnMoreButton = screen.getByTestId('unauthorised-view-content-learn-more');
			expect(learnMoreButton).toBeTruthy();

			await userEvent.click(learnMoreButton!);

			// verify ui button clicked event is fired
			expect(mockAnalyticsClient.sendUIEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					actionSubject: 'button',
					action: 'clicked',
					actionSubjectId: 'learnMore',
					attributes: expect.objectContaining({
						display: 'hoverCardPreview',
						id: 'some-uuid-1',
						status: 'unauthorized',
						extensionKey: 'object-provider',
					}),
				}),
			);
		}

		describe('platform_sl_3p_preauth_better_hovercard_killswitch is off', () => {
			it('should fire learn more clicked on unauthorised hover when preauth-better killswitch is off', async () => {
				failGate('platform_sl_3p_preauth_better_hovercard_killswitch');

				await expectUnauthorisedHoverLearnMoreClickFiresAnalytics();
			});
		});

		describe('platform_sl_3p_preauth_better_hovercard_killswitch is on', () => {
			describe('unauthorised hover learn more [false]', () => {
				it('should fire learn more clicked on unauthorised hover when killswitch is on and experiment is off', async () => {
					passGate('platform_sl_3p_preauth_better_hovercard_killswitch');
					mockExpDisabled('platform_sl_3p_preauth_better_hovercard');

					await expectUnauthorisedHoverLearnMoreClickFiresAnalytics();
				});
			});

			describe('unauthorised hover learn more [true]', () => {
				it('should fire learn more clicked when experiment is on but Rovo is disabled', async () => {
					passGate('platform_sl_3p_preauth_better_hovercard_killswitch');
					mockExpEnabled('platform_sl_3p_preauth_better_hovercard');

					await expectUnauthorisedHoverLearnMoreClickFiresAnalytics({
						isRovoEnabled: false,
						isRovoLLMEnabled: true,
					});
				});

				it('should not show learn more when Rovo unauthorised hover is shown', async () => {
					passGate('platform_sl_3p_preauth_better_hovercard_killswitch');
					mockExpEnabled('platform_sl_3p_preauth_better_hovercard');

					const mockUrl = 'https://this.is.a.url';
					mockFetch.mockImplementationOnce(async () => mocks.unauthorized);
					render(
						<FabricAnalyticsListeners client={mockAnalyticsClient}>
							<IntlProvider locale="en">
								<Provider
									client={mockClient}
									rovoOptions={{ isRovoEnabled: true, isRovoLLMEnabled: true }}
								>
									<Card
										url={mockUrl}
										appearance="inline"
										testId="unauthorized-inline-card"
										showHoverPreview={true}
									/>
								</Provider>
							</IntlProvider>
						</FabricAnalyticsListeners>,
					);

					const unauthorizedLink = await screen.findByTestId(
						'unauthorized-inline-card-unauthorized-view',
						{},
						{ timeout: 10000 },
					);
					await userEvent.hover(unauthorizedLink);

					expect(
						await screen.findByTestId('hover-card-rovo-unauthorised-view'),
					).toBeInTheDocument();
					expect(
						screen.queryByTestId('unauthorised-view-content-learn-more'),
					).not.toBeInTheDocument();
				});
			});
		});

		it.each<[CardAppearance, string]>([
			['block', 'smart-action-connect-account'],
			['embed', 'connect-account'],
		])(
			'should fire analytics events when the connect button is clicked on %s card',
			async (card, buttonTestId) => {
				const mockUrl = 'https://https://this.is.a.url';
				mockFetch.mockImplementationOnce(async () => mocks.unauthorized);

				render(
					<FabricAnalyticsListeners client={mockAnalyticsClient}>
						<IntlProvider locale="en">
							<AnalyticsContext
								data={{
									attributes: {
										definitionId: 'd1',
									},
								}}
							>
								<Provider client={mockClient}>
									<Card appearance={card} url={mockUrl} />
								</Provider>
							</AnalyticsContext>
						</IntlProvider>
					</FabricAnalyticsListeners>,
				);

				const connectButton = await screen.findByTestId(buttonTestId, {}, { timeout: 10000 });
				expect(connectButton).toBeTruthy();
				asMockFunction(auth).mockImplementationOnce(async () => {});
				await userEvent.click(connectButton!);

				// verify ui button clicked event is fired
				expect(mockAnalyticsClient.sendUIEvent).toHaveBeenCalledWith(
					expect.objectContaining({
						action: 'clicked',
						actionSubject: 'button',
						actionSubjectId: 'connectAccount',
						attributes: expect.objectContaining({
							display: card,
							definitionId: 'd1',
							extensionKey: 'object-provider',
							id: 'some-uuid-1',
							status: 'unauthorized',
						}),
					}),
				);

				// verify track event authStarted is fired
				expect(mockAnalyticsClient.sendTrackEvent).toHaveBeenCalledWith(
					expect.objectContaining({
						actionSubject: 'applicationAccount',
						action: 'authStarted',
						attributes: expect.objectContaining({
							display: card,
							definitionId: 'd1',
							extensionKey: 'object-provider',
							id: 'some-uuid-1',
							status: 'unauthorized',
						}),
					}),
				);
				// verify track event connected is fired
				expect(mockAnalyticsClient.sendTrackEvent).toHaveBeenCalledWith(
					expect.objectContaining({
						actionSubject: 'applicationAccount',
						action: 'connected',
						attributes: expect.objectContaining({
							display: card,
							definitionId: 'd1',
							extensionKey: 'object-provider',
							id: 'some-uuid-1',
							status: 'unauthorized',
						}),
					}),
				);
			},
		);

		it('should fire clicked event when the connect button is clicked on unauthorized hover card', async () => {
			const mockUrl = 'https://https://this.is.a.url';
			mockFetch.mockImplementationOnce(async () => mocks.unauthorized);

			render(
				<FabricAnalyticsListeners client={mockAnalyticsClient}>
					<IntlProvider locale="en">
						<AnalyticsContext
							data={{
								attributes: {
									definitionId: 'd1',
								},
							}}
						>
							<Provider client={mockClient}>
								<Card
									url={mockUrl}
									appearance="inline"
									testId="unauthorized-inline-card"
									showHoverPreview={true}
								/>
							</Provider>
						</AnalyticsContext>
					</IntlProvider>
				</FabricAnalyticsListeners>,
			);

			const unauthorizedLink = await screen.findByTestId(
				'unauthorized-inline-card-unauthorized-view',
				{},
				{ timeout: 10000 },
			);

			await userEvent.hover(unauthorizedLink);

			const authTooltip = await screen.findByTestId('hover-card-unauthorised-view');

			expect(authTooltip).toBeTruthy();

			const connectButton = screen.getByTestId('smart-action');
			expect(connectButton).toBeTruthy();

			asMockFunction(auth).mockImplementationOnce(async () => {});
			await userEvent.click(connectButton!);

			// verify ui button clicked event is fired
			expect(mockAnalyticsClient.sendUIEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					action: 'clicked',
					actionSubject: 'button',
					actionSubjectId: 'connectAccount',
					attributes: expect.objectContaining({
						display: 'hoverCardPreview',
						definitionId: 'd1',
						extensionKey: 'object-provider',
						id: 'some-uuid-1',
						status: 'unauthorized',
					}),
				}),
			);

			// verify track event authStarted is fired
			expect(mockAnalyticsClient.sendTrackEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					actionSubject: 'applicationAccount',
					action: 'authStarted',
					attributes: expect.objectContaining({
						display: 'hoverCardPreview',
						definitionId: 'd1',
						extensionKey: 'object-provider',
						id: 'some-uuid-1',
						status: 'unauthorized',
					}),
				}),
			);
			// verify track event connected is fired
			expect(mockAnalyticsClient.sendTrackEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					actionSubject: 'applicationAccount',
					action: 'connected',
					attributes: expect.objectContaining({
						display: 'hoverCardPreview',
						definitionId: 'd1',
						extensionKey: 'object-provider',
						id: 'some-uuid-1',
						status: 'unauthorized',
					}),
				}),
			);
		});

		it('should fire clicked event when the connect button is clicked on unauthorized inline card', async () => {
			const mockUrl = 'https://https://this.is.a.url';
			mockFetch.mockImplementationOnce(async () => mocks.unauthorized);

			render(
				<FabricAnalyticsListeners client={mockAnalyticsClient}>
					<IntlProvider locale="en">
						<AnalyticsContext
							data={{
								attributes: {
									definitionId: 'd1',
								},
							}}
						>
							<Provider client={mockClient}>
								<Card url={mockUrl} appearance="inline" testId="unauthorized-inline-card" />
							</Provider>
						</AnalyticsContext>
					</IntlProvider>
				</FabricAnalyticsListeners>,
			);

			const connectButton = await screen.findByTestId(
				'button-connect-account',
				{},
				{ timeout: 10000 },
			);

			expect(connectButton).toBeTruthy();

			asMockFunction(auth).mockImplementationOnce(async () => {});
			await userEvent.click(connectButton!);

			// verify ui button clicked event is fired
			expect(mockAnalyticsClient.sendUIEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					action: 'clicked',
					actionSubject: 'button',
					actionSubjectId: 'connectAccount',
					attributes: expect.objectContaining({
						display: 'inline',
						definitionId: 'd1',
						extensionKey: 'object-provider',
						id: 'some-uuid-1',
						status: 'unauthorized',
					}),
				}),
			);

			// verify track event authStarted is fired
			expect(mockAnalyticsClient.sendTrackEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					actionSubject: 'applicationAccount',
					action: 'authStarted',
					attributes: expect.objectContaining({
						display: 'inline',
						definitionId: 'd1',
						extensionKey: 'object-provider',
						id: 'some-uuid-1',
						status: 'unauthorized',
					}),
				}),
			);
			// verify track event connected is fired
			expect(mockAnalyticsClient.sendTrackEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					actionSubject: 'applicationAccount',
					action: 'connected',
					attributes: expect.objectContaining({
						display: 'inline',
						definitionId: 'd1',
						extensionKey: 'object-provider',
						id: 'some-uuid-1',
						status: 'unauthorized',
					}),
				}),
			);
		});

		it('should fire success event when the link is rendered', async () => {
			const mockUrl = 'https://https://this.is.a.url';
			mockFetch.mockImplementationOnce(async () => mocks.unauthorized);
			render(
				<FabricAnalyticsListeners client={mockAnalyticsClient}>
					<IntlProvider locale="en">
						<Provider client={mockClient}>
							<Card testId="unauthorizedCard1" appearance="inline" url={mockUrl} />
						</Provider>
					</IntlProvider>
				</FabricAnalyticsListeners>,
			);

			const unauthorizedLink = await screen.findByTestId(
				'unauthorizedCard1-unauthorized-view',
				{},
				{ timeout: 10000 },
			);
			expect(unauthorizedLink).toBeTruthy();
			expect(mockAnalyticsClient.sendUIEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					action: 'renderSuccess',
					actionSubject: 'smartLink',
					attributes: expect.objectContaining({
						display: 'inline',
						status: 'unauthorized',
						definitionId: 'd1',
						extensionKey: 'object-provider',
						canBeDatasource: false,
					}),
				}),
			);
		});

		it('should fire connectSucceeded event when auth succeeds', async () => {
			const mockUrl = 'https://https://this.is.a.url';
			mockFetch.mockImplementationOnce(async () => mocks.unauthorized);

			render(
				<FabricAnalyticsListeners client={mockAnalyticsClient}>
					<IntlProvider locale="en">
						<AnalyticsContext
							data={{
								attributes: {
									definitionId: 'd1',
								},
							}}
						>
							<Provider client={mockClient}>
								<Card testId="unauthorizedCard1" appearance="inline" url={mockUrl} />
							</Provider>
						</AnalyticsContext>
					</IntlProvider>
				</FabricAnalyticsListeners>,
			);

			const unauthorizedLink = await screen.findByTestId(
				'unauthorizedCard1-unauthorized-view',
				{},
				{ timeout: 10000 },
			);
			const unauthorizedLinkButton = screen.getByTestId('button-connect-account');
			expect(unauthorizedLink).toBeTruthy();
			expect(unauthorizedLinkButton).toBeTruthy();
			expect(unauthorizedLinkButton!.innerHTML).toContain('Connect');
			// Mock out auth flow, & click connect.
			asMockFunction(auth).mockImplementationOnce(async () => {});
			await userEvent.click(unauthorizedLinkButton!);

			mockFetch.mockImplementationOnce(async () => mocks.success);
			const resolvedView = await screen.findByTestId('unauthorizedCard1-resolved-view');
			expect(resolvedView).toBeTruthy();

			expect(mockAnalyticsClient.sendOperationalEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					actionSubject: 'smartLink',
					action: 'unresolved',
					attributes: expect.objectContaining({
						id: expect.any(String),
						status: 'unauthorized',
						extensionKey: 'object-provider',
						definitionId: 'd1',
						reason: 'unauthorized',
					}),
				}),
			);
			expect(mockAnalyticsClient.sendUIEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					action: 'clicked',
					actionSubject: 'button',
					actionSubjectId: 'connectAccount',
					attributes: expect.objectContaining({
						display: 'inline',
						extensionKey: 'object-provider',
						definitionId: 'd1',
					}),
				}),
			);
			expect(mockAnalyticsClient.sendScreenEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					action: 'viewed',
					name: 'consentModal',
					attributes: expect.objectContaining({
						display: 'inline',
						extensionKey: 'object-provider',
						definitionId: 'd1',
					}),
				}),
			);

			expect(mockAnalyticsClient.sendTrackEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					actionSubject: 'applicationAccount',
					action: 'connected',
					attributes: expect.objectContaining({
						definitionId: 'd1',
						extensionKey: 'object-provider',
						id: 'some-uuid-1',
					}),
				}),
			);
			expect(mockAnalyticsClient.sendOperationalEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					actionSubject: 'smartLink',
					action: 'connectSucceeded',
					attributes: expect.objectContaining({
						definitionId: 'd1',
					}),
				}),
			);
			expect(mockStartUfoExperience).toHaveBeenCalledWith(
				'smart-link-authenticated',
				'some-uuid-1',
				{
					extensionKey: 'object-provider',
					status: 'success',
				},
			);

			expect(mockSucceedUfoExperience).toHaveBeenCalledWith(
				'smart-link-authenticated',
				'some-uuid-1',
				{
					display: 'inline',
				},
			);
			expect(mockStartUfoExperience).toHaveBeenCalledBefore(mockSucceedUfoExperience as jest.Mock);
		});

		it.each<string>([`${undefined}`, 'access_denied'])(
			'should fire connectFailed event when auth fails with errorType = $errorType',
			async (errorType) => {
				const mockUrl = 'https://https://this.is.the.second.url';
				mockFetch.mockImplementationOnce(async () => mocks.unauthorized);
				render(
					<FabricAnalyticsListeners client={mockAnalyticsClient}>
						<IntlProvider locale="en">
							<Provider client={mockClient}>
								<Card testId="unauthorizedCard2" appearance="inline" url={mockUrl} />
							</Provider>
						</IntlProvider>
					</FabricAnalyticsListeners>,
				);
				const unauthorizedLink = await screen.findByTestId(
					'unauthorizedCard2-unauthorized-view',
					{},
					{ timeout: 10000 },
				);
				const unauthorizedLinkButton = screen.getByTestId('button-connect-account');
				expect(unauthorizedLink).toBeTruthy();
				expect(unauthorizedLinkButton).toBeTruthy();
				expect(unauthorizedLinkButton.innerHTML).toContain('Connect');
				// Mock out auth flow, & click connect.
				asMockFunction(auth).mockImplementationOnce(() =>
					Promise.reject(new AuthError('', errorType as any)),
				);

				// todo: determine why this test breaks when using userEvent.click()
				fireEvent.click(unauthorizedLinkButton);

				const unresolvedView = await screen.findByTestId(
					'unauthorizedCard2-unauthorized-view',
					{},
					{ timeout: 10000 },
				);
				expect(unresolvedView).toBeTruthy();
				expect(mockAnalyticsClient.sendOperationalEvent).toHaveBeenCalledWith(
					expect.objectContaining({
						actionSubject: 'smartLink',
						action: 'unresolved',
						attributes: expect.objectContaining({
							id: expect.any(String),
							status: 'unauthorized',
							extensionKey: 'object-provider',
							definitionId: 'd1',
							reason: 'unauthorized',
						}),
					}),
				);
				expect(mockAnalyticsClient.sendUIEvent).toHaveBeenCalledWith(
					expect.objectContaining({
						action: 'clicked',
						actionSubject: 'button',
						actionSubjectId: 'connectAccount',
						attributes: expect.objectContaining({
							display: 'inline',
							definitionId: 'd1',
							extensionKey: 'object-provider',
							id: 'some-uuid-1',
							status: 'unauthorized',
						}),
					}),
				);
				expect(mockAnalyticsClient.sendScreenEvent).toHaveBeenCalledWith(
					expect.objectContaining({
						action: 'viewed',
						name: 'consentModal',
						attributes: expect.objectContaining({
							display: 'inline',
							extensionKey: 'object-provider',
							definitionId: 'd1',
						}),
					}),
				);

				expect(mockAnalyticsClient.sendOperationalEvent).toHaveBeenCalledWith(
					expect.objectContaining({
						action: 'connectFailed',
						actionSubject: 'smartLink',
						attributes: expect.objectContaining({
							definitionId: 'd1',
							extensionKey: 'object-provider',
							reason: errorType,
							id: expect.any(String),
						}),
					}),
				);

				expect(mockStartUfoExperience).toHaveBeenCalledWith(
					'smart-link-authenticated',
					'some-uuid-1',
					{
						extensionKey: 'object-provider',
						status: errorType,
					},
				);

				expect(mockSucceedUfoExperience).toHaveBeenCalledWith(
					'smart-link-authenticated',
					'some-uuid-1',
					{
						display: 'inline',
					},
				);
			},
		);

		it('should fire connectFailed when auth dialog was closed', async () => {
			const mockUrl = 'https://https://this.is.the.third.url';
			mockFetch.mockImplementationOnce(async () => mocks.unauthorized);
			render(
				<FabricAnalyticsListeners client={mockAnalyticsClient}>
					<IntlProvider locale="en">
						<Provider client={mockClient}>
							<Card testId="unauthorizedCard3" appearance="inline" url={mockUrl} />
						</Provider>
					</IntlProvider>
				</FabricAnalyticsListeners>,
			);
			const unauthorizedLink = await screen.findByTestId(
				'unauthorizedCard3-unauthorized-view',
				{},
				{ timeout: 10000 },
			);
			const unauthorizedLinkButton = screen.getByTestId('button-connect-account');
			expect(unauthorizedLink).toBeTruthy();
			expect(unauthorizedLinkButton).toBeTruthy();
			expect(unauthorizedLinkButton!.innerHTML).toContain('Connect');
			// Mock out auth flow, & click connect.
			asMockFunction(auth).mockImplementationOnce(() =>
				Promise.reject(new AuthError('', 'auth_window_closed')),
			);
			await userEvent.click(unauthorizedLinkButton!);

			const resolvedView = await screen.findByTestId(
				'unauthorizedCard3-resolved-view',
				{},
				{ timeout: 10000 },
			);
			expect(resolvedView).toBeTruthy();
			expect(mockAnalyticsClient.sendOperationalEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					actionSubject: 'smartLink',
					action: 'unresolved',
					attributes: expect.objectContaining({
						id: expect.any(String),
						status: 'unauthorized',
						extensionKey: 'object-provider',
						definitionId: 'd1',
						reason: 'unauthorized',
					}),
				}),
			);
			expect(mockAnalyticsClient.sendUIEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					action: 'clicked',
					actionSubject: 'button',
					actionSubjectId: 'connectAccount',
					attributes: expect.objectContaining({
						display: 'inline',
						definitionId: 'd1',
						extensionKey: 'object-provider',
						id: 'some-uuid-1',
						status: 'unauthorized',
					}),
				}),
			);
			expect(mockAnalyticsClient.sendScreenEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					action: 'viewed',
					name: 'consentModal',
					attributes: expect.objectContaining({
						display: 'inline',
						extensionKey: 'object-provider',
						definitionId: 'd1',
					}),
				}),
			);
			expect(mockAnalyticsClient.sendUIEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					action: 'closed',
					actionSubject: 'consentModal',
					attributes: expect.objectContaining({
						display: 'inline',
						definitionId: 'd1',
						extensionKey: 'object-provider',
						id: 'some-uuid-1',
						status: 'unauthorized',
					}),
				}),
			);
			expect(mockAnalyticsClient.sendOperationalEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					actionSubject: 'smartLink',
					action: 'connectFailed',
					attributes: expect.objectContaining({
						definitionId: 'd1',
						extensionKey: 'object-provider',
						reason: 'auth_window_closed',
						id: expect.any(String),
					}),
				}),
			);

			expect(mockStartUfoExperience).toHaveBeenCalledWith(
				'smart-link-authenticated',
				'some-uuid-1',
				{
					extensionKey: 'object-provider',
					status: 'auth_window_closed',
				},
			);

			expect(mockSucceedUfoExperience).toHaveBeenCalledWith(
				'smart-link-authenticated',
				'some-uuid-1',
				{
					display: 'inline',
				},
			);
		});
	});
});
