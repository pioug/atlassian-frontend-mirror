import React from 'react';

import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { SpriteEmoji } from '../../../../components/common/SpriteEmoji';
import { spriteEmoji } from '../../_test-data';
import { renderWithIntl } from '../../_testing-library';

describe('SpriteEmoji', () => {
	it('exposes the emoji name in display and keyboard-selectable modes', async () => {
		const user = userEvent.setup();
		const onSelected = jest.fn();
		const { container, rerender } = renderWithIntl(<SpriteEmoji emoji={spriteEmoji} />);
		const name = `Change emoji, currently ${spriteEmoji.name ?? spriteEmoji.shortName}`;

		expect(screen.getByRole('img', { name })).toBeInTheDocument();
		await expect(container).toBeAccessible();

		rerender(<SpriteEmoji emoji={spriteEmoji} shouldBeInteractive onSelected={onSelected} />);
		const button = screen.getByRole('button', { name });
		await user.tab();
		expect(button).toHaveFocus();
		await user.keyboard(' ');
		expect(onSelected).toHaveBeenCalledTimes(1);
		await expect(container).toBeAccessible();
	});

	it('renders a named sprite and forwards keyboard selection', async () => {
		const user = userEvent.setup();
		const onSelected = jest.fn();
		renderWithIntl(<SpriteEmoji emoji={spriteEmoji} shouldBeInteractive onSelected={onSelected} />);

		const button = screen.getByRole('button');
		expect(button).toHaveAttribute('data-emoji-type', 'sprite');
		expect(button).toHaveAccessibleName();
		act(() => button.focus());
		await user.keyboard('{Enter}');
		expect(onSelected).toHaveBeenCalledWith(
			expect.objectContaining({ shortName: spriteEmoji.shortName }),
			spriteEmoji,
			expect.objectContaining({ key: 'Enter' }),
		);
	});
});
