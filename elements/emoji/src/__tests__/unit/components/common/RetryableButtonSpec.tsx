import React from 'react';

import { fireEvent, screen } from '@testing-library/react';

import RetryableButton from '../../../../components/common/RetryableButton';
import { renderWithIntl } from '../../_testing-library';

describe('RetryableButton', () => {
	it.each([
		[false, 'Upload'],
		[true, 'Retry'],
	])('submits from the %s error state', (error, name) => {
		const onSubmit = jest.fn();
		renderWithIntl(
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
		fireEvent.click(button);
		expect(onSubmit).toHaveBeenCalledTimes(1);
	});

	it('shows progress in place of the retry button while submitting', () => {
		renderWithIntl(
			<RetryableButton appearance="primary" error label="Upload" loading onSubmit={jest.fn()} />,
		);

		expect(screen.getByTestId('spinner-wrapper')).toBeInTheDocument();
		expect(screen.queryByRole('button')).toBeNull();
	});
});
