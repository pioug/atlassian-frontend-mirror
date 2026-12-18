import { type Context, createContext } from 'react';

import noop from '@atlaskit/ds-lib/noop';

import type { SkipLinkContextProps } from './types';

export const SkipLinksContext: Context<SkipLinkContextProps> = createContext<SkipLinkContextProps>({
	skipLinksData: [],
	registerSkipLink: noop,
	unregisterSkipLink: noop,
});
