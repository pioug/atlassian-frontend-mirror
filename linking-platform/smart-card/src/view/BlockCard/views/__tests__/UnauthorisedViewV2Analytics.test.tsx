import React from 'react';

import { SmartCardProvider } from '@atlaskit/link-provider/smart-card-provider';
import type { CardState } from '@atlaskit/linking-common/store';
import { renderWithIntl } from '@atlaskit/media-test-helpers/renderWithIntl';
import { screen } from '@atlassian/testing-library/screen';
import { fireEvent } from '@atlassian/testing-library/testing-library/react';

// Mock the hook so the tests assert the events the view fires, without an analytics client.
const mockFireEvent = jest.fn();
jest.mock('../../../../common/analytics/generated/use-analytics-events', () => ({
	useAnalyticsEvents: () => ({
		fireEvent: mockFireEvent,
	}),
}));

import { mocks } from '../../../../utils/mocks';
import UnauthorisedViewV2 from '../UnauthorisedViewV2';

describe('UnauthorisedViewV2 analytics', () => {
	const url = 'https://some.url';
	const testId = 'smart-block-unauthorized-view-v2';

	const renderComponent = (props?: Partial<React.ComponentProps<typeof UnauthorisedViewV2>>) =>
		renderWithIntl(
			<SmartCardProvider>
				<UnauthorisedViewV2
					cardState={{ status: 'unauthorized', details: mocks.unauthorized } as CardState}
					onAuthorize={() => {}}
					url={url}
					{...props}
				/>
			</SmartCardProvider>,
		);

	beforeEach(() => {
		mockFireEvent.mockClear();
	});

	it('fires the learn more clicked event, like the current card, when Learn more is clicked', async () => {
		renderComponent();

		fireEvent.click(await screen.findByTestId(`${testId}-learn-more`));

		expect(mockFireEvent).toHaveBeenCalledTimes(1);
		expect(mockFireEvent).toHaveBeenCalledWith('ui.button.clicked.learnMore', {});
	});

	it('fires the auth started event once when Connect is clicked', async () => {
		renderComponent();

		fireEvent.click(await screen.findByTestId('smart-action-connect-account'));

		expect(mockFireEvent).toHaveBeenCalledTimes(1);
		expect(mockFireEvent).toHaveBeenCalledWith('track.applicationAccount.authStarted', {});
	});
});
