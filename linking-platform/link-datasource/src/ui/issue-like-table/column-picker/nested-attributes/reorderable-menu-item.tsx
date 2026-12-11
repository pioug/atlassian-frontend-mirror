/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { useRef } from 'react';

import { cssMap, cx, jsx } from '@atlaskit/css';
import { DropIndicator } from '@atlaskit/pragmatic-drag-and-drop-react-drop-indicator/box';
import { Box } from '@atlaskit/primitives/compiled/box';
import type { OptionProps } from '@atlaskit/select/types';
import { token } from '@atlaskit/tokens';

import { ColumnMoveButton } from '../column-move-button';
import type { ColumnPickerOption } from '../types';
import { useSelectedColumnDrag } from '../use-selected-column-drag';
import { useUnselectedDropTarget } from '../use-unselected-drop-target';
import { MenuItem } from './menu-item';

const listItemStyles = cssMap({
	root: {
		'&:hover': {
			backgroundColor: token('color.background.neutral.hovered'),
		},
		'&:active': {
			backgroundColor: token('color.background.neutral.pressed'),
		},
	},
	dragging: {
		opacity: token('opacity.disabled'),
	},
});

const dragHandleStyles = cssMap({
	container: {
		position: 'relative',
	},
});

const SelectedMenuItem = ({
	children,
	...props
}: OptionProps<ColumnPickerOption, true>): JSX.Element => {
	const { ref, dragHandleRef, closestEdge, isDragging } = useSelectedColumnDrag(
		props.data.value as string,
		!props.selectProps.inputValue,
	);

	return (
		<Box
			ref={ref}
			data-column-move-row
			xcss={cx(
				dragHandleStyles.container,
				listItemStyles.root,
				isDragging && listItemStyles.dragging,
			)}
		>
			<MenuItem {...props} withDragHandle>
				{children}
			</MenuItem>
			<ColumnMoveButton
				dragHandleRef={dragHandleRef}
				columnKey={props.data.value as string}
				label={props.label}
				isSearching={Boolean(props.selectProps.inputValue)}
			/>
			{closestEdge && <DropIndicator edge={closestEdge} />}
		</Box>
	);
};

const UnselectedMenuItem = ({
	children,
	...props
}: OptionProps<ColumnPickerOption, true>): JSX.Element => {
	const ref = useRef<HTMLDivElement>(null);
	useUnselectedDropTarget(ref);

	return (
		<Box ref={ref} xcss={listItemStyles.root}>
			<MenuItem {...props}>{children}</MenuItem>
		</Box>
	);
};

export const ReorderableMenuItem = ({
	children,
	...props
}: OptionProps<ColumnPickerOption, true>): JSX.Element => {
	if (props.data.isNested) {
		return <MenuItem {...props}>{children}</MenuItem>;
	}
	if (!props.data.isSelectedGroup) {
		return <UnselectedMenuItem {...props}>{children}</UnselectedMenuItem>;
	}

	return <SelectedMenuItem {...props}>{children}</SelectedMenuItem>;
};
