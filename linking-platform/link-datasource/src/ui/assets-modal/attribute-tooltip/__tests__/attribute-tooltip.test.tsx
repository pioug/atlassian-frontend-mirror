import React from 'react';

import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { IntlProvider } from 'react-intl';

import { AttributeTooltip } from '..';

it('opens picker details using local state when rendered without a picker provider', async () => {
	render(
		<IntlProvider locale="en">
			<AttributeTooltip attribute="Version" inPicker>
				Software Models / Version
			</AttributeTooltip>
		</IntlProvider>,
	);

	fireEvent.mouseEnter(screen.getByRole('button', { hidden: true }));
	expect(await screen.findByRole('tooltip')).toHaveTextContent('Software Models / Version');
});

it('allows the pointer to cross another option on its way to the panel', async () => {
	const row = (focused: boolean) => (
		<IntlProvider locale="en">
			<AttributeTooltip attribute="Version" inPicker isOptionFocused={focused}>
				Software Models / Version
			</AttributeTooltip>
		</IntlProvider>
	);
	const { rerender } = render(row(true));
	const trigger = screen.getByRole('button', { hidden: true });
	fireEvent.mouseEnter(trigger);
	const panel = await screen.findByRole('tooltip');
	fireEvent.mouseLeave(trigger);
	rerender(row(false));
	fireEvent.mouseEnter(panel);
	expect(panel).toBeVisible();
	fireEvent.mouseLeave(panel);
	await waitFor(() => expect(panel).not.toBeInTheDocument());
});
