import React from 'react';
import {
	type FocusEventHandler,
	type FormEventHandler,
	type KeyboardEvent,
	memo,
	type MouseEvent,
} from 'react';

// eslint-disable-next-line @atlaskit/platform/prefer-crypto-random-uuid -- Use crypto.randomUUID instead
import { v1 as uuid } from 'uuid';

function noModifiers(event: MouseEvent<any> | KeyboardEvent<any>): boolean {
	return !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey;
}

export interface Callback {
	(): void;
}

export interface Props {
	inputId?: string;
	inputRef?: any;
	label?: string;
	onBlur?: FocusEventHandler<any>;
	onChange?: FormEventHandler<any>;
	onDown?: Callback;
	onEnter?: Callback;
	onEscape?: Callback;
	onFocus?: FocusEventHandler<any>;
	onUp?: Callback;
}

const SearchTextInput: React.MemoExoticComponent<(props: Props) => React.JSX.Element> = memo(
	function SearchTextInput(props: Props) {
		const { onUp, onDown, onEnter, onEscape, label, inputRef, inputId, ...other } = props;

		const handleKeyDown = (event: React.KeyboardEvent): void => {
			if (noModifiers(event)) {
				let notify: Callback | undefined;
				switch (event.keyCode) {
					case 38: // Up
						notify = onUp;
						break;
					case 40: // Down
						notify = onDown;
						break;
					case 13: // Enter
						notify = onEnter;
						break;
					case 27: // Escape
						notify = onEscape;
						break;
				}
				if (notify) {
					event.preventDefault();
					notify();
				}
			}
		};

		const handleRef = (ref: HTMLInputElement | null) => {
			if (inputRef) {
				inputRef(ref);
			}
		};

		let labelComponent;
		// eslint-disable-next-line @atlaskit/platform/prefer-crypto-random-uuid -- Use crypto.randomUUID instead
		const id = inputId || uuid();
		if (label) {
			labelComponent = (
				<label htmlFor={id}>
					<b>{label}</b>
				</label>
			);
		}
		return (
			// eslint-disable-next-line @atlaskit/ui-styling-standard/no-classname-prop -- Ignored via go/DSP-18766
			<div id="search-text" className="ak-search-text-input">
				{labelComponent}
				<input
					{...other}
					id={id}
					onKeyDown={handleKeyDown}
					ref={handleRef}
					style={{
						// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
						height: '20px',
						// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
						margin: '10px',
					}}
				/>
			</div>
		);
	},
);

export default SearchTextInput;
