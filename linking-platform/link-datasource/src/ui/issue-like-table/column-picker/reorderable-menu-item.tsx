/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { useContext, useRef } from 'react';

import { cssMap, jsx } from '@atlaskit/css';
import { DropIndicator } from '@atlaskit/pragmatic-drag-and-drop-react-drop-indicator/box';
import { Box } from '@atlaskit/primitives/compiled/box';
import { CheckboxOption } from '@atlaskit/select/checkbox-option';
import type { OptionProps, OptionType } from '@atlaskit/select/types';
import { token } from '@atlaskit/tokens';

import { ColumnMoveButton } from './column-move-button';
import { ColumnPickerInstanceContext } from './column-picker-instance';
import { useSelectedColumnDrag } from './use-selected-column-drag';
import { useUnselectedDropTarget } from './use-unselected-drop-target';

const listItemStyles = cssMap({
	root: {
		'&:hover': {
			backgroundColor: token('color.background.neutral.hovered'),
		},
		'&:active': {
			backgroundColor: token('color.background.neutral.pressed'),
		},
	},
	withDragHandle: {
		paddingInlineStart: token('space.500'),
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

const SelectedMenuItem = ({ children, ...props }: OptionProps<OptionType, true>): JSX.Element => {
	const moveMenuEnabled = useContext(ColumnPickerInstanceContext)?.moveMenu.enabled;
	const { ref, dragHandleRef, closestEdge, isDragging } = useSelectedColumnDrag(
		props.data.value as string,
		!props.selectProps.inputValue,
	);

	return (
		<Box ref={ref} data-column-move-row xcss={dragHandleStyles.container}>
			<ColumnMoveButton
				dragHandleRef={dragHandleRef}
				columnKey={props.data.value as string}
				label={props.label}
				isSearching={Boolean(props.selectProps.inputValue)}
			/>
			<CheckboxOption
				css={[
					listItemStyles.root,
					listItemStyles.withDragHandle,
					isDragging && listItemStyles.dragging,
				]}
				{...props}
				innerProps={{
					...props.innerProps,
					'aria-keyshortcuts':
						moveMenuEnabled && !props.selectProps.inputValue ? 'Shift+F10' : undefined,
				}}
			>
				{children}
			</CheckboxOption>
			{closestEdge && <DropIndicator edge={closestEdge} />}
		</Box>
	);
};

const UnselectedMenuItem = ({ children, ...props }: OptionProps<OptionType, true>): JSX.Element => {
	const ref = useRef<HTMLDivElement>(null);
	useUnselectedDropTarget(ref);

	return (
		<Box ref={ref}>
			<CheckboxOption css={listItemStyles.root} {...props}>
				{children}
			</CheckboxOption>
		</Box>
	);
};

export const ReorderableMenuItem = ({
	children,
	...props
}: OptionProps<OptionType, true>): JSX.Element => {
	if (!props.isSelected) {
		return <UnselectedMenuItem {...props}>{children}</UnselectedMenuItem>;
	}

	return <SelectedMenuItem {...props}>{children}</SelectedMenuItem>;
};
