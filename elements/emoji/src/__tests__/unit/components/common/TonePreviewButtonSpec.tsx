import React, { createRef } from 'react';

import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import TonePreviewButton from '../../../../components/common/TonePreviewButton';
import { renderWithIntl } from '../../_testing-library';
import { teamWaveEmoji } from '../_component-test-data';

describe('TonePreviewButton', () => {
	it('links to the selector and forwards pointer and keyboard events', async () => {
		const user = userEvent.setup();
		const ref = createRef<HTMLButtonElement>();
		const onSelected = jest.fn();
		const onKeyDown = jest.fn();
		renderWithIntl(
			<TonePreviewButton
				ref={ref}
				emoji={teamWaveEmoji}
				ariaLabelText="Skin tone"
				ariaExpanded={false}
				onSelected={onSelected}
				onKeyDown={onKeyDown}
			/>,
		);

		const button = screen.getByRole('button', { name: 'Skin tone', expanded: false });
		expect(button).toHaveAttribute('aria-controls', 'emoji-picker-tone-selector');
		expect(ref.current).toBe(button);
		await user.click(button);
		await user.keyboard('{ArrowDown}');
		expect(onSelected).toHaveBeenCalledWith(expect.objectContaining({ type: 'click' }));
		expect(onKeyDown).toHaveBeenCalledWith(expect.objectContaining({ key: 'ArrowDown' }));
	});

	it('keeps the trigger out of the accessible tree while hidden and supports a custom selector', () => {
		const { rerender } = renderWithIntl(
			<TonePreviewButton emoji={teamWaveEmoji} ariaLabelText="Skin tone" isVisible={false} />,
		);
		expect(screen.queryByRole('button', { name: 'Skin tone' })).toBeNull();

		rerender(
			<>
				<TonePreviewButton
					emoji={teamWaveEmoji}
					ariaLabelText="Skin tone"
					ariaControls="tone-options"
					ariaExpanded
				/>
				<div id="tone-options">Available skin tones</div>
			</>,
		);
		expect(screen.getByRole('button', { name: 'Skin tone', expanded: true })).toHaveAttribute(
			'aria-controls',
			'tone-options',
		);
	});
});
