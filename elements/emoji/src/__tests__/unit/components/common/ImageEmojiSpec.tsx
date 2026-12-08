import React from 'react';

import { act, fireEvent, screen, within } from '@testing-library/react';

import { failGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { ImageEmoji } from '../../../../components/common/ImageEmoji';
import { renderWithIntl } from '../../_testing-library';
import { teamWaveEmoji } from '../_component-test-data';

describe('ImageEmoji', () => {
	it('renders the image with its name and reports both load outcomes', () => {
		const onLoadError = jest.fn();
		const onLoadSuccess = jest.fn();
		renderWithIntl(
			<ImageEmoji emoji={teamWaveEmoji} onLoadError={onLoadError} onLoadSuccess={onLoadSuccess} />,
		);

		const image = screen.getByAltText('Team wave');
		expect(image).toHaveAttribute('src', '/wave.png');
		fireEvent.load(image);
		expect(onLoadSuccess).toHaveBeenCalledWith(expect.objectContaining({ id: 'team-wave' }));
		fireEvent.error(image);
		expect(onLoadError).toHaveBeenCalledWith(
			expect.objectContaining({ id: 'team-wave' }),
			teamWaveEmoji,
			expect.objectContaining({ type: 'error' }),
		);
	});

	it('allows tooltip hover events when focus moves from another control to a deletable emoji', () => {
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

		fireEvent.mouseOver(image);
		expect(onMouseOver).not.toHaveBeenCalled();

		act(() => emoji.focus());
		expect(emoji).toHaveFocus();
		fireEvent.mouseOver(image);

		expect(onMouseOver).toHaveBeenCalledTimes(1);
	});
});
