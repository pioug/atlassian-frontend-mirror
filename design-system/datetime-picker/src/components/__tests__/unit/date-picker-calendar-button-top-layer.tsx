import React, { useState } from 'react';

import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import DatePicker from '../../date-picker';

function DatePickerWithOpenState({
	onOpenChange,
	isInitiallyOpen = false,
}: {
	onOpenChange: (isOpen: boolean) => void;
	isInitiallyOpen?: boolean;
}): React.JSX.Element {
	const [isOpen, setIsOpen] = useState(isInitiallyOpen);
	return (
		<DatePicker
			label="Date"
			shouldShowCalendarButton
			openCalendarLabel="open calendar"
			isOpen={isOpen}
			selectProps={{
				onMenuOpen: () => {
					setIsOpen(true);
					onOpenChange(true);
				},
				onMenuClose: () => {
					setIsOpen(false);
					onOpenChange(false);
				},
			}}
		/>
	);
}

describe('DatePicker calendar button with the top layer', () => {
	beforeEach(() => {
		passGate('platform-dst-top-layer');
	});

	it('calls onMenuOpen and onMenuClose outside a state update', async () => {
		const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
		const onOpenChange = jest.fn();
		const { container } = render(<DatePickerWithOpenState onOpenChange={onOpenChange} />);
		const calendarButton = screen.getByRole('button', { name: /open calendar/ });

		await userEvent.click(calendarButton);
		await userEvent.click(calendarButton);

		expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
		const updateWhileRenderingErrors = consoleError.mock.calls.filter((call) =>
			String(call[0]).includes('Cannot update a component'),
		);
		expect(updateWhileRenderingErrors).toHaveLength(0);
		consoleError.mockRestore();
		await expect(container).toBeAccessible();
	});

	it('closes a controlled calendar that opened from its isOpen prop on the first press', async () => {
		const onOpenChange = jest.fn();
		render(<DatePickerWithOpenState onOpenChange={onOpenChange} isInitiallyOpen />);
		const calendarButton = screen.getByRole('button', { name: /open calendar/ });

		await userEvent.click(calendarButton);

		expect(onOpenChange.mock.calls).toEqual([[false]]);
	});
});

// The calendar's popover has no role, so a click moves no focus. Enter or Space moves focus into
// the calendar, on both paths.
describe.each([true, false])('DatePicker calendar button focus (top layer: %s)', (isTopLayer) => {
	beforeEach(() => {
		(isTopLayer ? passGate : failGate)('platform-dst-top-layer');
	});

	it('leaves focus on the calendar button after a click', async () => {
		const user = userEvent.setup();
		render(<DatePicker label="Date" shouldShowCalendarButton openCalendarLabel="open calendar" />);
		const calendarButton = screen.getByRole('button', { name: /open calendar/ });

		await user.click(calendarButton);

		expect(screen.getByRole('grid')).toBeInTheDocument();
		expect(calendarButton).toHaveFocus();
	});

	it.each([
		['Enter', '{Enter}'],
		['Space', ' '],
	])('moves focus into the calendar on %s', async (_name, key) => {
		const user = userEvent.setup();
		render(<DatePicker label="Date" shouldShowCalendarButton openCalendarLabel="open calendar" />);
		const calendarButton = screen.getByRole('button', { name: /open calendar/ });
		act(() => calendarButton.focus());

		await user.keyboard(key);

		expect(screen.getByRole('grid')).toBeInTheDocument();
		expect(screen.getByRole('button', { name: /Previous year/ })).toHaveFocus();
	});
});
