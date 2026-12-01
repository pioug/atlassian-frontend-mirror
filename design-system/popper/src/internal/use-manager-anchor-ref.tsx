import { type MutableRefObject, useContext } from 'react';

import { AnchorRefContext } from './anchor-ref-context';

/**
 * Returns the ref object that an ancestor `<Manager>` fills with the
 * element of its `<Reference>`. The ref is empty when there is no
 * surrounding `<Manager>` / `<Reference>` pair.
 */
export function useManagerAnchorRef(): MutableRefObject<HTMLElement | null> {
	return useContext(AnchorRefContext);
}
