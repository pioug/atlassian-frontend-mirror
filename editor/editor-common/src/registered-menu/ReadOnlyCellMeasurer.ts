import type { ReactElement } from 'react';
import { useCallback, useLayoutEffect, useRef } from 'react';

import type {
	CellMeasurerCache,
	MeasuredCellParent,
} from 'react-virtualized/dist/commonjs/CellMeasurer';

type ReadOnlyCellMeasurerProps = {
	cache: CellMeasurerCache;
	children: (args: {
		measure: () => void;
		registerChild: (element?: Element | null) => void;
	}) => ReactElement | null;
	columnIndex?: number;
	/** Called after a measurement changed or first filled the cache, so the list can refit itself. */
	onMeasured?: () => void;
	parent: MeasuredCellParent;
	rowIndex: number;
};

const measureElement = (node: Element | null): { height: number; width: number } => {
	const view = node?.ownerDocument?.defaultView;
	if (node && view && node instanceof view.HTMLElement) {
		return { height: Math.ceil(node.offsetHeight), width: Math.ceil(node.offsetWidth) };
	}
	return { height: 0, width: 0 };
};

/**
 * Like react-virtualized's `CellMeasurer`, but never writes to the row, and never reads it while the
 * commit that rendered it is still dirty.
 *
 * `CellMeasurer` sets `style.height = 'auto'` on the row, reads `offsetHeight`, then restores the
 * height. Each read follows a write, so every row forces its own layout. Here a row keeps the
 * cache's estimated height until a `ResizeObserver` reports it. The observer runs after layout, so
 * reading the row there forces nothing. A row measures from its own observer whenever the cache
 * has no entry for it, which covers both new rows and rows after the cache was cleared. A row that
 * calls `measure` from its own observer is measured again when its size changes.
 *
 * Without `ResizeObserver` it measures the row when it mounts, as `CellMeasurer` does.
 *
 * Only use it with a `fixedWidth` cache, and render the rows without an inline `height`. A row
 * with a fixed height would report that height back instead of its content's.
 */
export const ReadOnlyCellMeasurer = ({
	cache,
	children,
	columnIndex = 0,
	onMeasured,
	parent,
	rowIndex,
}: ReadOnlyCellMeasurerProps): ReactElement | null => {
	const childRef = useRef<Element | null>(null);

	const registerChild = useCallback((element?: Element | null) => {
		childRef.current = element ?? null;
	}, []);

	const measure = useCallback(() => {
		// An unmounted row has no size. Keep the old measurement instead of caching 0.
		if (!childRef.current) {
			return;
		}
		const { height, width } = measureElement(childRef.current);
		// A row that is detached or hidden reports 0. Caching it would hide the row's real height.
		if (height === 0) {
			return;
		}
		// Compare the height only. A `fixedWidth` cache always reports its default width, so comparing
		// the width would report a change on every measurement.
		const isChanged = height !== cache.getHeight(rowIndex, columnIndex);
		// A row that matches the estimate is cached too, so it is not observed again on every render.
		if (isChanged || !cache.has(rowIndex, columnIndex)) {
			cache.set(rowIndex, columnIndex, width, height);
			if (isChanged) {
				parent.recomputeGridSize?.({ columnIndex, rowIndex });
			}
			onMeasured?.();
		}
	}, [cache, columnIndex, onMeasured, parent, rowIndex]);

	// Measure a row the cache has not seen yet, as `CellMeasurer` does when it mounts and updates.
	// Deliberately has no dependency array: the list clears the cache when its rows change, and the
	// rows that re-render afterwards must be measured again with the same props. The check is a
	// cache lookup, and it measures only on a miss.
	useLayoutEffect(() => {
		const row = childRef.current;
		if (!row || cache.has(rowIndex, columnIndex)) {
			return;
		}
		if (typeof ResizeObserver === 'undefined') {
			// Nothing reports the row's size, so read it now.
			const { height, width } = measureElement(row);
			// A row that is detached or hidden reports 0. Leave it uncached to measure it later.
			if (height > 0) {
				cache.set(rowIndex, columnIndex, width, height);
				parent.invalidateCellSizeAfterRender?.({ columnIndex, rowIndex });
				onMeasured?.();
			}
			return;
		}
		// Reading now would force a layout, as the commit has just dirtied it. The observer's first
		// report comes after layout, so read the row there.
		const observer = new ResizeObserver(() => {
			measure();
		});
		observer.observe(row);
		return () => observer.disconnect();
	});

	return children({ measure, registerChild });
};
