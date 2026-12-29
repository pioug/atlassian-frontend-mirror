import React, { createContext, useMemo, useState } from 'react';

import { isExperimentEnabled } from '@atlaskit/platform-feature-experiments/is-experiment-enabled';

import type { EmojiPickerListContextType } from '../components/common/internal-types';

export const EmojiPickerListContext: React.Context<EmojiPickerListContextType> =
	createContext<EmojiPickerListContextType>({
		currentEmojisFocus: { rowIndex: 0, columnIndex: 0 },
		setEmojisFocus: () => {},
	});

export interface EmojiPickerListContextProviderProps {
	initialEmojisFocus: {
		columnIndex: number;
		rowIndex: number;
	};
}

export const EmojiPickerListContextProvider = (
	props: React.PropsWithChildren<EmojiPickerListContextProviderProps>,
): React.JSX.Element => {
	const [currentEmojisFocus, setEmojisFocus] = useState(props.initialEmojisFocus);
	const memoisedValue = useMemo(
		() => ({ currentEmojisFocus, setEmojisFocus }),
		[currentEmojisFocus],
	);
	const value = isExperimentEnabled('platform_emoji_reduce_rerenders')
		? memoisedValue
		: { currentEmojisFocus, setEmojisFocus };
	return (
		<EmojiPickerListContext.Provider value={value}>
			{props.children}
		</EmojiPickerListContext.Provider>
	);
};
