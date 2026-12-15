import React from 'react';

import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { ToneSelectorInternal } from '../../../../components/common/ToneSelectorInternal';
import { renderWithIntl } from '../../_testing-library';
import { teamWaveEmoji } from '../_component-test-data';

jest.mock('../../../../components/common/ToneSelector', () => ({
	toneSelectorTestId: 'tone-selector',
}));

describe('ToneSelectorInternal', () => {
	it('focuses the selected skin tone and wraps right from the last radio to the first', async () => {
		const user = userEvent.setup();
		const base = { ...teamWaveEmoji, name: 'raised hand' };
		const shade = {
			...base,
			id: 'hand-light',
			shortName: ':hand-light:',
			name: 'raised hand: light skin tone',
		};
		const onToneSelected = jest.fn();
		renderWithIntl(
			<ToneSelectorInternal
				emoji={{ ...base, skinVariations: [shade] }}
				onToneSelected={onToneSelected}
				selectedTone={0}
				isVisible
			/>,
		);

		const baseRadio = screen.getByRole('radio', { name: 'default skin tone' });
		const lightRadio = screen.getByRole('radio', { name: 'light skin tone' });
		expect(screen.getAllByRole('radio')).toEqual([lightRadio, baseRadio]);
		expect(baseRadio).toBeChecked();
		expect(baseRadio).toHaveFocus();

		act(() => baseRadio.focus());
		await user.keyboard('{ArrowRight}');
		expect(lightRadio).toHaveFocus();
		expect(onToneSelected).not.toHaveBeenCalled();
		act(() => lightRadio.focus());
		await user.keyboard('{Enter}');
		expect(onToneSelected).toHaveBeenCalledWith(1);
	});
});
