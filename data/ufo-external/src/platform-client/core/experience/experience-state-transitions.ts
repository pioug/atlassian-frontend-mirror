import { UFOExperienceState, type UFOExperienceStateType } from './experience-state';

const UFOStateAvailableTransitions = {
	// @ts-expect-error - TS18048 - Value may be undefined.
	[UFOExperienceState.NOT_STARTED.id]: [UFOExperienceState.STARTED.id],
	// @ts-expect-error - TS18048 - Value may be undefined.
	[UFOExperienceState.STARTED.id]: [
		// @ts-expect-error - TS18048 - Value may be undefined.
		UFOExperienceState.IN_PROGRESS.id,
		// @ts-expect-error - TS18048 - Value may be undefined.
		UFOExperienceState.BLOCKED.id,
		// @ts-expect-error - TS18048 - Value may be undefined.
		UFOExperienceState.SUCCEEDED.id,
		// @ts-expect-error - TS18048 - Value may be undefined.
		UFOExperienceState.SUCCEEDED_WAITING_FOR_DEPS.id,
		// @ts-expect-error - TS18048 - Value may be undefined.
		UFOExperienceState.FAILED.id,
		// @ts-expect-error - TS18048 - Value may be undefined.
		UFOExperienceState.ABORTED.id,
	],
	// @ts-expect-error - TS18048 - Value may be undefined.
	[UFOExperienceState.IN_PROGRESS.id]: [
		// @ts-expect-error - TS18048 - Value may be undefined.
		UFOExperienceState.BLOCKED.id,
		// @ts-expect-error - TS18048 - Value may be undefined.
		UFOExperienceState.SUCCEEDED.id,
		// @ts-expect-error - TS18048 - Value may be undefined.
		UFOExperienceState.SUCCEEDED_WAITING_FOR_DEPS.id,
		// @ts-expect-error - TS18048 - Value may be undefined.
		UFOExperienceState.FAILED.id,
		// @ts-expect-error - TS18048 - Value may be undefined.
		UFOExperienceState.ABORTED.id,
	],
	// @ts-expect-error - TS18048 - Value may be undefined.
	[UFOExperienceState.BLOCKED.id]: [UFOExperienceState.RECOVERED.id, UFOExperienceState.ABORTED.id],
	// @ts-expect-error - TS18048 - Value may be undefined.
	[UFOExperienceState.RECOVERED.id]: [
		// @ts-expect-error - TS18048 - Value may be undefined.
		UFOExperienceState.STARTED.id,
		// @ts-expect-error - TS18048 - Value may be undefined.
		UFOExperienceState.SUCCEEDED.id,
		// @ts-expect-error - TS18048 - Value may be undefined.
		UFOExperienceState.SUCCEEDED_WAITING_FOR_DEPS.id,
		// @ts-expect-error - TS18048 - Value may be undefined.
		UFOExperienceState.FAILED.id,
		// @ts-expect-error - TS18048 - Value may be undefined.
		UFOExperienceState.ABORTED.id,
	],
	// @ts-expect-error - TS18048 - Value may be undefined.
	[UFOExperienceState.SUCCEEDED.id]: [UFOExperienceState.STARTED.id],
	// @ts-expect-error - TS18048 - Value may be undefined.
	[UFOExperienceState.SUCCEEDED_WAITING_FOR_DEPS.id]: [
		// @ts-expect-error - TS18048 - Value may be undefined.
		UFOExperienceState.SUCCEEDED.id,
		// @ts-expect-error - TS18048 - Value may be undefined.
		UFOExperienceState.FAILED.id,
		// @ts-expect-error - TS18048 - Value may be undefined.
		UFOExperienceState.ABORTED.id,
	],
	// @ts-expect-error - TS18048 - Value may be undefined.
	[UFOExperienceState.FAILED.id]: [UFOExperienceState.STARTED.id],
	// @ts-expect-error - TS18048 - Value may be undefined.
	[UFOExperienceState.ABORTED.id]: [UFOExperienceState.STARTED.id],
};

export const canTransition = (
	state1: UFOExperienceStateType,
	state2: UFOExperienceStateType,
): boolean => {
	// @ts-expect-error - TS2322 - Value may be undefined.
	return (
		UFOStateAvailableTransitions[state1.id] &&
		// @ts-expect-error - TS2532 - Value may be undefined.
		UFOStateAvailableTransitions[state1.id].includes(state2.id)
	);
};
