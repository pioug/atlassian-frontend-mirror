import { type Context, createContext, type RefObject } from 'react';

/**
 * Holds the ref of the element that a legacy DropdownMenu registers as its trigger, so the
 * item that receives it can skip registering itself a second time.
 */
export const DropdownTriggerRefContext: Context<RefObject<HTMLElement | null> | null> =
	createContext<RefObject<HTMLElement | null> | null>(null);
