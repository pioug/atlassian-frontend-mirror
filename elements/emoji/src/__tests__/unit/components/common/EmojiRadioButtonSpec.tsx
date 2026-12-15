import React, { createRef } from 'react';

import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import EmojiRadioButton from '../../../../components/common/EmojiRadioButton';
import { renderWithIntl } from '../../_testing-library';
import { teamWaveEmoji } from '../_component-test-data';

describe('EmojiRadioButton', () => {
	it('exposes the radio name, default selection, and ref', async () => {
		const ref = createRef<HTMLInputElement>();
		const { container } = renderWithIntl(
			<EmojiRadioButton
				ref={ref}
				emoji={teamWaveEmoji}
				ariaLabelText="Dark skin tone"
				defaultChecked
			/>,
		);

		const radio = screen.getByRole('radio', { name: 'Dark skin tone' });
		expect(radio).toBeChecked();
		expect(ref.current).toBe(radio);
		await expect(container).toBeAccessible();
	});

	it('selects an unchecked tone from the keyboard', async () => {
		const user = userEvent.setup();
		const onSelected = jest.fn();
		const { container } = renderWithIntl(
			<EmojiRadioButton
				emoji={teamWaveEmoji}
				ariaLabelText="Dark skin tone"
				onSelected={onSelected}
			/>,
		);
		const radio = screen.getByRole('radio', { name: 'Dark skin tone' });

		expect(radio).not.toBeChecked();
		await user.tab();
		expect(radio).toHaveFocus();
		await user.keyboard(' ');
		expect(onSelected).toHaveBeenCalledTimes(1);
		await expect(container).toBeAccessible();
	});

	it('handles click and supported selection keys and ignores unrelated keys', async () => {
		const user = userEvent.setup();
		const onSelected = jest.fn();
		renderWithIntl(
			<EmojiRadioButton
				emoji={teamWaveEmoji}
				ariaLabelText="Dark skin tone"
				onSelected={onSelected}
			/>,
		);
		const radio = screen.getByRole('radio', { name: 'Dark skin tone' });

		await user.click(radio);
		// The assertion checks whether this DOM event was canceled.
		expect(fireEvent.keyDown(radio, { key: 'Enter' })).toBe(false);
		expect(fireEvent.keyDown(radio, { key: ' ' })).toBe(false);
		expect(fireEvent.keyDown(radio, { key: 'Escape' })).toBe(true);
		expect(onSelected).toHaveBeenCalledTimes(3);
	});
});
