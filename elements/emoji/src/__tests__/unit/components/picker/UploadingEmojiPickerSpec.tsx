import console from 'console';

import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import FeatureGates from '@atlaskit/feature-gate-js-client/feature-gates';
// These imports are not included in the manifest file to avoid circular package dependencies blocking our Typescript and bundling tooling
import { MockEmojiResource } from '@atlaskit/util-data-test/mock-emoji-resource';
import { skipAutoA11yFile } from '@atlassian/a11y-jest-testing/skip-file-decorator';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import EmojiRepository from '../../../../api/EmojiRepository';
import { emojiDeletePreviewTestId } from '../../../../components/common/EmojiDeletePreview';
import {
	cancelEmojiUploadPickerTestId,
	uploadEmojiNameInputTestId,
} from '../../../../components/common/EmojiUploadPicker';
import {
	chooseFileButtonTestId,
	fileUploadInputTestId,
} from '../../../../components/common/FileChooser';
import { messages } from '../../../../components/i18n';
import * as scrollToRowModule from '../../../../components/picker/scrollToRow';
import { deleteBeginEvent } from '../../../../util/analytics/deleteBeginEvent';
import { deleteCancelEvent } from '../../../../util/analytics/deleteCancelEvent';
import { deleteConfirmEvent } from '../../../../util/analytics/deleteConfirmEvent';
import { selectedFileEvent } from '../../../../util/analytics/selectedFileEvent';
import { ufoExperiences } from '../../../../util/analytics/ufoExperiences';
import { uploadBeginButton } from '../../../../util/analytics/uploadBeginButton';
import { uploadCancelButton } from '../../../../util/analytics/uploadCancelButton';
import { uploadConfirmButton } from '../../../../util/analytics/uploadConfirmButton';
import { uploadFailedEvent } from '../../../../util/analytics/uploadFailedEvent';
import { uploadSucceededEvent } from '../../../../util/analytics/uploadSucceededEvent';
import * as constants from '../../../../util/constants';
import * as ImageUtil from '../../../../util/image';
import {
	atlassianEmojis,
	createPngFile,
	getEmojiResourcePromise,
	getEmojiResourcePromiseFromRepository,
	getNonUploadingEmojiResourcePromise,
	mediaEmoji,
	pngFileUploadData,
	siteEmojiFoo,
	standardEmojis,
} from '../../_test-data';
import * as helperTestingLibrary from './_emoji-picker-helpers-testing-library';
import * as helper from './_emoji-picker-test-helpers';

// This file exposes one or more accessibility violations. Testing is currently skipped but violations need to
// be fixed in a timely manner or result in escalation. Once all violations have been fixed, you can remove
// the next line and associated import. For more information, see go/afm-a11y-tooling:jest
skipAutoA11yFile();

// Turn off delay to allow using user events with fake timers
const userEventWithoutDelay = userEvent.setup({ delay: null });
const createSvgFile = (): File =>
	new File(['<svg xmlns="http://www.w3.org/2000/svg"></svg>'], 'unsupported.svg', {
		type: 'image/svg+xml',
	});
let initializeCompletedSpy: jest.SpiedFunction<typeof FeatureGates.initializeCompleted>;
let checkGateSpy: jest.SpiedFunction<typeof FeatureGates.checkGate>;

