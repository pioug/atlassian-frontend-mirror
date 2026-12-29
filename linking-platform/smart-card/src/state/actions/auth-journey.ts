import type { FireEventFunction } from '../../common/analytics/types';

export type AuthJourney = { journeyId: string };

export type AuthStartTracking = {
	fireEvent: FireEventFunction;
	fromStage?: string;
	journey?: AuthJourney;
	onlyWhenEnrolled?: boolean;
};

export const createAuthJourney = (): AuthJourney | undefined => {
	if (typeof globalThis.crypto?.randomUUID !== 'function') {
		return;
	}
	return { journeyId: crypto.randomUUID() };
};

export type AuthJourneyAttempt = AuthJourney & {
	attemptId: string;
	fromStage: string;
	retryOfAttemptId: string | null;
};

export const createAuthAttempt = (
	fromStage: string,
	parent?: AuthJourney & { attemptId?: string },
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
