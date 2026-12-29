import React from 'react';

import { act } from '@testing-library/react';

import { mockExpDisabled } from '@atlassian/experiment-test-utils/mock-exp-disabled';
import { mockExpEnabled } from '@atlassian/experiment-test-utils/mock-exp-enabled';

import EmojiPickerEmojiRow from '../../../../components/picker/EmojiPickerEmojiRow';
import { EmojiPickerListContextProvider } from '../../../../context/EmojiPickerListContext';
import type { EmojiDescription, OnEmojiEvent } from '../../../../types';
import { renderWithIntl } from '../../_testing-library';
import { teamWaveEmoji } from '../_component-test-data';

const mockEmojiRender = jest.fn();

jest.mock('../../../../components/common/CachingEmoji', () => {
	const ReactActual = jest.requireActual('react');
	return {
		__esModule: true,
		default: ReactActual.memo((props: { emoji: EmojiDescription; onFocus: OnEmojiEvent }) => {
			mockEmojiRender(props);
			return null;
		}),
	};
});

const emojiNamed = (name: string): EmojiDescription => ({
	...teamWaveEmoji,
	id: `team-${name}`,
	shortName: `:team-${name}:`,
});
const firstEmoji = emojiNamed('one');
const emojis = [firstEmoji, emojiNamed('two'), emojiNamed('three')];

// The row element is shared so that only a context change can re-render the row
const row = (
	<EmojiPickerEmojiRow category="CUSTOM" emojis={emojis} title="Custom" showDelete={false} />
);

const list = () => (
	<EmojiPickerListContextProvider initialEmojisFocus={{ rowIndex: 0, columnIndex: 1 }}>
		{row}
	</EmojiPickerListContextProvider>
);

const renderedEmojiIds = () => mockEmojiRender.mock.calls.map(([props]) => props.emoji.id);

const focusFirstEmoji = () => {
	const { onFocus } = mockEmojiRender.mock.calls[0][0];
	mockEmojiRender.mockClear();
	act(() => onFocus({ id: firstEmoji.id, shortName: firstEmoji.shortName }, firstEmoji));
};

describe('EmojiPickerEmojiRow re-renders', () => {
	beforeEach(() => mockEmojiRender.mockClear());

	describe('with platform_emoji_reduce_rerenders on', () => {
		beforeEach(() => mockExpEnabled('platform_emoji_reduce_rerenders'));

		it('does not re-render emojis when the list re-renders without a focus change', () => {
			const { rerender } = renderWithIntl(list());
			mockEmojiRender.mockClear();

			rerender(list());

			expect(mockEmojiRender).not.toHaveBeenCalled();
		});

		it('re-renders only the emojis whose tab stop changed when focus moves', () => {
			renderWithIntl(list());

			focusFirstEmoji();

			expect(renderedEmojiIds()).toEqual(['team-one', 'team-two']);
		});
	});

	describe('with platform_emoji_reduce_rerenders off', () => {
		beforeEach(() => mockExpDisabled('platform_emoji_reduce_rerenders'));

		it('re-renders every emoji when the list re-renders', () => {
			const { rerender } = renderWithIntl(list());
			mockEmojiRender.mockClear();

			rerender(list());

			expect(renderedEmojiIds()).toEqual(['team-one', 'team-two', 'team-three']);
		});

		it('re-renders every emoji when focus moves', () => {
			renderWithIntl(list());

			focusFirstEmoji();

			expect(renderedEmojiIds()).toEqual(['team-one', 'team-two', 'team-three']);
		});
	});
});
