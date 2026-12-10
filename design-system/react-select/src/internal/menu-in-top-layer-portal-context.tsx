import { type Context, createContext } from 'react';

/**
 * `true` inside `MenuPortalTopLayer`. There the popover is at least the
 * control's width, and the default `Menu` keeps its own content from widening
 * it. Menus rendered elsewhere (inline, or inside `PopupSelect`) still size
 * their container. Internal: not exported from the package.
 */
export const MenuInTopLayerPortalContext: Context<boolean> = createContext<boolean>(false);
