import React from 'react';

import { SmartCardProvider } from '@atlaskit/link-provider/smart-card-provider';
import type { CardState } from '@atlaskit/linking-common/store';
import { renderWithIntl } from '@atlaskit/media-test-helpers/renderWithIntl';
import { mockExpEnabled } from '@atlassian/experiment-test-utils/mock-exp-enabled';
import { screen } from '@atlassian/testing-library/screen';

// Mock the hook: all social proof experiment logic is tested in the hook's own test file.
const mockUseSocialProofExperiment = jest.fn();
jest.mock('../../../../state/hooks/use-social-proof-experiment', () => ({
	__esModule: true,
	default: (...args: unknown[]) => mockUseSocialProofExperiment(...args),
}));

import type { SocialProofExperiment } from '../../../../state/hooks/use-social-proof-experiment';
import { mocks } from '../../../../utils/mocks';
import UnauthorisedView from '../UnauthorisedView';

const defaultHookResult: SocialProofExperiment = {
	isTreatment: false,
	tier: 'low',
	connectedPct: undefined,
	isLoading: false,
};

describe('UnauthorisedView V2 with the social proof experiment', () => {
	const connectTestId = 'smart-action-connect-account';
	const socialProofTestId = 'smart-block-social-proof-message';

	const cardState = (): CardState =>
		({
			status: 'unauthorized',
			details: {
				...mocks.unauthorized,
				meta: { ...mocks.unauthorized.meta, tenantId: 'test-tenant', key: '3P' },
				data: {
					...mocks.unauthorized.data,
					generator: {
						'@type': 'Application',
						icon: { '@type': 'Image', url: 'https://some.icon.url' },
						name: '3P',
					},
				},
			},
		}) as CardState;

	const withScopeOverrides = (state: CardState): CardState =>
		({
			...state,
			details: { ...state.details, meta: { ...state.details!.meta, hasScopeOverrides: true } },
		}) as CardState;

	const renderComponent = (props?: Partial<React.ComponentProps<typeof UnauthorisedView>>) =>
		renderWithIntl(
			<SmartCardProvider>
				<UnauthorisedView
					cardState={cardState()}
					onAuthorize={() => {}}
					url="https://some.url"
					{...props}
				/>
			</SmartCardProvider>,
		);

	beforeEach(() => {
		mockExpEnabled('platform_sl_3p_unauth_block_v2_exp');
		mockUseSocialProofExperiment.mockReturnValue(defaultHookResult);
	});

	it('replaces the link with the social proof message for the treatment cohort', async () => {
		mockUseSocialProofExperiment.mockReturnValue({
			isTreatment: true,
			tier: 'not-low',
			connectedPct: 60,
			isLoading: false,
		} satisfies SocialProofExperiment);

		renderComponent();

		expect(await screen.findByTestId(socialProofTestId)).toHaveTextContent(/60%.*3P/);
		expect(screen.queryByRole('link', { name: /why use smart links/i })).not.toBeInTheDocument();
		expect(await screen.findByTestId(connectTestId)).toBeInTheDocument();
	});

	it('shows the link when the cohort is not treatment, even with a connected percentage', async () => {
		mockUseSocialProofExperiment.mockReturnValue({
			isTreatment: false,
			tier: 'not-low',
			connectedPct: 60,
			isLoading: false,
		} satisfies SocialProofExperiment);

		renderComponent();

		expect(await screen.findByRole('link', { name: /why use smart links/i })).toBeInTheDocument();
		expect(screen.queryByTestId(socialProofTestId)).not.toBeInTheDocument();
		expect(await screen.findByTestId(connectTestId)).toBeInTheDocument();
	});

	it('shows the link when the hook has no data yet (cold cache)', async () => {
		renderComponent();

		expect(await screen.findByRole('link', { name: /why use smart links/i })).toBeInTheDocument();
		expect(screen.queryByTestId(socialProofTestId)).not.toBeInTheDocument();
	});

	describe('social proof eligibility', () => {
		const treatmentWithData = {
			isTreatment: true,
			tier: 'not-low',
			connectedPct: 60,
			isLoading: false,
		} satisfies SocialProofExperiment;

		it('shows the social proof when there is an auth flow and no auth scope overrides', async () => {
			mockUseSocialProofExperiment.mockReturnValue(treatmentWithData);

			renderComponent();

			expect(await screen.findByTestId(socialProofTestId)).toBeInTheDocument();
		});

		it('shows no social proof for a provider with auth scope overrides', async () => {
			mockUseSocialProofExperiment.mockReturnValue(treatmentWithData);

			renderComponent({ cardState: withScopeOverrides(cardState()) });

			expect(await screen.findByTestId(connectTestId)).toBeInTheDocument();
			expect(screen.queryByTestId(socialProofTestId)).not.toBeInTheDocument();
		});

		it('shows no social proof when there is no auth flow', async () => {
			mockUseSocialProofExperiment.mockReturnValue(treatmentWithData);

			renderComponent({ onAuthorize: undefined });

			expect(
				await screen.findByTestId('smart-block-unauthorized-view-benefit'),
			).toBeInTheDocument();
			expect(screen.queryByTestId(socialProofTestId)).not.toBeInTheDocument();
		});
	});
});
