import React from 'react';

import { fireEvent, screen, waitFor } from '@testing-library/react';

import EmojiDeletePreview from '../../../../components/common/EmojiDeletePreview';
import { emojiErrorIconTestId } from '../../../../components/common/EmojiErrorMessage';
import {
	retryUploadButtonTestId,
	uploadEmojiButtonTestId,
} from '../../../../components/common/RetryableButton';
import { renderWithIntl } from '../../_testing-library';
import { teamWaveEmoji } from '../_component-test-data';

describe('EmojiDeletePreview', () => {
	it('asks for confirmation and cancels without deleting', () => {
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
		fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
		expect(onCloseDelete).toHaveBeenCalledTimes(1);
		expect(onDeleteEmoji).not.toHaveBeenCalled();
	});

	it('retries a failed removal and closes only on success', async () => {
		const onDeleteEmoji = jest.fn().mockResolvedValueOnce(false).mockResolvedValueOnce(true);
		const onCloseDelete = jest.fn();
		renderWithIntl(
			<EmojiDeletePreview
				emoji={teamWaveEmoji}
				onDeleteEmoji={onDeleteEmoji}
				onCloseDelete={onCloseDelete}
			/>,
		);

		fireEvent.click(screen.getByRole('button', { name: 'Remove' }));
		expect(screen.getByTestId('spinner-wrapper')).toBeInTheDocument();

		fireEvent.click(await screen.findByTestId(retryUploadButtonTestId));
		expect(onCloseDelete).not.toHaveBeenCalled();
		expect(onDeleteEmoji.mock.calls).toEqual([[teamWaveEmoji], [teamWaveEmoji]]);
		await waitFor(() => expect(onCloseDelete).toHaveBeenCalledTimes(1));
	});

	it('clears the previous failure when confirming a different emoji', async () => {
		const onDeleteEmoji = jest.fn().mockResolvedValue(false);
		const onCloseDelete = jest.fn();
		const { rerender } = renderWithIntl(
			<EmojiDeletePreview
				emoji={teamWaveEmoji}
				onDeleteEmoji={onDeleteEmoji}
				onCloseDelete={onCloseDelete}
			/>,
		);

		fireEvent.click(screen.getByRole('button', { name: 'Remove' }));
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
