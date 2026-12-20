import React, {
	forwardRef,
	memo,
	type MouseEvent,
	useImperativeHandle,
	useLayoutEffect,
	useReducer,
	useRef,
	useState,
} from 'react';

import type { EmojiDescription, EmojiId, OnEmojiEvent } from '../../types';
import { actualMouseMove } from '../../util/actual-mouse-move';
import debug from '../../util/logger';
import type { Position } from '../../util/mouse';
import { mouseLocation } from '../../util/mouse-location';
import { emojiTypeAheadMaxHeight } from '../../util/shared-styles';
import { toEmojiId } from '../../util/to-emoji-id';
import Scrollable from '../common/Scrollable';
import EmojiItem from './EmojiTypeAheadItem';
import { EmojiTypeAheadListContainer } from './EmojiTypeAheadListContainer';
import { EmojiTypeAheadSpinner } from './EmojiTypeAheadSpinner';

function wrapIndex(emojis: EmojiDescription[], index: number): number {
	const len = emojis.length;
	let newIndex = index;
	while (newIndex < 0 && len > 0) {
		newIndex += len;
	}
	return newIndex % len;
}

function getKey(emoji: EmojiDescription) {
	return emoji.id || `${emoji.shortName}-${emoji.type}`;
}

function getKeyByIndex(emojis: EmojiDescription[], index: number): string | undefined {
	const emoji = emojis && emojis[index];
	if (emoji) {
		return getKey(emoji);
	}
	return undefined;
}

export interface Props {
	emojis: EmojiDescription[];
	loading?: boolean;
	onEmojiSelected?: OnEmojiEvent;
}

export interface State {
	selectedIndex: number;
	selectedKey?: string;
}

interface ItemReferences {
	[index: string]: HTMLElement;
}

const noop: OnEmojiEvent = (): void => {};

function chooseEmoji(selectedEmoji: EmojiDescription, onEmojiSelected?: OnEmojiEvent) {
	debug('ak-typeahead-list.chooseCurrentSelection', selectedEmoji);
	if (onEmojiSelected) {
		onEmojiSelected(toEmojiId(selectedEmoji), selectedEmoji);
	}
}

/**
 * Imperative API exposed through `ref`. Declared with the same name as the component so that
 * `EmojiTypeAheadList` keeps working as a ref type, as it did when the component was a class.
 */
interface EmojiTypeAheadList {
	chooseCurrentSelection: () => void;
	selectNext: () => void;
	selectPrevious: () => void;
}

const EmojiTypeAheadList: React.MemoExoticComponent<
	React.ForwardRefExoticComponent<Props & React.RefAttributes<EmojiTypeAheadList>>
