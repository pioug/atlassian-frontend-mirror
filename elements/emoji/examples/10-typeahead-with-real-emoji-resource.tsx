import React, { useRef, useState } from 'react';

import { IntlProvider } from 'react-intl';

// eslint-disable-next-line @atlaskit/ui-styling-standard/no-atlaskit-theme
import { layers } from '@atlaskit/theme/constants';

import SearchTextInput from '../example-helpers/demo-search-text-input';
import { getEmojiConfig } from '../example-helpers/get-emoji-config';
import { getRealEmojiProvider } from '../example-helpers/get-real-emoji-provider';
import { onClose } from '../example-helpers/on-close';
import { onOpen } from '../example-helpers/on-open';
import { onSelection } from '../example-helpers/on-selection';
import { ResourcedEmojiControl } from '../example-helpers/resourced-emoji-control';
import type { TypeaheadProps, TypeaheadState } from '../example-helpers/typeahead-props';
import { EmojiTypeAhead } from '../src/typeahead';
import type { EmojiId, OptionalEmojiDescription } from '../src/types';
import { emojiTypeAheadMaxHeight } from '../src/util/shared-styles';

const noop = () => {};

type TypeaheadTextInputProps = Omit<TypeaheadProps, 'onSelection'> &
	Partial<Pick<TypeaheadProps, 'onSelection'>>;

function EmojiTypeAheadTextInput({
	label,
	emojiProvider,
	position,
	onSelection = noop,
}: TypeaheadTextInputProps) {
	const emojiTypeAheadRef = useRef<EmojiTypeAhead | null>(null);

	const [state, setState] = useState<TypeaheadState>({
		active: false,
		query: '',
	});

	const showEmojiPopup = () => {
		setState((prevState) => ({ ...prevState, active: true }));
	};

	const hideEmojiPopup = () => {
		setState((prevState) => ({ ...prevState, active: false }));
	};

	const handleSearchTextInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
		if (state.active) {
			setState((prevState) => ({ ...prevState, query: event.target.value || '' }));
		}
	};
	const handleSearchTextInputUp = () => {
		// eslint-disable-next-line no-unused-expressions
		emojiTypeAheadRef.current && emojiTypeAheadRef.current.selectPrevious();
	};
	const handleSearchTextInputDown = () => {
		// eslint-disable-next-line no-unused-expressions
		emojiTypeAheadRef.current && emojiTypeAheadRef.current.selectNext();
	};
	const handleSearchTextInputEnter = () => {
		// eslint-disable-next-line no-unused-expressions
		emojiTypeAheadRef.current && emojiTypeAheadRef.current.chooseCurrentSelection();
	};
	const handleEmojiTypeAheadSelection = (emojiId: EmojiId, emoji: OptionalEmojiDescription) => {
		hideEmojiPopup();
		onSelection(emojiId, emoji);
	};

	const target = position ? '#demo-input' : undefined;
	const searchInput = (
		<SearchTextInput
			inputId="demo-input"
			label={label}
			onChange={handleSearchTextInputChange}
			onUp={handleSearchTextInputUp}
			onDown={handleSearchTextInputDown}
			onEnter={handleSearchTextInputEnter}
			onEscape={hideEmojiPopup}
			onFocus={showEmojiPopup}
			onBlur={hideEmojiPopup}
		/>
	);

	let emojiTypeAhead;

	if (state.active) {
		emojiTypeAhead = (
			<EmojiTypeAhead
				target={target}
				position={position}
				onSelection={handleEmojiTypeAheadSelection}
				onOpen={onOpen}
				onClose={onClose}
				ref={emojiTypeAheadRef}
				query={state.query}
				emojiProvider={emojiProvider}
				zIndex={layers.modal()}
			/>
		);
	}

	return (
		// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
		<div style={{ padding: '10px' }}>
			{searchInput}
			{emojiTypeAhead}
		</div>
	);
}

const emojiProvider = getRealEmojiProvider();

const getTypeAhead = () => (
	<EmojiTypeAheadTextInput
		label="Emoji search"
		onSelection={onSelection}
		emojiProvider={emojiProvider}
		position="below"
	/>
);

export default function Example(): React.JSX.Element {
	return (
		<IntlProvider locale="en">
			<ResourcedEmojiControl
				emojiConfig={getEmojiConfig()}
				customEmojiProvider={emojiProvider}
				children={getTypeAhead()}
				customPadding={emojiTypeAheadMaxHeight}
			/>
		</IntlProvider>
	);
}
