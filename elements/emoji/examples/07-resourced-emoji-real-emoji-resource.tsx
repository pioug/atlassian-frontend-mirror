import React, { memo, useEffect, useState } from 'react';

import { IntlProvider } from 'react-intl';

import { getEmojiConfig } from '../example-helpers/get-emoji-config';
import { getRealEmojiProvider } from '../example-helpers/get-real-emoji-provider';
import { ResourcedEmojiControl } from '../example-helpers/resourced-emoji-control';
import { ResourcedEmoji } from '../src/element';
import type { EmojiProvider, OnEmojiProviderChange } from '../src/resource';
import type { EmojiDescription, EmojiSearchResult } from '../src/types';
import { customCategory } from '../src/util/constants';
import { toEmojiId } from '../src/util/to-emoji-id';

const customFilter = (emoji: EmojiDescription) => emoji.category === customCategory;

interface FilteredProps {
	emojiProvider: Promise<EmojiProvider>;
	fitToHeight?: number;
}

interface FilteredState {
	emojis: EmojiDescription[];
	unfilteredEmojis: EmojiDescription[];
}

const ResourcedFilteredEmojiList = memo(function ResourcedFilteredEmojiList({
	emojiProvider,
	fitToHeight,
}: FilteredProps) {
	const [state, setState] = useState<FilteredState>({
		unfilteredEmojis: [],
		emojis: [],
	});

	const [onProviderChange] = useState<OnEmojiProviderChange>(() => ({
		result: (result: EmojiSearchResult) => {
			setState({
				unfilteredEmojis: result.emojis,
				emojis: result.emojis.filter(customFilter),
			});
		},
	}));

	// Subscribes on mount and whenever the provider changes; the cleanup unsubscribes from the
	// previous provider first, in the order the class lifecycle methods did.
	useEffect(() => {
		if (emojiProvider) {
			emojiProvider.then((provider: EmojiProvider) => {
				provider.subscribe(onProviderChange);
				provider.filter('');
			});
		}

		return () => {
			if (emojiProvider) {
				emojiProvider.then((provider) => {
					provider.unsubscribe(onProviderChange);
				});
			}
		};
	}, [emojiProvider, onProviderChange]);

	const { emojis } = state;

	return (
		// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
		<p style={{ padding: '10px', lineHeight: '24px' }}>
			{emojis.map((emoji) => (
				<ResourcedEmoji
					key={emoji.id || `${emoji.shortName}-${emoji.category}`}
					emojiProvider={emojiProvider}
					emojiId={toEmojiId(emoji)}
					fitToHeight={fitToHeight}
					showTooltip={true}
				/>
			))}
		</p>
	);
});

export default function Example(): React.JSX.Element {
	const emojiProvider = getRealEmojiProvider();
	const emojiList = <ResourcedFilteredEmojiList emojiProvider={emojiProvider} />;
	return (
		<IntlProvider locale="en">
			<ResourcedEmojiControl
				emojiConfig={getEmojiConfig()}
				customEmojiProvider={emojiProvider}
				children={emojiList}
			/>
		</IntlProvider>
	);
}
