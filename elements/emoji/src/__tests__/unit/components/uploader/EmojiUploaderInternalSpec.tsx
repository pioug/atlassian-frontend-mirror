import React from 'react';

import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import EmojiUploadComponent from '../../../../components/uploader/EmojiUploadComponent';
import { EmojiUploaderInternal } from '../../../../components/uploader/EmojiUploaderInternal';
import { getEmojiResourcePromise } from '../../_test-data';
import { renderWithIntl } from '../../_testing-library';

describe('EmojiUploaderInternal', () => {
	it('loads the upload panel once the emoji resource resolves', async () => {
		let resolveProvider!: (provider: Awaited<ReturnType<typeof getEmojiResourcePromise>>) => void;
		const emojiProvider = new Promise<Awaited<ReturnType<typeof getEmojiResourcePromise>>>(
			(resolve) => {
				resolveProvider = resolve;
			},
		);
		const { container } = renderWithIntl(<EmojiUploaderInternal emojiProvider={emojiProvider} />);

		expect(screen.queryByTestId('upload-emoji-component')).toBeNull();
		await expect(container).toBeAccessible();

		resolveProvider(await getEmojiResourcePromise());
		expect(await screen.findByTestId('upload-emoji-component')).toBeInTheDocument();
		await expect(container).toBeAccessible();
	});
});

describe('EmojiUploadComponent accessibility', () => {
	it('renders the real upload form and supports keyboard cancellation', async () => {
		const user = userEvent.setup();
		const emojiProvider = await getEmojiResourcePromise();
		const onUploadCancelled = jest.fn();
		const { container } = renderWithIntl(
			<EmojiUploadComponent emojiProvider={emojiProvider} onUploadCancelled={onUploadCancelled} />,
		);

		expect(screen.getByRole('button', { name: 'Add emoji' })).toBeDisabled();
		const cancel = screen.getByRole('button', { name: 'Cancel' });
		cancel.focus();
		await user.keyboard('{Enter}');
		expect(onUploadCancelled).toHaveBeenCalledTimes(1);
		await expect(container).toBeAccessible();
	});
});
