import type { LinkProvider } from '@atlaskit/link-extractors/types';

export type ConnectAuthPromptStatus = 'pending' | 'retryable' | 'success';

export type ConnectAuthPromptAttempt = {
	handleAuthFailure: () => void;
	/**
	 * Returns true to suppress the ordinary success flag. The store calls the supplied fallback if the
	 * success flag fails to mount.
	 */
	handleAuthSuccess: (showDefaultSuccessFlag?: () => void) => boolean;
};

export type ConnectAuthPromptOptions = {
	getProvider: () => LinkProvider | undefined;
	onEnrolled?: () => void;
	retry: (attempt: ConnectAuthPromptAttempt, fromStage: string) => void;
};

export type ConnectAuthPrompt = Readonly<{
	/** Identifies one flag in the host stack, including its exit animation. */
	id: string;
	onDismiss: () => void;
	onPresentationError: () => void;
	onFlagMounted: () => void;
	onRetry?: () => void;
	provider?: LinkProvider;
	status: ConnectAuthPromptStatus;
}>;
