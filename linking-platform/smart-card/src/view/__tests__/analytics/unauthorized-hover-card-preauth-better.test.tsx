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
import { mockExpDisabled } from '@atlassian/experiment-test-utils/mock-exp-disabled';
import { mockExpEnabled } from '@atlassian/experiment-test-utils/mock-exp-enabled';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import { screen } from '@atlassian/testing-library/screen';
import { render, waitFor } from '@atlassian/testing-library/testing-library/react';
import { userEvent } from '@atlassian/testing-library/user-event';

import { fakeFactory } from '../../../utils/fake-factory';
import { mocks } from '../../../utils/mocks';
import { Card } from '../../Card';
import '../../../utils/shouldSample';

mockSimpleIntersectionObserver();

expect.extend(jestExtendedMatchers);

describe('smart-card: unauthorized hover card (platform_sl_3p_preauth_better_hovercard)', () => {
	let mockClient: CardClient;
	let mockFetch: jest.Mock;
	const mockUuid = uuid as JestFunction<typeof uuid>;
	const mockAnalyticsClient = {
		sendUIEvent: jest.fn().mockResolvedValue(undefined),
		sendOperationalEvent: jest.fn().mockResolvedValue(undefined),
		sendTrackEvent: jest.fn().mockResolvedValue(undefined),
		sendScreenEvent: jest.fn().mockResolvedValue(undefined),
	} satisfies AnalyticsWebClient;

	beforeEach(() => {
		mockFetch = jest.fn(async () => mocks.success);
		mockClient = new (fakeFactory(mockFetch))();
		mockUuid.mockReturnValue('some-uuid-1');
	});

	afterEach(() => {
		jest.clearAllMocks();
	});

	async function expectConnectAccountClickedAnalyticsForUnauthorisedHover(
		selectors: {
			connectButtonTestId: string;
			hoverCardTestId: string;
		},
		rovoOptions?: React.ComponentProps<typeof Provider>['rovoOptions'],
		/** When set, connect / auth analytics must include this `viewVariant` (from HoverCardContent `AnalyticsContext`). */
		options?: { expectedViewVariant?: string },
	) {
		const { expectedViewVariant } = options ?? {};
		const unauthorisedHoverAttributes = expect.objectContaining({
			display: 'hoverCardPreview',
			definitionId: 'd1',
			extensionKey: 'object-provider',
			id: 'some-uuid-1',
			status: 'unauthorized',
			...(expectedViewVariant ? { viewVariant: expectedViewVariant } : {}),
		});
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
						<Provider client={mockClient} rovoOptions={rovoOptions}>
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

		await screen.findByTestId(selectors.hoverCardTestId);

		const connectButton = screen.getByTestId(selectors.connectButtonTestId);

		asMockFunction(auth).mockImplementationOnce(async () => {});
		await userEvent.click(connectButton);

		expect(mockAnalyticsClient.sendUIEvent).toHaveBeenCalledWith(
			expect.objectContaining({
				action: 'clicked',
				actionSubject: 'button',
				actionSubjectId: 'connectAccount',
				attributes: unauthorisedHoverAttributes,
			}),
		);

		expect(mockAnalyticsClient.sendTrackEvent).toHaveBeenCalledWith(
			expect.objectContaining({
				actionSubject: 'applicationAccount',
				action: 'authStarted',
				attributes: unauthorisedHoverAttributes,
			}),
		);
		expect(mockAnalyticsClient.sendTrackEvent).toHaveBeenCalledWith(
			expect.objectContaining({
				actionSubject: 'applicationAccount',
				action: 'connected',
				attributes: unauthorisedHoverAttributes,
			}),
		);
	}

	const legacyUnauthorisedHoverSelectors = {
		hoverCardTestId: 'hover-card-unauthorised-view',
		/** Matches unauthorised hover `ActionGroup` connect control (see unauthorized.test.tsx). */
		connectButtonTestId: 'smart-action',
	} as const;

	describe('platform_sl_3p_preauth_better_hovercard_killswitch is off', () => {
		it('should fire connect analytics when killswitch is off (legacy unauthorised hover)', async () => {
			failGate('platform_sl_3p_preauth_better_hovercard_killswitch');

			await expectConnectAccountClickedAnalyticsForUnauthorisedHover(
				legacyUnauthorisedHoverSelectors,
			);
		});
	});

	const rovoUnauthorisedHoverSelectors = {
		hoverCardTestId: 'hover-card-rovo-unauthorised-view',
		connectButtonTestId: 'hover-card-rovo-unauthorised-view-connect-account',
	} as const;

	describe('platform_sl_3p_preauth_better_hovercard_killswitch is on', () => {
		describe('Rovo unauthorised hover card analytics [false]', () => {
			it('should fire connect analytics when experiment is off (legacy unauthorised hover)', async () => {
				passGate('platform_sl_3p_preauth_better_hovercard_killswitch');
				mockExpDisabled('platform_sl_3p_preauth_better_hovercard');

				await expectConnectAccountClickedAnalyticsForUnauthorisedHover(
					legacyUnauthorisedHoverSelectors,
				);
			});
		});
	});

	describe('platform_sl_3p_preauth_better_hovercard_killswitch is on', () => {
		describe('Rovo unauthorised hover card analytics [true]', () => {
			it('should fire connect analytics when experiment is on and Rovo is enabled (Rovo unauthorised hover)', async () => {
				passGate('platform_sl_3p_preauth_better_hovercard_killswitch');
				mockExpEnabled('platform_sl_3p_preauth_better_hovercard');

				await expectConnectAccountClickedAnalyticsForUnauthorisedHover(
					rovoUnauthorisedHoverSelectors,
					{ isRovoEnabled: true, isRovoLLMEnabled: true },
					{ expectedViewVariant: 'rovo-unauthorised-view' },
				);
			});

			it('should fire connect analytics when experiment is on but Rovo is disabled (legacy unauthorised hover)', async () => {
				passGate('platform_sl_3p_preauth_better_hovercard_killswitch');
				mockExpEnabled('platform_sl_3p_preauth_better_hovercard');

				await expectConnectAccountClickedAnalyticsForUnauthorisedHover(
					legacyUnauthorisedHoverSelectors,
					{ isRovoEnabled: false, isRovoLLMEnabled: true },
				);
			});

			it('should include viewVariant on hoverCard viewed and dismissed for Rovo pre-auth unauthorised hover', async () => {
				passGate('platform_sl_3p_preauth_better_hovercard_killswitch');
				mockExpEnabled('platform_sl_3p_preauth_better_hovercard');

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
				await screen.findByTestId(rovoUnauthorisedHoverSelectors.hoverCardTestId);

				const viewedAttributes = expect.objectContaining({
					display: 'hoverCardPreview',
					previewDisplay: 'card',
					previewInvokeMethod: 'mouse_hover',
					definitionId: 'd1',
					extensionKey: 'object-provider',
					id: 'some-uuid-1',
					status: 'unauthorized',
					viewVariant: 'rovo-unauthorised-view',
				});

				expect(mockAnalyticsClient.sendUIEvent).toHaveBeenCalledWith(
					expect.objectContaining({
						action: 'viewed',
						actionSubject: 'hoverCard',
						attributes: viewedAttributes,
					}),
				);

				await userEvent.unhover(unauthorizedLink);

				await waitFor(() => {
					expect(mockAnalyticsClient.sendUIEvent).toHaveBeenCalledWith(
						expect.objectContaining({
							action: 'dismissed',
							actionSubject: 'hoverCard',
							attributes: expect.objectContaining({
								display: 'hoverCardPreview',
								previewDisplay: 'card',
								previewInvokeMethod: 'mouse_hover',
								definitionId: 'd1',
								extensionKey: 'object-provider',
								id: 'some-uuid-1',
								status: 'unauthorized',
								hoverTime: expect.any(Number),
								viewVariant: 'rovo-unauthorised-view',
							}),
						}),
					);
				});
			});
		});
	});
});
