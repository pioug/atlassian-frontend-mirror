import { type MutableRefObject, useCallback, useState } from 'react';

type TAnchorState = {
	anchor: HTMLElement | null;
	anchorRef: MutableRefObject<HTMLElement | null>;
	setAnchor: (element: HTMLElement | null) => void;
};

/**
 * Returns the anchor that `<Manager>` publishes from `<Reference>` to
 * descendant `<Popper>` instances, in two forms:
 *
 * - `anchorRef` has the element as soon as it attaches, so a `<Popper>`
 *   that mounts in the same commit reads it in its layout effect.
 * - `anchor` is state, so a `<Popper>` renders again when the element
 *   changes.
 *
 * `anchorRef` and `setAnchor` are stable across renders.
 */
export function useAnchorState(): TAnchorState {
	const [anchor, setAnchorState] = useState<HTMLElement | null>(null);
	// A ref object held in state, not `useRef`. It is a context value, so it
	// must keep its identity. Product test suites that mock `useRef` get a new
	// object from it on every render.
	const [anchorRef] = useState<MutableRefObject<HTMLElement | null>>(() => ({ current: null }));
	const setAnchor = useCallback(
		(element: HTMLElement | null) => {
			anchorRef.current = element;
			setAnchorState(element);
		},
		[anchorRef],
	);
	return { anchor, anchorRef, setAnchor };
}
