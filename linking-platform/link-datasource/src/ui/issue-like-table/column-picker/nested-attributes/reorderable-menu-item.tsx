/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { useRef } from 'react';

import { cssMap, cx, jsx } from '@atlaskit/css';
import DragHandleVerticalIcon from '@atlaskit/icon/core/drag-handle-vertical';
import { DropIndicator } from '@atlaskit/pragmatic-drag-and-drop-react-drop-indicator/box';
import { Box } from '@atlaskit/primitives/compiled/box';
import type { OptionProps } from '@atlaskit/select/types';
import { token } from '@atlaskit/tokens';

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
	// Sits over the option's leading padding as a sibling, so clicking it doesn't toggle the option
	handle: {
		display: 'flex',
		position: 'absolute',
		alignItems: 'center',
		cursor: 'grab',
		insetBlockEnd: token('space.0'),
		insetBlockStart: token('space.0'),
		insetInlineStart: token('space.200'),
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
			xcss={cx(
				dragHandleStyles.container,
				listItemStyles.root,
				isDragging && listItemStyles.dragging,
			)}
		>
			<MenuItem {...props} withDragHandle>
				{children}
			</MenuItem>
			<Box
				as="span"
				ref={dragHandleRef}
				xcss={dragHandleStyles.handle}
				testId="column-picker-drag-handle"
			>
				<DragHandleVerticalIcon label="" color={token('color.icon.subtle')} />
			</Box>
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
