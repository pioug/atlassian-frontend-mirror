import React, { useContext, useMemo } from 'react';

import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';

import type { EmojiProvider } from '../api/EmojiResource';
import type { GetAICreditStatus } from '../credit-check';
import { useFetchEmojiProvider } from '../hooks/useFetchEmojiProvider';
import { EmojiContext } from './EmojiContext';
import { EmojiContextProvider } from './EmojiContextProvider';

export interface EmojiCommonProviderProps {
	/**
	 * emojiProvider is an instance of a class that implements an EmojiProvider interface (e.g. instance of the EmojiResource)
	 */
	emojiProvider?: EmojiProvider;
	getAICreditStatus?: GetAICreditStatus;
}

/**
 * EmojiCommonProvider will provide emojiProvider to children,
 * which will be used to access Emoji Resource to find emoji, filter emoji, check if upload is supported, etc.
 *
 * Example usage:
 * const emojiResource = new EmojiResource(resourceConfig)
 * <EmojiCommonProvider emojiProvider={emojiResource} />
 */
export const EmojiCommonProvider = (
	props: React.PropsWithChildren<EmojiCommonProviderProps>,
): React.JSX.Element => {
	const emojiContextValue = useMemo(
		() =>
			props.emojiProvider
				? {
						emoji: {
							emojiProvider: props.emojiProvider,
							getAICreditStatus: props.getAICreditStatus,
						},
					}
				: undefined,
		[props.emojiProvider, props.getAICreditStatus],
	);

	const inheritedEmojiContextValue = useContext(EmojiContext);

	const reduceRerenders = isExperimentEnabled('platform_emoji_reduce_rerenders');
	useFetchEmojiProvider(reduceRerenders ? props.emojiProvider : undefined);

	if (reduceRerenders) {
		// Render the same components with and without an emojiProvider, so that children are not
		// unmounted and mounted again when the emojiProvider arrives. Without an emojiProvider of
		// its own, pass on the value of any provider above, as the fragment below does.
		return (
			<EmojiContext.Provider value={emojiContextValue ?? inheritedEmojiContextValue}>
				{props.children}
			</EmojiContext.Provider>
		);
	}

	if (!!emojiContextValue) {
		return (
			<EmojiContextProvider emojiContextValue={emojiContextValue}>
				{props.children}
			</EmojiContextProvider>
		);
	} else {
		return <>{props.children}</>;
	}
};
