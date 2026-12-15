import React from 'react';

import EmojiPlaceholder from '../../../../components/common/EmojiPlaceholder';
import { renderWithIntl } from '../../_testing-library';

describe('<EmojiPlaceholder />', () => {
	it('shows the short name as a tooltip only when requested', async () => {
		const shortName = ':wave:';
		const { container, getByRole, rerender } = renderWithIntl(
			<EmojiPlaceholder shortName={shortName} showTooltip />,
		);
		const placeholder = getByRole('status', { name: shortName });
		expect(placeholder).toHaveAttribute('title', shortName);
		await expect(container).toBeAccessible();

		rerender(<EmojiPlaceholder shortName={shortName} />);

		expect(placeholder).toHaveAttribute('title', '');
		expect(placeholder).toHaveAccessibleName(shortName);
		await expect(container).toBeAccessible();
	});

	it('renders with the dense emoji minimum size', async () => {
		const shortName = ':rage:';
		const wrapper = await renderWithIntl(
			<EmojiPlaceholder shortName={shortName} showTooltip={false} />,
		);

		const span = await wrapper.findByLabelText(shortName);
		expect(span).toHaveStyle({ minWidth: '16.25px', minHeight: '16.25px' });
	});

	describe('is loading', () => {
		it('when loading prop is toggled', async () => {
			const shortName = ':rage:';
			const wrapper = await renderWithIntl(
				<EmojiPlaceholder shortName={shortName} showTooltip={false} loading />,
			);

			let span;

			span = await wrapper.findByLabelText(shortName);
			expect(span).toHaveAttribute('aria-busy', 'true');
			await expect(wrapper.container).toBeAccessible();

			wrapper.rerender(
				<EmojiPlaceholder shortName={shortName} showTooltip={false} loading={false} />,
			);

			span = await wrapper.findByLabelText(shortName);
			expect(span).toHaveAttribute('aria-busy', 'false');
			await expect(wrapper.container).toBeAccessible();

			wrapper.rerender(<EmojiPlaceholder shortName={shortName} showTooltip={false} />);

			span = await wrapper.findByLabelText(shortName);
			expect(span).toHaveAttribute('aria-busy', 'false');
			await expect(wrapper.container).toBeAccessible();
		});
	});
});
