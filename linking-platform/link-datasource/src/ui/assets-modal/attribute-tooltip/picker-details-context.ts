import { createContext, type Context, type Dispatch, type SetStateAction } from 'react';

type PickerDetailsState = {
	openId: string | null;
	panelContainer: HTMLDivElement | null;
	setOpenId: Dispatch<SetStateAction<string | null>>;
};

export const PickerDetailsContext: Context<PickerDetailsState | null> =
	createContext<PickerDetailsState | null>(null);
