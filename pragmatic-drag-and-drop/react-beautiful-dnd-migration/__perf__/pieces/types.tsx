// eslint-disable-next-line @atlaskit/platform/no-unsafe-react-apis -- React 19 migration compatibility
import type { DragDropContext, Draggable, Droppable } from 'react-beautiful-dnd';

export type RbdApi = {
	DragDropContext: typeof DragDropContext;
	Draggable: typeof Draggable;
	Droppable: typeof Droppable;
};
