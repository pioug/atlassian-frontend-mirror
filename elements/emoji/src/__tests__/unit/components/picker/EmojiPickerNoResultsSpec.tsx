import React from 'react';

import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import * as themeObserver from '@atlaskit/tokens/use-theme-observer';

import EmojiPickerNoResults, {
	RENDER_EMOJI_PICKER_NO_RESULTS_TESTID,
} from '../../../../components/picker/EmojiPickerNoResults';
import { renderWithIntl } from '../../_testing-library';

describe('EmojiPickerNoResults', () => {
	afterEach(() => jest.restoreAllMocks());

	it.each([
		['light', 'white'],
		['dark', '#4B4D51'],
	] as const)(
		'shows the %s illustration without an upload action when uploads are disabled',
		async (colorMode, fill) => {
			jest.spyOn(themeObserver, 'useThemeObserver').mockReturnValue({ colorMode });
			const { container } = renderWithIntl(
				<EmojiPickerNoResults onOpenUpload={jest.fn()} uploadEnabled={false} />,
			);

			const illustration = screen
				.getByTestId(RENDER_EMOJI_PICKER_NO_RESULTS_TESTID)
				.querySelector('svg');
			expect(illustration).toHaveAttribute('viewBox', '0 0 275 275');
			expect(illustration?.querySelector('path')).toHaveAttribute('fill', fill);
			expect(screen.queryByRole('button')).toBeNull();
			await expect(container).toBeAccessible();
		},
	);

	it.each(['{Enter}', '[Space]'])(
		'opens custom upload using %s with keyboard focus',
		async (key) => {
			const user = userEvent.setup();
			const onOpenUpload = jest.fn();
			const { container } = renderWithIntl(
				<EmojiPickerNoResults onOpenUpload={onOpenUpload} uploadEnabled />,
			);
			const upload = screen.getByRole('button', { name: 'Add custom emoji' });

			await user.tab();
			expect(upload).toHaveFocus();
			await user.keyboard(key);

			expect(onOpenUpload).toHaveBeenCalledTimes(1);
			await expect(container).toBeAccessible();
		},
	);

	it('opens custom upload without dismissing the picker', () => {
		const onOpenUpload = jest.fn();
		const onClick = jest.fn();
		renderWithIntl(
			<div onClick={onClick}>
				<EmojiPickerNoResults onOpenUpload={onOpenUpload} uploadEnabled />
			</div>,
		);

		// The assertion checks whether this DOM event was canceled.
		expect(fireEvent.click(screen.getByRole('button', { name: 'Add custom emoji' }))).toBe(false);
		expect(onOpenUpload).toHaveBeenCalledTimes(1);
		expect(onClick).toHaveBeenCalledTimes(0);
	});
});
