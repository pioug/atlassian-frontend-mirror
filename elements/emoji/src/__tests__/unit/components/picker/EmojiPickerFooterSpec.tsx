import React from 'react';

import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import EmojiPickerFooter from '../../../../components/picker/EmojiPickerFooter';
import { renderWithIntl } from '../../_testing-library';
import { teamWaveEmoji } from '../_component-test-data';

describe('EmojiPickerFooter', () => {
	it('shows the selected emoji and makes upload available after its selection clears', async () => {
		const user = userEvent.setup();
		const onOpenUpload = jest.fn();
		const { container, rerender } = renderWithIntl(
			<EmojiPickerFooter onOpenUpload={onOpenUpload} uploadEnabled selectedEmoji={teamWaveEmoji} />,
		);
		expect(screen.getByText('Team wave')).toBeInTheDocument();
		expect(screen.queryByRole('button', { name: 'Add emoji' })).toBeNull();
		await expect(container).toBeAccessible();

		rerender(<EmojiPickerFooter onOpenUpload={onOpenUpload} uploadEnabled />);

		expect(screen.queryByText('Team wave')).toBeNull();
		await user.click(screen.getByRole('button', { name: 'Add emoji' }));
		expect(onOpenUpload).toHaveBeenCalledTimes(1);
		await expect(container).toBeAccessible();
	});

	it('opens the upload form from the footer using the keyboard', async () => {
		const user = userEvent.setup();
		const onOpenUpload = jest.fn();
		renderWithIntl(<EmojiPickerFooter onOpenUpload={onOpenUpload} uploadEnabled />);

		await user.tab();
		expect(screen.getByRole('button', { name: 'Add emoji' })).toHaveFocus();
		await user.keyboard('{Enter}');
		expect(onOpenUpload).toHaveBeenCalledTimes(1);
	});
});
