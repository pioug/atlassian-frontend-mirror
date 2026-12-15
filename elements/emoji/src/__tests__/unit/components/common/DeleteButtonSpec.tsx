import React from 'react';

import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import DeleteButton, {
	RENDER_EMOJI_DELETE_BUTTON_TESTID,
} from '../../../../components/common/DeleteButton';

describe('DeleteButton', () => {
	it('provides the emoji delete control for the parent to reveal and forwards activation', async () => {
		const user = userEvent.setup();
		const onClick = jest.fn();
		render(<DeleteButton onClick={onClick} />);
		const wrapper = screen.getByTestId(RENDER_EMOJI_DELETE_BUTTON_TESTID);
		const button = within(wrapper).getByRole('button', { hidden: true });

		expect(wrapper).toHaveClass('emoji-common-deleteButton');
		expect(button).toHaveAttribute('tabindex', '-1');
		expect(within(button).getByLabelText('delete-emoji')).toBeInTheDocument();
		await user.click(button);
		expect(onClick).toHaveBeenCalledTimes(1);
		await expect(wrapper).toBeAccessible();
	});
});
