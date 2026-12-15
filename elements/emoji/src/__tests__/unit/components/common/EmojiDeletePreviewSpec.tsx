import React from 'react';

import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import EmojiDeletePreview from '../../../../components/common/EmojiDeletePreview';
import { emojiErrorIconTestId } from '../../../../components/common/EmojiErrorMessage';
import {
	retryUploadButtonTestId,
	uploadEmojiButtonTestId,
} from '../../../../components/common/RetryableButton';
import { renderWithIntl } from '../../_testing-library';
import { teamWaveEmoji } from '../_component-test-data';

describe('EmojiDeletePreview', () => {
	it('asks for confirmation and cancels without deleting', async () => {
		const user = userEvent.setup();
		const onDeleteEmoji = jest.fn();
		const onCloseDelete = jest.fn();
		renderWithIntl(
			<EmojiDeletePreview
				emoji={teamWaveEmoji}
				onDeleteEmoji={onDeleteEmoji}
				onCloseDelete={onCloseDelete}
			/>,
		);

		expect(screen.getByRole('heading', { name: 'Remove emoji' })).toBeInTheDocument();
		expect(screen.getByText(/:team-wave:/)).toBeInTheDocument();
		await user.click(screen.getByRole('button', { name: 'Cancel' }));
		expect(onCloseDelete).toHaveBeenCalledTimes(1);
		expect(onDeleteEmoji).not.toHaveBeenCalled();
	});

	it('reaches the named removal action and cancels from the keyboard', async () => {
		const user = userEvent.setup();
		const onDeleteEmoji = jest.fn();
		const onCloseDelete = jest.fn();
		const { container } = renderWithIntl(
			<EmojiDeletePreview
				emoji={teamWaveEmoji}
				onDeleteEmoji={onDeleteEmoji}
				onCloseDelete={onCloseDelete}
			/>,
		);
		const cancelButton = screen.getByRole('button', { name: 'Cancel' });
		expect(screen.getByRole('button', { name: 'Remove' })).toHaveFocus();
		await expect(container).toBeAccessible();

		await user.tab({ shift: true });
		expect(cancelButton).toHaveFocus();
		await user.keyboard('{Enter}');
		expect(onCloseDelete).toHaveBeenCalledTimes(1);
		expect(onDeleteEmoji).not.toHaveBeenCalled();
	});

	it('retries a failed removal and closes only on success', async () => {
		const user = userEvent.setup();
		let completeDeletion = (_success: boolean) => {};
		const onDeleteEmoji = jest.fn(
			() =>
				new Promise<boolean>((resolve) => {
					completeDeletion = resolve;
				}),
		);
		const onCloseDelete = jest.fn();
		const { container } = renderWithIntl(
			<EmojiDeletePreview
				emoji={teamWaveEmoji}
				onDeleteEmoji={onDeleteEmoji}
				onCloseDelete={onCloseDelete}
			/>,
		);

		await user.click(screen.getByRole('button', { name: 'Remove' }));
		expect(screen.getByTestId('spinner-wrapper')).toBeInTheDocument();
		await expect(container).toBeAccessible();

		await act(async () => completeDeletion(false));
		const retry = await screen.findByTestId(retryUploadButtonTestId);
		await expect(container).toBeAccessible();
		await user.click(retry);
		expect(onCloseDelete).not.toHaveBeenCalled();
		expect(onDeleteEmoji.mock.calls).toEqual([[teamWaveEmoji], [teamWaveEmoji]]);
		await act(async () => completeDeletion(true));
		await waitFor(() => expect(onCloseDelete).toHaveBeenCalledTimes(1));
	});

	it('clears the previous failure when confirming a different emoji', async () => {
		const user = userEvent.setup();
		const onDeleteEmoji = jest.fn().mockResolvedValue(false);
		const onCloseDelete = jest.fn();
		const { rerender } = renderWithIntl(
			<EmojiDeletePreview
				emoji={teamWaveEmoji}
				onDeleteEmoji={onDeleteEmoji}
				onCloseDelete={onCloseDelete}
			/>,
		);

		await user.click(screen.getByRole('button', { name: 'Remove' }));
		expect(await screen.findByTestId(emojiErrorIconTestId)).toBeInTheDocument();

		rerender(
			<EmojiDeletePreview
				emoji={{ ...teamWaveEmoji, id: 'new-wave', shortName: ':new-wave:' }}
				onDeleteEmoji={onDeleteEmoji}
				onCloseDelete={onCloseDelete}
			/>,
		);

		expect(screen.queryByTestId(emojiErrorIconTestId)).toBeNull();
		expect(screen.getByTestId(uploadEmojiButtonTestId)).toBeInTheDocument();
	});
});
