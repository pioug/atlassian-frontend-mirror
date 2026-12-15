import React from 'react';

import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { mockExpEnabled } from '@atlassian/experiment-test-utils/mock-exp-enabled';

import { generateEmojiImage } from '../../../../api/ai/generateEmojiImage';
import {
	createEmojiWithRovoGenerateTestId,
	createEmojiWithRovoPromptTestId,
} from '../../../../components/common/CreateEmojiWithRovo';
import EmojiUploadPicker, {
	uploadEmojiNameInputTestId,
} from '../../../../components/common/EmojiUploadPicker';
import { fileUploadInputTestId } from '../../../../components/common/FileChooser';
import * as imageUtil from '../../../../util/image';
import { createPngFile } from '../../_test-data';
import { renderWithIntl } from '../../_testing-library';

jest.mock('../../../../api/ai/generateEmojiImage', () => ({
	generateEmojiImage: jest.fn(),
}));

describe('EmojiUploadPicker', () => {
	afterEach(() => jest.restoreAllMocks());

	it('cancels with the keyboard and returns focus to the upload trigger', async () => {
		const user = userEvent.setup();
		const onUploadCancelled = jest.fn();
		renderWithIntl(<button id="upload-trigger">Open emoji upload</button>);
		const trigger = screen.getByRole('button', { name: 'Open emoji upload' });
		await user.tab();
		expect(trigger).toHaveFocus();

		renderWithIntl(
			<EmojiUploadPicker onUploadEmoji={jest.fn()} onUploadCancelled={onUploadCancelled} />,
		);
		const cancel = screen.getByRole('button', { name: 'Cancel' });
		cancel.focus();
		await user.keyboard('{Enter}');

		expect(onUploadCancelled).toHaveBeenCalledTimes(1);
		await waitFor(() => expect(trigger).toHaveFocus());
	});

	it('sanitizes the initial name and updates it when the initial value changes', () => {
		const props = {
			onUploadEmoji: jest.fn(),
			onUploadCancelled: jest.fn(),
		};
		const { rerender } = renderWithIntl(
			<EmojiUploadPicker {...props} initialUploadName=":Team Wave!" />,
		);

		expect(screen.getByTestId(uploadEmojiNameInputTestId)).toHaveValue('Team_Wave');

		rerender(<EmojiUploadPicker {...props} initialUploadName="Lunch Time" />);

		expect(screen.getByTestId(uploadEmojiNameInputTestId)).toHaveValue('Lunch_Time');
	});

	it('rejects unsupported files and clears the preview error when the chooser is emptied', async () => {
		const user = userEvent.setup({ applyAccept: false });
		const onUploadEmoji = jest.fn();
		const onUploadPreviewErrorChange = jest.fn();
		renderWithIntl(
			<EmojiUploadPicker
				initialUploadName="wave"
				onUploadEmoji={onUploadEmoji}
				onUploadCancelled={jest.fn()}
				onUploadPreviewErrorChange={onUploadPreviewErrorChange}
			/>,
		);
		const input = screen.getByTestId(fileUploadInputTestId);

		await user.upload(input, new File(['text'], 'notes.txt', { type: 'text/plain' }));
		expect(onUploadPreviewErrorChange).toHaveBeenLastCalledWith(true);
		expect(onUploadEmoji).not.toHaveBeenCalled();

		// The empty native change event simulates a file chooser cancellation.
		fireEvent.change(input, { target: { files: [] } });
		expect(onUploadPreviewErrorChange).toHaveBeenLastCalledWith(false);
	});

	it('submits the previewed file, disables controls while uploading and retries after an error', async () => {
		const user = userEvent.setup();
		jest.spyOn(imageUtil, 'parseImage').mockResolvedValue(new Image());
		jest.spyOn(imageUtil, 'getNaturalImageSize').mockResolvedValue({ width: 32, height: 24 });
		const onUploadEmoji = jest.fn();
		const props = {
			initialUploadName: 'Team Wave',
			onUploadEmoji,
			onUploadCancelled: jest.fn(),
		};
		const { container, rerender } = renderWithIntl(<EmojiUploadPicker {...props} />);
		const file = createPngFile();

		expect(screen.getByRole('button', { name: 'Add emoji' })).toBeDisabled();
		await expect(container).toBeAccessible();
		await user.upload(screen.getByTestId(fileUploadInputTestId), [file]);
		await waitFor(() => expect(screen.getByRole('button', { name: 'Add emoji' })).toBeEnabled());
		await expect(container).toBeAccessible();
		await user.click(screen.getByRole('button', { name: 'Add emoji' }));

		await waitFor(() =>
			expect(onUploadEmoji).toHaveBeenCalledWith(
				expect.objectContaining({
					filename: file.name,
					shortName: ':Team_Wave:',
					width: 32,
					height: 24,
				}),
				false,
				expect.any(Function),
			),
		);

		expect(screen.getByRole('button', { name: /^Add emoji.*Loading$/ })).toBeDisabled();
		expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled();
		await expect(container).toBeAccessible();

		rerender(<EmojiUploadPicker {...props} errorMessage="This emoji name already exists" />);

		expect(screen.getByText('This emoji name already exists')).toBeInTheDocument();
		await expect(container).toBeAccessible();
		expect(screen.getByRole('button', { name: 'Add emoji' })).toBeEnabled();
		expect(screen.getByRole('button', { name: 'Cancel' })).toBeEnabled();
		await user.click(screen.getByRole('button', { name: 'Add emoji' }));

		await waitFor(() =>
			expect(onUploadEmoji).toHaveBeenNthCalledWith(
				2,
				expect.objectContaining({ filename: file.name }),
				true,
				expect.any(Function),
			),
		);
	});

	it('submits a preview with fallback dimensions when measuring the image fails', async () => {
		const user = userEvent.setup();
		jest.spyOn(imageUtil, 'parseImage').mockResolvedValue(new Image());
		jest.spyOn(imageUtil, 'getNaturalImageSize').mockRejectedValue(new Error('Could not measure'));
		const onUploadEmoji = jest.fn();
		renderWithIntl(
			<EmojiUploadPicker
				initialUploadName="Party"
				onUploadEmoji={onUploadEmoji}
				onUploadCancelled={jest.fn()}
			/>,
		);
		const file = createPngFile();

		await user.upload(screen.getByTestId(fileUploadInputTestId), [file]);
		await screen.findByAltText('Party');
		await user.click(screen.getByRole('button', { name: 'Add emoji' }));

		await waitFor(() =>
			expect(onUploadEmoji).toHaveBeenCalledWith(
				expect.objectContaining({ filename: file.name, width: 32, height: 32 }),
				false,
				expect.any(Function),
			),
		);
	});

	it('returns to file selection after the upload success callback runs', async () => {
		const user = userEvent.setup();
		jest.spyOn(imageUtil, 'parseImage').mockResolvedValue(new Image());
		jest.spyOn(imageUtil, 'getNaturalImageSize').mockResolvedValue({ width: 32, height: 24 });
		const onUploadEmoji = jest.fn();
		renderWithIntl(
			<EmojiUploadPicker
				initialUploadName="Party"
				onUploadEmoji={onUploadEmoji}
				onUploadCancelled={jest.fn()}
			/>,
		);

		await user.upload(screen.getByTestId(fileUploadInputTestId), [createPngFile()]);
		await screen.findByAltText('Party');
		await user.click(screen.getByRole('button', { name: 'Add emoji' }));
		await waitFor(() => expect(onUploadEmoji).toHaveBeenCalledTimes(1));

		const [, , onSuccess] = onUploadEmoji.mock.calls[0];
		act(() => onSuccess());

		expect(screen.queryByAltText('Party')).not.toBeInTheDocument();
		expect(screen.getByRole('button', { name: 'Select or drop an image' })).toBeEnabled();
		expect(screen.getByRole('button', { name: 'Add emoji' })).toBeDisabled();
		expect(screen.getByRole('button', { name: 'Cancel' })).toBeEnabled();
	});

	it.each([
		{ existingName: undefined, expectedName: 'happy_dog' },
		{ existingName: 'My Emoji', expectedName: 'My_Emoji' },
	])(
		'hands the generated image to the upload form with name $expectedName',
		async ({ existingName, expectedName }) => {
			mockExpEnabled('confluence_ai_generated_emojis');
			jest.mocked(generateEmojiImage).mockResolvedValueOnce({ imageData: 'BASE64DATA' });
			const user = userEvent.setup();
			renderWithIntl(
				<EmojiUploadPicker
					contentId="page-123"
					onUploadEmoji={jest.fn()}
					onUploadCancelled={jest.fn()}
				/>,
			);

			if (existingName) {
				await user.type(screen.getByTestId(uploadEmojiNameInputTestId), existingName);
			}
			await user.type(screen.getByTestId(createEmojiWithRovoPromptTestId), 'happy dog');
			await user.click(screen.getByTestId(createEmojiWithRovoGenerateTestId));

			expect(await screen.findByAltText(expectedName)).toHaveAttribute(
				'src',
				'data:image/png;base64,BASE64DATA',
			);
			expect(screen.getByTestId(uploadEmojiNameInputTestId)).toHaveValue(expectedName);
			expect(screen.getByRole('button', { name: 'Add emoji' })).toBeEnabled();
		},
	);

	it('cancels without bubbling and restores focus to the trigger', async () => {
		const onUploadCancelled = jest.fn();
		const onParentClick = jest.fn();
		renderWithIntl(<button id="upload-trigger">Open emoji upload</button>);
		const trigger = screen.getByRole('button', { name: 'Open emoji upload' });
		trigger.focus();
		renderWithIntl(
			<div onClick={onParentClick}>
				<EmojiUploadPicker onUploadEmoji={jest.fn()} onUploadCancelled={onUploadCancelled} />
			</div>,
		);
		const cancel = screen.getByRole('button', { name: 'Cancel' });
		cancel.focus();

		// The assertion checks whether this DOM event was canceled.
		expect(fireEvent.click(cancel)).toBe(false);
		expect(onUploadCancelled).toHaveBeenCalledTimes(1);
		expect(onParentClick).not.toHaveBeenCalled();
		await waitFor(() => expect(trigger).toHaveFocus());
	});
});
