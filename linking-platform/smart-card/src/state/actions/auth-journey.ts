import type { FireEventFunction } from '../../common/analytics/types';

export type AuthStartTracking = {
	fireEvent: FireEventFunction;
	onlyWhenEnrolled?: boolean;
};

export type AuthJourneyAttempt = {
	journeyId: string;
	attemptId: string;
	retryOfAttemptId: string | null;
	fromStage: string;
};

export const createAuthAttempt = (
	fromStage: string,
	parent?: AuthJourneyAttempt,
): AuthJourneyAttempt | undefined => {
	if (typeof globalThis.crypto?.randomUUID !== 'function') {
		return;
	}
	return {
		journeyId: parent?.journeyId ?? crypto.randomUUID(),
		attemptId: crypto.randomUUID(),
		retryOfAttemptId: parent?.attemptId ?? null,
		fromStage,
	};
};

export const fireAuthStarted = (
	fireEvent: FireEventFunction,
	attempt?: AuthJourneyAttempt,
): void => {
	try {
		fireEvent('track.applicationAccount.authStarted', attempt ?? {});
	} catch {
		// A reporting failure must leave the Connect click free to launch OAuth.
	}
};
