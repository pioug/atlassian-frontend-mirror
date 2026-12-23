import type { RefObject } from 'react';

import type { ListRef } from './VirtualList';

// this function is being exported so it can be mocked in unit tests
export const scrollToRow = (
	listRef: RefObject<Pick<ListRef, 'scrollToRow'>>,
	index?: number,
): void => {
	listRef.current?.scrollToRow(index);
};
