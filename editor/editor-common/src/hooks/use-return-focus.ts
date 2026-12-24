import { useCallback, useRef } from 'react';

import type { EditorView } from '@atlaskit/editor-prosemirror/view';

/** Lets a dismissing surface choose its focus target before it unmounts. */
export function useReturnFocus({ fallback }: { fallback: EditorView }): {
	hasFocusTarget: () => boolean;
	restoreFocus: () => boolean;
	returnFocusTo: (target?: HTMLElement) => boolean;
} {
	const targetRef = useRef<HTMLElement>();

	const returnFocusTo = useCallback((target?: HTMLElement) => {
		targetRef.current = target;
		return Boolean(target);
	}, []);

	const hasFocusTarget = useCallback(() => Boolean(targetRef.current), []);

	// Reports whether focus reached the requested target.
	const restoreFocus = useCallback(() => {
		const target = targetRef.current;
		targetRef.current = undefined;
		if (fallback.isDestroyed) {
			return false;
		}
		if (target?.isConnected) {
			target.focus({ preventScroll: true });
			if (target.matches(':focus')) {
				return true;
			}
		}
		fallback.focus();
		return false;
	}, [fallback]);

	return { hasFocusTarget, restoreFocus, returnFocusTo };
}
