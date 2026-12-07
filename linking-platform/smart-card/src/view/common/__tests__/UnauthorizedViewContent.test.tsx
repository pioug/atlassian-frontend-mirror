import React from 'react';

import { IntlProvider } from 'react-intl';

import { screen } from '@atlassian/testing-library/screen';
import { render } from '@atlassian/testing-library/testing-library/react';

import UnauthorisedViewContent from '../UnauthorisedViewContent';

const mockFireEvent = jest.fn();
jest.mock('../../../common/analytics/generated/use-analytics-events', () => ({
	useAnalyticsEvents: () => ({
		fireEvent: mockFireEvent,
	}),
}));

describe('UnauthorisedViewContent', () => {
	const TestComponent = ({
		providerName,
		isProductIntegrationSupported,
	}: {
		isProductIntegrationSupported?: boolean;
		providerName?: string;
	}): JSX.Element => {
		return (
			<IntlProvider locale="en">
				<UnauthorisedViewContent
					providerName={providerName}
					isProductIntegrationSupported={isProductIntegrationSupported}
				/>
			</IntlProvider>
		);
	};

	afterEach(() => {
		jest.clearAllMocks();
	});

	it('should capture and report a11y violations', async () => {
		const { container } = render(<TestComponent providerName="Google" />);
		await expect(container).toBeAccessible();
	});

	it('renders Unauthorised hover card content', () => {
		render(<TestComponent providerName="Google" />);

		expect(screen.getByText('Turn your URLs into rich, interactive previews.')).toBeInTheDocument();
	});

	describe('description wording', () => {
		describe('with provider name', () => {
			it('shows the short description', () => {
				render(<TestComponent providerName="Google" />);

				expect(
					screen.getByText('Turn your URLs into rich, interactive previews.'),
				).toBeInTheDocument();
			});
		});

		describe('without provider name', () => {
			it('shows "apps" terminology', () => {
				render(<TestComponent />);

				expect(
					screen.getByText('Connect your account to collaborate on work across Atlassian apps.'),
				).toBeInTheDocument();
			});
		});
	});

	describe('without provider name', () => {
		it('renders fallback message when no provider is specified', () => {
			render(<TestComponent />);

			expect(
				screen.getByText('Connect your account to collaborate on work across Atlassian apps.'),
			).toBeInTheDocument();
		});
	});

	describe('learn more text content', () => {
		describe('when isProductIntegrationSupported is true', () => {
			it('shows Apps in the learn more text', () => {
				render(<TestComponent providerName="Google" isProductIntegrationSupported={true} />);

				const learnMoreLink = screen.getByTestId('unauthorised-view-content-learn-more');
				expect(learnMoreLink).toHaveTextContent(
					'Learn more about connecting your account to Atlassian apps.',
				);
			});
		});

		describe('when isProductIntegrationSupported is false', () => {
			it('shows the standard learn more text', () => {
				render(<TestComponent providerName="Google" isProductIntegrationSupported={false} />);

				const learnMoreLink = screen.getByTestId('unauthorised-view-content-learn-more');
				expect(learnMoreLink).toHaveTextContent('Learn more about Smart Links.');
			});
		});
	});
});
