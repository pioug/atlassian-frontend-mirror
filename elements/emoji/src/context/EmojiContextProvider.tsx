import React, { useMemo } from 'react';

import { useFetchEmojiProvider } from '../hooks/useFetchEmojiProvider';
import { EmojiContext, type EmojiContextType } from './EmojiContext';

type EmojiContextProviderType = {
	emojiContextValue: EmojiContextType;
};

export const EmojiContextProvider = ({
	children,
	emojiContextValue,
}: React.PropsWithChildren<EmojiContextProviderType>): React.JSX.Element => {
	const memoizedEmojiContextValue = useMemo(() => emojiContextValue, [emojiContextValue]);
	const emojiProvider = memoizedEmojiContextValue?.emoji.emojiProvider;

	useFetchEmojiProvider(emojiProvider);

	return (
		<EmojiContext.Provider value={memoizedEmojiContextValue}>{children}</EmojiContext.Provider>
	);
};
