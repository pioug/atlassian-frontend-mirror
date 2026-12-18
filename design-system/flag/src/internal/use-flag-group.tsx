import { useContext } from 'react';

import { FlagGroupContext, type FlagGroupAPI } from './flag-group-context';

export function useFlagGroup(): FlagGroupAPI {
	return useContext(FlagGroupContext);
}
