import React from 'react';

import { screen, within } from '@testing-library/react';

import EmojiPickerTabPanel from '../../../../components/picker/EmojiPickerTabPanel';
import { renderWithIntl } from '../../_testing-library';

describe('EmojiPickerTabPanel', () => {
	it('describes the full emoji list and updates for search results', async () => {
		const { container, rerender } = renderWithIntl(
			<EmojiPickerTabPanel showSearchResults={false}>Picker content</EmojiPickerTabPanel>,
		);
		const panel = screen.getByRole('tabpanel', { name: 'Emojis actions and list panel' });

		expect(within(panel).getByText('Picker content')).toBeInTheDocument();
		expect(within(panel).getByText('Emojis')).toHaveAttribute(
			'id',
			'emoji-picker-table-description',
		);

		await expect(container).toBeAccessible();
		rerender(<EmojiPickerTabPanel showSearchResults>Picker content</EmojiPickerTabPanel>);

		expect(within(panel).getByText('Search results')).toHaveAttribute(
			'id',
			'emoji-picker-table-description',
		);
		expect(within(panel).queryByText('Emojis')).toBeNull();
		await expect(container).toBeAccessible();
	});
});
