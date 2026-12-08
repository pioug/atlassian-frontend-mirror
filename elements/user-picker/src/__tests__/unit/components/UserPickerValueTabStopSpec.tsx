import React from 'react';

import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IntlProvider } from 'react-intl';

import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { UserPicker } from '../../../components/UserPicker';
import type { OptionData } from '../../../types';

const SINGLE_TAB_STOP_GATE = 'platform-user-picker-a11y-55798-single-tab-stop';

// One value for each way the tag uplift renders a selected value.
const values: OptionData[] = [
	{ id: 'user', name: 'User value' },
	{ id: 'team', name: 'Team value', type: 'team' },
	{ id: 'group', name: 'Group value', type: 'group' },
	{ id: 'email@example.com', name: 'email@example.com', type: 'email' },
	{ id: 'icon', name: 'Icon value', icon: <span>*</span> },
];
const names = values.map(({ name }) => name);

const renderPicker = async () => {
	// Wait for the real picker’s asynchronous message loading before interacting.
	await act(async () => {
		render(
			<IntlProvider locale="en">
				<button type="button">Before</button>
				<UserPicker
					fieldId="invitees"
					ariaLabel="Invitees"
					isMulti
					options={values}
					defaultValue={values}
				/>
				<button type="button">After</button>
			</IntlProvider>,
		);
	});
	return screen.getByRole('combobox', { name: 'Invitees' });
};

const setupUser = () => userEvent.setup({ advanceTimers: jest.advanceTimersByTime });

const getRemoveButtons = () => screen.getAllByRole('button', { name: /^Remove / });

describe('selected values of a multi-select picker (A11Y-55798)', () => {
	beforeEach(() => {
		jest.useFakeTimers();
	});

	afterEach(async () => {
		await act(async () => {
			jest.runOnlyPendingTimers();
		});
		jest.useRealTimers();
	});

	describe.each([false, true])('tag uplift value with tag motion=%s', (motionEnabled) => {
		beforeEach(() => {
			passGate('platform-dst-lozenge-tag-badge-visual-uplifts');
			(motionEnabled ? passGate : failGate)('platform-dst-motion-uplift-labels');
		});

		describe('single tab stop gate on', () => {
			beforeEach(() => {
				passGate(SINGLE_TAB_STOP_GATE);
			});

			it('moves focus with Tab into the input and then past the picker', async () => {
				const user = setupUser();
				const input = await renderPicker();

				await user.tab();
				expect(screen.getByRole('button', { name: 'Before' })).toHaveFocus();
				await user.tab();
				expect(input).toHaveFocus();
				await user.tab();
				expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
			});

			it('leaves the picker with Shift+Tab from the input', async () => {
				const user = setupUser();
				const input = await renderPicker();
				act(() => input.focus());

				await user.tab({ shift: true });

				expect(screen.getByRole('button', { name: 'Before' })).toHaveFocus();
			});

			it('points aria-activedescendant at the remove button of the value focused with the arrow keys', async () => {
				const user = setupUser();
				const input = await renderPicker();
				act(() => input.focus());

				for (const name of [...names].reverse()) {
					await user.keyboard('{ArrowLeft}');
					expect(input).toHaveAttribute(
						'aria-activedescendant',
						screen.getByRole('button', { name: `Remove ${name}` }).id,
					);
				}

				await user.keyboard('{ArrowRight}');
				expect(input).toHaveAttribute(
					'aria-activedescendant',
					screen.getByRole('button', { name: 'Remove Team value' }).id,
				);
				expect(input).toHaveFocus();
			});

			it.each(['{Backspace}', '{Delete}', '{Enter}'])(
				'removes the focused value with %s and keeps the remaining values reachable',
				async (key) => {
					const user = setupUser();
					const input = await renderPicker();
					act(() => input.focus());

					await user.keyboard('{ArrowLeft}{ArrowLeft}');
					await user.keyboard(key);
					act(() => jest.advanceTimersByTime(100));

					expect(
						screen.queryByRole('button', { name: 'Remove email@example.com' }),
					).not.toBeInTheDocument();
					expect(input).toHaveFocus();
					// Select still references the position of the removed value, which the next value
					// has taken. That value is not focused, so it must not carry the id.
					for (const removeButton of getRemoveButtons()) {
						expect(removeButton).not.toHaveAttribute('id');
					}

					await user.keyboard('{ArrowLeft}');
					expect(input).toHaveAttribute(
						'aria-activedescendant',
						screen.getByRole('button', { name: 'Remove Icon value' }).id,
					);
				},
			);

			it('stops exposing a value as the active descendant after focus leaves the picker', async () => {
				const user = setupUser();
				const input = await renderPicker();
				act(() => input.focus());
				await user.keyboard('{ArrowLeft}');
				expect(screen.getByRole('button', { name: 'Remove Icon value' })).toHaveAttribute('id');

				await user.tab();
				await user.tab({ shift: true });

				expect(input).toHaveFocus();
				for (const removeButton of getRemoveButtons()) {
					expect(removeButton).not.toHaveAttribute('id');
				}
			});

			it('removes a value when its remove button is clicked', async () => {
				const user = setupUser();
				await renderPicker();

				await user.click(screen.getByRole('button', { name: 'Remove Group value' }));
				act(() => jest.advanceTimersByTime(100));

				expect(
					screen.queryByRole('button', { name: 'Remove Group value' }),
				).not.toBeInTheDocument();
				expect(getRemoveButtons()).toHaveLength(4);
			});
		});

		describe('single tab stop gate off', () => {
			beforeEach(() => {
				failGate(SINGLE_TAB_STOP_GATE);
			});

			it('keeps every remove button as a Tab stop without an id', async () => {
				const user = setupUser();
				const input = await renderPicker();

				await user.tab();
				for (const name of names) {
					await user.tab();
					const removeButton = screen.getByRole('button', { name: `Remove ${name}` });
					expect(removeButton).toHaveFocus();
					expect(removeButton).not.toHaveAttribute('id');
					expect(removeButton).not.toHaveAttribute('tabindex');
				}
				await user.tab();
				expect(input).toHaveFocus();
			});
		});
	});

	// The legacy value is rendered by Select, whose remove element is already out of the Tab
	// order and carries the id. The single tab stop gate is not read on this path.
	describe('legacy value', () => {
		beforeEach(() => {
			failGate('platform-dst-lozenge-tag-badge-visual-uplifts');
		});

		it('has the input as its only Tab stop', async () => {
			const user = setupUser();
			const input = await renderPicker();

			await user.tab();
			await user.tab();
			expect(input).toHaveFocus();
			await user.tab();
			expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
		});

		it('points aria-activedescendant at the remove element of the focused value', async () => {
			const user = setupUser();
			const input = await renderPicker();
			act(() => input.focus());

			await user.keyboard('{ArrowLeft}');

			expect(input).toHaveAttribute(
				'aria-activedescendant',
				screen.getByRole('button', { name: 'Icon value, remove' }).id,
			);
		});
	});
});

it('has no accessibility violations while a selected value is focused', async () => {
	passGate('platform-dst-lozenge-tag-badge-visual-uplifts');
	passGate(SINGLE_TAB_STOP_GATE);
	const user = userEvent.setup();
	const input = await renderPicker();
	act(() => input.focus());

	await user.keyboard('{ArrowLeft}');

	await expect(document.body).toBeAccessible();
});
