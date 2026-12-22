import type { WithSamplingUFOExperience } from '@atlaskit/emoji/sampling-ufo';
import type { ConcurrentExperience } from '@atlaskit/ufo/concurrent-experience';

import {
	ReactionsAdd,
	ReactionDetailsFetch,
	ReactionsRemove,
	sampledReactionsRendered,
} from '../ufo';

/**
 * Set of all available UFO experiences relating to reaction element
 */
export const ufoExperiences: {
	/**
	 * Experience when a reaction emoji gets added
	 */
	add: ConcurrentExperience;
	/**
	 * Experience when a reaction details gets fetched
	 */
	fetchDetails: ConcurrentExperience;
	/**
	 * Experience when a reaction emoji gets removed/decrement
	 */
	remove: ConcurrentExperience;
	/**
	 * Experience when the list of reactions gets rendered with sampling
	 */
	render: (instanceId: string) => WithSamplingUFOExperience;
} = {
	/**
	 * Experience when a reaction emoji gets added
	 */
	add: ReactionsAdd,
	/**
	 * Experience when a reaction emoji gets removed/decrement
	 */
	remove: ReactionsRemove,
	/**
	 * Experience when the list of reactions gets rendered with sampling
	 */
	render: (instanceId: string): WithSamplingUFOExperience => sampledReactionsRendered(instanceId),
	/**
	 * Experience when a reaction details gets fetched
	 */
	fetchDetails: ReactionDetailsFetch,
};
