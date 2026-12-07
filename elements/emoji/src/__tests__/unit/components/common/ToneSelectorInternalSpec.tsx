import React from 'react';

import { fireEvent, screen } from '@testing-library/react';

import { ToneSelectorInternal } from '../../../../components/common/ToneSelectorInternal';
import { renderWithIntl } from '../../_testing-library';
import { teamWaveEmoji } from '../_component-test-data';

jest.mock('../../../../components/common/ToneSelector', () => ({
	toneSelectorTestId: 'tone-selector',
}));

describe('ToneSelectorInternal', () => {
	it('focuses the selected skin tone and wraps right from the last radio to the first', () => {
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

		fireEvent.keyDown(baseRadio, { key: 'ArrowRight' });
		expect(lightRadio).toHaveFocus();
		expect(onToneSelected).not.toHaveBeenCalled();
		fireEvent.keyDown(lightRadio, { key: 'Enter' });
		expect(onToneSelected).toHaveBeenCalledWith(1);
	});
});
