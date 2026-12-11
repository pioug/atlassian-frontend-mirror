import { type Context, createContext, useContext } from 'react';

export type Anchor = { button: HTMLButtonElement; key: string; label: string };
export type MenuControls = {
	activeKey?: string;
	enabled: boolean;
	toggle: (anchor: Anchor) => void;
};

type PickerInstance = { id: symbol; moveMenu: MenuControls };

/**
 * Identifies the picker instance that owns a drag source or drop target. Drag monitors are global,
 * so without it another mounted picker sharing column keys would also handle the drop.
 */
export const ColumnPickerInstanceContext: Context<PickerInstance | null> =
	createContext<PickerInstance | null>(null);

export const useColumnPickerInstanceId = (): symbol | null =>
	useContext(ColumnPickerInstanceContext)?.id ?? null;
