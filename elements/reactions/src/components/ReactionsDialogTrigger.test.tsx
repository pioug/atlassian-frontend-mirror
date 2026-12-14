import React from 'react';

import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { renderWithIntl } from '../__tests__/_testing-library';
import { ReactionsDialogTrigger } from './ReactionsDialogTrigger';

it('opens the dialog when the labelled trigger is activated with the keyboard', async () => {
	const user = userEvent.setup();
	const onClick = jest.fn();
	const { container } = renderWithIntl(<ReactionsDialogTrigger onClick={onClick} />);

	const button = screen.getByRole('button', { name: 'View all user reactions' });
	await user.tab();
	expect(button).toHaveFocus();

	await user.keyboard('{Enter}');
	expect(onClick).toHaveBeenCalledTimes(1);
	await expect(container).toBeAccessible();
});

it('shows what the trigger opens on hover', async () => {
	const user = userEvent.setup();
	renderWithIntl(<ReactionsDialogTrigger onClick={jest.fn()} />);

	await user.hover(screen.getByRole('img', { name: 'View all' }));

	expect(await screen.findByRole('tooltip')).toHaveTextContent('View all user reactions');
	await expect(document.body).toBeAccessible();
});
