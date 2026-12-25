import React from 'react';

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import ColorPickerExample from '../../02-color-picker-with-popper-props';

it('keeps the trigger padded when opening the Color Picker popover', async () => {
	render(<ColorPickerExample />);

	const trigger = screen.getByRole('button', { name: /Change color/i });
	expect(trigger).toHaveAttribute('aria-expanded', 'false');

	await userEvent.click(trigger);

	expect(trigger).toHaveAttribute('aria-expanded', 'true');
	const exampleLayout = trigger.parentElement?.parentElement?.parentElement;
	expect(exampleLayout).toHaveCompiledCss({
		'padding-top': 'var(--ds-space-250,20px)',
		'padding-right': 'var(--ds-space-250,20px)',
		'padding-bottom': 'var(--ds-space-250,20px)',
		'padding-left': 'var(--ds-space-250,20px)',
	});
});
