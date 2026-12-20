import { useSyncExternalStoreWithSelector } from 'use-sync-external-store/shim/with-selector';

import { useSmartLinkContext } from '@atlaskit/link-provider/use-smart-link-context';
import type { CardState } from '@atlaskit/linking-common/store';

const PENDING_STATE = {
	status: 'pending',
};

export function useSmartCardState(url: string): CardState {
	const { store } = useSmartLinkContext();

	const cardState = useSyncExternalStoreWithSelector(
		store.subscribe,
		store.getState,
		store.getState,
		(state) => state[url],
	);

	// @ts-expect-error - TS2322 - Type is not assignable.
	return cardState ?? PENDING_STATE;
}
