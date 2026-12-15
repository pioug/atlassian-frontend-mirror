import React from 'react';

import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import RetryableButton from '../../../../components/common/RetryableButton';
import { renderWithIntl } from '../../_testing-library';

describe('RetryableButton', () => {
	it.each([
		[false, 'Upload'],
		[true, 'Retry'],
	])('submits from the %s error state', async (error, name) => {
		const user = userEvent.setup();
		const onSubmit = jest.fn();
		const { container } = renderWithIntl(
			<>
				<p id="upload-instructions">Choose an image before submitting</p>
				<RetryableButton
					appearance="primary"
					ariaDescribedBy="upload-instructions"
					error={error}
					label="Upload"
					loading={false}
					onSubmit={onSubmit}
				/>
			</>,
		);

		const button = screen.getByRole('button', { name });
		expect(button).toHaveFocus();
		expect(button).toHaveAccessibleDescription('Choose an image before submitting');
		await user.click(button);
		expect(onSubmit).toHaveBeenCalledTimes(1);
		await expect(container).toBeAccessible();
	});

	it('retries from the keyboard when the retry button receives autofocus', async () => {
		const user = userEvent.setup();
		const onSubmit = jest.fn();
		renderWithIntl(
			<RetryableButton
				appearance="primary"
				error
				label="Upload"
				loading={false}
				onSubmit={onSubmit}
			/>,
		);
		expect(screen.getByRole('button', { name: 'Retry' })).toHaveFocus();

		await user.keyboard('{Enter}');
		expect(onSubmit).toHaveBeenCalledTimes(1);
	});

	it('shows progress in place of the retry button while submitting', async () => {
		const { container } = renderWithIntl(
			<RetryableButton appearance="primary" error label="Upload" loading onSubmit={jest.fn()} />,
		);

		expect(screen.getByTestId('spinner-wrapper')).toBeInTheDocument();
		expect(screen.queryByRole('button')).toBeNull();
		await expect(container).toBeAccessible();
	});
});
