import { createContext, type Context, type MutableRefObject } from 'react';

import { type SmartLinkStatus } from '../../constants';
import {
	type FlexibleCardProps,
	type InternalFlexibleUiOptions,
} from '../../view/FlexibleCard/types';
import { type FlexibleUiDataContext } from './types';

export type FlexibleCardContextType = {
	/** The card's root element. Typed to hold `null` so it compiles with React 18 and React 19 ref types. */
	containerRef?: MutableRefObject<HTMLDivElement | null>;
	data?: FlexibleUiDataContext;
	navigation?: FlexibleCardProps['navigation'];
	status?: SmartLinkStatus;
	ui?: InternalFlexibleUiOptions;
};

/**
 * This provides the data that will be used by Smart Links Flexible UI to populate it's
 * underlying elements.
 */
export const FlexibleCardContext: Context<FlexibleCardContextType | undefined> = createContext<
	FlexibleCardContextType | undefined
>(undefined);
