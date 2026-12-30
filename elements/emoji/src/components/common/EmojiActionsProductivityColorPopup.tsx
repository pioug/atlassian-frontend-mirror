/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { useEffect, useRef } from 'react';

import { css, jsx } from '@compiled/react';

import { fg } from '@atlaskit/platform-feature-flags/fg';
import { token } from '@atlaskit/tokens';

import type { EmojiDescription } from '../../types';
import type { ProductivityColor } from '../../util/productivity-colors';
import ProductivityColorSelector from './ProductivityColorSelector';

const productivityColorPopup = css({
	backgroundColor: token('elevation.surface.overlay'),
	border: `${token('border.width')} solid ${token('color.border')}`,
	borderRadius: token('radius.small', '3px'),
	boxShadow: token('elevation.shadow.overlay'),
	paddingTop: token('space.075'),
	paddingRight: token('space.075'),
	paddingBottom: token('space.075'),
	paddingLeft: token('space.075'),
});

type ProductivityColorPopupContentProps = {
	colorPreviewEmojis: Partial<Record<ProductivityColor, EmojiDescription>>;
	focusSelectedColorOnMount: boolean;
	onColorSelected: (color: ProductivityColor) => void;
	onEscape: () => void;
	selectedColor: ProductivityColor;
};

export const ProductivityColorPopupContent = ({
	colorPreviewEmojis,
	focusSelectedColorOnMount,
	onColorSelected,
	onEscape,
	selectedColor,
}: ProductivityColorPopupContentProps): JSX.Element => {
	const popupRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const popupElement = popupRef.current;

		if (!popupElement) {
			return;
		}

		const isProductivityColorInput = (target: EventTarget | null) =>
			target instanceof HTMLInputElement && target.name === 'productivity-emoji-colour';

		const stopNonInputDismissal = (event: Event) => {
			if (isProductivityColorInput(event.target)) {
				return;
			}

			event.stopPropagation();
		};

		const stopNonInputDismissalBeforeDocument = (event: Event) => {
			if (
				!(event.target instanceof Node) ||
				!popupElement.contains(event.target) ||
				isProductivityColorInput(event.target)
			) {
				return;
			}

			event.stopPropagation();
		};
		const handleEscape = (event: globalThis.KeyboardEvent) => {
			if (
				// eslint-disable-next-line @atlaskit/platform/no-preconditioning -- Existing violation exposed by feature-gate subpath linting.
				fg('platform_ally_emoji_fixes_various') &&
				(event.key === 'Escape' || event.key === 'Esc')
			) {
				event.preventDefault();
				event.stopPropagation();
				onEscape();
			}
		};

		window.addEventListener('pointerdown', stopNonInputDismissalBeforeDocument, true);
		window.addEventListener('mousedown', stopNonInputDismissalBeforeDocument, true);
		window.addEventListener('click', stopNonInputDismissalBeforeDocument, true);
		popupElement.addEventListener('pointerdown', stopNonInputDismissal);
		popupElement.addEventListener('mousedown', stopNonInputDismissal);
		popupElement.addEventListener('click', stopNonInputDismissal);
		popupElement.addEventListener('keydown', handleEscape);

		return () => {
			window.removeEventListener('pointerdown', stopNonInputDismissalBeforeDocument, true);
			window.removeEventListener('mousedown', stopNonInputDismissalBeforeDocument, true);
			window.removeEventListener('click', stopNonInputDismissalBeforeDocument, true);
			popupElement.removeEventListener('pointerdown', stopNonInputDismissal);
			popupElement.removeEventListener('mousedown', stopNonInputDismissal);
			popupElement.removeEventListener('click', stopNonInputDismissal);
			popupElement.removeEventListener('keydown', handleEscape);
		};
	}, [onEscape]);

	return (
		<div ref={popupRef} css={productivityColorPopup}>
			<ProductivityColorSelector
				colorPreviewEmojis={colorPreviewEmojis}
				focusSelectedColorOnMount={focusSelectedColorOnMount}
				selectedColor={selectedColor}
				onColorSelected={onColorSelected}
			/>
		</div>
	);
};
