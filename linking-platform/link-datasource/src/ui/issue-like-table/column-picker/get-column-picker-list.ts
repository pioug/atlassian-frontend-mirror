const scrollContainerSelector = '[data-column-picker-list-id], [role="listbox"]';

export function getColumnPickerList(
	element: HTMLElement | null | undefined,
): { id: string; scrollContainer: HTMLElement } | undefined {
	const scrollContainer =
		element?.closest<HTMLElement>(scrollContainerSelector) ??
		element?.querySelector<HTMLElement>(scrollContainerSelector);
	return scrollContainer
		? { id: scrollContainer.dataset.columnPickerListId ?? scrollContainer.id, scrollContainer }
		: undefined;
}
