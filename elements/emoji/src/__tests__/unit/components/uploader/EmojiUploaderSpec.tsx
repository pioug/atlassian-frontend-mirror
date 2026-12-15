import React from 'react';

import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import AnalyticsListener from '@atlaskit/analytics-next/AnalyticsListener';
// These imports are not included in the manifest file to avoid circular package dependencies blocking our Typescript and bundling tooling
import { MockEmojiResource } from '@atlaskit/util-data-test/mock-emoji-resource';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import EmojiUploadPicker, {
	cancelEmojiUploadPickerTestId,
	uploadEmojiComponentTestId,
	uploadEmojiNameInputTestId,
} from '../../../../components/common/EmojiUploadPicker';
import { messages } from '../../../../components/i18n';
import EmojiUploader, { type Props } from '../../../../components/uploader/EmojiUploader';
import type { EmojiProvider } from '../../../../types';
import { selectedFileEvent } from '../../../../util/analytics/selectedFileEvent';
import { uploadCancelButton } from '../../../../util/analytics/uploadCancelButton';
import { uploadConfirmButton } from '../../../../util/analytics/uploadConfirmButton';
import { uploadFailedEvent } from '../../../../util/analytics/uploadFailedEvent';
import { uploadSucceededEvent } from '../../../../util/analytics/uploadSucceededEvent';
import * as ImageUtil from '../../../../util/image';
import {
	getEmojiResourcePromise,
	createPngFile,
	pngDataURL,
	pngFileUploadData,
} from '../../_test-data';
import { renderWithIntl } from '../../_testing-library';
import * as helperTestingLibrary from '../picker/_emoji-picker-helpers-testing-library';

const sampleEmoji = {
	name: 'Sample',
	shortName: ':sample:',
	width: 30,
	height: 30,
};

export function setupUploader(props?: Props, onEvent?: () => void): void {
	const uploaderProps: Props = {
		...props,
	} as Props;

	if (!props || !props.emojiProvider) {
		uploaderProps.emojiProvider = getEmojiResourcePromise();
	}

	onEvent
		? renderWithIntl(
				<AnalyticsListener channel="fabric-elements" onEvent={onEvent}>
					<EmojiUploader {...uploaderProps} />
				</AnalyticsListener>,
			)
		: renderWithIntl(<EmojiUploader {...uploaderProps} />);
}

