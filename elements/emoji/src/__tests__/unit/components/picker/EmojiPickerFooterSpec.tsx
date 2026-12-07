import React from 'react';

import { fireEvent, screen } from '@testing-library/react';

import EmojiPickerFooter from '../../../../components/picker/EmojiPickerFooter';
import { renderWithIntl } from '../../_testing-library';
import { teamWaveEmoji } from '../_component-test-data';

describe('EmojiPickerFooter', () => {
	it('shows the selected emoji and makes upload available after its selection clears', () => {
		const onOpenUpload = jest.fn();
		const { rerender } = renderWithIntl(
			<EmojiPickerFooter onOpenUpload={onOpenUpload} uploadEnabled selectedEmoji={teamWaveEmoji} />,
		);
		expect(screen.getByText('Team wave')).toBeInTheDocument();
		expect(screen.queryByRole('button', { name: 'Add emoji' })).toBeNull();

		rerender(<EmojiPickerFooter onOpenUpload={onOpenUpload} uploadEnabled />);

		expect(screen.queryByText('Team wave')).toBeNull();
		fireEvent.click(screen.getByRole('button', { name: 'Add emoji' }));
		expect(onOpenUpload).toHaveBeenCalledTimes(1);
	});
});
