import React from 'react';

// Allowing existing usage of non Pragmatic drag and drop solution
import { Draggable } from '@atlaskit/pragmatic-drag-and-drop-react-beautiful-dnd-migration/draggable';

import withDimensions, { type State, type WithDimensionsProps } from '../../hoc/with-dimensions';
import { RankableTableBodyRow } from '../../styled/rankable/table-row';
import { type HeadType, type RowType } from '../../types';
import TableCell from './table-cell';

interface RankableTableRowProps extends WithDimensionsProps {
	head?: HeadType;
	isFixedSize: boolean;
	row: RowType;
	rowIndex: number;
	isRankingDisabled: boolean;
	isHighlighted?: boolean;
	testId?: string;
}

// eslint-disable-next-line @repo/internal/react/no-class-components
class RankableTableRow extends React.Component<RankableTableRowProps> {
	innerRef = (innerRefFn: Function) => (ref: HTMLTableRowElement) => {
		innerRefFn(ref);
		if (typeof this.props.innerRef === 'function') {
			this.props.innerRef(ref);
		}
	};

	render() {
		const {
			row,
			head,
			isFixedSize,
			isRanking,
			refWidth,
			rowIndex,
			isRankingDisabled,
			isHighlighted,
			testId,
		} = this.props;
		const {
			cells,
			testId: rowTestId,
			key,
			isHighlighted: isRowHighlighted,
			// TODO: Remove `rest` props and use only what is explicitly in the API.
			...restRowProps
		} = row;

		if (typeof key !== 'string' && !isRankingDisabled) {
			throw new Error(
				'dynamic-table: ranking is not possible because table row does not have a key. Add the key to the row or disable ranking.',
			);
		}

		return (
			<Draggable
				draggableId={key || rowIndex.toString()}
				index={rowIndex}
				isDragDisabled={isRankingDisabled}
			>
				{(provided, snapshot) => {
					const dragStyle = provided.draggableProps.style;
					return (
						<RankableTableBodyRow
							{...restRowProps}
							{...provided.dragHandleProps}
							{...provided.draggableProps}
							/**
							 * `provided.dragHandleProps` provides `role="button"` which we don't want to apply to table rows.
							 *
							 * Providing `role="button"` is the RBD 13 behavior which the migration layer emulates.
							 * Previously we used RBD 12 which did not provide a role to the drag handle.
							 */
							role={undefined}
							// It is necessary to prevent the passing of aria-labelledby
							aria-labelledby={undefined}
							aria-describedby={provided.dragHandleProps?.['aria-describedby']}
							ref={this.innerRef(provided.innerRef)}
							style={{
								boxSizing: dragStyle && 'boxSizing' in dragStyle ? dragStyle.boxSizing : undefined,
								height: dragStyle && 'height' in dragStyle ? dragStyle.height : undefined,
								left: dragStyle && 'left' in dragStyle ? dragStyle.left : undefined,
								opacity: dragStyle && 'opacity' in dragStyle ? dragStyle.opacity : undefined,
								pointerEvents:
									dragStyle && 'pointerEvents' in dragStyle ? dragStyle.pointerEvents : undefined,
								position: dragStyle && 'position' in dragStyle ? dragStyle.position : undefined,
								top: dragStyle && 'top' in dragStyle ? dragStyle.top : undefined,
								transform: dragStyle?.transform,
								transition: dragStyle?.transition,
								width: isRanking
									? refWidth
									: dragStyle && 'width' in dragStyle
										? dragStyle.width
										: undefined,
								zIndex: dragStyle && 'zIndex' in dragStyle ? dragStyle.zIndex : undefined,
							}}
							isHighlighted={isHighlighted || isRowHighlighted}
							isRanking={isRanking}
							isRankingItem={snapshot.isDragging}
							testId={rowTestId || (testId && `${testId}--rankable--table--body--row`)}
						>
							{cells.map((cell, cellIndex) => {
								const headCell = (head || { cells: [] }).cells[cellIndex];
								return (
									<TableCell
										head={headCell}
										cell={cell}
										isRanking={isRanking}
										key={cell.key || cellIndex}
										isFixedSize={isFixedSize}
										testId={testId}
									/>
								);
							})}
						</RankableTableBodyRow>
					);
				}}
			</Draggable>
		);
	}
}

// eslint-disable-next-line import/no-anonymous-default-export
const _default_1: React.ComponentClass<
	Omit<RankableTableRowProps, 'refWidth' | 'refHeight' | 'innerRef'>,
	State
> = withDimensions<RankableTableRowProps>(RankableTableRow);
export default _default_1;
