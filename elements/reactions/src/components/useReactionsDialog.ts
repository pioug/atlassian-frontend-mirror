import { useCallback } from 'react';

import type UIAnalyticsEvent from '@atlaskit/analytics-next/UIAnalyticsEvent';
import type { KeyboardOrMouseEvent, OnCloseHandler } from '@atlaskit/modal-dialog/types';

import { type ReactionSummary } from '../types';
import { type OpenReactionsDialogOptions } from './ReactionsProps';
import { ufoExperiences } from './reactionsUfoExperiences';

/**
 * Handlers for the reactions dialog opened from the Reactions component
 */
export const useReactionsDialog = ({
	getReactionDetails,
	handleReactionMouseEnter,
	onDialogCloseCallback,
	onDialogOpenCallback,
	onDialogPageChangeCallback,
	onDialogSelectReactionCallback,
	setSelectedEmojiId,
	sortedReactions,
}: {
	getReactionDetails: (emojiId: string) => void;
	handleReactionMouseEnter: (emojiId: string) => void;
	onDialogCloseCallback: OnCloseHandler;
	onDialogOpenCallback: (emojiId: string, source?: string) => void;
	onDialogPageChangeCallback: (emojiId: string, curentPage: number, maxPages: number) => void;
	onDialogSelectReactionCallback: (emojiId: string) => void;
	setSelectedEmojiId: (emojiId: string) => void;
	sortedReactions: ReactionSummary[];
}): {
	handleCloseReactionsDialog: OnCloseHandler;
	handleOpenReactionsDialog: (options?: OpenReactionsDialogOptions) => void;
	handlePaginationChange: (emojiId: string, currentPage: number, maxPages: number) => void;
	handleSelectReactionInDialog: (emojiId: string) => void;
} => {
	const handleCloseReactionsDialog: OnCloseHandler = (
		e: KeyboardOrMouseEvent,
		analyticsEvent: UIAnalyticsEvent,
	) => {
		setSelectedEmojiId('');
		onDialogCloseCallback(e, analyticsEvent);
	};

	const handleSelectReactionInDialog = (emojiId: string) => {
		// ufo selected reaction inside the modal dialog
		ufoExperiences.selectedReactionChangeInsideDialog.start();

		handleReactionMouseEnter(emojiId);
		setSelectedEmojiId(emojiId);
		onDialogSelectReactionCallback(emojiId);

		// ufo selected reaction inside the modal dialog success
		ufoExperiences.selectedReactionChangeInsideDialog.success({
			metadata: {
				emojiId,
				source: 'Reactions',
				reason: 'Selected Emoji changed',
			},
		});
	};

	const handlePaginationChange = useCallback(
		(emojiId: string, currentPage: number, maxPages: number) => {
			// fetch the latest active emoji from the new page
			getReactionDetails(emojiId);
			setSelectedEmojiId(emojiId);
			onDialogPageChangeCallback(emojiId, currentPage, maxPages);
		},
		// Exclude unstable getReactionDetails to avoid extra re-renders
		[setSelectedEmojiId],
	);

	/**
	 * event handler to open dialog with selected reaction
	 * @param emojiId initial emoji id to load dialog with
	 */
	const handleOpenReactionsDialog = ({
		// @ts-expect-error - TS2532 - Object is possibly undefined.
		emojiId = sortedReactions[0].emojiId,
		source = 'endOfPageReactions',
	}: OpenReactionsDialogOptions = {}) => {
		// ufo start opening reaction dialog
		ufoExperiences.openDialog.start();
		getReactionDetails(emojiId);
		setSelectedEmojiId(emojiId);
		onDialogOpenCallback(emojiId, source);

		// ufo opening reaction dialog success
		ufoExperiences.openDialog.success({
			metadata: {
				emojiId,
				source: 'Reactions',
				reason: 'Opening Reactions Dialog successfully',
			},
		});
	};

	return {
		handleCloseReactionsDialog,
		handleOpenReactionsDialog,
		handlePaginationChange,
		handleSelectReactionInDialog,
	};
};
