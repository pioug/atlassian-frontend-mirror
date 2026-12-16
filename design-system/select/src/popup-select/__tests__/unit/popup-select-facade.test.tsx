import React, { createRef } from 'react';

import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import { screen } from '@atlassian/testing-library/screen';
import { act, render, waitFor } from '@atlassian/testing-library/testing-library/react';
import { userEvent } from '@atlassian/testing-library/user-event';

import type { OptionsType, OptionType } from '../../../types';
import { PopupSelect, type PopupSelectProps } from '../../popup-select';

const OPTIONS: OptionsType = [
	{ label: 'Adelaide', value: 'adelaide' },
	{ label: 'Brisbane', value: 'brisbane' },
];

type PopupSelectPopperProps = PopupSelect['props']['popperProps'];
const popperProps: PopupSelectPopperProps = { placement: 'bottom-start' };

describe.each([
	['legacy', failGate],
	['top layer', passGate],
] as const)('PopupSelect facade: %s implementation', (_implementation, setGate) => {
	beforeEach(() => {
		setGate('platform-dst-top-layer');
	});

	it('preserves the class instance and imperative API', async () => {
		const ref = createRef<PopupSelect>();
		const onOpen = jest.fn();
		const onClose = jest.fn();

		render(
			<PopupSelect
				ref={ref}
				options={OPTIONS}
				popperProps={popperProps}
				onOpen={onOpen}
				onClose={onClose}
				testId="popup-select"
				label="Cities"
				target={({ ref: targetRef }) => (
					<button type="button" ref={targetRef} data-testid="trigger">
						Choose
					</button>
				)}
			/>,
		);

		expect(ref.current).toBeInstanceOf(PopupSelect);
		expect(ref.current?.targetRef).toBe(screen.getByTestId('trigger'));

		act(() => ref.current?.open());

		await waitFor(() => expect(ref.current?.menuRef).not.toBeNull());
		expect(ref.current?.selectRef).not.toBeNull();
		expect(onOpen).toHaveBeenCalledTimes(1);

		act(() => ref.current?.close());

		expect(onClose).toHaveBeenCalledTimes(1);
	});

	it.each([true, false])(
		'opens with shouldFocusOptionOnOpen=%s',
		async (shouldFocusOptionOnOpen) => {
			render(
				<PopupSelect
					options={OPTIONS}
					label="Find cities"
					searchThreshold={0}
					popperProps={popperProps}
					shouldFocusOptionOnOpen={shouldFocusOptionOnOpen}
					target={({ isOpen, ...triggerProps }) => (
						<button type="button" {...triggerProps}>
							Choose
						</button>
					)}
				/>,
			);
			await userEvent.click(screen.getByRole('button', { name: 'Choose' }));
			const input = screen.getByRole('combobox', { name: 'Find cities' });
			await waitFor(() => expect(input).toHaveFocus());
			expect(screen.getByRole('listbox')).toBeVisible();
			if (shouldFocusOptionOnOpen) {
				// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
				expect(input).toHaveAttribute('aria-activedescendant', screen.getAllByRole('option')[0].id);
			} else {
				expect(input).not.toHaveAttribute('aria-activedescendant');
				await userEvent.keyboard('{arrowdown}');
				// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
				expect(input).toHaveAttribute('aria-activedescendant', screen.getAllByRole('option')[0].id);
			}
		},
	);

	// With `openMenuOnFocus` (the user picker passes it), focusing the input highlights the first
	// option. This test checks that for a popup that is open on its first render.
	it('highlights the first option on focus, with openMenuOnFocus, in a popup that is open on its first render', async () => {
		render(
			<PopupSelect
				options={OPTIONS}
				label="Find cities"
				searchThreshold={0}
				popperProps={popperProps}
				defaultIsOpen
				openMenuOnFocus
				target={({ isOpen, ...triggerProps }) => (
					<button type="button" {...triggerProps}>
						Choose
					</button>
				)}
			/>,
		);
		const input = await screen.findByRole('combobox', { name: 'Find cities' });

		act(() => input.focus());
		await waitFor(() =>
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(input).toHaveAttribute('aria-activedescendant', screen.getAllByRole('option')[0].id),
		);
	});

	it('highlights the first option when a popup that was open on its first render closes and opens again', async () => {
		const user = userEvent.setup();
		render(
			<PopupSelect
				options={OPTIONS}
				label="Find cities"
				searchThreshold={0}
				popperProps={popperProps}
				defaultIsOpen
				target={({ isOpen, ...triggerProps }) => (
					<button type="button" {...triggerProps}>
						Choose
					</button>
				)}
			/>,
		);
		const trigger = screen.getByRole('button', { name: 'Choose' });
		await screen.findByRole('listbox');

		await user.click(trigger);
		await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'));

		await user.click(trigger);
		await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'true'));
		const input = screen.getByRole('combobox', { name: 'Find cities' });
		await waitFor(() => expect(input).toHaveFocus());
		// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
		expect(input).toHaveAttribute('aria-activedescendant', screen.getAllByRole('option')[0].id);
	});
});

/**
 * These tests cover a popup that is open on its first render (`defaultIsOpen` or `isOpen`), on the
 * top-layer path. The select highlights the selected option if there is one, otherwise the first
 * option. `shouldFocusOptionOnOpen={false}` turns the highlight off. The legacy path is different:
 * it highlights no option in a popup that is open on its first render.
 */
describe('PopupSelect top layer: a popup that is open on its first render', () => {
	beforeEach(() => {
		passGate('platform-dst-top-layer');
	});

	const renderPopupSelect = (props: Partial<PopupSelectProps<OptionType>>) =>
		render(
			<PopupSelect
				options={OPTIONS}
				label="Find cities"
				searchThreshold={0}
				popperProps={popperProps}
				target={({ isOpen, ...triggerProps }) => (
					<button type="button" {...triggerProps}>
						Choose
					</button>
				)}
				{...props}
			/>,
		);

	it.each(['defaultIsOpen', 'isOpen'] as const)(
		'highlights the first option when there is no value (opened with %s)',
		async (openProp) => {
			renderPopupSelect(openProp === 'defaultIsOpen' ? { defaultIsOpen: true } : { isOpen: true });
			const input = await screen.findByRole('combobox', { name: 'Find cities' });

			await waitFor(() =>
				// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
				expect(input).toHaveAttribute('aria-activedescendant', screen.getAllByRole('option')[0].id),
			);
		},
	);

	it('highlights the selected option when there is a value', async () => {
		renderPopupSelect({ defaultIsOpen: true, defaultValue: OPTIONS[1] });
		const input = await screen.findByRole('combobox', { name: 'Find cities' });

		await waitFor(() =>
			// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
			expect(input).toHaveAttribute('aria-activedescendant', screen.getAllByRole('option')[1].id),
		);
	});

	it('highlights no option with shouldFocusOptionOnOpen={false}, until Arrow Down', async () => {
		const user = userEvent.setup();
		renderPopupSelect({ defaultIsOpen: true, shouldFocusOptionOnOpen: false });
		const input = await screen.findByRole('combobox', { name: 'Find cities' });
		expect(screen.getByRole('listbox')).toBeVisible();
		expect(input).not.toHaveAttribute('aria-activedescendant');

		act(() => input.focus());
		await user.keyboard('{arrowdown}');
		// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
		expect(input).toHaveAttribute('aria-activedescendant', screen.getAllByRole('option')[0].id);
	});
});
