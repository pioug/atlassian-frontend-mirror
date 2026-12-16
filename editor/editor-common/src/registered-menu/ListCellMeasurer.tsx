import React from 'react';
import type { ReactElement } from 'react';

import type {
	CellMeasurerCache,
	MeasuredCellParent,
} from 'react-virtualized/dist/commonjs/CellMeasurer';
import { CellMeasurer } from 'react-virtualized/dist/commonjs/CellMeasurer';

import { ReadOnlyCellMeasurer } from './ReadOnlyCellMeasurer';

type ListCellMeasurerProps = {
	cache: CellMeasurerCache;
	children: (args: {
		measure: () => void;
		registerChild: (element?: Element | null) => void;
	}) => ReactElement | null;
	columnIndex?: number;
	/** Measure without writing to the row first. The rows must have no inline height. */
	isReadOnly: boolean;
	/** Called after a read-only measurement changes the cache. `CellMeasurer` does not report one. */
	onMeasured?: () => void;
	parent: MeasuredCellParent;
	rowIndex: number;
};

/**
 * Measures a row with `ReadOnlyCellMeasurer` when `isReadOnly` is set, and with react-virtualized's
 * `CellMeasurer` otherwise.
 */
export const ListCellMeasurer = ({
	cache,
	children,
	columnIndex = 0,
	isReadOnly,
	onMeasured,
	parent,
	rowIndex,
}: ListCellMeasurerProps): ReactElement =>
	isReadOnly ? (
		<ReadOnlyCellMeasurer
			cache={cache}
			columnIndex={columnIndex}
			onMeasured={onMeasured}
			parent={parent}
			rowIndex={rowIndex}
		>
			{children}
		</ReadOnlyCellMeasurer>
	) : (
		<CellMeasurer cache={cache} columnIndex={columnIndex} parent={parent} rowIndex={rowIndex}>
			{children as React.ComponentProps<typeof CellMeasurer>['children']}
		</CellMeasurer>
	);
