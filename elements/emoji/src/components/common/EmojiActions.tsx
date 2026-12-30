/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import {
	useState,
	useRef,
	memo,
	useCallback,
	type ComponentType,
	type FC,
	type FocusEvent,
	useEffect,
} from 'react';

import { css, jsx } from '@compiled/react';
import { injectIntl, type WithIntlProps, type WrappedComponentProps } from 'react-intl';

import { cssMap } from '@atlaskit/css';
import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';
import { fg } from '@atlaskit/platform-feature-flags/fg';

import type { ToneValueType } from '../../types';
import { EmojiPickerListSearch } from '../picker/EmojiPickerListSearch';
import {
	atlassianSubcategoriesWithProductivityColorSelector,
	TonesWrapper,
} from './EmojiActionsTonesWrapper';
import type { Props, PropsWithWrappedComponentPropsType } from './EmojiActionsTypes';
import EmojiDeletePreview from './EmojiDeletePreview';
import EmojiUploadPicker from './EmojiUploadPicker';

export type { Props } from './EmojiActionsTypes';

const emojiActionsWrapper = css({
	display: 'flex',
	justifyContent: 'flex-end',
	alignItems: 'center',
});

const styles = cssMap({
	stableSearchRow: {
		// Preserve the search field's height while the shorter tone controls replace it.
		minHeight: '60px',
	},
});

const previewFooterNew = css({
	flex: '0 0 auto',
});

// While open, the upload or delete panel is the picker's only content, so it fills the picker
const uploadPanelFill = css({
	display: 'flex',
	flexDirection: 'column',
	flexGrow: 1,
});

export const emojiActionsTestId = 'emoji-actions';

export const uploadEmojiTestId = 'upload-emoji';

type EmojiActionsProps = PropsWithWrappedComponentPropsType;

export const EmojiActions = (props: EmojiActionsProps): JSX.Element => {
	const {
		onToneSelected,
		onToneSelectorCancelled,
		initialUploadName,
		onUploadCancelled,
		onCloseDelete,
		onDeleteEmoji,
		onUploadEmoji,
		onUploadPreviewErrorChange,
		uploadErrorMessage,
		uploading,
		onFileChooserClicked,
		emojiToDelete,
		onChange,
		query,
		resultsCount = 0,
	} = props;
	const [showToneSelector, setShowToneSelector] = useState(false);
	const wasProductivityColorSelectorOpen = useRef(false);

	const shouldUseProductivityColorControl = !!(
		props.activeCategoryId === 'ATLASSIAN' &&
		props.activeAtlassianSubcategory &&
		atlassianSubcategoriesWithProductivityColorSelector.includes(
			props.activeAtlassianSubcategory,
		) &&
		props.productivityColorPreviewEmojis &&
		props.selectedProductivityColor &&
		props.onProductivityColorSelected
	);

	const onToneOpenHandler = useCallback(() => setShowToneSelector(true), []);

	const onToneCloseHandler = useCallback(() => setShowToneSelector(false), []);

	const onToneToggleHandler = useCallback(() => {
		setShowToneSelector((isOpen) => !isOpen);
	}, []);

	const onToneSelectedHandler = useCallback(
		(toneValue: ToneValueType) => {
			setShowToneSelector(false);
			if (onToneSelected) {
				onToneSelected(toneValue);
			}
		},
		[onToneSelected],
	);

	const onMouseLeaveHandler = useCallback(() => {
		if (shouldUseProductivityColorControl) {
			return;
		}
		if (showToneSelector && onToneSelectorCancelled) {
			onToneSelectorCancelled();
		}
		setShowToneSelector(false);
	}, [shouldUseProductivityColorControl, showToneSelector, onToneSelectorCancelled]);

	const onBlurHandler = useCallback(
		(event: FocusEvent<HTMLDivElement>) => {
			if (!event.currentTarget.contains(event.relatedTarget)) {
				onMouseLeaveHandler();
			}
		},
		[onMouseLeaveHandler],
	);

	useEffect(() => {
		if (shouldUseProductivityColorControl && showToneSelector) {
			wasProductivityColorSelectorOpen.current = true;
			return;
		}

		if (!shouldUseProductivityColorControl && wasProductivityColorSelectorOpen.current) {
			setShowToneSelector(false);
			wasProductivityColorSelectorOpen.current = false;
		}
	}, [shouldUseProductivityColorControl, showToneSelector]);

	if (uploading) {
		return (
			<div
				css={[
					previewFooterNew,
					(fg('platform_emoji_search_top') ||
						isExperimentEnabled('platform_editor_slash_command')) &&
						uploadPanelFill,
				]}
			>
				<EmojiUploadPicker
					onUploadCancelled={onUploadCancelled}
					onUploadEmoji={onUploadEmoji}
					onFileChooserClicked={onFileChooserClicked}
					errorMessage={uploadErrorMessage}
					initialUploadName={initialUploadName}
					onUploadPreviewErrorChange={onUploadPreviewErrorChange}
					contentId={props.contentId}
					fireAnalytics={props.fireAnalytics}
				/>
			</div>
		);
	}

	if (emojiToDelete) {
		return (
			<div
				css={[
					previewFooterNew,
					(fg('platform_emoji_search_top') ||
						isExperimentEnabled('platform_editor_slash_command')) &&
						uploadPanelFill,
				]}
			>
				<EmojiDeletePreview
					emoji={emojiToDelete}
					onDeleteEmoji={onDeleteEmoji}
					onCloseDelete={onCloseDelete}
				/>
			</div>
		);
	}

	return (
		<div
			data-testid={emojiActionsTestId}
			css={previewFooterNew}
			onMouseLeave={onMouseLeaveHandler}
			onBlur={onBlurHandler}
		>
			<div css={[emojiActionsWrapper, styles.stableSearchRow]}>
				<EmojiPickerListSearch
					autoFocus={props.focusSearch}
					hasOwningPopup={props.hasOwningPopup}
					initialActiveElement={props.initialActiveElement}
					onChange={onChange}
					query={query}
					resultsCount={resultsCount}
					isVisible={!showToneSelector || shouldUseProductivityColorControl}
				/>
				<TonesWrapper
					{...props}
					onToneOpen={onToneOpenHandler}
					onToneClose={onToneCloseHandler}
					onToneSelected={onToneSelectedHandler}
					onToneToggle={onToneToggleHandler}
					showToneSelector={showToneSelector}
				/>
			</div>
		</div>
	);
};

// eslint-disable-next-line @typescript-eslint/no-restricted-types
const _default_1: FC<WithIntlProps<Props & WrappedComponentProps>> & {
	WrappedComponent: ComponentType<Props & WrappedComponentProps>;
} = injectIntl(memo(EmojiActions));

export default _default_1;
