import { defineMessages, type MessageDescriptor } from 'react-intl';

import type { ConnectAuthPromptStatus } from '../../state/connect-auth-prompt/types';

type StatusMessages = {
	actionLabel?: MessageDescriptor;
	description: MessageDescriptor;
	actionLabelWithProviderName?: MessageDescriptor;
	descriptionWithProviderName: MessageDescriptor;
	titleWithProviderName: MessageDescriptor;
	title: MessageDescriptor;
};

const pending = defineMessages({
	title: {
		id: 'smart-card.connect-auth.pending-title.ai-non-final',
		defaultMessage: 'Finish connecting your account',
		description: 'Connection guidance title when the provider name is unavailable.',
	},
	titleWithProviderName: {
		id: 'smart-card.connect-auth.pending-provider-title.ai-non-final',
		defaultMessage: 'Finish connecting {providerName}',
		description:
			'Connection guidance title. providerName is the external app from the link response.',
	},
	description: {
		id: 'smart-card.connect-auth.flag-pending-guidance.ai-non-final',
		defaultMessage:
			'Continue in the browser tab to preview and search across linked content. You can disconnect anytime in account settings. {accessLink}',
		description:
			'Guidance in the pending connection flag when the external app name is unavailable. accessLink opens the Smart Links access and privacy article.',
	},
	descriptionWithProviderName: {
		id: 'smart-card.connect-auth.flag-pending-provider-guidance.ai-non-final',
		defaultMessage:
			'Continue in the browser tab to preview and search across linked {providerName} content. You can disconnect anytime in account settings. {accessLink}',
		description:
			'Guidance in the pending connection flag. providerName names the external app, and accessLink opens the Smart Links access and privacy article.',
	},
	actionLabel: {
		id: 'smart-card.connect-auth.flag-continue-action.ai-non-final',
		defaultMessage: 'Continue connecting',
		description:
			'Button on the pending flag that starts a new sign-in attempt when the external app name is unavailable.',
	},
	actionLabelWithProviderName: {
		id: 'smart-card.connect-auth.flag-continue-provider-action.ai-non-final',
		defaultMessage: 'Continue to {providerName}',
		description:
			'Button on the pending flag that starts a new sign-in attempt. providerName is the external app.',
	},
});

const retryable = defineMessages({
	title: {
		id: 'smart-card.connect-auth.flag-retry-title.ai-non-final',
		defaultMessage: 'Your account isn’t connected yet',
		description: 'Recovery flag title when the external app name is unavailable.',
	},
	titleWithProviderName: {
		id: 'smart-card.connect-auth.flag-retry-provider-title.ai-non-final',
		defaultMessage: '{providerName} isn’t connected yet',
		description: 'Recovery flag title. providerName is the external app from the link response.',
	},
	description: {
		id: 'smart-card.connect-auth.flag-retry-guidance.ai-non-final',
		defaultMessage:
			'Try again to preview and search across linked content. You can disconnect anytime in account settings. {accessLink}',
		description:
			'Recovery flag guidance when the external app name is unavailable. accessLink opens the Smart Links access and privacy article.',
	},
	descriptionWithProviderName: {
		id: 'smart-card.connect-auth.flag-retry-provider-guidance.ai-non-final',
		defaultMessage:
			'Try again to preview and search across linked {providerName} content. You can disconnect anytime in account settings. {accessLink}',
		description:
			'Recovery flag guidance. providerName is the external app, and accessLink opens the Smart Links access and privacy article.',
	},
	actionLabel: {
		id: 'smart-card.connect-auth.flag-connect-action.ai-non-final',
		defaultMessage: 'Connect your account',
		description:
			'Button to retry sign-in after an unsuccessful connection when the external app name is unavailable.',
	},
	actionLabelWithProviderName: {
		id: 'smart-card.connect-auth.flag-connect-provider-action.ai-non-final',
		defaultMessage: 'Connect {providerName}',
		description:
			'Button to retry sign-in after an unsuccessful connection. providerName is the external app.',
	},
});

const success = defineMessages({
	title: {
		id: 'smart-card.connect-auth.flag-success-title.ai-non-final',
		defaultMessage: 'Your account is connected',
		description: 'Completion flag title when the external app name is unavailable.',
	},
	titleWithProviderName: {
		id: 'smart-card.connect-auth.flag-success-provider-title.ai-non-final',
		defaultMessage: '{providerName} is connected',
		description: 'Completion flag title. providerName is the external app from the link response.',
	},
	description: {
		id: 'smart-card.connect-auth.flag-success-guidance.ai-non-final',
		defaultMessage: 'You can now preview linked files and find them all in one place with search.',
		description: 'Completion flag guidance when the external app name is unavailable.',
	},
	descriptionWithProviderName: {
		id: 'smart-card.connect-auth.flag-success-provider-guidance.ai-non-final',
		defaultMessage:
			'You can now preview linked {providerName} files and find them all in one place with search.',
		description:
			'Completion flag guidance. providerName is the external app from the link response.',
	},
});

export const statusMessages: Record<ConnectAuthPromptStatus, StatusMessages> = {
	pending,
	retryable,
	success,
};

export const messages: Record<'dismiss' | 'access' | 'opensNewWindow', MessageDescriptor> =
	defineMessages({
		dismiss: {
			id: 'smart-card.connect-auth.flag-dismiss.ai-non-final',
			defaultMessage: 'Dismiss',
			description: 'Dismisses connection guidance without cancelling the external sign-in attempt.',
		},
		access: {
			id: 'smart-card.connect-auth.access-privacy.ai-non-final',
			defaultMessage: 'Access and privacy',
			description:
				'Opens information about requested access and Smart Link data handling, without starting authentication.',
		},
		opensNewWindow: {
			id: 'smart-card.connect-auth.opens-new-window.ai-non-final',
			defaultMessage: '(opens new window)',
			description:
				'Screen reader hint after the Access and privacy link, which opens in a new window.',
		},
	});
