import { useContext } from 'react';

import InteractionContext from '@atlaskit/interaction-context';

import type { UFOInteractionContextType } from './index';

export function useInteractionContext(): any {
	return useContext(InteractionContext) as UFOInteractionContextType | null;
}
