import React, { createRef } from 'react';

import { fireEvent, screen } from '@testing-library/react';

import EmojiRadioButton from '../../../../components/common/EmojiRadioButton';
import { renderWithIntl } from '../../_testing-library';
import { teamWaveEmoji } from '../_component-test-data';

describe('EmojiRadioButton', () => {
	it('exposes the radio name, default selection, and ref', () => {
		const ref = createRef<HTMLInputElement>();
		renderWithIntl(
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
	});

	it('handles click and supported selection keys and ignores unrelated keys', () => {
		const onSelected = jest.fn();
		renderWithIntl(
			<EmojiRadioButton
				emoji={teamWaveEmoji}
				ariaLabelText="Dark skin tone"
				onSelected={onSelected}
			/>,
		);
		const radio = screen.getByRole('radio', { name: 'Dark skin tone' });

		fireEvent.click(radio);
		expect(fireEvent.keyDown(radio, { key: 'Enter' })).toBe(false);
		expect(fireEvent.keyDown(radio, { key: ' ' })).toBe(false);
		expect(fireEvent.keyDown(radio, { key: 'Escape' })).toBe(true);
		expect(onSelected).toHaveBeenCalledTimes(3);
	});
});
