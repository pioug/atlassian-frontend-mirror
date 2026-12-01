/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { useRef } from 'react';

import { cssMap, jsx } from '@atlaskit/css';
import DragHandleVerticalIcon from '@atlaskit/icon/core/drag-handle-vertical';
import { DropIndicator } from '@atlaskit/pragmatic-drag-and-drop-react-drop-indicator/box';
import { Box } from '@atlaskit/primitives/compiled/box';
import { CheckboxOption } from '@atlaskit/select/checkbox-option';
import type { OptionProps, OptionType } from '@atlaskit/select/types';
import { token } from '@atlaskit/tokens';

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

const SelectedMenuItem = ({ children, ...props }: OptionProps<OptionType, true>): JSX.Element => {
	const { ref, dragHandleRef, closestEdge, isDragging } = useSelectedColumnDrag(
		props.data.value as string,
		!props.selectProps.inputValue,
	);

	return (
		<Box ref={ref} xcss={dragHandleStyles.container}>
			<Box
				as="span"
				ref={dragHandleRef}
				xcss={dragHandleStyles.handle}
				testId="column-picker-drag-handle"
			>
				<DragHandleVerticalIcon label="" color={token('color.icon.subtle')} />
			</Box>
			<CheckboxOption
				css={[
					listItemStyles.root,
					listItemStyles.withDragHandle,
					isDragging && listItemStyles.dragging,
				]}
				{...props}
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
