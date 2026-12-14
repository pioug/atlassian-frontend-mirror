import React from 'react';

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { StaticReaction } from './StaticReaction';

it('renders the reaction content and forwards caller-specified data attributes', () => {
	render(
		<StaticReaction testId="static-reaction" dataAttributes={{ 'data-emoji-id': '1f44d' }}>
			Thumbs up
		</StaticReaction>,
	);

	const reaction = screen.getByRole('button', { name: 'Thumbs up' });
	expect(reaction).toHaveAttribute('data-testid', 'static-reaction');
	expect(reaction).toHaveAttribute('data-emoji-id', '1f44d');
});

it('forwards hover and keyboard focus in view-only mode', async () => {
	const user = userEvent.setup();
	const onMouseEnter = jest.fn();
	const onFocus = jest.fn();

	const { container } = render(
		<StaticReaction onMouseEnter={onMouseEnter} onFocus={onFocus}>
			Thumbs up
		</StaticReaction>,
	);

	const reaction = screen.getByRole('button', { name: 'Thumbs up' });
	await user.hover(reaction);
	expect(onMouseEnter).toHaveBeenCalledTimes(1);

	await user.tab();
	expect(reaction).toHaveFocus();
	expect(onFocus).toHaveBeenCalledTimes(1);
	await expect(container).toBeAccessible();
});
