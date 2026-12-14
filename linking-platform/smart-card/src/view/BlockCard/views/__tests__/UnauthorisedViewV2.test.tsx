import React from 'react';

import { SmartCardProvider } from '@atlaskit/link-provider/smart-card-provider';
import type { CardState } from '@atlaskit/linking-common/store';
import { renderWithIntl } from '@atlaskit/media-test-helpers/renderWithIntl';
import { mockExpDisabled } from '@atlassian/experiment-test-utils/mock-exp-disabled';
import { mockExpEnabled } from '@atlassian/experiment-test-utils/mock-exp-enabled';
import { wasExperimentExposed } from '@atlassian/experiment-test-utils/was-experiment-exposed';
import { screen } from '@atlassian/testing-library/screen';
import { fireEvent } from '@atlassian/testing-library/testing-library/react';

import { CONTENT_URL_3P_ACCOUNT_AUTH } from '../../../../constants';
import { mocks } from '../../../../utils/mocks';
import UnauthorisedView from '../UnauthorisedView';
import UnauthorisedViewV2, {
	CONTENT_URL_PRE_AUTH_DATA_SENT_AND_RECEIVED,
	getV2IllustrationName,
} from '../UnauthorisedViewV2';

jest.mock('@atlaskit/feature-gate-js-client/feature-gates', () => ({
	...jest.requireActual('@atlaskit/feature-gate-js-client/feature-gates'),
	__esModule: true,
	default: {
		checkGate: jest.fn().mockReturnValue(false),
		getExperimentValue: jest.fn().mockReturnValue('not-enrolled'),
		initializeCompleted: jest.fn().mockReturnValue(true),
	},
}));

