import React, { memo, useCallback, useEffect, useRef, useState } from 'react';

import Heading from '@atlaskit/heading/heading';
import { Pressable } from '@atlaskit/primitives/compiled/pressable';
import { Text } from '@atlaskit/primitives/compiled/text';

import { ResourcedEmoji } from '../src/element';
import type { EmojiProvider } from '../src/resource';
import type { EmojiDescription } from '../src/types';
import { localStoragePrefix } from '../src/util/constants';

export interface EmojiUsageProps {
	emojiList: Array<EmojiDescription>;
	emojiProvider: EmojiProvider;
	emojiQueue: Array<string>;
}

const EmojiUsageList = (props: React.PropsWithChildren<EmojiUsageProps>) => {
	const { emojiList, emojiQueue, emojiProvider } = props;

	let emojiUsageList;

	if (emojiList.length === 0) {
		emojiUsageList = <Text>None</Text>;
	} else {
		emojiUsageList = (
			<span>
				{emojiList.map((emoji) => {
					return (
						// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
						<span key={emoji.id} style={{ marginRight: '15px' }}>
							{/* eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766 */}
							<span style={{ marginRight: '3px' }}>
								({emojiQueue.filter((emojiId) => emojiId === emoji.id).length})
							</span>
							<ResourcedEmoji
								emojiId={emoji}
								emojiProvider={Promise.resolve(emojiProvider)}
								showTooltip={true}
							/>
						</span>
					);
				})}
			</span>
		);
	}

	return (
		// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
		<div style={{ paddingTop: '10px', paddingBottom: '10px' }}>
			<Heading size="small">Emojis ordered by usage</Heading>
			{emojiUsageList}
		</div>
	);
};

export interface LocalStorageViewProps {
	emojiProvider: EmojiProvider;
	emojiQueue: Array<string>;
}

export const LocalStorageView: React.MemoExoticComponent<
	(props: LocalStorageViewProps) => React.JSX.Element
> = memo(function LocalStorageView({ emojiProvider, emojiQueue }: LocalStorageViewProps) {
	let renderedQueue;
	if (emojiQueue.length === 0) {
		renderedQueue = <Text>None</Text>;
	} else {
		renderedQueue = (
			<span>
				{emojiQueue.map((id, index) => {
					return (
						// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
						<span key={index} style={{ marginRight: '3px' }}>
							<ResourcedEmoji
								emojiId={{ id: id, shortName: 'unknown' }}
								emojiProvider={Promise.resolve(emojiProvider)}
								showTooltip={false}
							/>
							<span>({id})</span>
						</span>
					);
				})}
			</span>
		);
	}

	return (
		// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
		<div style={{ paddingTop: '10px', paddingBottom: '10px' }}>
			<Heading size="small">Emoji Queue (from localStorage)</Heading>
			{/* eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766 */}
			<pre style={{ whiteSpace: 'pre-wrap', wordWrap: 'break-word' }}>{renderedQueue}</pre>
		</div>
	);
});

export interface UsagingShowingProps {
	emojiResource: any;
}

export interface UsageShowingState {
	emojiList: Array<EmojiDescription>;
	emojiQueue: Array<string>;
}

export interface UsageShowAndClearProps extends UsagingShowingProps {
	/**
	 * Renders the emoji component to wrap. Pass `onSelection` to it so the usage lists refresh
	 * after an emoji is picked.
	 */
	renderWrappedComponent: (onSelection: () => void) => JSX.Element;
}

function getEmojiQueue(): Array<string> {
	if (typeof window === 'undefined') {
		return [];
	}
	const json = window.localStorage.getItem(`${localStoragePrefix}.lastUsed`);
	if (json) {
		try {
			return JSON.parse(json);
		} catch (e) {
			// swallow any parse exception
		}
	}

	return [];
}

/**
 * Wraps an emoji component such that emoji usage is displayed after it.
 */
export function UsageShowAndClearComponent({
	emojiResource,
	renderWrappedComponent,
}: UsageShowAndClearProps): React.JSX.Element {
	const [state, setState] = useState<UsageShowingState>(() => ({
		emojiList: [],
		emojiQueue: getEmojiQueue(),
	}));

	const refreshFrequentlyUsedList = useCallback((): void => {
		emojiResource.getFrequentlyUsed().then((emojiList: EmojiDescription[]): void => {
			setState({
				emojiList,
				emojiQueue: getEmojiQueue(),
			});
		});
	}, [emojiResource]);

	// Only on mount, as `componentDidMount` did.
	const latestRefresh = useRef(refreshFrequentlyUsedList);
	latestRefresh.current = refreshFrequentlyUsedList;
	useEffect(() => {
		latestRefresh.current();
	}, []);

	const onSelection = useCallback((): void => {
		if (typeof window === 'undefined') {
			return;
		}
		// give the tracker a chance to write to the queue and local storage before updating state
		window.setTimeout(() => {
			refreshFrequentlyUsedList();
		});
	}, [refreshFrequentlyUsedList]);

	const clearUsageData = (): void => {
		emojiResource.clearFrequentlyUsed();
		refreshFrequentlyUsedList();
	};

	const { emojiList, emojiQueue } = state;

	return (
		// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
		<div style={{ padding: '10px' }}>
			{renderWrappedComponent(onSelection)}
			<div>
				<Pressable onClick={clearUsageData}>Clear All Usage</Pressable>
			</div>
			<EmojiUsageList
				emojiProvider={emojiResource as EmojiProvider}
				emojiList={emojiList}
				emojiQueue={emojiQueue}
			/>
			<LocalStorageView emojiProvider={emojiResource as EmojiProvider} emojiQueue={emojiQueue} />
		</div>
	);
}
