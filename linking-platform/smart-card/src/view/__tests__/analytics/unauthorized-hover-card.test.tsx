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
import { screen } from '@atlassian/testing-library/screen';
import { render, waitFor } from '@atlassian/testing-library/testing-library/react';
import { userEvent } from '@atlassian/testing-library/user-event';

import { fakeFactory } from '../../../utils/fake-factory';
import { mocks } from '../../../utils/mocks';
import { Card } from '../../Card';
import '../../../utils/shouldSample';

mockSimpleIntersectionObserver();

expect.extend(jestExtendedMatchers);

describe('smart-card: unauthorized hover card analytics', () => {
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

	async function openUnauthorisedHoverCard(isRovoEnabled: boolean) {
		const mockUrl = 'https://https://this.is.a.url';
		mockFetch.mockImplementationOnce(async () => mocks.unauthorized);

		render(
			<FabricAnalyticsListeners client={mockAnalyticsClient}>
				<IntlProvider locale="en">
					<AnalyticsContext data={{ attributes: { definitionId: 'd1' } }}>
						<Provider client={mockClient} rovoOptions={{ isRovoEnabled, isRovoLLMEnabled: true }}>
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
		return unauthorizedLink;
	}

	it.each([
		{
			isRovoEnabled: true,
			viewVariant: 'rovo-unauthorised-view',
			hoverCardTestId: 'hover-card-rovo-unauthorised-view',
			connectButtonTestId: 'hover-card-rovo-unauthorised-view-connect-account',
		},
		{
			isRovoEnabled: false,
			viewVariant: 'default',
			hoverCardTestId: 'hover-card-unauthorised-view',
			connectButtonTestId: 'smart-action',
		},
	])(
		'should fire connect analytics for the $viewVariant hover card',
		async ({ isRovoEnabled, viewVariant, hoverCardTestId, connectButtonTestId }) => {
			await openUnauthorisedHoverCard(isRovoEnabled);
			await screen.findByTestId(hoverCardTestId);
			const connectButton = screen.getByTestId(connectButtonTestId);
			asMockFunction(auth).mockImplementationOnce(async () => {});
			await userEvent.click(connectButton);

			const attributes = expect.objectContaining({
				display: 'hoverCardPreview',
				definitionId: 'd1',
				extensionKey: 'object-provider',
				id: 'some-uuid-1',
				status: 'unauthorized',
				viewVariant,
			});
			expect(mockAnalyticsClient.sendUIEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					action: 'clicked',
					actionSubject: 'button',
					actionSubjectId: 'connectAccount',
					attributes,
				}),
			);
			expect(mockAnalyticsClient.sendTrackEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					actionSubject: 'applicationAccount',
					action: 'authStarted',
					attributes,
				}),
			);
			expect(mockAnalyticsClient.sendTrackEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					actionSubject: 'applicationAccount',
					action: 'connected',
					attributes,
				}),
			);
		},
	);

	it('should include viewVariant when the Rovo unauthorised hover card is viewed and dismissed', async () => {
		const unauthorizedLink = await openUnauthorisedHoverCard(true);
		await screen.findByTestId('hover-card-rovo-unauthorised-view');

		const attributes = {
			display: 'hoverCardPreview',
			previewDisplay: 'card',
			previewInvokeMethod: 'mouse_hover',
			definitionId: 'd1',
			extensionKey: 'object-provider',
			id: 'some-uuid-1',
			status: 'unauthorized',
			viewVariant: 'rovo-unauthorised-view',
		};
		expect(mockAnalyticsClient.sendUIEvent).toHaveBeenCalledWith(
			expect.objectContaining({
				action: 'viewed',
				actionSubject: 'hoverCard',
				attributes: expect.objectContaining(attributes),
			}),
		);

		await userEvent.unhover(unauthorizedLink);
		await waitFor(() => {
			expect(mockAnalyticsClient.sendUIEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					action: 'dismissed',
					actionSubject: 'hoverCard',
					attributes: expect.objectContaining({ ...attributes, hoverTime: expect.any(Number) }),
				}),
			);
		});
	});
});
