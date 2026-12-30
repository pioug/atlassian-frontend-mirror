import type React from 'react';
import { type MutableRefObject, type RefObject, useCallback, useEffect, useRef } from 'react';

import type { CreateUIAnalyticsEvent } from '@atlaskit/analytics-next/types';
import { fg } from '@atlaskit/platform-feature-flags/fg';

import { createAndFireSafe, createReactionSelectionEvent } from '../analytics';
import { type ReactionClick, type ReactionSource, type ReactionSummary } from '../types';

/**
 * Selection handlers for the Reactions component, and focus of a newly selected reaction
 */
export const useReactionSelection = ({
	createAnalyticsEvent,
	onlyRenderPicker,
	onReactionClick,
	onSelection,
	openTime,
	reactions,
	setSummaryViewParticleEffectEmojiId,
	summaryViewEnabled,
	wrapperRef,
}: {
	createAnalyticsEvent: CreateUIAnalyticsEvent;
	onlyRenderPicker: boolean;
	onReactionClick: ReactionClick;
	onSelection: (emojiId: string) => void;
	openTime: MutableRefObject<number | undefined>;
	reactions: ReactionSummary[];
	setSummaryViewParticleEffectEmojiId: React.Dispatch<
		React.SetStateAction<{
			id: string;
			shortName: string;
		} | null>
	>;
	summaryViewEnabled: boolean;
	wrapperRef: RefObject<HTMLDivElement>;
}): {
	handleOnSelection: (emojiId: string, source: ReactionSource) => void;
	handleSummaryViewReactionClick: (
		emojiId: string,
		event: React.MouseEvent<HTMLButtonElement>,
	) => void;
	shouldFocusSelectedReaction: (emojiId: string) => boolean;
} => {
	const pendingSelectedReactionRef = useRef<string | null>(null);

	const handleSetSummaryViewParticleEffectEmojiId = useCallback(
		(emojiId: string) => {
			// Find if this emoji is already in existing reactions
			const existingReaction = reactions.find((reaction) => reaction.emojiId === emojiId);
			// Only set mostRecentlyClickedId if user hasn't reacted with this emoji yet
			if (!existingReaction?.reacted) {
				setSummaryViewParticleEffectEmojiId({ id: emojiId, shortName: '' });
			} else {
				setSummaryViewParticleEffectEmojiId(null);
			}
		},
		[reactions, setSummaryViewParticleEffectEmojiId],
	);

	const shouldFocusSelectedReaction = useCallback(
		(emojiId: string) =>
			// eslint-disable-next-line @atlaskit/platform/no-preconditioning -- Existing violation exposed by feature-gate subpath linting.
			fg('platform_ally_emoji_fixes_various') &&
			!onlyRenderPicker &&
			!summaryViewEnabled &&
			!reactions.some((reaction) => reaction.emojiId === emojiId && reaction.reacted),
		[onlyRenderPicker, summaryViewEnabled, reactions],
	);

	const handleOnSelection = useCallback(
		(emojiId: string, source: ReactionSource) => {
			createAndFireSafe(
				createAnalyticsEvent,
				createReactionSelectionEvent,
				source,
				emojiId,
				reactions.find((reaction) => reaction.emojiId === emojiId),
				openTime.current,
			);
			openTime.current = undefined;
			if (shouldFocusSelectedReaction(emojiId)) {
				pendingSelectedReactionRef.current = emojiId;
			} else {
				pendingSelectedReactionRef.current = null;
			}
			onSelection(emojiId);
			handleSetSummaryViewParticleEffectEmojiId(emojiId);
		},
		[
			createAnalyticsEvent,
			onSelection,
			reactions,
			handleSetSummaryViewParticleEffectEmojiId,
			shouldFocusSelectedReaction,
		],
	);

	const handleSummaryViewReactionClick = useCallback(
		(emojiId: string, event: React.MouseEvent<HTMLButtonElement>) => {
			onReactionClick(emojiId, event);
			handleSetSummaryViewParticleEffectEmojiId(emojiId);
		},
		[onReactionClick, handleSetSummaryViewParticleEffectEmojiId],
	);

	useEffect(() => {
		const emojiId = pendingSelectedReactionRef.current;
		if (
			!emojiId ||
			!reactions.some((reaction) => reaction.emojiId === emojiId && reaction.reacted)
		) {
			return;
		}
		pendingSelectedReactionRef.current = null;
		const wrapper = wrapperRef.current;
		if (!wrapper || wrapper.ownerDocument.activeElement !== wrapper.ownerDocument.body) {
			return;
		}
		Array.from(wrapper.querySelectorAll<HTMLButtonElement>('button[data-emoji-button-id]'))
			.find((button) => button.dataset.emojiButtonId === emojiId)
			?.focus();
	}, [reactions]);

	return { handleOnSelection, handleSummaryViewReactionClick, shouldFocusSelectedReaction };
};
