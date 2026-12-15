import React, { useCallback, useLayoutEffect, useMemo, useReducer, useRef, useState } from 'react';

import { type Actions, type State, type StorePropInput, type Store } from '../types';

/**
 * Props type for the ReactionConsumer component
 */
export type ReactioConsumerProps<PropsFromState, PropsFromActions> = {
	/**
	 * Component to render
	 */
	children: (props: PropsFromState & PropsFromActions) => React.ReactNode;
	/**
	 * Specify which actions the child component might need to dispatch from its props
	 */
	mapActionsToProps?: (actions: Actions) => PropsFromActions;
	/**
	 * Return a plain object containing the data that the connected component needs
	 */
	mapStateToProps?: (state: State) => PropsFromState;
	/**
	 * Reference to the store.
	 * @remarks
	 * This was initially implemented with a sync and Async versions and will be replaced with just a sync Store in a future release (Please use only the sync version)
	 */
	store: StorePropInput;
};

/**
 * State type for the ReactionConsumer component
 */
export type ReactionConsumerState = { store?: Store };

/**
 * A custom mapper component that takes the store instance and mapper functions "mapStateToProps" and "mapActionsToProps" to return the renderProps pattern as a child component
 * @deprecated please avoid using this component as it will be removed in a future release
 */
export function ReactionConsumer<PropsFromState, PropsFromActions>({
	children,
	mapActionsToProps,
	mapStateToProps,
	store: storeInput,
}: ReactioConsumerProps<PropsFromState, PropsFromActions>): React.ReactNode {
	const [store, setStore] = useState<Store | undefined>(undefined);
	// Bumped on every store change so the children are rendered again, as `forceUpdate` did.
	const [changeCount, handleStoreChange] = useReducer((count: number) => count + 1, 0);

	const previousActions = useRef<Actions | undefined>(undefined);
	const propsFromActions = useRef<PropsFromActions | undefined>(undefined);

	const handleOnChange = useCallback(() => {
		handleStoreChange();
	}, []);

	// Only the store given on mount is resolved and subscribed to, and the listener is removed from
	// whichever store had resolved by the time of unmount.
	const initialStoreInput = useRef(storeInput);
	const resolvedStore = useRef<Store | undefined>(undefined);
	// A layout effect, so it runs in the mount commit as `componentDidMount` did.
	useLayoutEffect(() => {
		Promise.resolve(initialStoreInput.current).then((resolved) => {
			resolvedStore.current = resolved;
			setStore(resolved);
			resolved.onChange(handleOnChange);
		});

		return () => {
			if (resolvedStore.current) {
				resolvedStore.current.removeOnChangeListener(handleOnChange);
			}
		};
	}, [handleOnChange]);

	// The class was a `PureComponent`: children were only called again when a prop, the resolved
	// store, or the store's contents changed. `storeInput` and `changeCount` are dependencies for
	// that reason, not because the callback reads them.
	return useMemo(() => {
		if (!store) {
			return null;
		}

		// Object containing the data that the connected component needs. Mapped before the actions,
		// as the class did.
		const propsFromState = mapStateToProps ? mapStateToProps(store.getState()) : undefined;

		// Get the actions the child component might need to dispatch from its props
		if (mapActionsToProps) {
			if (
				!previousActions.current ||
				!propsFromActions.current ||
				previousActions.current !== store
			) {
				propsFromActions.current = mapActionsToProps(store);
			}
		}
		previousActions.current = store;

		return children(Object.assign({}, propsFromState, propsFromActions.current));
	}, [children, mapActionsToProps, mapStateToProps, store, storeInput, changeCount]);
}
