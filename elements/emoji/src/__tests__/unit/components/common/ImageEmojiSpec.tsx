import React from 'react';

import { act, fireEvent, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { ImageEmoji } from '../../../../components/common/ImageEmoji';
import { renderWithIntl } from '../../_testing-library';
import { teamWaveEmoji } from '../_component-test-data';

describe('ImageEmoji', () => {
	it('renders the image with its name and reports both load outcomes', async () => {
		const onLoadError = jest.fn();
		const onLoadSuccess = jest.fn();
		const { container } = renderWithIntl(
			<ImageEmoji emoji={teamWaveEmoji} onLoadError={onLoadError} onLoadSuccess={onLoadSuccess} />,
		);

		const image = screen.getByAltText('Team wave');
		expect(image).toHaveAttribute('src', '/wave.png');
		await expect(container).toBeAccessible();
		// The browser emits image load and error events independently of user input.
		fireEvent.load(image);
		expect(onLoadSuccess).toHaveBeenCalledWith(expect.objectContaining({ id: 'team-wave' }));
		fireEvent.error(image);
		expect(onLoadError).toHaveBeenCalledWith(
			expect.objectContaining({ id: 'team-wave' }),
			teamWaveEmoji,
			expect.objectContaining({ type: 'error' }),
		);
		await expect(container).toBeAccessible();
	});

	it('selects an interactive image emoji from the keyboard', async () => {
		passGate('platform_ally_emoji_fixes_various');
		const user = userEvent.setup();
		const onSelected = jest.fn();
		const { container } = renderWithIntl(
			<ImageEmoji emoji={teamWaveEmoji} shouldBeInteractive onSelected={onSelected} />,
		);
		const button = screen.getByRole('button', { name: 'Change emoji, currently Team wave' });

		await user.tab();
		expect(button).toHaveFocus();
		await user.keyboard('{Enter}');
		expect(onSelected).toHaveBeenCalledTimes(1);
		await expect(container).toBeAccessible();
	});

	it('allows tooltip hover events when focus moves from another control to a deletable emoji', async () => {
		const user = userEvent.setup();
		failGate('platform_ally_emoji_fixes_various');
		const onMouseOver = jest.fn();
		renderWithIntl(
			<div onMouseOver={onMouseOver}>
				<button type="button">Other control</button>
				<ImageEmoji emoji={teamWaveEmoji} showDelete shouldBeInteractive />
			</div>,
		);
		const emoji = screen.getByTestId('image-emoji-:team-wave:');
		const image = within(emoji).getByAltText('Team wave');
		const otherControl = screen.getByRole('button', { name: 'Other control' });
		act(() => otherControl.focus());
		expect(otherControl).toHaveFocus();

		await user.hover(image);
		expect(onMouseOver).not.toHaveBeenCalled();

		act(() => emoji.focus());
		expect(emoji).toHaveFocus();
		await user.unhover(image);
		await user.hover(image);

		expect(onMouseOver).toHaveBeenCalledTimes(1);
	});
});
