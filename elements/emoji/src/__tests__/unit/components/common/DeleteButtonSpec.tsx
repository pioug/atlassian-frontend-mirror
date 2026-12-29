import React from 'react';

import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import DeleteButton, {
	RENDER_EMOJI_DELETE_BUTTON_TESTID,
} from '../../../../components/common/DeleteButton';
import Emoji from '../../../../components/common/Emoji';
import { imageEmoji } from '../../_test-data';
import { renderWithIntl } from '../../_testing-library';

const getDeleteButton = () => {
	const wrapper = screen.getByTestId(RENDER_EMOJI_DELETE_BUTTON_TESTID);
	// the control is `visibility: hidden` until its emoji cell is hovered or focused
	return within(wrapper).getByRole('button', { hidden: true });
};

describe('DeleteButton', () => {
	it('provides the emoji delete control for the parent to reveal and forwards activation', async () => {
		passGate('platform_ally_emoji_fixes_various_2');
		const user = userEvent.setup();
		const onClick = jest.fn();
		render(<DeleteButton onClick={onClick} />);
		const wrapper = screen.getByTestId(RENDER_EMOJI_DELETE_BUTTON_TESTID);
		const button = getDeleteButton();

		expect(wrapper).toHaveClass('emoji-common-deleteButton');
		expect(within(button).getByLabelText('delete-emoji')).toBeInTheDocument();
		await user.click(button);
		expect(onClick).toHaveBeenCalledTimes(1);
		await expect(wrapper).toBeAccessible();
	});

	it('is keyboard focusable when the a11y gate is enabled', () => {
		passGate('platform_ally_emoji_fixes_various_2');
		render(<DeleteButton onClick={jest.fn()} />);

		expect(getDeleteButton()).toHaveAttribute('tabindex', '0');
	});

	it('stays out of the focus order when the a11y gate is disabled', () => {
		failGate('platform_ally_emoji_fixes_various_2');
		render(<DeleteButton onClick={jest.fn()} />);

		expect(getDeleteButton()).toHaveAttribute('tabindex', '-1');
	});

	describe('inside a deletable emoji cell', () => {
		const renderDeletableEmoji = () => {
			const onDelete = jest.fn();
			const onSelected = jest.fn();
			renderWithIntl(
				<Emoji
					emoji={imageEmoji}
					showDelete
					onDelete={onDelete}
					onSelected={onSelected}
					shouldBeInteractive
				/>,
			);
			return { onDelete, onSelected, button: getDeleteButton() };
		};

		it('deletes the emoji when activated with Enter rather than selecting it', async () => {
			passGate('platform_ally_emoji_fixes_various_2');
			const user = userEvent.setup();
			const { onDelete, onSelected, button } = renderDeletableEmoji();

			button.focus();
			expect(button).toHaveFocus();
			await user.keyboard('{Enter}');

			expect(onDelete).toHaveBeenCalledTimes(1);
			expect(onDelete).toHaveBeenCalledWith(
				expect.objectContaining({ id: imageEmoji.id }),
				imageEmoji,
				expect.anything(),
			);
			expect(onSelected).not.toHaveBeenCalled();
		});

		it('lets the emoji cell handle Enter when the a11y gate is disabled', () => {
			failGate('platform_ally_emoji_fixes_various_2');
			const { onDelete, onSelected, button } = renderDeletableEmoji();

			// the cell cancels the key press, so the browser never turns it into a button click
			expect(fireEvent.keyDown(button, { key: 'Enter' })).toBe(false);
			expect(onSelected).toHaveBeenCalledTimes(1);
			expect(onDelete).not.toHaveBeenCalled();
		});
	});
});
