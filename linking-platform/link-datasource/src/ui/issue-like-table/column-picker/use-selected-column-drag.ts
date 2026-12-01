import { type RefObject, useEffect, useRef, useState } from 'react';

import { attachClosestEdge } from '@atlaskit/pragmatic-drag-and-drop-hitbox/closest-edge/attach-closest-edge';
import { extractClosestEdge } from '@atlaskit/pragmatic-drag-and-drop-hitbox/closest-edge/extract-closest-edge';
import type { Edge } from '@atlaskit/pragmatic-drag-and-drop-hitbox/types';
import {
	draggable,
	dropTargetForElements,
} from '@atlaskit/pragmatic-drag-and-drop/adapter/element-adapter';
import { combine } from '@atlaskit/pragmatic-drag-and-drop/utils/combine';

import { useColumnPickerInstanceId } from './column-picker-instance';
import {
	COLUMN_PICKER_DRAG_TYPE,
	type ColumnPickerDropZone,
	isColumnPickerDragDataFor,
} from './drag-data';

const SELECTED_ZONE: ColumnPickerDropZone = 'selected';

const stopPropagation = (event: Event) => event.stopPropagation();

export const useSelectedColumnDrag = (
	value: string,
	canDrag: boolean,
): {
	closestEdge: Edge | null;
	dragHandleRef: RefObject<HTMLSpanElement>;
	isDragging: boolean;
	ref: RefObject<HTMLDivElement>;
} => {
	const ref = useRef<HTMLDivElement>(null);
	const dragHandleRef = useRef<HTMLSpanElement>(null);
	const [closestEdge, setClosestEdge] = useState<Edge | null>(null);
	const [isDragging, setIsDragging] = useState(false);
	const pickerId = useColumnPickerInstanceId();

	useEffect(() => {
		const element = ref.current;
		const dragHandle = dragHandleRef.current;
		if (!element || !dragHandle || !pickerId) {
			return;
		}

		// react-select prevents default on menu mousedown, which would stop the native drag from starting
		dragHandle.addEventListener('mousedown', stopPropagation);

		return combine(
			() => dragHandle.removeEventListener('mousedown', stopPropagation),
			draggable({
				element,
				dragHandle,
				canDrag: () => canDrag,
				getInitialData: () => ({ type: COLUMN_PICKER_DRAG_TYPE, value, pickerId }),
				onDragStart: () => setIsDragging(true),
				onDrop: () => setIsDragging(false),
			}),
			dropTargetForElements({
				element,
				canDrop: ({ source }) => isColumnPickerDragDataFor(source.data, pickerId),
				getData: ({ input, element }) =>
					attachClosestEdge(
						{ type: COLUMN_PICKER_DRAG_TYPE, zone: SELECTED_ZONE, value, pickerId },
						{ input, element, allowedEdges: ['top', 'bottom'] },
					),
				onDrag: ({ self, source }) =>
					setClosestEdge(source.data.value === value ? null : extractClosestEdge(self.data)),
				onDragLeave: () => setClosestEdge(null),
				onDrop: () => setClosestEdge(null),
			}),
		);
	}, [value, canDrag, pickerId]);
	return { ref, dragHandleRef, closestEdge, isDragging };
};
