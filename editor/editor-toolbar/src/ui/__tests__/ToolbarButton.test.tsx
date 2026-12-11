import React from 'react';

import { screen } from '@atlassian/testing-library/screen';
import { render } from '@atlassian/testing-library/testing-library/react';

import { ToolbarButton } from '../ToolbarButton';

describe('ToolbarButton accessibility attributes', () => {
	it('associates contextual help with the native button', async () => {
		render(
			<>
				<ToolbarButton
					aria-describedby="review-introduction"
					iconBefore={<span />}
					label="Review"
				/>
				<p id="review-introduction">Your content only changes if you accept a suggestion.</p>
			</>,
		);

		expect(screen.getByRole('button', { name: 'Review' })).toHaveAccessibleDescription(
			'Your content only changes if you accept a suggestion.',
		);
		await expect(document.body).toBeAccessible();
	});

	it('sets aria-pressed and data-selected for selected toggle buttons', async () => {
		render(<ToolbarButton iconBefore={<span />} isSelected label="Bold" />);

		const button = screen.getByRole('button', { name: 'Bold' });
		expect(button).toHaveAttribute('aria-pressed', 'true');
		expect(button).toHaveAttribute('data-selected', 'true');
		await expect(document.body).toBeAccessible();
	});

	it.each([true, false])(
		'keeps disclosure highlighting %s separate from toggle semantics',
		async (isOpen) => {
			render(
				<ToolbarButton
					aria-expanded={isOpen}
					iconBefore={<span />}
					isHighlighted={isOpen}
					label="Review"
				/>,
			);

			const button = screen.getByRole('button', { name: 'Review' });
			expect(button).toHaveAttribute('aria-expanded', String(isOpen));
			expect(button).toHaveAttribute('data-selected', String(isOpen));
			expect(button).not.toHaveAttribute('aria-pressed');
			await expect(document.body).toBeAccessible();
		},
	);

	it('does not set aria-pressed for selected popup trigger buttons', async () => {
		render(
			<ToolbarButton
				aria-expanded
				aria-haspopup
				iconBefore={<span />}
				isSelected
				label="More formatting"
			/>,
		);

		const button = screen.getByRole('button', { name: 'More formatting' });
		expect(button).not.toHaveAttribute('aria-pressed');
		expect(button).toHaveAttribute('data-selected', 'true');
		await expect(document.body).toBeAccessible();
	});
});
