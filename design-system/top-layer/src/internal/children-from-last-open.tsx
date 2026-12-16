import { type ReactNode, useState } from 'react';

type TChildrenFromLastOpenProps = {
	isOpen: boolean;
	children: ReactNode;
};

/**
 * Renders `children` while `isOpen` is `true`. After that, it renders the `children` from the last
 * render with `isOpen={true}`.
 *
 * `Dialog` and `Popover` keep a layer mounted for its exit, and `isOpen` is `false` for that time.
 * They put their `children` in this, so the content stays as it was while the layer closes. The
 * natural consumer code (close and reset in one update) then shows no reset in a closing layer.
 *
 * It keeps props, not subscriptions: content that reads a store or a context itself still renders
 * a change.
 */
export function ChildrenFromLastOpen({ isOpen, children }: TChildrenFromLastOpenProps): ReactNode {
	// State, not a ref: a ref would keep `children` from a render that React throws away.
	// In an object, so React never calls `children` if a consumer passes a function by mistake.
	const [lastOpen, setLastOpen] = useState({ children });

	if (!isOpen) {
		return lastOpen.children;
	}

	if (!Object.is(lastOpen.children, children)) {
		// A state update in render: React calls this function again before it renders
		// `children`, so the content does not render twice.
		setLastOpen({ children });
	}

	return children;
}
