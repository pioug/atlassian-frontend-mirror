import React from 'react';

import { screen } from '@testing-library/react';
import { IntlProvider } from 'react-intl';

import { renderWithAnalyticsListener } from '@atlassian/ptc-test-utils/analytics';

import ProfileClient from '../../../client/ProfileCardClient';
import getMockProfileClient from '../../../mocks/mock-profile-client';
import type { RovoAgentProfileCardInfo } from '../../../types';
import AgentProfileCard from '../AgentProfileCard';
import { fetchActivationId } from '../hooks/fetchActivationId';

jest.mock('../hooks/fetchActivationId');

describe('ProfileCardTrigger', () => {
	const agent: RovoAgentProfileCardInfo = {
		id: '965df475-d134-43ac-8ec4-f4aafd0025c6',
		name: "Arezoo' agent ",
		description:
			'Get help writing a user manual page that you can use to share your preferred ways of working with your team. This fun and friendly Agent can show you how.',
		system_prompt_template: '',
		visibility: 'PUBLIC',

		user_defined_conversation_starters: [
			'Help me make my first User Manual.',
			'Help with my goals',
		],
		named_id: '965df475-d134-43ac-8ec4-f4aafd0025c6',
		creator: 'ari:cloud:identity::user/62321fb55b6d710070a1ce85',
		creator_type: 'CUSTOMER',
		favourite: true,
		is_default: false,
		deactivated: false,
		identity_account_id: 'ari:cloud:identity::user/712020:b719aaa1-2485-4dad-93d3-abc3c93862c6',
		creatorInfo: undefined,
		actor_type: 'AGENT',
		favourite_count: 0,
	};
	const mockClient = {
		...getMockProfileClient(ProfileClient, 0),
		getRovoAgentPermissions: jest.fn().mockResolvedValue({
			permissions: {
				AGENT_CREATE: { permitted: true },
				AGENT_DUPLICATE: { permitted: true },
				AGENT_UPDATE: { permitted: true },
				AGENT_DEACTIVATE: { permitted: true },
			},
		}),
	};

	const addFlag = jest.fn();
	const renderWithIntl = ({
		isLoading = false,
		hasError = false,
		hideMoreActions = false,
		hideAiDisclaimer = false,
		hideConversationStarters = false,
		hideAgentActions = false,
		hideStarButton = false,
		agentOverride = agent,
		footerComponent,
	}: {
		isLoading?: boolean;
		hasError?: boolean;
		hideMoreActions?: boolean;
		hideAiDisclaimer?: boolean;
		hideConversationStarters?: boolean;
		hideAgentActions?: boolean;
		hideStarButton?: boolean;
		agentOverride?: RovoAgentProfileCardInfo;
		footerComponent?: React.ReactNode;
	}) => {
		return renderWithAnalyticsListener(
			<IntlProvider locale="en">
				<AgentProfileCard
					agent={agentOverride}
					addFlag={addFlag}
					resourceClient={mockClient}
					isLoading={isLoading}
					hasError={hasError}
					hideMoreActions={hideMoreActions}
					hideAiDisclaimer={hideAiDisclaimer}
					hideConversationStarters={hideConversationStarters}
					hideAgentActions={hideAgentActions}
					hideStarButton={hideStarButton}
					footerComponent={footerComponent}
				/>
			</IntlProvider>,
		);
	};

	describe('hideStarButton', () => {
		it('shows the favourite (star) button by default', () => {
			renderWithIntl({});
			expect(screen.getByRole('button', { name: /favourites/i })).toBeInTheDocument();
		});

		it('hides the favourite (star) button when hideStarButton is true', () => {
			renderWithIntl({ hideStarButton: true });
			expect(screen.queryByRole('button', { name: /favourites/i })).not.toBeInTheDocument();
		});
	});

	describe('analytics', () => {
		const profileCardEvent = {
			action: 'rendered',
			actionSubject: 'rovoAgentProfilecard',
			actionSubjectId: 'content',
			attributes: {
				firedAt: 1000,
				packageName: process.env._PACKAGE_NAME_,
				packageVersion: process.env._PACKAGE_VERSION_,
			},
		};

		const loadingProfileCardEvent = {
			action: 'rendered',
			actionSubject: 'rovoAgentProfilecard',
			actionSubjectId: 'spinner',
			attributes: {
				firedAt: 1000,
				packageName: process.env._PACKAGE_NAME_,
				packageVersion: process.env._PACKAGE_VERSION_,
			},
		};
		const errorProfileCardEvent = {
			action: 'rendered',
			actionSubject: 'profilecard',
			actionSubjectId: 'error',
			attributes: {
				firedAt: 1000,
				packageName: process.env._PACKAGE_NAME_,
				packageVersion: process.env._PACKAGE_VERSION_,
				hasRetry: false,
			},
		};
		beforeEach(() => {
			jest.spyOn(performance, 'now').mockReturnValue(1000);
		});

		it('should fire analytics hover profile card event', async () => {
			const { expectEventToBeFired } = renderWithIntl({ isLoading: true });
			expectEventToBeFired('ui', loadingProfileCardEvent);
		});
		it('should fire analytics hover profile card event', async () => {
			const { expectEventToBeFired } = renderWithIntl({ isLoading: false, hasError: true });
			expectEventToBeFired('ui', errorProfileCardEvent);
			expectEventToBeFired('ui', profileCardEvent);
		});
	});

	it('should capture and report a11y violations', async () => {
		const { container } = renderWithIntl({});
		await expect(container).toBeAccessible();
	});

	it('renders footer content when provided', () => {
		renderWithIntl({
			footerComponent: <span>Recommended because this agent is relevant</span>,
		});

		expect(screen.getByText('Recommended because this agent is relevant')).toBeInTheDocument();
	});

	it('shows the host error flag if Duplicate agent cannot start', async () => {
		jest.mocked(fetchActivationId).mockResolvedValueOnce(null);
		const { user } = renderWithIntl({});
		await user.click(screen.getByTestId('agent-dropdown-menu--trigger'));
		await user.click(await screen.findByText('Duplicate agent'));
		expect(addFlag).toHaveBeenCalledWith(
			expect.objectContaining({ type: 'error', title: 'Couldn’t duplicate agent' }),
		);
	});

	describe('hideMoreActions', () => {
		it('should pass hideMoreActions prop to AgentActions component when true', () => {
			renderWithIntl({ hideMoreActions: true });
			// When hideMoreActions is true, the dropdown menu should not be present
			expect(screen.queryByTestId('agent-dropdown-menu--trigger')).not.toBeInTheDocument();
		});

		it('should pass hideMoreActions prop to AgentActions component when false', () => {
			renderWithIntl({ hideMoreActions: false });
			// When hideMoreActions is false, the dropdown menu should be present
			expect(screen.getByTestId('agent-dropdown-menu--trigger')).toBeInTheDocument();
		});

		it('should render dropdown menu by default when hideMoreActions is not provided', () => {
			renderWithIntl({});
			// When hideMoreActions is not provided, the dropdown menu should be present
			expect(screen.getByTestId('agent-dropdown-menu--trigger')).toBeInTheDocument();
		});
	});

	describe('creator', () => {
		const agentWithCreator: RovoAgentProfileCardInfo = {
			...agent,
			creatorInfo: {
				type: 'CUSTOMER',
				name: 'John Doe',
				profileLink: 'https://example.com/profile',
			},
		};

		it('hides the creator Rovo icon', () => {
			renderWithIntl({ agentOverride: agentWithCreator });

			expect(screen.queryByTestId('rovo-icon-wrapper')).not.toBeInTheDocument();
		});
	});

	describe('hideAiDisclaimer', () => {
		describe('display work item disclosure', () => {
			it.each([
				{
					hideAiDisclaimer: false,
					description: 'by default (hideAiDisclaimer is false)',
					shouldRender: true,
				},
				{
					hideAiDisclaimer: undefined,
					description: 'when hideAiDisclaimer is undefined',
					shouldRender: true,
				},
				{
					hideAiDisclaimer: true,
					description: 'when hideAiDisclaimer is true',
					shouldRender: false,
				},
			])(
				'should $<shouldRender ? "" : "not ">render disclosure item $description',
				({ hideAiDisclaimer, shouldRender }) => {
					renderWithIntl({ hideAiDisclaimer });
					const disclaimer = screen.queryByText('Uses AI. Verify results.');

					if (shouldRender) {
						expect(disclaimer).toBeInTheDocument();
					} else {
						expect(disclaimer).not.toBeInTheDocument();
					}
				},
			);
		});
	});

	describe('hideConversationStarters', () => {
		const conversationStarterText = agent.user_defined_conversation_starters![0];

		it('should hide conversation starters when hideConversationStarters is true', () => {
			renderWithIntl({ hideConversationStarters: true });
			// @ts-expect-error - TS2769 - No overload matches this call.
			expect(screen.queryByText(conversationStarterText)).not.toBeInTheDocument();
		});

		it('should show conversation starters by default', () => {
			renderWithIntl({});
			// @ts-expect-error - TS2769 - No overload matches this call.
			expect(screen.getByText(conversationStarterText)).toBeInTheDocument();
		});
	});

	describe('hideAgentActions', () => {
		it('should hide agent actions when hideAgentActions is true', () => {
			renderWithIntl({ hideAgentActions: true });
			expect(screen.queryByTestId('agent-dropdown-menu--trigger')).not.toBeInTheDocument();
			expect(screen.queryByRole('button', { name: /chat with agent/i })).not.toBeInTheDocument();
		});

		it('should show agent actions when hideAgentActions is false', () => {
			renderWithIntl({ hideAgentActions: false });
			expect(screen.getByTestId('agent-dropdown-menu--trigger')).toBeInTheDocument();
			expect(screen.getByRole('button', { name: /chat with agent/i })).toBeInTheDocument();
		});

		it('should show agent actions by default', () => {
			renderWithIntl({});
			expect(screen.getByTestId('agent-dropdown-menu--trigger')).toBeInTheDocument();
			expect(screen.getByRole('button', { name: /chat with agent/i })).toBeInTheDocument();
		});
	});

	describe('hide conversations for Rovo Dev and Jira Coding Agent', () => {
		const conversationStarterText = agent.user_defined_conversation_starters![0];

		// creator_type is 'ROVO_DEV' for both the original Rovo Dev agent and the renamed
		// Jira Coding Agent - they are distinguished by name only.
		const rovoDevAgent: RovoAgentProfileCardInfo = {
			...agent,
			name: 'Rovo Dev',
			creator_type: 'ROVO_DEV',
		};
		const jiraCodingAgent: RovoAgentProfileCardInfo = {
			...agent,
			name: 'Jira Coding Agent',
			creator_type: 'ROVO_DEV',
		};

		it('should hide conversation starters and agent actions for the Jira Coding Agent', () => {
			renderWithIntl({ agentOverride: jiraCodingAgent });
			// @ts-expect-error - TS2769 - No overload matches this call.
			expect(screen.queryByText(conversationStarterText)).not.toBeInTheDocument();
			expect(screen.queryByRole('button', { name: /chat with agent/i })).not.toBeInTheDocument();
		});

		it('should hide conversation starters and agent actions for Rovo Dev', () => {
			renderWithIntl({ agentOverride: rovoDevAgent });
			// @ts-expect-error - TS2769 - No overload matches this call.
			expect(screen.queryByText(conversationStarterText)).not.toBeInTheDocument();
			expect(screen.queryByRole('button', { name: /chat with agent/i })).not.toBeInTheDocument();
		});

		it('should still show conversation starters and agent actions for a regular agent', () => {
			renderWithIntl({});
			// @ts-expect-error - TS2769 - No overload matches this call.
			expect(screen.getByText(conversationStarterText)).toBeInTheDocument();
			expect(screen.getByRole('button', { name: /chat with agent/i })).toBeInTheDocument();
		});
	});
});
