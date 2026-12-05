import { type Context, createContext, useContext, useSyncExternalStore } from 'react';

import type { ConnectAuthPromptStore } from './store';
import type { ConnectAuthPrompt } from './types';

export const ConnectAuthPromptContext: Context<ConnectAuthPromptStore | null> =
	createContext<ConnectAuthPromptStore | null>(null);

export const useBeginConnectAuthPrompt = (): ConnectAuthPromptStore['begin'] | undefined =>
	useContext(ConnectAuthPromptContext)?.begin;

const getEmptySnapshot = () => null;
const subscribeToEmptyStore = () => () => undefined;

export const useConnectAuthPromptState = (): ConnectAuthPrompt | null => {
	const store = useContext(ConnectAuthPromptContext);
	return useSyncExternalStore(
		store?.subscribe ?? subscribeToEmptyStore,
		store?.getSnapshot ?? getEmptySnapshot,
		getEmptySnapshot,
	);
};
