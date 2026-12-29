import type { AnalyticsEventPayload } from '@atlaskit/analytics-next/AnalyticsEvent';

import type {
	EmojiDescription,
	EmojiDescriptionWithVariations,
	Message,
	OnCategory,
	OnEmojiEvent,
	OnToneSelected,
	OnToneSelectorCancelled,
	PickerSize,
	ToneSelection,
	User,
} from '../../types';
import type { ProductivityColor } from '../../util/productivity-colors';
import type { OnDeleteEmoji } from '../common/EmojiDeletePreview';
import type { OnUploadEmoji } from '../common/EmojiUploadPicker';
import type { CategoryId } from './categories';

export interface OnSearch {
	(query: string): void;
}

export interface Props {
	activeCategoryId?: CategoryId | null;
	/** Current Confluence page content id, enables AI emoji generation. */
	contentId?: string;
	currentUser?: User;
	emojis: EmojiDescription[];
	emojiToDelete?: EmojiDescription;
	/** Fires analytics events (used by AI emoji generation). */
	fireAnalytics?: (event: AnalyticsEventPayload) => void;
	initialUploadName?: string;
	loading?: boolean;
	/**
	 * Called when the Atlassian subcategory in view changes, so the picker can update the search
	 * row's colour control.
	 */
	onAtlassianSubcategoryChange?: (subcategory: string | null) => void;
	onCategoryActivated?: OnCategory;
	onCloseDelete: () => void;
	onDeleteEmoji: OnDeleteEmoji;
	onEmojiActive?: OnEmojiEvent;
	onEmojiDelete?: OnEmojiEvent;
	onEmojiLeave?: () => void;
	onEmojiSelected?: OnEmojiEvent;
	onFileChooserClicked?: () => void;
	onOpenUpload: () => void;
	onProductivityColorSelected?: (color: ProductivityColor) => void;
	onSearch?: OnSearch;
	onToneSelected?: OnToneSelected;
	onToneSelectorCancelled?: OnToneSelectorCancelled;
	onUploadCancelled: () => void;
	onUploadEmoji: OnUploadEmoji;
	onUploadPreviewErrorChange?: (hasPreviewError: boolean) => void;
	query?: string;
	selectedProductivityColor?: ProductivityColor;
	selectedTone?: ToneSelection;
	size?: PickerSize;
	toneEmoji?: EmojiDescriptionWithVariations;
	uploadEnabled: boolean;
	uploadErrorMessage?: Message;
	uploading: boolean;
	useFooterSpaceForList?: boolean;
}

export interface State {}

export type PickerListRef = {
	/**
	 * Closes the delete preview, restoring focus to the delete button that opened it when delete was
	 * cancelled.
	 */
	closeDelete: () => void;
	/**
	 * Deletes an emoji from the delete preview.
	 */
	deleteEmoji: OnDeleteEmoji;
	reveal: (category: CategoryId, preferYourUploads?: boolean) => void;
	scrollToBottom: () => void;
	scrollToRecentlyUploaded: (uploadedEmoji: EmojiDescription, shouldFocus?: boolean) => void;
	scrollToRow: (index?: number) => void;
	scrollToTop: () => void;
};
