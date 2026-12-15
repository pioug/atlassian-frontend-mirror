import React from 'react';

import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import ProductivityColorSelector from '../../../../components/common/ProductivityColorSelector';
import { teamWaveEmoji } from '../_component-test-data';

const colorPreviewEmojis = { blue: teamWaveEmoji, red: teamWaveEmoji };

describe('ProductivityColorSelector', () => {
	it('renders no selector when there are no available colours', () => {
		render(
			<ProductivityColorSelector
				colorPreviewEmojis={{}}
				selectedColor="blue"
				onColorSelected={jest.fn()}
			/>,
		);

		expect(screen.queryByRole('group')).toBeNull();
	});

	it('lists available colours, focuses the selected colour and wraps arrow-key navigation', async () => {
		const user = userEvent.setup();
		const onColorSelected = jest.fn();
		render(
			<ProductivityColorSelector
				colorPreviewEmojis={colorPreviewEmojis}
				selectedColor="blue"
				onColorSelected={onColorSelected}
				focusSelectedColorOnMount
			/>,
		);
		const blue = screen.getByRole('radio', { name: 'Blue productivity emoji colour' });
		const red = screen.getByRole('radio', { name: 'Red productivity emoji colour' });
		expect(
			screen.getByRole('group', { name: 'Productivity emoji colour selector' }),
		).toBeInTheDocument();
		expect(screen.getAllByRole('radio')).toHaveLength(2);
		expect(blue).toBeChecked();
		expect(blue).toHaveFocus();
		expect(red).not.toBeChecked();

		act(() => blue.focus());
		await user.keyboard('{ArrowUp}');
		expect(red).toHaveFocus();
		act(() => red.focus());
		await user.keyboard('{ArrowRight}');
		expect(blue).toHaveFocus();
		act(() => blue.focus());
		await user.keyboard('{ArrowLeft}');
		expect(red).toHaveFocus();
		expect(onColorSelected).not.toHaveBeenCalled();

		act(() => red.focus());
		await user.keyboard(' ');
		expect(onColorSelected).toHaveBeenCalledWith('red');
		await expect(screen.getByRole('group')).toBeAccessible();
	});

	it('selects a colour on pointer down and prevents dismissal', () => {
		const onColorSelected = jest.fn();
		const onPointerDown = jest.fn();
		render(
			<div onPointerDown={onPointerDown}>
				<ProductivityColorSelector
					colorPreviewEmojis={colorPreviewEmojis}
					selectedColor="blue"
					onColorSelected={onColorSelected}
				/>
			</div>,
		);

		// The assertion checks whether this DOM event was canceled.
		expect(fireEvent.pointerDown(screen.getByRole('radio', { name: /red/i }))).toBe(false);
		expect(onColorSelected).toHaveBeenCalledTimes(1);
		expect(onColorSelected).toHaveBeenCalledWith('red');
		expect(onPointerDown).not.toHaveBeenCalled();
	});

	it.each([
		{ pointerEvents: false, expectedSelections: 1 },
		{ pointerEvents: true, expectedSelections: 0 },
	])(
		'handles mouse down with pointer events available: $pointerEvents',
		({ pointerEvents, expectedSelections }) => {
			const originalPointerEvent = Object.getOwnPropertyDescriptor(window, 'PointerEvent');
			if (pointerEvents) {
				Object.defineProperty(window, 'PointerEvent', { configurable: true, value: MouseEvent });
			} else {
				Reflect.deleteProperty(window, 'PointerEvent');
			}

			try {
				const onColorSelected = jest.fn();
				const onMouseDown = jest.fn();
				render(
					<div onMouseDown={onMouseDown}>
						<ProductivityColorSelector
							colorPreviewEmojis={colorPreviewEmojis}
							selectedColor="blue"
							onColorSelected={onColorSelected}
						/>
					</div>,
				);

				expect(fireEvent.mouseDown(screen.getByRole('radio', { name: /red/i }))).toBe(
					pointerEvents,
				);
				expect(onColorSelected.mock.calls).toEqual(expectedSelections ? [['red']] : []);
				expect(onMouseDown).not.toHaveBeenCalled();
			} finally {
				if (originalPointerEvent) {
					Object.defineProperty(window, 'PointerEvent', originalPointerEvent);
				} else {
					Reflect.deleteProperty(window, 'PointerEvent');
				}
			}
		},
	);
});
