import React from 'react';

import { render, screen } from '@testing-library/react';

import { ToolTipContentWithKeymap } from '../../../../components/common/ToolTipContentWithKeymap';
import { backspace } from '../../../../util/keymaps';

describe('ToolTipContentWithKeymap', () => {
	it('renders a rich description with the keymap shortcut', async () => {
		const { container } = render(
			<ToolTipContentWithKeymap description={<strong>Delete</strong>} keymap={backspace} />,
		);

		expect(screen.getByText('Delete')).toBeInTheDocument();
		expect(screen.getByText(/Backspace|⌫/)).toBeInTheDocument();
		await expect(container).toBeAccessible();
	});

	it('uses an explicit shortcut in place of the keymap', () => {
		render(<ToolTipContentWithKeymap keymap={backspace} shortcutOverride="Del" />);

		expect(screen.getByText('Del')).toBeInTheDocument();
		expect(screen.queryByText(/Backspace|⌫/)).toBeNull();
	});

	it('renders a description on its own and clears it when omitted', () => {
		const { rerender, container } = render(
			<ToolTipContentWithKeymap description="Emoji details" />,
		);

		expect(container).toHaveTextContent(/^Emoji details$/);

		rerender(<ToolTipContentWithKeymap />);

		expect(container).toBeEmptyDOMElement();
	});
});