describe('<EmojiUploader />', () => {
	it.each([
		['enabled', passGate, true],
		['disabled', failGate, false],
	])(
		'handles duplicate emoji name errors when the accessibility gate is %s',
		async (_, setGate, enabled) => {
			setGate('platform_ally_emoji_fixes_various');
			const onUploadEmoji = jest.fn();
			const onUploadCancelled = jest.fn();
			const props = { onUploadEmoji, onUploadCancelled, initialUploadName: 'sample' };
			const { rerender } = renderWithIntl(<EmojiUploadPicker {...props} />);
			const input = screen.getByTestId(uploadEmojiNameInputTestId);
			const cancelButton = screen.getByTestId(cancelEmojiUploadPickerTestId);
			cancelButton.focus();

			rerender(
				<EmojiUploadPicker {...props} errorMessage={messages.emojiDuplicateName.defaultMessage} />,
			);

			const error = screen.getByText(messages.emojiDuplicateName.defaultMessage);
			if (enabled) {
				const alert = error.closest('#new-emoji-name-error');
				await waitFor(() => expect(input).toHaveFocus());
				expect(alert).toHaveAttribute('id', input.getAttribute('aria-describedby'));
				expect(alert).toHaveAttribute('role', 'alert');
				expect(alert).toHaveAttribute('aria-atomic', 'true');
			} else {
				expect(input).not.toHaveAttribute('aria-describedby');
				expect(cancelButton).toHaveFocus();
			}
		},
	);

	const uploadPreviewShown = () => {
		const emoji = helperTestingLibrary.getUploadPreview();
		expect(emoji).toHaveAttribute('alt', 'sample');
		expect(emoji.getAttribute('src')).toBe(pngDataURL);
	};

	const typeEmojiName = async (user: ReturnType<typeof userEvent.setup>) => {
		const emojiNameInput = await screen.findByTestId(uploadEmojiNameInputTestId);
		expect(emojiNameInput).toBeInTheDocument();
		await helperTestingLibrary.typeEmojiName(user, sampleEmoji.shortName);
	};

	describe('display', () => {
		it('waits for the emoji provider before mounting the upload panel', () => {
			setupUploader({ emojiProvider: new Promise<EmojiProvider>(() => {}) });

			expect(screen.queryByTestId(uploadEmojiComponentTestId)).toBeNull();
		});

		it('should display emoji file chooser initially', async () => {
			setupUploader();
			const fileChooser = await screen.findByTestId('choose-file-button');
			expect(fileChooser).toBeInTheDocument();
			expect(fileChooser).toBeEnabled();
		});

		it('should show text input', async () => {
			setupUploader();
			const input = await screen.findByTestId('upload-emoji-name-input');
			expect(input).toBeInTheDocument();
		});

		it('should have emoji upload component', async () => {
			setupUploader();
			const component = await screen.findByTestId('upload-emoji-component');
			expect(component).toBeInTheDocument();
		});
	});

	describe('layout', () => {
		const findUploaderWrapper = async () => {
			const component = await screen.findByTestId(uploadEmojiComponentTestId);
			return component.parentElement?.parentElement as HTMLElement;
		};

		it('fits the emoji picker footer by default', async () => {
			setupUploader();
			const wrapper = await findUploaderWrapper();
			expect(wrapper).toHaveCompiledCss('width', '350px');
			expect(wrapper).toHaveCompiledCss('min-width', '350px');
		});

		it('fills its container when shouldFitContainer is set', async () => {
			setupUploader({ shouldFitContainer: true } as Props);
			const wrapper = await findUploaderWrapper();
			expect(wrapper).toHaveCompiledCss('display', 'flex');
			expect(wrapper).not.toHaveCompiledCss('width', '350px');
			expect(wrapper).not.toHaveCompiledCss('min-width', '350px');
		});
	});

	describe('onUploadCancelled', () => {
		let onEvent: jest.Mock;
		let onUploadCancelled: jest.Mock;
		let emojiProvider: Promise<any>;

		beforeEach(() => {
			jest.spyOn(ImageUtil, 'parseImage').mockImplementation(() => Promise.resolve(new Image()));
			jest.spyOn(ImageUtil, 'hasFileExceededSize').mockImplementation(() => false);
			jest
				.spyOn(ImageUtil, 'getNaturalImageSize')
				.mockImplementation(() => Promise.resolve({ width: 30, height: 30 }));

			onEvent = jest.fn();
			onUploadCancelled = jest.fn();
			emojiProvider = getEmojiResourcePromise({ uploadSupported: true });
			setupUploader({ emojiProvider, onUploadCancelled } as Props, onEvent);
		});

		it('is called when Cancel is clicked, after the cancel analytics event', async () => {
			(await screen.findByTestId(cancelEmojiUploadPickerTestId)).click();

			expect(onUploadCancelled).toHaveBeenCalledTimes(1);
			expect(onEvent).toHaveBeenLastCalledWith(
				expect.objectContaining({ payload: uploadCancelButton() }),
				'fabric-elements',
			);
		});

		it('is called when Escape is pressed in the name field', async () => {
			const user = userEvent.setup();
			const input = await screen.findByTestId(uploadEmojiNameInputTestId);
			act(() => input.focus());
			await user.keyboard('{Escape}');

			expect(onUploadCancelled).toHaveBeenCalledTimes(1);
		});

		it('is not called when an emoji is uploaded', async () => {
			const user = userEvent.setup();
			const provider = await emojiProvider;
			await typeEmojiName(user);
			await helperTestingLibrary.chooseFile(user, createPngFile());
			const addEmojiButton = screen.getByRole('button', {
				name: messages.addEmojiLabel.defaultMessage,
			});
			await waitFor(() => expect(addEmojiButton).toBeEnabled());
			addEmojiButton.click();

			await waitFor(() => expect(provider.getUploads()).toHaveLength(1));
			expect(onUploadCancelled).not.toHaveBeenCalled();
		});
	});

	describe('upload', () => {
		let onEvent: () => void;
		let emojiProvider: Promise<any>;

		beforeEach(async () => {
			jest.spyOn(ImageUtil, 'parseImage').mockImplementation(() => Promise.resolve(new Image()));

			jest.spyOn(ImageUtil, 'hasFileExceededSize').mockImplementation(() => false);

			jest.spyOn(ImageUtil, 'getNaturalImageSize').mockImplementation(() =>
				Promise.resolve({
					width: 30,
					height: 30,
				}),
			);

			onEvent = jest.fn();
			emojiProvider = getEmojiResourcePromise({
				uploadSupported: true,
			});
			setupUploader(
				{
					emojiProvider,
				},
				onEvent,
			);
		});

		it('Main upload flow', async () => {
			const user = userEvent.setup();
			const provider = await emojiProvider;

			await typeEmojiName(user);

			await helperTestingLibrary.chooseFile(user, createPngFile());
			const addEmojiButton = await screen.findByRole('button', {
				name: messages.addEmojiLabel.defaultMessage,
			});
			await waitFor(uploadPreviewShown);
			addEmojiButton.click();

			await waitFor(() => expect(provider.getUploads().length).toBeGreaterThan(0));
			// Check uploaded emoji
			const uploads = provider.getUploads();
			expect(uploads).toHaveLength(1);
			const upload = uploads[0];
			expect(upload.upload).toEqual({
				...sampleEmoji,
				...pngFileUploadData,
			});
			expect(onEvent).toHaveBeenCalledTimes(3);

			expect(onEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					payload: selectedFileEvent(),
				}),
				'fabric-elements',
			);
			expect(onEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					payload: uploadConfirmButton({ retry: false }),
				}),
				'fabric-elements',
			);
			expect(onEvent).toHaveBeenLastCalledWith(
				expect.objectContaining({
					payload: uploadSucceededEvent({
						duration: expect.any(Number),
					}),
				}),
				'fabric-elements',
			);
			expect(await screen.findByTestId('upload-emoji-component')).toBeInTheDocument();
		});

		it('Upload failure with invalid file', async () => {
			const user = userEvent.setup();
			jest
				.spyOn(ImageUtil, 'parseImage')
				.mockImplementation(() => Promise.reject(new Error('file error')));

			await emojiProvider;

			await typeEmojiName(user);

			await helperTestingLibrary.chooseFile(user, createPngFile());

			const errorMessage = await screen.findByTestId('emoji-error-message');
			expect(errorMessage.textContent).toContain(messages.emojiInvalidImage.defaultMessage);
		});

		it('should show error if file too big', async () => {
			const user = userEvent.setup();
			jest.spyOn(ImageUtil, 'hasFileExceededSize').mockImplementation(() => true);

			await emojiProvider;

			const emojiNameInput = await screen.findByTestId(uploadEmojiNameInputTestId);
			expect(emojiNameInput).toBeInTheDocument();
			await helperTestingLibrary.typeEmojiName(user, sampleEmoji.shortName);

			await helperTestingLibrary.chooseFile(user, createPngFile());

			expect(await screen.findByTestId('upload-emoji-component')).toBeInTheDocument();

			const errorMessage = await screen.findByTestId('emoji-error-message');
			expect(errorMessage.textContent).toContain(messages.emojiImageTooBig.defaultMessage);
		});

		it('should go back when cancel clicked', async () => {
			const user = userEvent.setup();
			await typeEmojiName(user);

			await helperTestingLibrary.chooseFile(user, createPngFile());

			expect(
				await screen.findByRole('button', { name: messages.addEmojiLabel.defaultMessage }),
			).toBeInTheDocument();

			await waitFor(uploadPreviewShown);

			const cancelLink = await screen.findByTestId(cancelEmojiUploadPickerTestId);
			cancelLink.click();
			// Should be back to initial screen
			expect(await screen.findByTestId('upload-emoji-component')).toBeInTheDocument();

			expect(onEvent).toHaveBeenCalledTimes(2);

			expect(onEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					payload: selectedFileEvent(),
				}),
				'fabric-elements',
			);
			expect(onEvent).toHaveBeenLastCalledWith(
				expect.objectContaining({
					payload: uploadCancelButton(),
				}),
				'fabric-elements',
			);
		});

		it('retry on upload error', async () => {
			const user = userEvent.setup();
			const provider = await emojiProvider;
			await typeEmojiName(user);

			await helperTestingLibrary.chooseFile(user, createPngFile());
			const addEmojiButton = await screen.findByRole('button', {
				name: messages.addEmojiLabel.defaultMessage,
			});
			await waitFor(() => expect(addEmojiButton).toBeEnabled());

			const upload = jest
				.spyOn(MockEmojiResource.prototype, 'uploadCustomEmoji')
				.mockRejectedValueOnce(new Error('upload error'));
			const logError = jest.spyOn(console, 'error').mockImplementation();
			try {
				addEmojiButton.click();
				expect((await screen.findByTestId('emoji-error-message')).textContent).toContain(
					messages.emojiUploadFailed.defaultMessage,
				);
				expect(upload).toHaveBeenCalledTimes(1);
			} finally {
				upload.mockRestore();
				logError.mockRestore();
			}

			// Successfully upload this time
			addEmojiButton.click();
			await waitFor(() => expect(provider.getUploads().length).toBeGreaterThan(0));

			expect(onEvent).toHaveBeenCalledTimes(5);

			expect(onEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					payload: selectedFileEvent(),
				}),
				'fabric-elements',
			);
			expect(onEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					payload: uploadConfirmButton({ retry: false }),
				}),
				'fabric-elements',
			);
			expect(onEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					payload: uploadFailedEvent({
						duration: expect.any(Number),
						reason: 'Upload failed',
					}),
				}),
				'fabric-elements',
			);
			expect(onEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					payload: uploadConfirmButton({ retry: true }),
				}),
				'fabric-elements',
			);
			expect(onEvent).toHaveBeenLastCalledWith(
				expect.objectContaining({
					payload: uploadSucceededEvent({
						duration: expect.any(Number),
					}),
				}),
				'fabric-elements',
			);
		});
	});

	describe('Accessibility', () => {
		let emojiProvider: Promise<any>;

		beforeEach(async () => {
			jest.spyOn(ImageUtil, 'parseImage').mockImplementation(() => Promise.resolve(new Image()));

			jest.spyOn(ImageUtil, 'hasFileExceededSize').mockImplementation(() => false);

			jest.spyOn(ImageUtil, 'getNaturalImageSize').mockImplementation(() =>
				Promise.resolve({
					width: 30,
					height: 30,
				}),
			);

			emojiProvider = getEmojiResourcePromise({
				uploadSupported: true,
			});
		});

		it('emoji upload picker should have no accessibility violations', async () => {
			const { container } = renderWithIntl(<EmojiUploader emojiProvider={emojiProvider} />);

			const uploadEmojiComponent = await screen.findByTestId(uploadEmojiComponentTestId);

			expect(uploadEmojiComponent).toBeInTheDocument();

			await expect(container).toBeAccessible();
		});

		it('emoji upload preview should have no accessibility violations', async () => {
			const user = userEvent.setup();
			const { container } = renderWithIntl(<EmojiUploader emojiProvider={emojiProvider} />);

			const emojiNameInput = await screen.findByTestId(uploadEmojiNameInputTestId);
			expect(emojiNameInput).toBeInTheDocument();

			// type name
			await helperTestingLibrary.typeEmojiName(user, ':cheese burger:');

			// choose file
			await helperTestingLibrary.chooseFile(user, createPngFile());

			await waitFor(() => expect(helperTestingLibrary.getUploadPreview()).toBeInTheDocument());

			await expect(container).toBeAccessible();
		});

		it('emoji upload preview error should have no accessibility violations', async () => {
			const user = userEvent.setup();
			jest.spyOn(ImageUtil, 'hasFileExceededSize').mockImplementation(() => true);

			const { container } = renderWithIntl(<EmojiUploader emojiProvider={emojiProvider} />);

			const emojiNameInput = await screen.findByTestId(uploadEmojiNameInputTestId);
			expect(emojiNameInput).toBeInTheDocument();

			// type name
			await helperTestingLibrary.typeEmojiName(user, ':cheese burger:');

			// choose file
			await helperTestingLibrary.chooseFile(user, createPngFile());

			await waitFor(() => {
				expect(helperTestingLibrary.getEmojiErrorMessage()).toBeInTheDocument();
			});

			await expect(container).toBeAccessible();
		});
	});
});
