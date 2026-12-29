import { useMemo } from 'react';

import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';

import type { EmojiId } from '../types';

// The fields that decide whether two emojiIds point at the same emoji.
const emojiIdFields = ['id', 'shortName', 'fallback'] as const;

export const isSameEmojiId = (previous: EmojiId, next: EmojiId): boolean =>
	previous === next || emojiIdFields.every((field) => previous?.[field] === next?.[field]);

/**
 * Returns the same emojiId object for as long as its values stay the same, so that a parent
 * passing a new but equal object on each render does not re-run effects keyed on the emojiId.
 */
export const useStableEmojiId = (emojiId: EmojiId): EmojiId => {
	const stableEmojiId = useMemo(
		() => emojiId,
		// eslint-disable-next-line react-hooks/exhaustive-deps -- compared by value on purpose
		emojiIdFields.map((field) => emojiId?.[field]),
	);
	return isExperimentEnabled('platform_emoji_reduce_rerenders') ? stableEmojiId : emojiId;
};