describe('<UploadingEmojiPicker />', () => {
	let onEvent: jest.SpyInstance;
	let ufoStartSpy: jest.SpyInstance;
	let ufoSuccessSpy: jest.SpyInstance;
	let ufoFailureSpy: jest.SpyInstance;

	const experience = ufoExperiences['emoji-uploaded'];

	beforeEach(async () => {
		onEvent = jest.fn();
		ufoStartSpy = jest.spyOn(experience, 'start');
		ufoSuccessSpy = jest.spyOn(experience, 'success');
		ufoFailureSpy = jest.spyOn(experience, 'failure');
		initializeCompletedSpy = jest.spyOn(FeatureGates, 'initializeCompleted').mockReturnValue(true);
		checkGateSpy = jest.spyOn(FeatureGates, 'checkGate').mockReturnValue(false);
	});

	afterEach(() => {
		jest.useRealTimers();
		jest.clearAllMocks();
		ufoStartSpy.mockClear();
		ufoSuccessSpy.mockClear();
		ufoFailureSpy.mockClear();
		checkGateSpy.mockRestore();
		initializeCompletedSpy.mockRestore();
	});

	beforeAll(() => {
		// scrolling of the virutal list doesn't work out of the box for the tests
		// mocking `scrollToRow` for all tests
		jest
			.spyOn(scrollToRowModule, 'scrollToRow')
			.mockImplementation((listRef?: any, index?: number) =>
				helperTestingLibrary.scrollToIndex(index || 0),
			);

		// set search debounce to 0
		Object.defineProperty(constants, 'EMOJI_SEARCH_DEBOUNCE', { value: 0 });
	});

	describe('upload', () => {
		let consoleError: jest.SpyInstance;
		let emojiProvider: Promise<any>;

		beforeEach(() => {
			consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});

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

		afterEach(() => {
			consoleError.mockRestore();
			ufoStartSpy.mockClear();
			ufoSuccessSpy.mockClear();
			ufoFailureSpy.mockClear();
		});

		it('Non-uploading EmojiResource - no upload UI', async () => {
			const emojiProvider = getNonUploadingEmojiResourcePromise();
			await helper.setupPicker({ emojiProvider });

			await waitFor(() => {
				expect(helperTestingLibrary.getEmojiActionsSection()).toBeInTheDocument();
				expect(helperTestingLibrary.queryAddCustomEmojiButton()).not.toBeInTheDocument();
			});
		});

		it('UploadingEmojiResource - "without media token" - no upload UI', async () => {
			await helper.setupPicker();

			await waitFor(() => {
				expect(helperTestingLibrary.getEmojiActionsSection()).toBeInTheDocument();
				expect(helperTestingLibrary.queryAddCustomEmojiButton()).not.toBeInTheDocument();
			});
		});

		it('UploadingEmojiResource - "with media token" - upload UI', async () => {
			await helper.setupPicker({ emojiProvider });

			await waitFor(() => {
				expect(helperTestingLibrary.getEmojiActionsSection()).toBeInTheDocument();
				expect(helperTestingLibrary.queryAddCustomEmojiButton()).toBeInTheDocument();
			});
		});

		it('Upload main flow interaction', async () => {
			const user = userEvent.setup();
			onEvent = jest.fn();
			const emojiProvider = getEmojiResourcePromise({
				uploadSupported: true,
				currentUser: { id: 'blackpanther' },
			});
			await helper.setupPicker(
				{
					emojiProvider,
					hideToneSelector: true,
				},
				undefined,
				onEvent,
			);
			const provider = await emojiProvider;

			// click add
			await waitFor(() => {
				expect(helperTestingLibrary.getEmojiActionsSection()).toBeInTheDocument();
			});

			const addCustomEmojiButton = await helperTestingLibrary.getAddCustomEmojiButton();
			await userEvent.click(addCustomEmojiButton);

			await waitFor(() => {
				expect(helperTestingLibrary.getUploadEmojiNameInput()).toBeInTheDocument();
			});

			// type name
			await helperTestingLibrary.typeEmojiName(user, ':cheese burger:');

			// choose file
			await helperTestingLibrary.chooseFile(user, createPngFile());

			// check upload preview is shown
			await waitFor(() => {
				expect(helperTestingLibrary.getUploadPreview()).toBeInTheDocument();
			});

			expect(helperTestingLibrary.getUploadPreview()).toHaveAttribute('alt', 'cheese_burger');

			jest.useFakeTimers();
			// trigger upload
			const uploadEmojiButton = helperTestingLibrary.getUploadEmojiButton();
			await userEventWithoutDelay.click(uploadEmojiButton);
			// wait for upload
			await waitFor(() => {
				expect(provider.getUploads().length).toEqual(1);
			});

			const uploads = provider.getUploads();
			const upload = uploads[0];
			expect(upload.upload).toEqual({
				name: 'Cheese burger',
				shortName: ':cheese_burger:',
				...pngFileUploadData,
				width: 30,
				height: 30,
			});

			await helperTestingLibrary.scrollToIndex(
				Math.round(standardEmojis.length) + Math.round(atlassianEmojis.length),
			);
			await waitFor(() => {
				// upload preview should disappear
				expect(screen.queryByTestId(cancelEmojiUploadPickerTestId)).not.toBeInTheDocument();
			});
			// list is scrolled to the new emoji, with preview emoji shown as well
			expect(helperTestingLibrary.getVirtualList()).toBeInTheDocument();
			expect(
				within(helperTestingLibrary.getVirtualList()).getAllByTestId('image-emoji-:cheese_burger:')
					.length,
			).toBe(2);
			// picker footer is in the view
			expect(helperTestingLibrary.getEmojiPickerFooter()).toBeInTheDocument();

			// picker footer is displaying the uploaded emoji
			expect(
				within(helperTestingLibrary.getEmojiPickerFooter()).getByTestId(
					'image-emoji-:cheese_burger:',
				),
			).toBeInTheDocument();

			expect(onEvent).toHaveBeenCalled();

			expect(onEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					payload: uploadBeginButton(),
				}),
				'fabric-elements',
			);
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
					payload: uploadSucceededEvent({
						duration: expect.any(Number),
					}),
				}),
				'fabric-elements',
			);

			const virtualList = helperTestingLibrary.getVirtualList();
			await waitFor(() => {
				expect(virtualList).toBeInTheDocument();
			});

			// let scroll finish after timeout
			jest.runAllTimers();

			expect(screen.getByText('Your uploads')).toBeInTheDocument();

			expect(ufoStartSpy).toHaveBeenCalled();
			expect(ufoSuccessSpy).toHaveBeenCalled();
			expect(ufoFailureSpy).not.toHaveBeenCalled();

			jest.useRealTimers();
			ufoStartSpy.mockReset();
			ufoSuccessSpy.mockReset();
			ufoFailureSpy.mockReset();
		});

		it('Upload failure with invalid file', async () => {
			const user = userEvent.setup();
			jest
				.spyOn(ImageUtil, 'parseImage')
				.mockImplementation(() => Promise.reject(new Error('file error')));

			await helper.setupPicker({
				emojiProvider,
				hideToneSelector: true,
			});
			await emojiProvider;

			// click add
			await waitFor(async () => {
				expect(helperTestingLibrary.getEmojiActionsSection()).toBeInTheDocument();
			});

			const addCustomEmojiButton = await helperTestingLibrary.getAddCustomEmojiButton();

			await userEvent.click(addCustomEmojiButton);

			await waitFor(() => {
				expect(helperTestingLibrary.getUploadEmojiNameInput()).toBeInTheDocument();
			});

			// type name
			await helperTestingLibrary.typeEmojiName(user, ':cheese burger:');

			// choose file
			await helperTestingLibrary.chooseFile(user, createPngFile());

			await waitFor(() => {
				expect(helperTestingLibrary.getEmojiErrorMessage()).toBeInTheDocument();
			});

			// Expect to have 2 identical error message texts
			// as we have one for visual display and one for accessibility message (visually hidden)
			screen
				.getAllByText(messages.emojiInvalidImage.defaultMessage)
				.forEach((element) => expect(element).toBeInTheDocument());
		});

		it('Upload failure with file too big', async () => {
			const user = userEvent.setup();
			jest.spyOn(ImageUtil, 'hasFileExceededSize').mockImplementation(() => true);

			await helper.setupPicker({
				emojiProvider,
				hideToneSelector: true,
			});
			await emojiProvider;

			// click add
			await waitFor(async () => {
				expect(helperTestingLibrary.getEmojiActionsSection()).toBeInTheDocument();
			});

			const addCustomEmojiButton = await helperTestingLibrary.getAddCustomEmojiButton();

			await userEvent.click(addCustomEmojiButton);

			await waitFor(() => {
				expect(helperTestingLibrary.getUploadEmojiNameInput()).toBeInTheDocument();
			});

			// type name
			await helperTestingLibrary.typeEmojiName(user, ':cheese burger:');

			// choose file
			await helperTestingLibrary.chooseFile(user, createPngFile());

			await waitFor(() => {
				expect(helperTestingLibrary.getEmojiErrorMessage()).toBeInTheDocument();
			});

			// Expect to have 2 identical error message texts
			// as we have one for visual display and one for accessibility message (visually hidden)
			screen
				.getAllByText(messages.emojiImageTooBig.defaultMessage)
				.forEach((element) => expect(element).toBeInTheDocument());
		});

		it.each([
			{ gateEnabled: true, accessibleName: 'Emoji name' },
			{ gateEnabled: false, accessibleName: 'Enter a name for the new emoji' },
		])(
			'uses $accessibleName for the emoji name field when the gate is $gateEnabled',
			async ({ gateEnabled, accessibleName }) => {
				(gateEnabled ? passGate : failGate)('platform_ally_emoji_fixes_various');
				await helper.setupPicker({ emojiProvider, hideToneSelector: true });
				await emojiProvider;
				await userEvent.click(await helperTestingLibrary.getAddCustomEmojiButton());
				expect(screen.getByTestId(uploadEmojiNameInputTestId)).toHaveAccessibleName(accessibleName);
			},
		);

		it('shows unsupported file type error in refresh upload flow', async () => {
			const user = userEvent.setup({ applyAccept: false });
			await helper.setupPicker({
				emojiProvider,
				hideToneSelector: true,
			});
			await emojiProvider;

			await waitFor(() => {
				expect(helperTestingLibrary.getEmojiActionsSection()).toBeInTheDocument();
			});

			await waitFor(() => {
				expect(helperTestingLibrary.getEmojiPickerFooter()).toBeInTheDocument();
			});

			await userEvent.click(
				within(helperTestingLibrary.getEmojiPickerFooter()).getByRole('button', {
					name: 'Add emoji',
				}),
			);

			await waitFor(() => {
				expect(screen.getAllByTestId(uploadEmojiNameInputTestId).length).toBeGreaterThan(0);
			});

			// @ts-expect-error - TS2345 - Value may be undefined.
			await user.type(screen.getAllByTestId(uploadEmojiNameInputTestId)[0], ':cheese burger:');

			// @ts-expect-error - TS2345 - Value may be undefined.
			await user.click(screen.getAllByTestId(chooseFileButtonTestId)[0]);
			// @ts-expect-error - TS2345 - Value may be undefined.
			await user.upload(screen.getAllByTestId(fileUploadInputTestId)[0], [createSvgFile()]);

			await waitFor(() => {
				expect(
					screen.getAllByText(messages.emojiUnsupportedFileType.defaultMessage).length,
				).toBeGreaterThan(0);
			});

			expect(screen.queryByTestId('emoji-picker-footer')).not.toBeInTheDocument();
		});

		it('does not bubble the refresh footer add emoji click to document handlers', async () => {
			const handleDocumentClick = jest.fn();
			document.addEventListener('click', handleDocumentClick);

			try {
				await helper.setupPicker({
					emojiProvider,
					hideToneSelector: true,
				});
				await emojiProvider;

				await waitFor(() => {
					expect(helperTestingLibrary.getEmojiPickerFooter()).toBeInTheDocument();
				});

				await userEvent.click(
					within(helperTestingLibrary.getEmojiPickerFooter()).getByRole('button', {
						name: 'Add emoji',
					}),
				);

				expect(screen.getByTestId(uploadEmojiNameInputTestId)).toBeInTheDocument();
				expect(handleDocumentClick).not.toHaveBeenCalled();
			} finally {
				document.removeEventListener('click', handleDocumentClick);
			}
		});

		it('defaults empty emoji name to file name in refresh upload flow', async () => {
			const user = userEvent.setup();
			await helper.setupPicker({
				emojiProvider,
				hideToneSelector: true,
			});
			const provider = await emojiProvider;

			await waitFor(() => {
				expect(helperTestingLibrary.getEmojiActionsSection()).toBeInTheDocument();
			});

			await waitFor(() => {
				expect(helperTestingLibrary.getEmojiPickerFooter()).toBeInTheDocument();
			});

			await userEvent.click(
				within(helperTestingLibrary.getEmojiPickerFooter()).getByRole('button', {
					name: 'Add emoji',
				}),
			);

			await waitFor(() => {
				expect(screen.getByTestId(uploadEmojiNameInputTestId)).toHaveValue('');
			});

			await helperTestingLibrary.chooseFile(user, createPngFile());

			await waitFor(() => {
				expect(screen.getByTestId(uploadEmojiNameInputTestId)).toHaveValue('playasateam');
			});

			await userEvent.click(helperTestingLibrary.getUploadEmojiButton());

			await waitFor(() => {
				expect(provider.getUploads()).toHaveLength(1);
			});

			expect(provider.getUploads()[0].upload).toEqual({
				name: 'Playasateam',
				shortName: ':playasateam:',
				...pngFileUploadData,
				width: 30,
				height: 30,
			});
		});

		it('Upload after searching', async () => {
			const user = userEvent.setup();
			await helper.setupPicker({
				emojiProvider,
				hideToneSelector: true,
			});
			const provider = await emojiProvider;

			await waitFor(() => {
				expect(helperTestingLibrary.getEmojiSearchInput()).toBeInTheDocument();
			});

			await helperTestingLibrary.searchEmoji('cheese burger');

			await waitFor(() => {
				expect(screen.queryByTestId('image-emoji-:cheese_burger:')).not.toBeInTheDocument();
			});

			// click add
			await waitFor(async () => {
				expect(helperTestingLibrary.getEmojiActionsSection()).toBeInTheDocument();
			});

			const addCustomEmojiButton = await helperTestingLibrary.getAddCustomEmojiButton();
			await userEvent.click(addCustomEmojiButton);

			await waitFor(() => {
				expect(helperTestingLibrary.getUploadEmojiNameInput()).toBeInTheDocument();
			});

			expect(screen.getByDisplayValue('cheese_burger')).toBeInTheDocument();

			// choose file
			await helperTestingLibrary.chooseFile(user, createPngFile());

			// check upload preview is shown
			await waitFor(() => {
				expect(helperTestingLibrary.getUploadPreview()).toBeInTheDocument();
			});

			expect(helperTestingLibrary.getUploadPreview()).toHaveAttribute('alt', 'cheese_burger');

			jest.useFakeTimers();
			// trigger upload
			const uploadEmojiButton = helperTestingLibrary.getUploadEmojiButton();
			await userEventWithoutDelay.click(uploadEmojiButton);

			// wait for upload
			await waitFor(() => {
				expect(provider.getUploads().length).toEqual(1);
			});

			const uploads = provider.getUploads();
			const upload = uploads[0];
			expect(upload.upload).toEqual({
				name: 'Cheese burger',
				shortName: ':cheese_burger:',
				...pngFileUploadData,
				width: 30,
				height: 30,
			});

			await waitFor(() => {
				expect(screen.queryByTestId(cancelEmojiUploadPickerTestId)).not.toBeInTheDocument();
			});

			// let scroll finish after timeout
			jest.runAllTimers();

			const cheeseBurgerEmoji = await screen.findAllByRole('button', {
				name: 'Change emoji, currently Cheese burger',
			});
			expect(cheeseBurgerEmoji[0]).toBeInTheDocument();

			jest.useRealTimers();
		});

		it('Upload cancel interaction', async () => {
			const user = userEvent.setup();
			onEvent = jest.fn();
			await helper.setupPicker(
				{
					emojiProvider,
					hideToneSelector: true,
				},
				undefined,
				onEvent,
			);
			const provider = await emojiProvider;

			// click add
			await waitFor(async () => {
				expect(helperTestingLibrary.getEmojiActionsSection()).toBeInTheDocument();
			});

			const addCustomEmojiButton = await helperTestingLibrary.getAddCustomEmojiButton();

			await userEvent.click(addCustomEmojiButton);

			await waitFor(() => {
				expect(helperTestingLibrary.getUploadEmojiNameInput()).toBeInTheDocument();
			});

			// type name
			await helperTestingLibrary.typeEmojiName(user, ':cheese burger:');

			// choose file
			await helperTestingLibrary.chooseFile(user, createPngFile());

			// check upload preview is shown
			await waitFor(() => {
				expect(helperTestingLibrary.getUploadPreview()).toBeInTheDocument();
			});

			expect(helperTestingLibrary.getUploadPreview()).toHaveAttribute('alt', 'cheese_burger');

			// cancel upload
			await helperTestingLibrary.cancelUpload(user);

			// wait for emoji picker footer to appear and upload preview to disappear
			await waitFor(() => {
				expect(helperTestingLibrary.queryUploadPreview()).not.toBeInTheDocument();
			});

			expect(provider.getUploads().length).toBe(0);

			expect(onEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					payload: uploadBeginButton(),
				}),
				'fabric-elements',
			);
			expect(onEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					payload: selectedFileEvent(),
				}),
				'fabric-elements',
			);
			expect(onEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					payload: uploadCancelButton(),
				}),
				'fabric-elements',
			);
		});

		it('focuses the Add custom emoji button after cancelling when the accessibility fix is enabled', async () => {
			passGate('platform_ally_emoji_fixes_various');
			await helper.setupPicker(
				{
					emojiProvider,
					hideToneSelector: true,
				},
				undefined,
				onEvent,
			);

			// click add
			await waitFor(async () => {
				expect(helperTestingLibrary.getEmojiActionsSection()).toBeInTheDocument();
			});

			const addCustomEmojiButton = await helperTestingLibrary.getAddCustomEmojiButton();
			// Make EmojiUploadPicker's legacy remembered ID stale so this test specifically exercises
			// the picker-level fallback to the stable Add custom emoji button ID.
			addCustomEmojiButton.id = 'stale-add-custom-emoji';
			await userEvent.click(addCustomEmojiButton);

			await waitFor(() => {
				expect(screen.getByTestId(uploadEmojiNameInputTestId)).toBeInTheDocument();
			});

			const closeButton = screen.getByTestId(cancelEmojiUploadPickerTestId);
			await userEvent.click(closeButton);

			// wait for emoji picker footer to appear and upload preview to disappear
			await waitFor(() => {
				expect(helperTestingLibrary.queryUploadPreview()).not.toBeInTheDocument();
			});

			const addCustomEmojiButtonAfterCancel = await helperTestingLibrary.getAddCustomEmojiButton();

			await waitFor(() => expect(addCustomEmojiButtonAfterCancel).toHaveFocus());
		});

		it('preserves existing focus behavior after cancelling when the accessibility fix is disabled', async () => {
			failGate('platform_ally_emoji_fixes_various');
			await helper.setupPicker(
				{
					emojiProvider,
					hideToneSelector: true,
				},
				undefined,
				onEvent,
			);

			await waitFor(() => {
				expect(helperTestingLibrary.getEmojiActionsSection()).toBeInTheDocument();
			});

			const addCustomEmojiButton = await helperTestingLibrary.getAddCustomEmojiButton();
			addCustomEmojiButton.id = 'stale-add-custom-emoji';
			await userEvent.click(addCustomEmojiButton);

			await waitFor(() => {
				expect(helperTestingLibrary.getUploadEmojiNameInput()).toBeInTheDocument();
			});

			await userEvent.click(screen.getByTestId(cancelEmojiUploadPickerTestId));

			await waitFor(() => {
				expect(helperTestingLibrary.queryUploadPreview()).not.toBeInTheDocument();
			});

			const addCustomEmojiButtonAfterCancel = await helperTestingLibrary.getAddCustomEmojiButton();
			expect(addCustomEmojiButtonAfterCancel).not.toHaveFocus();
		});

		it('Upload error interaction', async () => {
			const user = userEvent.setup();
			const spy = jest
				.spyOn(MockEmojiResource.prototype, 'uploadCustomEmoji')
				.mockImplementation(() => Promise.reject(new Error('upload error')));

			await helper.setupPicker(
				{
					emojiProvider,
					hideToneSelector: true,
				},
				undefined,
				onEvent,
			);
			const provider = await emojiProvider;

			// click add
			await waitFor(async () => {
				expect(helperTestingLibrary.getEmojiActionsSection()).toBeInTheDocument();
			});

			const addCustomEmojiButton = await helperTestingLibrary.getAddCustomEmojiButton();

			await userEvent.click(addCustomEmojiButton);

			await waitFor(() => {
				expect(helperTestingLibrary.getUploadEmojiNameInput()).toBeInTheDocument();
			});

			// type name
			await helperTestingLibrary.typeEmojiName(user, ':cheese burger:');

			// choose file
			await helperTestingLibrary.chooseFile(user, createPngFile());
			await waitFor(() => {
				expect(helperTestingLibrary.getUploadPreview()).toBeInTheDocument();
			});

			// trigger upload
			await helperTestingLibrary.uploadNewEmoji(user);

			await waitFor(() => {
				expect(helperTestingLibrary.getEmojiErrorMessage()).toBeInTheDocument();
			});

			expect(
				within(helperTestingLibrary.getEmojiErrorMessage()).getByText(
					messages.emojiUploadFailed.defaultMessage,
				),
			).toBeInTheDocument();

			expect(helperTestingLibrary.getUploadEmojiButton()).toBeInTheDocument();

			await helperTestingLibrary.cancelUpload(user);
			await waitFor(async () => {
				expect(await helperTestingLibrary.getAddCustomEmojiButton()).toBeInTheDocument();
			});

			// No uploads occurred
			const uploads = provider.getUploads();

			expect(uploads).toHaveLength(0);

			expect(onEvent).toHaveBeenCalled();

			expect(onEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					payload: uploadBeginButton(),
				}),
				'fabric-elements',
			);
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
						reason: expect.any(String),
					}),
				}),
				'fabric-elements',
			);
			expect(onEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					payload: uploadCancelButton(),
				}),
				'fabric-elements',
			);
			expect(ufoStartSpy).toHaveBeenCalled();
			expect(ufoSuccessSpy).not.toHaveBeenCalled();
			expect(ufoFailureSpy).toHaveBeenCalled();

			spy.mockReset();
		});

		it('rejects a duplicate short name before calling the upload provider', async () => {
			const user = userEvent.setup();
			const duplicateProvider = getEmojiResourcePromiseFromRepository(
				new EmojiRepository([siteEmojiFoo]),
				{ uploadSupported: true },
			);
			const provider = await duplicateProvider;
			const findByShortName = jest.spyOn(provider, 'findByShortName');
			const uploadCustomEmoji = jest
				.spyOn(provider, 'uploadCustomEmoji')
				.mockResolvedValueOnce(siteEmojiFoo);

			await helper.setupPicker(
				{ emojiProvider: duplicateProvider, hideToneSelector: true },
				undefined,
				onEvent,
			);
			await userEvent.click(await helperTestingLibrary.getAddCustomEmojiButton());
			await helperTestingLibrary.typeEmojiName(user, siteEmojiFoo.shortName.toUpperCase());
			await helperTestingLibrary.chooseFile(user, createPngFile());
			await waitFor(() => expect(helperTestingLibrary.getUploadPreview()).toBeInTheDocument());

			await helperTestingLibrary.uploadNewEmoji(user);

			expect(
				await screen.findByText(messages.emojiDuplicateName.defaultMessage),
			).toBeInTheDocument();
			expect(findByShortName).toHaveBeenCalledWith(siteEmojiFoo.shortName);
			expect(uploadCustomEmoji).not.toHaveBeenCalled();
			findByShortName.mockRestore();
			uploadCustomEmoji.mockRestore();
		});

		it('Retry on upload error', async () => {
			const user = userEvent.setup();
			const spy = jest
				.spyOn(MockEmojiResource.prototype, 'uploadCustomEmoji')
				.mockImplementation(() => Promise.reject(new Error('upload error')));

			await helper.setupPicker(
				{
					emojiProvider,
					hideToneSelector: true,
				},
				undefined,
				onEvent,
			);
			const provider = await emojiProvider;

			// click add
			await waitFor(async () => {
				expect(helperTestingLibrary.getEmojiActionsSection()).toBeInTheDocument();
			});

			const addCustomEmojiButton = await helperTestingLibrary.getAddCustomEmojiButton();

			await userEvent.click(addCustomEmojiButton);

			await waitFor(() => {
				expect(helperTestingLibrary.getUploadEmojiNameInput()).toBeInTheDocument();
			});

			// type name
			await helperTestingLibrary.typeEmojiName(user, ':cheese burger:');

			// choose file
			await helperTestingLibrary.chooseFile(user, createPngFile());
			await waitFor(() => {
				expect(helperTestingLibrary.getUploadPreview()).toBeInTheDocument();
			});

			// trigger upload
			await helperTestingLibrary.uploadNewEmoji(user);

			await waitFor(() => {
				expect(helperTestingLibrary.getEmojiErrorMessage()).toBeInTheDocument();
			});

			expect(
				within(helperTestingLibrary.getEmojiErrorMessage()).getByText(
					messages.emojiUploadFailed.defaultMessage,
				),
			).toBeInTheDocument();

			expect(helperTestingLibrary.getUploadEmojiButton()).toBeInTheDocument();

			// remove mock to make upload successful
			spy.mockRestore();

			await helperTestingLibrary.uploadNewEmoji(user);

			// wait for upload
			await waitFor(() => {
				expect(provider.getUploads().length).toEqual(1);
			});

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
						reason: expect.any(String),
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
			expect(onEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					payload: uploadSucceededEvent({
						duration: expect.any(Number),
					}),
				}),
				'fabric-elements',
			);

			// failed first, and retried success second time
			expect(ufoStartSpy).toHaveBeenCalledTimes(2);
			expect(ufoSuccessSpy).toHaveBeenCalledTimes(1);
			expect(ufoFailureSpy).toHaveBeenCalledTimes(1);
		});
	});

	describe('delete', () => {
		let getUserProvider;
		let emojiProvider: Promise<any>;
		let onEvent: jest.SpyInstance;

		beforeEach(() => {
			onEvent = jest.fn();
			// Initialise repository with clone of siteEmojis
			const repository = new EmojiRepository(
				JSON.parse(JSON.stringify([mediaEmoji, siteEmojiFoo])),
			);
			getUserProvider = () =>
				getEmojiResourcePromiseFromRepository(repository, {
					currentUser: { id: 'hulk' },
				});
			emojiProvider = getUserProvider();
		});

		const getEmojiDeletePreview = () => screen.getByTestId(emojiDeletePreviewTestId);

		// Click delete button on user emoji in picker
		const openDeletePrompt = async (user: ReturnType<typeof userEvent.setup>) => {
			await waitFor(() => {
				expect(helperTestingLibrary.getVirtualList()).toBeInTheDocument();
			});

			const deleteButton = await screen.findByTestId('emoji-delete-button');
			await user.click(within(deleteButton).getByLabelText(constants.deleteEmojiLabel));

			await waitFor(() => {
				expect(getEmojiDeletePreview()).toBeInTheDocument();
			});
		};

		const queryEmojiDeletePreview = () => screen.queryByTestId(emojiDeletePreviewTestId);

		// Click 'Remove' in delete preview
		const clickRemove = async () => {
			const removeButton = within(getEmojiDeletePreview()).getByRole('button', { name: 'Remove' });
			await userEvent.click(removeButton);
		};

		const clickCancelDelete = async (user = userEvent.setup()) => {
			const cancelDeleteButton = within(getEmojiDeletePreview()).getByRole('button', {
				name: 'Cancel',
			});
			await user.click(cancelDeleteButton);
		};

		it('shows the emoji delete preview when the delete button is clicked', async () => {
			const user = userEvent.setup();
			await helper.setupPicker({ emojiProvider }, undefined, onEvent);
			await openDeletePrompt(user);
		});

		it.each([
			{ setGate: passGate, level: 2 },
			{ setGate: failGate, level: 4 },
		])('renders the remove emoji heading at the correct level', async ({ setGate, level }) => {
			const user = userEvent.setup();
			setGate('platform_ally_emoji_fixes_various');
			await helper.setupPicker({ emojiProvider }, undefined, onEvent);
			await openDeletePrompt(user);

			expect(
				within(getEmojiDeletePreview()).getByRole('heading', { name: 'Remove emoji', level }),
			).toBeInTheDocument();
		});

		it('calls #deleteSiteEmoji with the emoji to delete when button is clicked', async () => {
			const user = userEvent.setup();
			const spy = jest.spyOn(MockEmojiResource.prototype, 'deleteSiteEmoji');

			await helper.setupPicker({ emojiProvider }, undefined, onEvent);
			await openDeletePrompt(user);
			clickRemove();
			// Delete called with user custom emoji
			await waitFor(() => expect(spy).toHaveBeenCalledWith(siteEmojiFoo));
		});

		it('fires analytics for confirmed deletion path', async () => {
			const user = userEvent.setup();
			await helper.setupPicker({ emojiProvider }, undefined, onEvent);
			await openDeletePrompt(user);
			expect(onEvent).toHaveBeenLastCalledWith(
				expect.objectContaining({
					payload: deleteBeginEvent({ emojiId: siteEmojiFoo.id }),
				}),
				'fabric-elements',
			);

			await waitFor(() =>
				expect(onEvent).not.toHaveBeenCalledWith(
					expect.objectContaining({
						payload: deleteConfirmEvent({ emojiId: siteEmojiFoo.id }),
					}),
					'fabric-elements',
				),
			);

			clickRemove();

			await waitFor(() =>
				expect(onEvent).toHaveBeenCalledWith(
					expect.objectContaining({
						payload: deleteConfirmEvent({ emojiId: siteEmojiFoo.id }),
					}),
					'fabric-elements',
				),
			);
		});

		it('fires analytics for deletion cancel', async () => {
			const user = userEvent.setup();
			await helper.setupPicker({ emojiProvider }, undefined, onEvent);
			await openDeletePrompt(user);
			clickCancelDelete();
			await waitFor(() =>
				expect(onEvent).toHaveBeenLastCalledWith(
					expect.objectContaining({
						payload: deleteCancelEvent({ emojiId: siteEmojiFoo.id }),
					}),
					'fabric-elements',
				),
			);
		});

		it('closes the delete preview onCancel', async () => {
			const user = userEvent.setup();
			await helper.setupPicker({ emojiProvider }, undefined, onEvent);
			await openDeletePrompt(user);
			clickCancelDelete();
			await waitFor(() => {
				expect(queryEmojiDeletePreview()).not.toBeInTheDocument();
			});
		});

		// The deletable emoji in 'Your uploads' that contains the delete button
		const getDeletableEmoji = () =>
			screen.getByTestId('emoji-delete-button').closest('[data-focus-index]');

		it('restores focus to the emoji after cancel when the gate is enabled', async () => {
			const user = userEvent.setup();
			passGate('platform_ally_emoji_fixes_various');
			await helper.setupPicker({ emojiProvider }, undefined, onEvent);
			await openDeletePrompt(user);
			await clickCancelDelete();
			await waitFor(() => {
				expect(queryEmojiDeletePreview()).not.toBeInTheDocument();
			});
			await waitFor(() => {
				expect(getDeletableEmoji()).toHaveFocus();
			});
		});

		it('restores focus when a failed deletion is cancelled', async () => {
			const user = userEvent.setup();
			passGate('platform_ally_emoji_fixes_various');
			const provider = await emojiProvider;
			const deleteSiteEmoji = jest.spyOn(provider, 'deleteSiteEmoji').mockResolvedValueOnce(false);

			await helper.setupPicker({ emojiProvider }, undefined, onEvent);
			await openDeletePrompt(user);
			await clickRemove();
			expect(await within(getEmojiDeletePreview()).findByText('Retry')).toBeInTheDocument();
			expect(deleteSiteEmoji).toHaveBeenCalledWith(siteEmojiFoo);

			await clickCancelDelete();

			await waitFor(() => expect(queryEmojiDeletePreview()).not.toBeInTheDocument());
			await waitFor(() => expect(getDeletableEmoji()).toHaveFocus());
			deleteSiteEmoji.mockRestore();
		});

		it('does not restore focus to the emoji after cancel when the gate is disabled', async () => {
			jest.useFakeTimers();
			try {
				const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
				failGate('platform_ally_emoji_fixes_various');
				await helper.setupPicker({ emojiProvider }, undefined, onEvent);
				await openDeletePrompt(user);
				await clickCancelDelete(user);
				await waitFor(() => {
					expect(queryEmojiDeletePreview()).not.toBeInTheDocument();
				});
				// allow the virtual list scroll timeout to elapse
				await act(() => jest.advanceTimersByTimeAsync(150));
				expect(getDeletableEmoji()).not.toHaveFocus();
			} finally {
				jest.useRealTimers();
			}
		});

		it('cannot find deleted emoji from provider', async () => {
			const user = userEvent.setup();
			await helper.setupPicker({ emojiProvider }, undefined, onEvent);

			const provider = await emojiProvider;

			await waitFor(async () => {
				expect(helperTestingLibrary.getVirtualList()).toBeInTheDocument();
			});

			expect(await provider.findById('foo')).toEqual(siteEmojiFoo);

			await openDeletePrompt(user);

			clickRemove();

			await waitFor(() => {
				expect(queryEmojiDeletePreview()).not.toBeInTheDocument();
			});

			expect(await provider.findById('foo')).toBeUndefined();
		});

		it('deleting user emoji removes from both sections', async () => {
			const user = userEvent.setup();
			await helper.setupPicker({ emojiProvider }, undefined, onEvent);
			await openDeletePrompt(user);
			clickRemove();

			await waitFor(() => {
				expect(queryEmojiDeletePreview()).not.toBeInTheDocument();
			});

			// Emoji removed from 'Your uploads' and 'All uploads'
			await waitFor(() =>
				expect(within(helperTestingLibrary.getVirtualList()).getAllByRole('button').length).toEqual(
					1,
				),
			);
		});

		it('removes Your Uploads if the only user emoji was deleted', async () => {
			const user = userEvent.setup();
			await helper.setupPicker({ emojiProvider }, undefined, onEvent);

			await waitFor(async () => {
				expect(helperTestingLibrary.getVirtualList()).toBeInTheDocument();
			});
			// show 'Your uploads'
			await screen.findByText('Your uploads');

			await openDeletePrompt(user);
			clickRemove();

			await waitFor(() => {
				expect(queryEmojiDeletePreview()).not.toBeInTheDocument();
			});
			await waitFor(() => {
				expect(screen.queryByText('Your uploads')).not.toBeInTheDocument();
			});
		});

		it('does not remove emoji from list on failure', async () => {
			const user = userEvent.setup();
			const spy = jest
				.spyOn(MockEmojiResource.prototype, 'deleteSiteEmoji')
				.mockImplementation(() => Promise.resolve(false));

			await helper.setupPicker({ emojiProvider }, undefined, onEvent);

			await openDeletePrompt(user);

			clickRemove();

			await waitFor(() => {
				expect(helperTestingLibrary.getEmojiErrorMessage()).toBeInTheDocument();
			});

			// Same number of emoji
			// Filter out the delete button since the class for visibility:hidden is present for the parent
			// but the style is not being applied
			const emoji = within(helperTestingLibrary.getVirtualList())
				.getAllByRole('button')
				.filter((emoji) => emoji.getAttribute('data-testid') !== 'emoji-delete-button');
			expect(emoji.length).toEqual(3);
			spy.mockRestore();
		});

		it('displays a retry button if call to #deleteSiteEmoji fails', async () => {
			const user = userEvent.setup();
			const spy = jest
				.spyOn(MockEmojiResource.prototype, 'deleteSiteEmoji')
				.mockImplementation(() => Promise.resolve(false));

			await helper.setupPicker({ emojiProvider }, undefined, onEvent);

			await await openDeletePrompt(user);
			clickRemove();

			await waitFor(() => {
				expect(helperTestingLibrary.getEmojiErrorMessage()).toBeInTheDocument();
			});

			expect(within(getEmojiDeletePreview()).getByText('Retry')).toBeInTheDocument();
			spy.mockRestore();
		});

		it('calls #deleteSiteEmoji again on retry', async () => {
			const user = userEvent.setup();
			const spy = jest
				.spyOn(MockEmojiResource.prototype, 'deleteSiteEmoji')
				.mockImplementation(() => Promise.resolve(false));

			await helper.setupPicker({ emojiProvider }, undefined, onEvent);

			await openDeletePrompt(user);
			clickRemove();

			await waitFor(() => expect(spy).toHaveBeenCalledTimes(1));

			// Expect error to occur
			await waitFor(() => {
				expect(helperTestingLibrary.getEmojiErrorMessage()).toBeInTheDocument();
			});

			const retryButton = within(getEmojiDeletePreview()).getByText('Retry');
			await userEvent.click(retryButton);

			// Tries to call #deleteSiteEmoji again
			expect(spy).toHaveBeenCalledTimes(2);
			spy.mockRestore();
		});
	});
	describe('platform_emoji_search_top', () => {
		let emojiProvider: Promise<any>;

		const getTabPanel = () => screen.getByRole('tabpanel', { hidden: true });

		beforeEach(() => {
			passGate('platform_emoji_search_top');
			emojiProvider = getEmojiResourcePromise({ uploadSupported: true });
		});

		describe('delete', () => {
			let deleteProvider: Promise<any>;

			beforeEach(() => {
				const repository = new EmojiRepository(
					JSON.parse(JSON.stringify([mediaEmoji, siteEmojiFoo])),
				);
				deleteProvider = getEmojiResourcePromiseFromRepository(repository, {
					currentUser: { id: 'hulk' },
				});
			});

			const openDeletePrompt = async (user: ReturnType<typeof userEvent.setup>) => {
				await waitFor(() => {
					expect(helperTestingLibrary.getVirtualList()).toBeInTheDocument();
				});
				const deleteButton = await screen.findByTestId('emoji-delete-button');
				await user.click(within(deleteButton).getByLabelText(constants.deleteEmojiLabel));
				await waitFor(() => {
					expect(screen.getByTestId(emojiDeletePreviewTestId)).toBeInTheDocument();
				});
			};

			const clickCancelDelete = async () => {
				await userEvent.click(
					within(screen.getByTestId(emojiDeletePreviewTestId)).getByRole('button', {
						name: 'Cancel',
					}),
				);
			};

			it('shows the delete preview without tabs', async () => {
				const user = userEvent.setup();
				await helper.setupPicker({ emojiProvider: deleteProvider });
				expect(screen.getByRole('tablist')).toBeInTheDocument();
				await openDeletePrompt(user);

				expect(screen.queryByRole('tablist')).not.toBeInTheDocument();
				expect(screen.queryAllByRole('tab')).toHaveLength(0);
				expect(getTabPanel()).toHaveCompiledCss('visibility', 'hidden');
			});

			it('restores tabs, search and focus to the emoji after cancelling delete', async () => {
				const user = userEvent.setup();
				passGate('platform_ally_emoji_fixes_various');
				await helper.setupPicker({ emojiProvider: deleteProvider });
				await openDeletePrompt(user);
				await clickCancelDelete();

				await waitFor(() => {
					expect(screen.queryByTestId(emojiDeletePreviewTestId)).not.toBeInTheDocument();
				});
				expect(screen.getByRole('tablist')).toBeInTheDocument();
				expect(screen.getByRole('searchbox')).toBeInTheDocument();
				await waitFor(() => {
					expect(
						screen.getByTestId('emoji-delete-button').closest('[data-focus-index]'),
					).toHaveFocus();
				});
			});

			it('closes the preview, restores tabs and search and does not restore emoji focus after a successful delete', async () => {
				jest.useFakeTimers();
				try {
					const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
					passGate('platform_ally_emoji_fixes_various');
					await helper.setupPicker({ emojiProvider: deleteProvider });
					await openDeletePrompt(user);
					const deleteButton = screen.getByTestId('emoji-delete-button');
					const deletedEmoji = deleteButton.closest('[data-focus-index]');

					await user.click(
						within(screen.getByTestId(emojiDeletePreviewTestId)).getByRole('button', {
							name: 'Remove',
						}),
					);

					await waitFor(() => {
						expect(screen.queryByTestId(emojiDeletePreviewTestId)).not.toBeInTheDocument();
					});
					expect(screen.getByRole('tablist')).toBeInTheDocument();
					expect(screen.getByRole('searchbox')).toBeInTheDocument();
					// allow the virtual list scroll timeout to elapse
					await act(() => jest.advanceTimersByTimeAsync(150));
					expect(deletedEmoji).not.toBeInTheDocument();
					expect(screen.queryByTestId('emoji-delete-button')).not.toBeInTheDocument();
					expect(document.activeElement?.closest('[data-focus-index]')).toBeNull();
				} finally {
					jest.useRealTimers();
				}
			});
		});
		describe('upload', () => {
			it('shows the upload panel without tabs and restores tabs and search on cancel', async () => {
				const user = userEvent.setup();
				await helper.setupPicker({ emojiProvider, hideToneSelector: true });
				await screen.findByRole('searchbox');
				expect(screen.getByRole('tablist')).toBeInTheDocument();

				await userEvent.click(await helperTestingLibrary.getAddCustomEmojiButton());

				await waitFor(() => {
					expect(helperTestingLibrary.getUploadEmojiNameInput()).toBeInTheDocument();
				});
				expect(screen.queryByRole('tablist')).not.toBeInTheDocument();
				expect(screen.queryAllByRole('tab')).toHaveLength(0);
				expect(screen.queryByRole('searchbox')).not.toBeInTheDocument();
				// the list stays mounted but is hidden
				// jsdom finds no compiled stylesheet rule for the hidden class in this flow, so
				// toHaveCompiledCss and toBeVisible cannot be used; compare class names instead
				const hiddenClassName = getTabPanel().className;

				await helperTestingLibrary.cancelUpload(user);

				await waitFor(() => {
					expect(screen.queryByTestId(uploadEmojiNameInputTestId)).not.toBeInTheDocument();
				});
				expect(screen.getByRole('tablist')).toBeInTheDocument();
				expect(screen.getByRole('searchbox')).toBeInTheDocument();
				expect(screen.getByRole('tabpanel').className).not.toEqual(hiddenClassName);
			});
		});
	});
});
