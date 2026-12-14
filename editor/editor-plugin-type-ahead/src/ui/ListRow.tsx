import React, { useEffect, useRef, forwardRef } from 'react';
import type { ReactNode, MouseEventHandler } from 'react';

// eslint-disable-next-line @atlaskit/platform/no-unsafe-react-apis -- React 19 migration compatibility
import type { ListRowProps } from 'react-virtualized';

type Props = {
	children: ReactNode;
	measure: () => void;
	onMeasured?: () => void;
	onMouseMove: MouseEventHandler<HTMLDivElement>;
} & Pick<ListRowProps, 'index' | 'style' | 'isScrolling' | 'isVisible'>;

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
export const ListRow: React.ForwardRefExoticComponent<
	{
		children: ReactNode;
		measure: () => void;
		onMeasured?: () => void;
		onMouseMove: MouseEventHandler<HTMLDivElement>;
	} & Pick<ListRowProps, 'index' | 'isScrolling' | 'isVisible' | 'style'> &
		React.RefAttributes<HTMLDivElement>
> = forwardRef<HTMLDivElement, Props>(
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
			// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop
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
