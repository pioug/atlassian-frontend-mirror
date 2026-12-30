/**
 * @jsxRuntime classic
 * @jsx jsx
 */

import React, { useEffect, useRef, useState } from 'react';

import { css, jsx } from '@compiled/react';
import { useIntl } from 'react-intl';
import { useDebouncedCallback } from 'use-debounce';

import SearchIcon from '@atlaskit/icon/core/search';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import TextField from '@atlaskit/textfield/text-field';
import { token } from '@atlaskit/tokens';
import VisuallyHidden from '@atlaskit/visually-hidden/visually-hidden';

import type { Styles } from '../../types';
import { EMOJI_SEARCH_DEBOUNCE } from '../../util/constants';
import { messages } from '../i18n';

const inputNew = css({
	boxSizing: 'border-box',
	color: 'inherit',
	cursor: 'inherit',
	font: token('font.body'),
	outline: 'none',
	// eslint-disable-next-line @atlaskit/design-system/use-tokens-space
	paddingBlockStart: '2px',
	paddingInlineEnd: token('space.0'),
	paddingBlockEnd: token('space.025'),
	paddingInlineStart: token('space.075'),
	width: '100%',

	'&:invalid': {
		boxShadow: 'none',
	},
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-unsafe-selectors -- Ignored via go/DSP-18766
	'&::-ms-clear': {
		display: 'none',
	},
});

const textFieldWrapperNew = css({
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors
	'[data-ds--text-field--container]': {
		borderColor: token('color.border'),
		paddingTop: token('space.050'),
	},
});

const pickerSearch = css({
	boxSizing: 'border-box',
	paddingTop: token('space.150'),
	paddingBottom: token('space.150'),
	paddingLeft: token('space.150'),
	paddingRight: token('space.150'),
	width: '100%',
});

const searchIconNew = css({
	opacity: 0.5,
	marginLeft: token('space.negative.025'),
	marginBottom: token('space.negative.025'),
});

const hidden = css({
	opacity: 0,
	visibility: 'hidden',
	display: 'none',
});

export interface Props {
	/**
	 * Focus the search field when it mounts, unless focus is already inside the picker or its owning popup.
	 */
	autoFocus?: boolean;
	/**
	 * Check the owning `[popover]` ancestor for existing focus before focusing search.
	 */
	hasOwningPopup?: boolean;
	/**
	 * Element that held focus when an owning-popup picker mounted, before async load completed.
	 */
	initialActiveElement?: Element | null;
	isVisible?: boolean;
	onChange: (value: string) => void;
	query?: string;
	resultsCount: number;
	style?: Styles;
}

export const emojiPickerSearchTestId = 'emoji-picker-search';

export const EmojiPickerListSearch = (props: Props): JSX.Element => {
	const {
		style,
		query,
		isVisible = true,
		resultsCount,
		onChange,
		autoFocus,
		hasOwningPopup,
		initialActiveElement,
	} = props;
	const textRef = useRef<HTMLInputElement>(null);
	const mountFocusOptions = useRef({
		autoFocus,
		hasOwningPopup,
		initialActiveElement,
	});

	useEffect(() => {
		if (!mountFocusOptions.current.autoFocus) {
			return;
		}
		const frame = requestAnimationFrame(() => {
			const input = textRef.current;
			if (!input) {
				return;
			}
			const activeElement = input.ownerDocument.activeElement;
			if (mountFocusOptions.current.hasOwningPopup) {
				const owner = input.closest('[popover]') ?? input.closest('[data-emoji-picker-container]');
				if (activeElement && activeElement !== owner && owner?.contains(activeElement)) {
					return;
				}
				const initialActive = mountFocusOptions.current.initialActiveElement;
				if (
					initialActive !== undefined &&
					activeElement &&
					activeElement !== owner &&
					activeElement !== input.ownerDocument.body &&
					activeElement !== initialActive
				) {
					return;
				}
			} else {
				const picker = input.closest('[data-emoji-picker-container]');
				if (activeElement && picker?.contains(activeElement)) {
					return;
				}
			}
			input.focus();
		});
		return () => cancelAnimationFrame(frame);
	}, []);
	const [dirty, setDirty] = useState(false);

	const { formatMessage } = useIntl();

	// Debounce callback
	const [debouncedSearch] = useDebouncedCallback(
		(value: string) => {
			onChange(value);
			setDirty(true);
		},
		// delay in ms
		EMOJI_SEARCH_DEBOUNCE,
	);

	const handleOnChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		debouncedSearch(e.target.value);
	};

	return (
		<div css={[pickerSearch, !isVisible && hidden]} style={style}>
			<VisuallyHidden id="emoji-search-results-status" role="status">
				{dirty
					? query === ''
						? formatMessage(messages.searchResultsStatusSeeAll)
						: formatMessage(messages.searchResultsStatus, {
								count: resultsCount,
							})
					: null}
			</VisuallyHidden>
			<div css={textFieldWrapperNew}>
				<TextField
					role="searchbox"
					aria-label={formatMessage(
						fg('platform_ally_emoji_fixes_various')
							? messages.searchLabelUpdated
							: messages.searchLabel,
					)}
					css={inputNew}
					autoComplete="off"
					name="search"
					placeholder={`${formatMessage(messages.searchPlaceholder)}...`}
					defaultValue={query || ''}
					onChange={handleOnChange}
					elemBeforeInput={
						<span css={searchIconNew}>
							<SearchIcon color="currentColor" spacing="spacious" label="" />
						</span>
					}
					testId={emojiPickerSearchTestId}
					ref={textRef}
					isCompact
				/>
			</div>
		</div>
	);
};
