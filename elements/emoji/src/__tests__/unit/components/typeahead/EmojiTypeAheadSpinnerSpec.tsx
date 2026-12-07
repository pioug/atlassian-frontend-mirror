import React from 'react';

import { render, screen } from '@testing-library/react';

import { EmojiTypeAheadSpinner } from '../../../../components/typeahead/EmojiTypeAheadSpinner';

describe('EmojiTypeAheadSpinner', () => {
	it('renders a visible spinner while retaining the space for results', async () => {
		const { container } = render(<EmojiTypeAheadSpinner />);
		const spinner = screen.getByTestId('spinner-wrapper');

		expect(spinner).toBeVisible();
		expect(spinner.parentElement?.parentElement).toHaveStyle({ height: '350px' });
		await expect(container).toBeAccessible();
	});
});
