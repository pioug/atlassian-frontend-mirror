import { type Action, type FocusableElement } from '../../types';

const actionMap: { [key: string]: Action } = {
	ArrowDown: 'next',
	ArrowUp: 'prev',
	Home: 'first',
	End: 'last',
};

/**
 * currentFocusedIdx + 1 will not work if the next focusable element
 * is disabled. So, we need to iterate through the following menu items
 * to find one that isn't disabled. If all following elements are disabled,
 * return undefined.
 */
const getNextFocusableElement = (refs: FocusableElement[], currentFocusedIdx: number) => {
	while (currentFocusedIdx + 1 < refs.length) {
		// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
		const isDisabled = refs[currentFocusedIdx + 1].getAttribute('disabled') !== null;

		if (!isDisabled) {
			return refs[currentFocusedIdx + 1];
		}
		currentFocusedIdx++;
	}

	return;
};

/**
 * currentFocusedIdx - 1 will not work if the prev focusable element
 * is disabled. So, we need to iterate through the previous menu items
 * to find one that isn't disabled. If all previous elements are disabled,
 * return undefined.
 */
const getPrevFocusableElement = (refs: FocusableElement[], currentFocusedIdx: number) => {
	while (currentFocusedIdx > 0) {
		// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
		const isDisabled = refs[currentFocusedIdx - 1].getAttribute('disabled') !== null;

		if (!isDisabled) {
			return refs[currentFocusedIdx - 1];
		}
		currentFocusedIdx--;
	}

	return;
};

export default function handleFocus(refs: Array<FocusableElement>) {
	return (e: KeyboardEvent): void => {
		const currentFocusedIdx = refs.findIndex((el: HTMLButtonElement | HTMLAnchorElement) =>
			document.activeElement?.isSameNode(el),
		);

		const action = actionMap[e.key];

		switch (action) {
			case 'next':
				if (currentFocusedIdx < refs.length - 1) {
					e.preventDefault();
					const nextFocusableElement = getNextFocusableElement(refs, currentFocusedIdx);

					nextFocusableElement?.focus();
				}
				break;

			case 'prev':
				if (currentFocusedIdx > 0) {
					e.preventDefault();
					const prevFocusableElement = getPrevFocusableElement(refs, currentFocusedIdx);

					prevFocusableElement?.focus();
				}
				break;

			case 'first':
				e.preventDefault();
				// Search for first non-disabled element if first element is disabled
				const nextFocusableElement = getNextFocusableElement(refs, -1);
				nextFocusableElement?.focus();
				break;

			case 'last':
				e.preventDefault();
				// Search for last non-disabled element if last element is disabled
				const prevFocusableElement = getPrevFocusableElement(refs, refs.length);
				prevFocusableElement?.focus();
				break;

			default:
				return;
		}
	};
}
