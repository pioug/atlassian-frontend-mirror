import React from 'react';

import { Text } from '@atlaskit/primitives/compiled/text';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import { render } from '@atlassian/testing-library/render';
import { screen } from '@atlassian/testing-library/screen';
import { userEvent } from '@atlassian/testing-library/user-event';
import { within } from '@atlassian/testing-library/within';

import { DropdownIndicator } from '../../components/indicators/dropdown-indicator';
import Select from '../../state-manager';

const options = [
	{ label: 'POP', value: 'pop' },
	{ label: 'IMAP', value: 'imap' },
];

describe.each([false, true])('dropdown indicator with decorative icon gate %s', (enabled) => {
	beforeEach(() => {
		if (enabled) {
			passGate('itsm_fy26_non_text_content_a11y_issues_fix');
		} else {
			failGate('itsm_fy26_non_text_content_a11y_issues_fix');
		}
	});

	it.each(['combobox', 'indicator'] as const)(
		'preserves Protocol interaction through the %s',
		async (target) => {
			const user = userEvent.setup();
			const { container } = render(
				<Select aria-label="Protocol" name="protocol" options={options} testId="protocol" />,
			);
			const indicator = screen.getByTestId('protocol-select--dropdown-indicator');
			const combobox = screen.getByRole('combobox', { name: 'Protocol' });

			if (enabled) {
				expect(within(indicator).queryByRole('img', { hidden: true })).not.toBeInTheDocument();
				expect(within(indicator).queryByLabelText('open')).not.toBeInTheDocument();
				expect(indicator).toHaveProperty(
					'innerHTML',
					expect.stringContaining('aria-hidden="true"'),
				);
			} else {
				expect(within(indicator).getByRole('img', { hidden: true })).toHaveAttribute(
					'aria-label',
					'open',
				);
			}

			expect(indicator).toHaveAttribute('aria-hidden', 'true');
			expect(within(indicator).queryByRole('button', { hidden: true })).not.toBeInTheDocument();
			await user.click(target === 'combobox' ? combobox : indicator);
			expect(combobox).toHaveAttribute('aria-expanded', 'true');
			await user.click(screen.getByRole('option', { name: 'IMAP' }));
			expect(screen.getByText('IMAP')).toBeInTheDocument();
			expect(combobox).toHaveAttribute('aria-expanded', 'false');
			await expect(container).toBeAccessible();
		},
	);

	it('preserves keyboard selection through the combobox', async () => {
		const user = userEvent.setup();
		render(<Select aria-label="Protocol" options={options} blurInputOnSelect={false} />);
		const combobox = screen.getByRole('combobox', { name: 'Protocol' });

		await user.tab();
		expect(combobox).toHaveFocus();
		await user.keyboard('{ArrowDown}');
		expect(combobox).toHaveAttribute('aria-expanded', 'true');
		await user.keyboard('{ArrowDown}{Enter}');
		expect(screen.getByText('IMAP')).toBeInTheDocument();
		expect(combobox).toHaveAttribute('aria-expanded', 'false');
		expect(combobox).toHaveFocus();
	});

	it('does not open a disabled select through the indicator', async () => {
		const user = userEvent.setup();
		render(<Select aria-label="Protocol" options={options} testId="protocol" isDisabled />);
		const combobox = screen.getByRole('combobox', { hidden: true });
		const indicator = screen.getByTestId('protocol-select--dropdown-indicator');

		expect(combobox).toBeDisabled();
		expect(indicator).toHaveAttribute('aria-hidden', 'true');
		expect(within(indicator).queryByRole('button', { hidden: true })).not.toBeInTheDocument();
		await expect(user.click(indicator)).rejects.toThrow('pointer-events: none');
		expect(combobox).toHaveAttribute('aria-expanded', 'false');
		expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
		await user.tab();
		expect(combobox).not.toHaveFocus();
	});
});

it('preserves supplied children without evaluating the decorative icon gate', async () => {
	const user = userEvent.setup();
	render(
		<Select
			aria-label="Protocol"
			options={options}
			testId="protocol"
			components={{
				DropdownIndicator: (props) => (
					<DropdownIndicator {...props}>
						<Text>Custom indicator</Text>
					</DropdownIndicator>
				),
			}}
		/>,
	);
	const indicator = screen.getByTestId('protocol-select--dropdown-indicator');
	expect(within(indicator).getByText('Custom indicator')).toBeInTheDocument();
	expect(indicator).toHaveAttribute('aria-hidden', 'true');
	expect(within(indicator).queryByRole('button', { hidden: true })).not.toBeInTheDocument();
	expect(within(indicator).queryByRole('img', { hidden: true })).not.toBeInTheDocument();
	await user.click(screen.getByText('Custom indicator'));
	expect(screen.getByRole('combobox', { name: 'Protocol' })).toHaveAttribute(
		'aria-expanded',
		'true',
	);
});
