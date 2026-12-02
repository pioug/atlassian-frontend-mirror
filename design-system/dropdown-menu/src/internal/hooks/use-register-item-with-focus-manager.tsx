// eslint-disable-next-line sort-imports
import { useContext, useEffect, useRef, type MutableRefObject, type RefObject } from 'react';

import { type FocusableElementRef } from '../../types';
import { FocusManagerContext } from '../components/focus-manager-context';

type GetRef<R> = R extends { current: infer T } ? T : R extends (i: infer T) => void ? T : never;

// This function is called whenever a MenuItem mounts.
// The refs stored in the context are used to programmatically
// control focus on a user navigates using the keyboard.
function useRegisterItemWithFocusManager(
	registeredTriggerRef: RefObject<HTMLElement | null> | null = null,
): MutableRefObject<HTMLAnchorElement | HTMLButtonElement | null> {
	const { registerRef } = useContext(FocusManagerContext);
	const itemRef = useRef<GetRef<FocusableElementRef>>(null);

	useEffect(() => {
		// A DropdownMenu registers the element that received its trigger ref itself.
		if (registeredTriggerRef?.current && registeredTriggerRef.current === itemRef.current) {
			return;
		}
		registerRef(itemRef);
	}, [registerRef, registeredTriggerRef]);

	return itemRef;
}

export default useRegisterItemWithFocusManager;
