import type { CollabEvents } from '@atlaskit/editor-common/collab';

import type { Provider } from '../provider';

export function nextProviderEvent<K extends keyof CollabEvents>(
	provider: Provider,
	event: K,
): Promise<CollabEvents[K]> {
	return new Promise((resolve) => {
		const listener = (payload: CollabEvents[K]) => {
			provider.off(event, listener);
			resolve(payload);
		};
		provider.on(event, listener);
	});
}
