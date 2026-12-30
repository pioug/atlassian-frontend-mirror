import type { WrappedComponentProps } from 'react-intl';

import type { AnalyticsEventPayload } from '@atlaskit/analytics-next/AnalyticsEvent';

import type {
	EmojiDescription,
	EmojiDescriptionWithVariations,
	Message,
	OnToneSelected,
	OnToneSelectorCancelled,
	ToneSelection,
} from '../../types';
import type { ProductivityColor } from '../../util/productivity-colors';
import type { CategoryId } from '../picker/categories';
import type { OnDeleteEmoji } from './EmojiDeletePreview';
import type { OnUploadEmoji } from './EmojiUploadPicker';

export interface Props {
	activeAtlassianSubcategory?: string | null;
	activeCategoryId?: CategoryId | null;
	/**
	 * Current Confluence page content id, required to enable AI emoji generation.
	 * When undefined, the "Create an emoji with Rovo" section is not shown.
	 */
	contentId?: string;
	emojiToDelete?: EmojiDescription;
	/**
	 * Fires an analytics event in the elements channel. Required for AI emoji
	 * generation analytics.
	 */
	fireAnalytics?: (event: AnalyticsEventPayload) => void;
	/**
	 * Focus the search field when it mounts, unless focus is already inside the picker or its owning popup.
	 */
	focusSearch?: boolean;
	/**
	 * Check the owning `[popover]` ancestor for existing focus before focusing search.
	 */
	hasOwningPopup?: boolean;
	/**
	 * Element that held focus when an owning-popup picker mounted, before async load completed.
	 */
	initialActiveElement?: Element | null;
	initialUploadName?: string;
	onChange: (value: string) => void;
	onCloseDelete: () => void;
	onDeleteEmoji: OnDeleteEmoji;
	onFileChooserClicked?: () => void;
	onOpenUpload: () => void;
	onProductivityColorSelected?: (color: ProductivityColor) => void;
	onToneSelected?: OnToneSelected;
	onToneSelectorCancelled?: OnToneSelectorCancelled;
	onUploadCancelled: () => void;
	onUploadEmoji: OnUploadEmoji;
	onUploadPreviewErrorChange?: (hasPreviewError: boolean) => void;
	productivityColorPreviewEmojis?: Partial<Record<ProductivityColor, EmojiDescription>>;
	query?: string;
	resultsCount?: number;
	selectedProductivityColor?: ProductivityColor;
	selectedTone?: ToneSelection;
	toneEmoji?: EmojiDescriptionWithVariations;
	uploadEnabled: boolean;
	uploadErrorMessage?: Message;
	uploading: boolean;
}

export type PropsWithWrappedComponentPropsType = Props & WrappedComponentProps;
