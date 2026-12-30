/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import {
	useState,
	useRef,
	useLayoutEffect,
	useCallback,
	type KeyboardEvent,
	type MouseEvent,
} from 'react';

import { css, jsx } from '@compiled/react';

import { getDocument } from '@atlaskit/browser-apis';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { token } from '@atlaskit/tokens';

import type { ToneValueType } from '../../types';
import { DEFAULT_TONE } from '../../util/constants';
import type { ProductivityColor } from '../../util/productivity-colors';
import { messages } from '../i18n';
import { ProductivityColorPopupContent } from './EmojiActionsProductivityColorPopup';
import type { PropsWithWrappedComponentPropsType } from './EmojiActionsTypes';
import { productivityColorSelectorId } from './ProductivityColorSelector';
import { setSkinToneAriaLabelText } from './setSkinToneAriaLabelText';
import TonePreviewButton from './TonePreviewButton';
import ToneSelector from './ToneSelector';

const emojiToneSelectorContainer = css({
	flex: 1,
	display: 'flex',
	justifyContent: 'flex-end',
	padding: '11px 10px 12px 0',
});

const productivityColorPopupAnchor = css({
	position: 'relative',
	display: 'inline-flex',
});

// Matches the ADS tooltip layer so the selector sits above picker content.
const productivityColorPopupZIndex = 9999;

const productivityColorPopupPosition = css({
	position: 'absolute',
	top: `calc(100% + ${token('space.050')})`,
	right: '0%',
	zIndex: productivityColorPopupZIndex,
});

export const atlassianSubcategoriesWithProductivityColorSelector: string[] = [
	'Objects',
	'Productivity',
	'Logos',
];

type TonesWrapperProps = PropsWithWrappedComponentPropsType & {
	onToneClose: () => void;
	onToneOpen: () => void;
	onToneSelected: (toneValue: ToneValueType) => void;
	onToneToggle: () => void;
	showToneSelector: boolean;
};

