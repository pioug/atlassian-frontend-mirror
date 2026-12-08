import { getConnectAuthFlagAssignment } from './eligibility';
import type {
	ConnectAuthPrompt,
	ConnectAuthPromptOptions,
	ConnectAuthPromptAttempt,
	ConnectAuthPromptStatus,
} from './types';

export type ConnectAuthPromptStore = {
	begin: (options: ConnectAuthPromptOptions) => ConnectAuthPromptAttempt | undefined;
	getSnapshot: () => ConnectAuthPrompt | null;
	subscribe: (listener: () => void) => () => void;
	/** Register a handler that can display a result while the pending flag is still loading. */
	registerFlagDisplayHandler: (listener: () => void) => () => void;
};

let nextFlagId = 0;

export const createConnectAuthPromptStore = (): ConnectAuthPromptStore => {
	let prompt: ConnectAuthPrompt | null = null;
	let currentAttempt: ConnectAuthPromptAttempt | undefined;
	const listeners = new Set<() => void>();
	const flagDisplayHandlers = new Set<() => void>();

	const publish = (next: ConnectAuthPrompt | null) => {
		prompt = next;
		listeners.forEach((listener) => listener());
		flagDisplayHandlers.forEach((listener) => listener());
	};

	return {
		begin: ({ getProvider, onEnrolled, retry }) => {
			const assignment = getConnectAuthFlagAssignment();
			if (assignment === undefined) {
				return;
			}
			onEnrolled?.();
			if (assignment === 'off') {
				return;
			}

			const provider = getProvider();
			let presentationFailed = false;

			const createRetryAction = () => {
				const onRetry = () => {
					if (prompt?.onRetry === onRetry) {
						const fromStage = prompt.status === 'pending' ? 'auth_pending' : 'auth_recovery';
						retry(beginPromptAttempt(prompt), fromStage);
					}
				};
				return onRetry;
			};

			const publishNewFlag = (status: ConnectAuthPromptStatus, onSuccessFallback?: () => void) => {
				const id = `smart-link-connect-auth-${nextFlagId++}`;
				let fallback = onSuccessFallback;
				publish({
					id,
					provider,
					status,
					onRetry: status === 'success' ? undefined : createRetryAction(),
					onDismiss: () => {
						if (prompt?.id === id) {
							publish(null);
						}
					},
					onFlagMounted: () => {
						if (prompt?.id === id) {
							fallback = undefined;
						}
					},
					onPresentationError: () => {
						if (prompt?.id === id) {
							presentationFailed = true;
							publish(null);
							fallback?.();
						}
					},
				});
			};

			const beginPromptAttempt = (fromFlag?: ConnectAuthPrompt): ConnectAuthPromptAttempt => {
				const finish = (status: 'retryable' | 'success', onSuccessFallback?: () => void) => {
					if (currentAttempt !== attempt) {
						return true;
					}
					currentAttempt = undefined;
					if (presentationFailed || flagDisplayHandlers.size === 0) {
						publish(null);
						return false;
					}
					publishNewFlag(status, onSuccessFallback);
					return true;
				};
				const attempt: ConnectAuthPromptAttempt = {
					handleAuthFailure: () => finish('retryable'),
					handleAuthSuccess: (showDefaultSuccessFlag) => finish('success', showDefaultSuccessFlag),
				};
				currentAttempt = attempt;
				if (fromFlag?.status === 'pending') {
					// Continue reopens OAuth while the same pending flag stays in the stack.
					publish({ ...fromFlag, onRetry: createRetryAction() });
				} else {
					publishNewFlag('pending');
				}
				return attempt;
			};

			return beginPromptAttempt();
		},
		getSnapshot: () => prompt,
		subscribe: (listener) => {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		},
		registerFlagDisplayHandler: (listener) => {
			flagDisplayHandlers.add(listener);
			return () => {
				flagDisplayHandlers.delete(listener);
				if (flagDisplayHandlers.size === 0 && prompt?.status === 'success') {
					prompt.onPresentationError();
				}
			};
		},
	};
};
