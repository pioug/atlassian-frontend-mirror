import React, { createContext, type MutableRefObject } from 'react';

/**
 * Module-private context that gives `<Popper>` the anchor of its `<Manager>`
 * as a ref object. `<Reference>` fills the ref when its element attaches, so
 * the top-layer adapter can read the anchor in a layout effect of the commit
 * that mounts it. Every top-layer `Popover` gets its anchor this way.
 *
 * `AnchorContext` has the same element as state, one commit later. With no
 * `<Manager>`, the default ref stays empty.
 */
export const AnchorRefContext: React.Context<MutableRefObject<HTMLElement | null>> = createContext<
	MutableRefObject<HTMLElement | null>
>({ current: null });