export const TonesWrapper = (props: TonesWrapperProps): JSX.Element | null => {
	const {
		activeCategoryId,
		activeAtlassianSubcategory,
		onProductivityColorSelected,
		productivityColorPreviewEmojis,
		selectedProductivityColor,
		toneEmoji,
		selectedTone = DEFAULT_TONE,
		intl,
		onToneClose,
		onToneOpen,
		onToneToggle,
		showToneSelector,
	} = props;
	const { formatMessage } = intl;
	const tonePreviewButtonRef = useRef<HTMLButtonElement>(null);
	const openProductivityColorSelectorWithKeyboard = useRef(false);
	const productivityColorPopupRef = useRef<HTMLDivElement>(null);
	const [focusTonePreviewButton, setFocusTonePreviewButton] = useState(false);
	const [focusSelectedProductivityColorOnMount, setFocusSelectedProductivityColorOnMount] =
		useState(false);

	useLayoutEffect(() => {
		if (focusTonePreviewButton && !showToneSelector) {
			tonePreviewButtonRef.current?.focus();
		}
		return () => {
			setFocusTonePreviewButton(false);
		};
	}, [focusTonePreviewButton, showToneSelector]);

	const onToneCloseHandler = useCallback(() => {
		const { onToneClose } = props;
		onToneClose();
		setFocusTonePreviewButton(true);
	}, [props]);

	const onToneSelectedHandler = useCallback(
		(toneValue: ToneValueType) => {
			const { onToneSelected } = props;
			onToneSelected(toneValue);
			setFocusTonePreviewButton(true);
		},
		[props],
	);

	const onProductivityColorSelectedHandler = useCallback(
		(color: ProductivityColor) => {
			// colour was selected via keyboard (focus is within the popup), so return focus to the colour button
			// once the popup is closed, otherwise focus is lost when the focused colour option unmounts
			const shouldRestoreFocus =
				fg('platform_ally_emoji_fixes_various') &&
				!!productivityColorPopupRef.current?.contains(getDocument()?.activeElement ?? null);
			onProductivityColorSelected?.(color);
			onToneClose();
			setFocusSelectedProductivityColorOnMount(false);
			if (shouldRestoreFocus) {
				setFocusTonePreviewButton(true);
			}
		},
		[onProductivityColorSelected, onToneClose],
	);

	const onProductivityColorEscape = useCallback(() => {
		onToneClose();
		setFocusTonePreviewButton(true);
	}, [onToneClose]);

	const onProductivityColorToggle = useCallback(
		(event?: MouseEvent<HTMLButtonElement>) => {
			const isKeyboardClick = event?.detail === 0;
			setFocusSelectedProductivityColorOnMount(
				!showToneSelector && (openProductivityColorSelectorWithKeyboard.current || isKeyboardClick),
			);
			openProductivityColorSelectorWithKeyboard.current = false;
			onToneToggle();
		},
		[onToneToggle, showToneSelector],
	);

	const onProductivityColorPreviewKeyDown = useCallback(
		(event: KeyboardEvent<HTMLButtonElement>) => {
			if (
				// eslint-disable-next-line @atlaskit/platform/no-preconditioning -- Existing violation exposed by feature-gate subpath linting.
				showToneSelector &&
				fg('platform_ally_emoji_fixes_various') &&
				(event.key === 'Escape' || event.key === 'Esc')
			) {
				event.preventDefault();
				event.stopPropagation();
				onProductivityColorEscape();
				return;
			}
			if (event.key === 'Enter' || event.key === ' ' || event.key === 'Spacebar') {
				openProductivityColorSelectorWithKeyboard.current = true;
			}
		},
		[onProductivityColorEscape, showToneSelector],
	);

	const shouldShowProductivityColorSelector = !!(
		activeCategoryId === 'ATLASSIAN' &&
		activeAtlassianSubcategory &&
		atlassianSubcategoriesWithProductivityColorSelector.includes(activeAtlassianSubcategory) &&
		productivityColorPreviewEmojis &&
		selectedProductivityColor &&
		onProductivityColorSelected
	);

	if (shouldShowProductivityColorSelector) {
		const previewEmoji =
			productivityColorPreviewEmojis?.[selectedProductivityColor] ||
			Object.values(productivityColorPreviewEmojis || {})[0];

		if (!previewEmoji) {
			return null;
		}

		return (
			<div css={emojiToneSelectorContainer}>
				<div css={productivityColorPopupAnchor}>
					<TonePreviewButton
						ref={tonePreviewButtonRef}
						ariaControls={productivityColorSelectorId}
						ariaExpanded={showToneSelector}
						emoji={previewEmoji}
						selectOnHover
						onKeyDown={onProductivityColorPreviewKeyDown}
						onSelected={onProductivityColorToggle}
						ariaLabelText={formatMessage(messages.emojiSelectColorButtonAriaLabelText)}
					/>
					{showToneSelector && (
						<div ref={productivityColorPopupRef} css={productivityColorPopupPosition}>
							<ProductivityColorPopupContent
								colorPreviewEmojis={productivityColorPreviewEmojis}
								focusSelectedColorOnMount={focusSelectedProductivityColorOnMount}
								selectedColor={selectedProductivityColor}
								onColorSelected={onProductivityColorSelectedHandler}
								onEscape={onProductivityColorEscape}
							/>
						</div>
					)}
				</div>
			</div>
		);
	}

	if (!toneEmoji) {
		return null;
	}

	let previewToneEmoji = toneEmoji;
	if (selectedTone !== DEFAULT_TONE && previewToneEmoji.skinVariations) {
		// @ts-expect-error - TS2322 - Value may be undefined.
		previewToneEmoji = previewToneEmoji.skinVariations[selectedTone - 1];
	}

	return (
		<div css={emojiToneSelectorContainer}>
			<ToneSelector
				emoji={toneEmoji}
				onToneSelected={onToneSelectedHandler}
				onToneClose={onToneCloseHandler}
				selectedTone={selectedTone}
				isVisible={showToneSelector}
			/>
			<TonePreviewButton
				ref={tonePreviewButtonRef}
				ariaExpanded={showToneSelector}
				emoji={previewToneEmoji}
				selectOnHover
				onSelected={onToneOpen}
				ariaLabelText={formatMessage(messages.emojiSelectSkinToneButtonAriaLabelText, {
					selectedTone: `${setSkinToneAriaLabelText(previewToneEmoji.name)}`,
				})}
				isVisible={!showToneSelector}
			/>
		</div>
	);
};
