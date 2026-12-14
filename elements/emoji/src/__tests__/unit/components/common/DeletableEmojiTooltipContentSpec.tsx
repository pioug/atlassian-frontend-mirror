import React from 'react';

import { screen } from '@testing-library/react';

import { DeletableEmojiTooltipContent } from '../../../../components/common/DeletableEmojiTooltipContent';
import { renderWithIntl } from '../../_testing-library';

describe('deletable emoji tooltip content', () => {
	it('shows the delete action and its shortcut', async () => {
		const { container } = renderWithIntl(<DeletableEmojiTooltipContent />);

		expect(container).toHaveTextContent(/Delete/);
		expect(screen.getByText(/Backspace|⌫/)).toBeInTheDocument();
		await expect(container).toBeAccessible();
	});
});
