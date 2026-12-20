import React from 'react';

import { act, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import EmojiPickerEmojiRow from '../../../../components/picker/EmojiPickerEmojiRow';
import { EmojiPickerListContextProvider } from '../../../../context/EmojiPickerListContext';
import { renderWithIntl } from '../../_testing-library';
import { teamWaveEmoji } from '../_component-test-data';

const smile = { ...teamWaveEmoji, id: 'team-smile', name: 'Team smile', shortName: ':team-smile:' };

describe('EmojiPickerEmojiRow', () => {
	it('selects the named emoji at the current roving tab stop', async () => {
		const user = userEvent.setup();
		const onSelected = jest.fn();
		const { container } = renderWithIntl(
			<EmojiPickerListContextProvider initialEmojisFocus={{ rowIndex: 0, columnIndex: 1 }}>
				<EmojiPickerEmojiRow
					category="CUSTOM"
					emojis={[teamWaveEmoji, smile]}
					title="Custom"
					showDelete={false}
					onSelected={onSelected}
				/>
			</EmojiPickerListContextProvider>,
		);

		await user.tab();
		expect(
			screen.getByRole('button', { name: 'Change emoji, currently Team smile' }),
		).toHaveFocus();
		await user.keyboard('{Enter}');
		expect(onSelected).toHaveBeenCalledWith(
			expect.objectContaining({ id: smile.id }),
			smile,
			expect.anything(),
		);
		await expect(container).toBeAccessible();
	});

	it('renders list items and updates the roving tab stop on focus', async () => {
		const user = userEvent.setup();
		const onFocus = jest.fn();
		const onSelected = jest.fn();
		renderWithIntl(
			<EmojiPickerListContextProvider initialEmojisFocus={{ rowIndex: 0, columnIndex: 1 }}>
				<EmojiPickerEmojiRow
					category="CUSTOM"
					emojis={[teamWaveEmoji, smile]}
					title="Custom"
					showDelete={false}
					onFocus={onFocus}
					onSelected={onSelected}
				/>
			</EmojiPickerListContextProvider>,
		);

		const items = within(screen.getByRole('list')).getAllByRole('listitem');
		// @ts-expect-error - TS2345 - Value may be undefined.
		const waveButton = within(items[0]).getByRole('button');
		// @ts-expect-error - TS2345 - Value may be undefined.
		const smileButton = within(items[1]).getByRole('button');
		expect(waveButton).toHaveAttribute('tabindex', '-1');
		expect(smileButton).toHaveAttribute('tabindex', '0');

		act(() => waveButton.focus());
		expect(waveButton).toHaveAttribute('tabindex', '0');
		expect(smileButton).toHaveAttribute('tabindex', '-1');
		expect(onFocus).toHaveBeenCalledWith(
			expect.objectContaining({ id: 'team-wave' }),
			teamWaveEmoji,
			expect.anything(),
		);

		await user.keyboard('{Enter}');
		expect(onSelected).toHaveBeenCalledWith(
			expect.objectContaining({ id: 'team-wave' }),
			teamWaveEmoji,
			expect.anything(),
		);
	});

	it('clears the hover preview when the pointer leaves an emoji', async () => {
		const user = userEvent.setup();
		const onMouseLeave = jest.fn();
		renderWithIntl(
			<EmojiPickerEmojiRow
				category="CUSTOM"
				emojis={[teamWaveEmoji, smile]}
				title="Custom"
				showDelete={false}
				onMouseLeave={onMouseLeave}
			/>,
		);
		const items = screen.getAllByRole('listitem');

		// @ts-expect-error - TS2345 - Value may be undefined.
		await user.hover(within(items[0]).getByRole('button'));
		// @ts-expect-error - TS2345 - Value may be undefined.
		await user.unhover(within(items[0]).getByRole('button'));
		expect(onMouseLeave).toHaveBeenCalledTimes(1);
	});
});
