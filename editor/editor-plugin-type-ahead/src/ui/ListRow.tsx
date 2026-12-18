import React, { useEffect, useRef, forwardRef } from 'react';
import type { CSSProperties, ReactNode, MouseEventHandler } from 'react';

type Props = {
	children: ReactNode;
	index: number;
	isScrolling: boolean;
	isVisible: boolean;
	measure: () => void;
	onMeasured?: () => void;
	onMouseMove: MouseEventHandler<HTMLDivElement>;
	style: CSSProperties;
};

/**
 *
 * @param root0
 * @param root0.children
 * @param root0.registerChild
 * @param root0.measure
 * @param root0.index
 * @param root0.style
 * @param root0.isVisible
 * @param root0.isScrolling
 * @param root0.onMouseMove
 * @example
 */
// The `CellMeasurer` component from react-virtualized expects that his children is a `forwardRef` component.
export const ListRow: React.ForwardRefExoticComponent<Props & React.RefAttributes<HTMLDivElement>> =
	forwardRef<HTMLDivElement, Props>(
		({ children, measure, onMeasured, index, style, isVisible, isScrolling, onMouseMove }, ref) => {
			const childElementRef = useRef<HTMLDivElement | null>(null);

			useEffect(() => {
				// Do not measure if the row is not visible or is scrolling for performance reasons.
				if (!childElementRef.current || !isVisible || isScrolling) {
					return;
				}

				const observer = new ResizeObserver(() => {
					measure();
					onMeasured?.();
				});
				observer.observe(childElementRef.current);

				return () => observer.disconnect();
			}, [isScrolling, isVisible, measure, onMeasured]);

			return (
				<div ref={ref} style={style} data-index={index}>
					<div
						ref={childElementRef}
						data-testid={`list-item-height-observed-${index}`}
						onMouseMove={onMouseMove}
					>
						{children}
					</div>
				</div>
			);
		},
	);
