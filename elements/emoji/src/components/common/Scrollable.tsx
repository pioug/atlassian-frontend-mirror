// FIXME - FAB-1732 looking at making a shared component for this

/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import {
	forwardRef,
	type ForwardRefExoticComponent,
	memo,
	type MemoExoticComponent,
	type ReactNode,
	type RefAttributes,
	type UIEvent,
	useImperativeHandle,
	useRef,
} from 'react';

import { css, jsx } from '@compiled/react';

import { token } from '@atlaskit/tokens';

const emojiScrollable = css({
	border: `${token('border.width')} solid ${token('color.border')}`,
	borderRadius: token('radius.small', '3px'),
	display: 'block',
	margin: '0',
	overflowX: 'hidden',
	overflowY: 'auto',
	padding: '0',
});

export interface OnScroll {
	(element: Element, event: UIEvent<HTMLDivElement>): void;
}

export interface Props {
	children?: ReactNode;
	className?: string;
	maxHeight?: string;
	onScroll?: OnScroll;
}

/**
 * The imperative API available through a ref to `Scrollable`. Declared with the same name as the
 * component so `Scrollable` keeps working as the ref type, as it did when this was a class.
 */
interface Scrollable {
	reveal: (child: HTMLElement, forceToTop?: boolean) => void;
	scrollToBottom: () => void;
}

const Scrollable: MemoExoticComponent<
	ForwardRefExoticComponent<Props & RefAttributes<Scrollable>>
> = memo(
	forwardRef<Scrollable, Props>(function Scrollable(
		{ children, className, maxHeight, onScroll },
		ref,
	): JSX.Element {
		const scrollableDiv = useRef<HTMLDivElement | null>(null);

		// API
		useImperativeHandle(
			ref,
			() => ({
				reveal: (child: HTMLElement, forceToTop?: boolean): void => {
					if (child && scrollableDiv.current) {
						// Not using Element.scrollIntoView as it scrolls even to top/bottom of view even if
						// already visible
						const scrollableRect = scrollableDiv.current.getBoundingClientRect();
						const elementRect = child.getBoundingClientRect();
						if (forceToTop || elementRect.top < scrollableRect.top) {
							scrollableDiv.current.scrollTop += elementRect.top - scrollableRect.top;
						} else if (elementRect.bottom > scrollableRect.bottom) {
							scrollableDiv.current.scrollTop += elementRect.bottom - scrollableRect.bottom;
						}
					}
				},
				scrollToBottom: (): void => {
					if (scrollableDiv.current) {
						scrollableDiv.current.scrollTop = scrollableDiv.current.scrollHeight;
					}
				},
			}),
			[],
		);

		const handleScroll = (event: UIEvent<HTMLDivElement>) => {
			const sampleOffset = 10;
			let firstElement;
			if (scrollableDiv.current) {
				const scrollableRect = scrollableDiv.current.getBoundingClientRect();
				firstElement = document.elementFromPoint(
					scrollableRect.left + sampleOffset,
					scrollableRect.top + sampleOffset,
				);
			}
			if (onScroll && firstElement) {
				onScroll(firstElement, event);
			}
		};

		const style = maxHeight ? { maxHeight } : {};

		return (
			<div
				// eslint-disable-next-line @atlaskit/ui-styling-standard/no-classname-prop -- Ignored via go/DSP-18766
				className={`emoji-scrollable ${className}`}
				css={emojiScrollable}
				onScroll={handleScroll}
				ref={scrollableDiv}
				// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
				style={style}
			>
				{children}
			</div>
		);
	}),
);

export default Scrollable;
