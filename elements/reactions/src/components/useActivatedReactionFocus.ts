import type React from 'react';
import { type RefObject, useCallback, useEffect, useRef } from 'react';

import { type ReactionSummary } from '../types';
import { RENDER_TRIGGER_BUTTON_TESTID } from './Trigger';

/**
 * Tracks the reaction button the user activated and restores focus when that button leaves the DOM
 */
export const useActivatedReactionFocus = ({
	memorizedReactions,
	pickerContainer,
	wrapperRef,
}: {
	memorizedReactions: ReactionSummary[];
	pickerContainer?: HTMLElement | null;
	wrapperRef: RefObject<HTMLDivElement>;
}): ((
	emojiId: string,
	event: React.MouseEvent<HTMLButtonElement>,
	shownReactions: ReactionSummary[],
) => void) => {
	/**
	 * The reaction button the user activated while it had focus, with the order of the reactions shown alongside it
	 */
	const activatedReactionRef = useRef<{
		button: HTMLElement;
		emojiId: string;
		list: HTMLElement | null;
		shownEmojiIds: string[];
	} | null>(null);

	const trackActivatedReaction = useCallback(
		(
			emojiId: string,
			event: React.MouseEvent<HTMLButtonElement>,
			shownReactions: ReactionSummary[],
		) => {
			const button = event.currentTarget;
			// Only keyboard and screen reader users, or mouse clicks that focus the button, can lose focus with it
			if (button.ownerDocument.activeElement !== button) {
				activatedReactionRef.current = null;
				return;
			}
			activatedReactionRef.current = {
				button,
				emojiId,
				// Read now, as a removed button no longer has ancestors
				list: button.closest('ul'),
				shownEmojiIds: shownReactions.map((reaction) => reaction.emojiId),
			};
			// Focus moved away by the user while the button is still shown was not lost with it.
			// Chrome fires focusout before detaching a removed button, so check once the removal has finished.
			button.addEventListener(
				'focusout',
				() =>
					queueMicrotask(() => {
						if (button.isConnected && activatedReactionRef.current?.button === button) {
							activatedReactionRef.current = null;
						}
					}),
				{ once: true },
			);
		},
		[],
	);

	/**
	 * Restore focus when the activated reaction button leaves the DOM, either because the reaction was removed or
	 * because the reactions re-rendered in a different layout, rather than losing it to the document body
	 */
	useEffect(() => {
		const activatedReaction = activatedReactionRef.current;
		// Only the first update after an activation can be its result
		activatedReactionRef.current = null;
		const wrapper = wrapperRef.current;
		if (!activatedReaction || activatedReaction.button.isConnected || !wrapper) {
			return;
		}

		const { activeElement } = wrapper.ownerDocument;
		// Never take focus from where the user has since moved it
		if (activeElement && activeElement !== wrapper.ownerDocument.body) {
			return;
		}

		// The summary view tray can be portalled outside the wrapper, so search the activated button's list first
		const { list } = activatedReaction;
		const findReactionButton = (emojiId: string) =>
			[list?.isConnected ? list : null, wrapper]
				.flatMap((root) =>
					root ? Array.from(root.querySelectorAll<HTMLElement>('button[data-emoji-id]')) : [],
				)
				.find((button) => button.dataset.emojiId === emojiId);

		const { emojiId, shownEmojiIds } = activatedReaction;
		const index = shownEmojiIds.indexOf(emojiId);
		const focusCandidates = [
			// The same reaction re-rendered, e.g. a quick reaction going back to a zero count
			() => findReactionButton(emojiId),
			...shownEmojiIds.slice(index + 1).map((id) => () => findReactionButton(id)),
			() =>
				(pickerContainer ?? wrapper).querySelector<HTMLElement>(
					`[data-testid="${RENDER_TRIGGER_BUTTON_TESTID}"]`,
				),
			...shownEmojiIds
				.slice(0, index)
				.reverse()
				.map((id) => () => findReactionButton(id)),
		];
		for (const findCandidate of focusCandidates) {
			const candidate = findCandidate();
			if (candidate?.isConnected) {
				candidate.focus();
				return;
			}
		}
	}, [memorizedReactions, pickerContainer]);

	return trackActivatedReaction;
};