describe('UnauthorisedViewV2', () => {
	const url = 'https://some.url';
	const testId = 'smart-block-unauthorized-view-v2';
	const connectTestId = 'smart-action-connect-account';

	const cardState = (provider = '3P'): CardState =>
		({
			status: 'unauthorized',
			details: {
				...mocks.unauthorized,
				data: {
					...mocks.unauthorized.data,
					generator: {
						'@type': 'Application',
						icon: { '@type': 'Image', url: 'https://some.icon.url' },
						name: provider,
					},
				},
			},
		}) as CardState;

	const renderComponent = (props?: Partial<React.ComponentProps<typeof UnauthorisedViewV2>>) =>
		renderWithIntl(
			<SmartCardProvider>
				<UnauthorisedViewV2 cardState={cardState()} onAuthorize={() => {}} url={url} {...props} />
			</SmartCardProvider>,
		);

	describe('without social proof', () => {
		it('renders benefit copy, Connect CTA and a Why use Smart Links? link to the support article', async () => {
			renderComponent();

			expect(await screen.findByTestId(`${testId}-benefit`)).toHaveTextContent(
				/Connect 3P to preview, search, and get answers about linked content\./,
			);
			expect(await screen.findByTestId(connectTestId)).toHaveTextContent('Connect 3P to update');

			const learnMore = await screen.findByRole('link', { name: /^Why use Smart Links\?/ });
			expect(learnMore).toHaveAttribute('href', CONTENT_URL_PRE_AUTH_DATA_SENT_AND_RECEIVED);
			expect(screen.queryByTestId('smart-block-social-proof-message')).not.toBeInTheDocument();
		});

		it('does not link Why use Smart Links? to OAuth', async () => {
			const onAuthorize = jest.fn();
			renderComponent({ onAuthorize });

			fireEvent.click(await screen.findByRole('link', { name: /^Why use Smart Links\?/ }));

			expect(onAuthorize).not.toHaveBeenCalled();
		});

		it('renders without provider name', async () => {
			renderComponent({ cardState: { status: 'unauthorized', details: mocks.unauthorized } });

			expect(await screen.findByTestId(`${testId}-benefit`)).toHaveTextContent(
				/Connect your account to preview, search, and get answers/,
			);
			expect(await screen.findByTestId(connectTestId)).toHaveTextContent('Connect');
		});
	});

	describe('with social proof', () => {
		it('replaces the link with the not-low social proof message', async () => {
			renderComponent({ socialProof: { tier: 'not-low', connectedPct: 45 } });

			const socialProof = await screen.findByTestId('smart-block-social-proof-message');
			expect(socialProof).toHaveTextContent(/45% of your team has connected 3P\./);
			expect(socialProof).toHaveTextContent(/3P/);
			expect(
				screen.queryByRole('link', { name: /^Why use Smart Links\?/ }),
			).not.toBeInTheDocument();
			expect(await screen.findByTestId(connectTestId)).toBeInTheDocument();
		});

		it('uses the low-tier message instead of 0% when the not-low tier has no percentage', async () => {
			renderComponent({ socialProof: { tier: 'not-low' } });

			const socialProof = await screen.findByTestId('smart-block-social-proof-message');
			expect(socialProof).toHaveTextContent(/richer 3P previews/);
			expect(socialProof).not.toHaveTextContent(/0%/);
		});

		it('replaces the link with the low-tier social proof message', async () => {
			renderComponent({ socialProof: { tier: 'low' } });

			expect(await screen.findByTestId('smart-block-social-proof-message')).toHaveTextContent(
				/richer 3P previews/,
			);
			expect(screen.queryByTestId(`${testId}-learn-more`)).not.toBeInTheDocument();
		});
	});

	describe('Connect and link opening', () => {
		it('calls onAuthorize when Connect is clicked', async () => {
			const onAuthorize = jest.fn();
			renderComponent({ onAuthorize });

			fireEvent.click(await screen.findByTestId(connectTestId));

			expect(onAuthorize).toHaveBeenCalledTimes(1);
		});

		it('routes Connect through launchConnectAuth when the host provides one', async () => {
			const onAuthorize = jest.fn();
			const launchConnectAuth = jest.fn();
			renderComponent({ onAuthorize, launchConnectAuth });

			fireEvent.click(await screen.findByTestId(connectTestId));

			expect(launchConnectAuth).toHaveBeenCalledTimes(1);
			expect(launchConnectAuth).toHaveBeenCalledWith(expect.any(Function));
			expect(onAuthorize).not.toHaveBeenCalled();
		});

		it('keeps the title as an ordinary link to the original url', async () => {
			renderComponent();

			const title = await screen.findByTestId('smart-element-link');
			expect(title).toHaveTextContent(url);
			expect(title.closest('a') ?? title).toHaveAttribute('href', url);
		});

		it('renders the CompetitorPrompt next to the title when a consumer provides one', async () => {
			const CompetitorPrompt = jest.fn(() => <span data-testid="competitor-prompt" />);
			renderComponent({ CompetitorPrompt });

			expect(await screen.findByTestId('competitor-prompt')).toBeInTheDocument();
			expect(CompetitorPrompt).toHaveBeenCalledWith({ sourceUrl: url, linkType: 'card' }, {});
		});

		it('renders no CompetitorPrompt when the consumer does not provide one', async () => {
			renderComponent();

			expect(await screen.findByTestId('smart-element-link')).toBeInTheDocument();
			expect(screen.queryByTestId('competitor-prompt')).not.toBeInTheDocument();
		});

		it('keeps the existing explanation, with no heading, Connect CTA or link, when there is no auth flow', async () => {
			renderComponent({ onAuthorize: undefined });

			expect(await screen.findByTestId(`${testId}-benefit`)).toHaveTextContent(
				"You're trying to preview a link to a private 3P page. We recommend you review the URL or contact the page owner.",
			);
			expect(screen.queryByTestId(`${testId}-heading`)).not.toBeInTheDocument();
			expect(screen.queryByTestId(connectTestId)).not.toBeInTheDocument();
			expect(screen.queryByTestId(`${testId}-learn-more`)).not.toBeInTheDocument();
			expect(await screen.findByTestId(`${testId}-illustration`)).toBeInTheDocument();
		});

		it('uses the no-provider explanation when the provider is unknown and there is no auth flow', async () => {
			renderComponent({
				onAuthorize: undefined,
				cardState: {
					status: 'unauthorized',
					details: { ...mocks.unauthorized, data: {} },
				} as CardState,
			});

			expect(await screen.findByTestId(`${testId}-benefit`)).toHaveTextContent(
				"You're trying to preview a link to a private page.",
			);
		});

		describe('when the provider has auth scope overrides (appify)', () => {
			const appifyCardState = () => {
				const state = cardState();
				return {
					...state,
					details: { ...state.details, meta: { ...state.details!.meta, hasScopeOverrides: true } },
				} as CardState;
			};

			it('shows the no-auth-flow explanation, not the connect copy, when there is also no auth flow', async () => {
				renderComponent({ cardState: appifyCardState(), onAuthorize: undefined });

				expect(await screen.findByTestId(`${testId}-benefit`)).toHaveTextContent(
					"You're trying to preview a link to a private 3P page.",
				);
				expect(screen.queryByTestId(`${testId}-learn-more`)).not.toBeInTheDocument();
				expect(screen.queryByTestId(connectTestId)).not.toBeInTheDocument();
			});

			it('shows the V2 copy and Connect, with the product-integration link and no social proof', async () => {
				renderComponent({
					cardState: appifyCardState(),
					socialProof: { tier: 'not-low', connectedPct: 45 },
				});

				expect(await screen.findByTestId(`${testId}-benefit`)).toHaveTextContent(
					/Connect 3P to preview, search, and get answers about linked content\./,
				);
				expect(await screen.findByTestId(`${testId}-heading`)).toBeInTheDocument();
				const link = screen.getByRole('link', {
					name: /^Learn more about connecting your account to Atlassian apps\./,
				});
				expect(link).toHaveAttribute('href', CONTENT_URL_3P_ACCOUNT_AUTH);
				expect(link).toBe(screen.getByTestId(`${testId}-learn-more`));
				expect(screen.queryByTestId('smart-block-social-proof-message')).not.toBeInTheDocument();
				expect(await screen.findByTestId(connectTestId)).toBeInTheDocument();
				expect(await screen.findByTestId(`${testId}-illustration`)).toBeInTheDocument();
			});
			it('shows the no-provider copy, the product-integration link and Connect when the provider name is unknown', async () => {
				renderComponent({
					cardState: {
						...appifyCardState(),
						details: { ...appifyCardState().details, data: {} },
					} as CardState,
				});

				expect(await screen.findByTestId(`${testId}-benefit`)).toHaveTextContent(
					/Connect your account to preview, search, and get answers about linked content\./,
				);
				expect(screen.getByTestId(`${testId}-learn-more`)).toHaveAttribute(
					'href',
					CONTENT_URL_3P_ACCOUNT_AUTH,
				);
				expect(await screen.findByTestId(connectTestId)).toHaveTextContent('Connect');
			});
		});

		it('renders no social proof without an auth flow', async () => {
			renderComponent({
				onAuthorize: undefined,
				socialProof: { tier: 'not-low', connectedPct: 45 },
			});

			expect(await screen.findByTestId(`${testId}-benefit`)).toBeInTheDocument();
			expect(screen.queryByTestId('smart-block-social-proof-message')).not.toBeInTheDocument();
		});
	});

	describe('illustration', () => {
		it('renders a decorative illustration', async () => {
			renderComponent();

			expect(await screen.findByTestId(`${testId}-illustration`)).toHaveAttribute('alt', '');
		});

		it('renders the heading text without adding a heading to the page outline', async () => {
			renderComponent();

			expect(await screen.findByTestId(`${testId}-heading`)).toHaveTextContent(
				"See what's inside at a glance",
			);
			expect(screen.queryByRole('heading')).not.toBeInTheDocument();
		});

		it.each([
			['figma-object-provider', 'figma'],
			['google-object-provider', 'google-drive'],
			['onedrive-object-provider', 'onedrive'],
			['slack-object-provider', 'slack'],
		])('uses a dedicated illustration for %s', (key, name) => {
			expect(getV2IllustrationName(key)).toBe(name);
		});

		it('falls back to the default illustration for other providers', () => {
			expect(getV2IllustrationName('unknown-provider')).toBe('general');
			expect(getV2IllustrationName(undefined)).toBe('general');
		});
	});

	describe('experiment', () => {
		const renderProduction = (props?: Partial<React.ComponentProps<typeof UnauthorisedView>>) =>
			renderWithIntl(
				<SmartCardProvider>
					<UnauthorisedView cardState={cardState()} onAuthorize={() => {}} url={url} {...props} />
				</SmartCardProvider>,
			);

		it('renders the current card and records exposure when the experiment is off', async () => {
			mockExpDisabled('platform_sl_3p_unauth_block_v2_exp');
			renderProduction();

			expect(await screen.findByTestId('smart-block-unauthorized-view-content')).toHaveTextContent(
				'Turn your URLs into rich, interactive previews.Learn more about Smart Links.',
			);
			expect(screen.queryByText("See what's inside at a glance")).not.toBeInTheDocument();
			expect(wasExperimentExposed('platform_sl_3p_unauth_block_v2_exp')).toBe(true);
		});

		it('renders V2 with Connect and records exposure when the experiment is on', async () => {
			mockExpEnabled('platform_sl_3p_unauth_block_v2_exp');
			renderProduction();

			expect(await screen.findByText("See what's inside at a glance")).toBeInTheDocument();
			expect(await screen.findByTestId(connectTestId)).toHaveTextContent('Connect 3P to update');
			expect(wasExperimentExposed('platform_sl_3p_unauth_block_v2_exp')).toBe(true);
		});

		it('renders V2 with the existing explanation and records exposure when there is no auth flow', async () => {
			mockExpEnabled('platform_sl_3p_unauth_block_v2_exp');
			renderProduction({ onAuthorize: undefined });

			expect(await screen.findByTestId('smart-block-unauthorized-view-benefit')).toHaveTextContent(
				/private 3P page/,
			);
			expect(screen.queryByText("See what's inside at a glance")).not.toBeInTheDocument();
			expect(screen.queryByTestId(connectTestId)).not.toBeInTheDocument();
			expect(wasExperimentExposed('platform_sl_3p_unauth_block_v2_exp')).toBe(true);
		});

		it.each([true, false])(
			'shows the same view without recording exposure for a resolved card with blocked data export (experiment on: %s)',
			async (enabled) => {
				(enabled ? mockExpEnabled : mockExpDisabled)('platform_sl_3p_unauth_block_v2_exp');
				renderProduction({ cardState: { ...cardState(), status: 'resolved' } });

				if (enabled) {
					expect(await screen.findByText("See what's inside at a glance")).toBeInTheDocument();
				} else {
					expect(
						await screen.findByTestId('smart-block-unauthorized-view-content'),
					).toBeInTheDocument();
				}
				expect(wasExperimentExposed('platform_sl_3p_unauth_block_v2_exp')).toBe(false);
			},
		);

		it('keeps the current card with the experiment off when there is no auth flow', async () => {
			mockExpDisabled('platform_sl_3p_unauth_block_v2_exp');
			renderProduction({ onAuthorize: undefined });

			expect(
				await screen.findByTestId('smart-block-unauthorized-view-content'),
			).toBeInTheDocument();
			expect(screen.queryByTestId('smart-block-unauthorized-view-benefit')).not.toBeInTheDocument();
		});
	});

	it('should capture and report a11y violations', async () => {
		const { container } = renderComponent({ socialProof: { tier: 'not-low', connectedPct: 45 } });
		await expect(container).toBeAccessible();
	});

	it('should capture and report a11y violations without social proof', async () => {
		const { container } = renderComponent();
		await expect(container).toBeAccessible();
	});
});
