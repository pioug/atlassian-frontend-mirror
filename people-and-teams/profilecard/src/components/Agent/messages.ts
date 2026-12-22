import { defineMessages } from 'react-intl';

export const messages: {
	agentDeletedSuccessFlagTitle: {
		id: string;
		defaultMessage: string;
		description: string;
	};
	agentDeletedSuccessFlagDescription: {
		id: string;
		defaultMessage: string;
		description: string;
	};
	agentDeletedErrorFlagTitle: {
		id: string;
		defaultMessage: string;
		description: string;
	};
	agentDeletedErrorFlagDescription: {
		id: string;
		defaultMessage: string;
		description: string;
	};
	agentDuplicateErrorFlagTitle: {
		id: string;
		defaultMessage: string;
		description: string;
	};
	agentDuplicateErrorFlagDescription: {
		id: string;
		defaultMessage: string;
		description: string;
	};
	aiDisclaimer: {
		id: string;
		defaultMessage: string;
		description: string;
	};
} = defineMessages({
	agentDeletedSuccessFlagTitle: {
		id: 'profilecard.agent-profile-card.delete-agent-success-flag-title',
		defaultMessage: 'Agent deleted',
		description: 'Flag message title displayed when an agent is deleted',
	},
	agentDeletedSuccessFlagDescription: {
		id: 'profilecard.agent-profile-card.delete-agent-success-flag-description',
		defaultMessage: 'You deleted {agentName}',
		description: 'Flag message description displayed when an agent is deleted',
	},
	agentDeletedErrorFlagTitle: {
		id: 'profilecard.agent-profile-card.delete-agent-error-flag-title',
		defaultMessage: 'Failed to delete Agent',
		description: 'Flag message title displayed when there is an error deleting agent',
	},
	agentDeletedErrorFlagDescription: {
		id: 'profilecard.agent-profile-card.delete-agent-error-flag-description',
		defaultMessage: 'Something went wrong while deleting the agent. Try again in a few moments.',
		description: 'Flag message description displayed when there is an error deleting agent',
	},
	agentDuplicateErrorFlagTitle: {
		id: 'profilecard.agent-profile-card.duplicate-agent-error-flag-title',
		defaultMessage: 'Couldn’t duplicate agent',
		description: 'Flag message title displayed when there is an error duplicating an agent',
	},
	agentDuplicateErrorFlagDescription: {
		id: 'profilecard.agent-profile-card.duplicate-agent-error-flag-description',
		defaultMessage: 'Try again in a few moments.',
		description: 'Flag message description displayed when there is an error duplicating an agent',
	},
	aiDisclaimer: {
		id: 'profilecard.agent-profile-card.ai-disclaimer',
		defaultMessage: 'Uses AI. Verify results.',
		description:
			'Disclaimer text warning users to verify AI-generated content with a link to https://www.atlassian.com/trust/atlassian-intelligence',
	},
});
