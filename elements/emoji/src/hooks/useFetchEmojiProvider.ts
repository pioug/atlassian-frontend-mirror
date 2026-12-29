import { useEffect } from 'react';

import type { EmojiProvider } from '../api/EmojiResource';
import debug from '../util/logger';

export const useFetchEmojiProvider = (emojiProvider?: EmojiProvider): void => {
	useEffect(() => {
		if (!emojiProvider) {
			return;
		}
		// trigger emoji fetching
		const fetchEmojiProvider = async () => {
			try {
				await emojiProvider.fetchEmojiProvider();
			} catch (error) {
				debug('fetchEmojiProvider error catched from outside', error);
			}
		};
		if (emojiProvider.onlyFetchOnDemand) {
			const isFetchingOnDemand = emojiProvider.onlyFetchOnDemand();
			if (!isFetchingOnDemand) {
				fetchEmojiProvider();
			}
		} else {
			fetchEmojiProvider();
		}
	}, [emojiProvider]);
};
