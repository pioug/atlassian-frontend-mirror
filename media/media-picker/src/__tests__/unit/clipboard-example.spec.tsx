import React from 'react';

import { screen } from '@atlassian/testing-library/screen';
import { act, render } from '@atlassian/testing-library/testing-library/react';
import { userEvent } from '@atlassian/testing-library/user-event';

import ClipboardExample from '../../../examples/4-clipboard';
import { ClipboardLoader } from '../../components/clipboard';

jest.mock('../../components/clipboard', () => ({ ClipboardLoader: jest.fn(() => null) }));

const clipboard = jest.mocked(ClipboardLoader);

it('provides the visible captions as checkbox names', () => {
	render(<ClipboardExample />);

	expect(screen.getByRole('checkbox', { name: 'Connected to users collection' })).toBeChecked();
	expect(screen.getByRole('checkbox', { name: 'Active' })).toBeChecked();
});

it.each(['pointer', 'keyboard'] as const)(
	'closes the pasted image using %s input',
	async (input) => {
		const user = userEvent.setup();
		render(<ClipboardExample />);

		const onPreviewUpdate = clipboard.mock.lastCall?.[0].onPreviewUpdate;
		if (!onPreviewUpdate) {
			throw new Error('Clipboard example did not register its image-preview callback');
		}

		const png =
			'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jR2QAAAAASUVORK5CYII=';
		const bytes = Uint8Array.from(atob(png), (character) => character.charCodeAt(0));
		const file = new Blob([bytes], { type: 'image/png' });
		await act(async () => {
			onPreviewUpdate({
				file: {
					id: 'clipboard-image',
					name: 'image.png',
					size: file.size,
					creationDate: 0,
					type: 'image',
				},
				preview: { file, dimensions: { width: 1, height: 1 }, scaleFactor: 1 },
			});
		});
		await screen.findByTitle('Click X button to close');
		const close = screen.getByRole('button', { name: 'X' });

		if (input === 'pointer') {
			await user.click(close);
		} else {
			close.focus();
			await user.keyboard('{Enter}');
		}

		expect(screen.queryByTitle('Click X button to close')).not.toBeInTheDocument();
		expect(screen.queryByRole('button', { name: 'X' })).not.toBeInTheDocument();
		expect(screen.getByRole('heading', { name: 'Clipboard example' })).toBeVisible();
	},
);
