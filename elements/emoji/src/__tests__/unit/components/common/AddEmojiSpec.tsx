import React from 'react';

import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createIntl } from 'react-intl';

import { AddOwnEmoji } from '../../../../components/common/AddEmoji';
import { renderWithIntl } from '../../_testing-library';

const intl = createIntl({ locale: 'en' });

describe('AddOwnEmoji', () => {
	it('omits the action when uploads are disabled', async () => {
		const { container } = renderWithIntl(
			<AddOwnEmoji intl={intl} uploadEnabled={false} onOpenUpload={jest.fn()} />,
		);

		expect(screen.queryByRole('button')).toBeNull();
		await expect(container).toBeAccessible();
	});

	it('opens the upload panel from the keyboard', async () => {
		const user = userEvent.setup();
		const onOpenUpload = jest.fn();
		const { container } = renderWithIntl(
			<AddOwnEmoji intl={intl} uploadEnabled onOpenUpload={onOpenUpload} />,
		);
		const button = screen.getByRole('button', { name: 'Add emoji' });

		await user.tab();
		expect(button).toHaveFocus();
		await user.keyboard('{Enter}');
		expect(onOpenUpload).toHaveBeenCalledTimes(1);
		await expect(container).toBeAccessible();
	});

	it('opens the upload panel without bubbling or default behavior', async () => {
		const user = userEvent.setup();
		const onOpenUpload = jest.fn();
		const onAncestorClick = jest.fn();
		renderWithIntl(
			<div onClick={onAncestorClick}>
				<AddOwnEmoji intl={intl} uploadEnabled onOpenUpload={onOpenUpload} />
			</div>,
		);

		const button = screen.getByRole('button', { name: 'Add emoji' });
		const click = new Promise<MouseEvent>((resolve) => {
			button.addEventListener('click', resolve, { once: true });
		});
		await user.click(button);

		expect(onOpenUpload).toHaveBeenCalledTimes(1);
		expect((await click).defaultPrevented).toBe(true);
		expect(onAncestorClick).toHaveBeenCalledTimes(0);
	});
});
