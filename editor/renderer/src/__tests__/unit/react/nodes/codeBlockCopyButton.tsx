import React from 'react';

import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

// eslint-disable-next-line import/no-extraneous-dependencies -- Removed import for fixing circular dependencies
import { renderWithIntl } from '@atlaskit/editor-test-helpers/rtl';
import { mockExpDisabled } from '@atlassian/experiment-test-utils/mock-exp-disabled';
import { mockExpEnabled } from '@atlassian/experiment-test-utils/mock-exp-enabled';

const mockCopyTextToClipboard = jest.fn();
jest.mock('../../../../react/utils/clipboard', () => {
	const module = jest.requireActual('../../../../react/utils/clipboard');
	return {
		...module,
		copyTextToClipboard: (text: string) => mockCopyTextToClipboard(text),
	};
});

import CopyButton from '../../../../react/nodes/codeBlock/components/codeBlockCopyButton';

const renderCopyButton = () => {
	return renderWithIntl(<CopyButton content={'Some code'} />);
};

describe('CopyButton', () => {
	it('should use the precise accessible name', () => {
		renderCopyButton();

		expect(screen.getByRole('button', { name: 'Copy code text' })).toBeInTheDocument();
	});

	it('should call CopyTextToClipboard on click', async () => {
		renderCopyButton();

		await userEvent.click(screen.getByRole('button', { name: 'Copy code text' }));

		expect(mockCopyTextToClipboard).toHaveBeenCalledWith('Some code');
	});

	it('should update the component on click and mouseLeave', async () => {
		renderCopyButton();

		const copyButton = screen.getByRole('button', { name: 'Copy code text' });

		await userEvent.click(copyButton);

		expect(copyButton).toHaveClass('clicked');
		expect(copyButton).toHaveAttribute('aria-label', 'Copied!');

		await userEvent.hover(copyButton);
		await userEvent.unhover(copyButton);

		expect(copyButton).not.toHaveClass('clicked');
		expect(copyButton).toHaveAttribute('aria-label', 'Copy code text');
	});

	describe('copy icon', () => {
		it('should be hidden from assistive technology when platform_renderer_copy_icon_a11y is enabled', () => {
			mockExpEnabled('platform_renderer_copy_icon_a11y');
			renderCopyButton();

			const button = screen.getByRole('button', { name: 'Copy code text' });

			expect(button.querySelector('span[aria-hidden="true"] svg')).toBeInTheDocument();
			expect(button.querySelector('[role="img"]')).not.toBeInTheDocument();
			expect(button.querySelector('[aria-label]')).not.toBeInTheDocument();
		});

		it('should keep the icon label when platform_renderer_copy_icon_a11y is disabled', () => {
			mockExpDisabled('platform_renderer_copy_icon_a11y');
			renderCopyButton();

			expect(screen.getByRole('img', { name: 'Copy code text', hidden: true })).toBeInTheDocument();
		});
	});

	it('should capture and report a11y violations', async () => {
		const { container } = renderCopyButton();

		await expect(container).toBeAccessible();
	});
});