> = memo(
	forwardRef<EmojiTypeAheadList, Props>(function EmojiTypeAheadList(
		{ emojis, loading, onEmojiSelected = noop },
		ref,
	) {
		const [selectedIndex, setSelectedIndex] = useState(0);
		const [selectedKey, setSelectedKey] = useState(() => getKeyByIndex(emojis, 0));

		const lastMousePosition = useRef<Position | undefined>(undefined);
		const scrollable = useRef<Scrollable | null>(null);
		const items = useRef<ItemReferences>({});

		// Handlers are called from outside render (ref API, DOM events), so they read the props and
		// state of the latest render, as `this.props` / `this.state` did.
		const latest = useRef({ emojis, onEmojiSelected, selectedIndex });
		latest.current = { emojis, onEmojiSelected, selectedIndex };

		const selectIndex = (index: number) => {
			setSelectedIndex(index);
			setSelectedKey(getKeyByIndex(latest.current.emojis, index));
		};

		const findIndexByEmojiId = (emojiId: EmojiId): number | undefined => {
			const current = latest.current.emojis;
			for (let i = 0; i < current.length; i++) {
				const emoji = current[i];
				// @ts-expect-error - TS18048 - Value may be undefined.
				if (emoji.id === emojiId.id) {
					return i;
				}
			}
			for (let i = 0; i < current.length; i++) {
				const emoji = current[i];
				// @ts-expect-error - TS18048 - Value may be undefined.
				if (emoji.shortName === emojiId.shortName) {
					return i;
				}
			}
			return undefined;
		};

		// API. The handlers only touch `latest` and the state setters, so one handle serves every
		// render.
		useImperativeHandle(
			ref,
			() => ({
				selectNext: (): void => {
					const current = latest.current;
					const index = wrapIndex(current.emojis, current.selectedIndex + 1);
					setSelectedIndex(index);
					setSelectedKey(getKeyByIndex(current.emojis, index));
				},
				selectPrevious: (): void => {
					const current = latest.current;
					const index = wrapIndex(current.emojis, current.selectedIndex - 1);
					setSelectedIndex(index);
					setSelectedKey(getKeyByIndex(current.emojis, index));
				},
				chooseCurrentSelection: (): void => {
					const current = latest.current;
					// @ts-expect-error - TS2345 - Value may be undefined.
					chooseEmoji(current.emojis[current.selectedIndex], current.onEmojiSelected);
				},
			}),
			[],
		);

		// Set by a click, and run once the selection it made has been committed, as the `setState`
		// callback did.
		const chooseAfterUpdate = useRef(false);
		const [, forceUpdate] = useReducer((count: number) => count + 1, 0);

		// Runs in the commit of every update (not on mount), as `componentDidUpdate` did.
		const prevProps = useRef<Props | undefined>(undefined);
		useLayoutEffect(() => {
			const prev = prevProps.current;
			prevProps.current = { emojis, loading, onEmojiSelected };
			if (!prev) {
				return;
			}

			revealAndAdjustSelection(prev);

			if (chooseAfterUpdate.current) {
				chooseAfterUpdate.current = false;
				// @ts-expect-error - TS2345 - Value may be undefined.
				chooseEmoji(emojis[selectedIndex], onEmojiSelected);
			}
		});

		const revealAndAdjustSelection = (prev: Props) => {
			if (emojis && emojis[selectedIndex]) {
				const selectedEmoji = emojis[selectedIndex];
				const item = items.current[selectedEmoji.id || selectedEmoji.shortName];
				if (item && scrollable.current) {
					scrollable.current.reveal(item);
				}
			}

			if (
				prev.emojis !== emojis ||
				prev.loading !== loading ||
				prev.onEmojiSelected !== onEmojiSelected
			) {
				// adjust selection
				if (!selectedKey) {
					// go with default of selecting first item
					return;
				}
				for (let i = 0; i < emojis.length; i++) {
					// @ts-expect-error - TS2532 - Value may be undefined.
					if (selectedKey === emojis[i].id) {
						setSelectedIndex(i);
						return;
					}
				}
				// existing selection not in results, pick first
				setSelectedIndex(0);
				setSelectedKey(getKeyByIndex(emojis, 0));
			}
		};

		const selectIndexOnHover = (
			emojiId: EmojiId,
			_emoji: EmojiDescription | undefined,
			event?: React.SyntheticEvent<any>,
		) => {
			// TODO: fix this
			if (!event) {
				return;
			}
			const mousePosition = mouseLocation(event as MouseEvent<any>);
			if (actualMouseMove(lastMousePosition.current, mousePosition)) {
				const index = findIndexByEmojiId(emojiId);
				if (index !== undefined) {
					selectIndex(index);
				}
			}
			lastMousePosition.current = mousePosition;
		};

		const itemSelected = (emojiId: EmojiId) => {
			const index = findIndexByEmojiId(emojiId);
			if (index !== undefined) {
				chooseAfterUpdate.current = true;
				selectIndex(index);
				// `setState` always re-rendered the class, even when the selection did not change.
				forceUpdate();
			}
		};

		const renderItems = () => {
			if (emojis && emojis.length) {
				return (
					<div>
						{emojis.map((emoji, idx) => {
							const key = getKey(emoji);
							const item = (
								<EmojiItem
									emoji={emoji}
									key={key}
									selected={selectedKey ? selectedKey === emoji.id : idx === 0}
									onMouseMove={selectIndexOnHover}
									onSelection={itemSelected}
									ref={(element) => {
										if (element) {
											items.current[key] = element;
										} else {
											delete items.current[key];
										}
									}}
								/>
							);
							return item;
						})}
					</div>
				);
			}
			return null;
		};

		const hasEmoji = emojis && emojis.length > 0;
		const listBody = loading ? <EmojiTypeAheadSpinner /> : renderItems();

		return (
			<EmojiTypeAheadListContainer hasEmoji={hasEmoji} loading={loading}>
				<Scrollable ref={scrollable} maxHeight={`${emojiTypeAheadMaxHeight}px`}>
					{listBody}
				</Scrollable>
			</EmojiTypeAheadListContainer>
		);
	}),
);

export default EmojiTypeAheadList;
