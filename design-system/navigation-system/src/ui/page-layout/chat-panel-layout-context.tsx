import { createContext, type Context, type RefObject } from 'react';

import type { LayoutAreaMode } from './layout-area-sizing-context';

export type ChatPanelLayout = {
	mode: LayoutAreaMode | 'responsive' | 'exiting';
	phase?: 'entering' | 'exiting';
	managedWidth?: number;
	exitWidth?: string;
};

type ChatPanelLayoutOwner = {
	rootRef: RefObject<HTMLDivElement>;
	setLayout: (layout: ChatPanelLayout) => void;
	/**
	 * Clears the layout only while it is still the published one. An exiting ChatPanel can
	 * unmount after its replacement has reported, and must not remove the replacement's layout.
	 */
	clearLayout: (layout: ChatPanelLayout) => void;
};

/**
 * The chat panel's current motion phase, while it enters or exits. TopNavEnd reads it to measure
 * the hidden action's width when the phase starts, which is after a user action and never during
 * page load or hydration.
 */
export const ChatPhaseContext: Context<ChatPanelLayout['phase']> =
	createContext<ChatPanelLayout['phase']>(undefined);

// Root owns the grid. ChatPanel reports its layout independently of its DOM parent.
export const ChatPanelLayoutContext: Context<ChatPanelLayoutOwner | null> =
	createContext<ChatPanelLayoutOwner | null>(null);
