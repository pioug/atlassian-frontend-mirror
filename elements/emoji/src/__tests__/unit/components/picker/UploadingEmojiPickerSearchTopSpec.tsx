import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import FeatureGates from '@atlaskit/feature-gate-js-client/feature-gates';
// These imports are not included in the manifest file to avoid circular package dependencies blocking our Typescript and bundling tooling
import { skipAutoA11yFile } from '@atlassian/a11y-jest-testing/skip-file-decorator';
import { passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import EmojiRepository from '../../../../api/EmojiRepository';
import { emojiDeletePreviewTestId } from '../../../../components/common/EmojiDeletePreview';
import { uploadEmojiNameInputTestId } from '../../../../components/common/EmojiUploadPicker';
import * as scrollToRowModule from '../../../../components/picker/scrollToRow';
import { ufoExperiences } from '../../../../util/analytics/ufoExperiences';
import * as constants from '../../../../util/constants';
import {
	getEmojiResourcePromise,
	getEmojiResourcePromiseFromRepository,
	mediaEmoji,
	siteEmojiFoo,
} from '../../_test-data';
import * as helperTestingLibrary from './_emoji-picker-helpers-testing-library';
import * as helper from './_emoji-picker-test-helpers';

// This file exposes one or more accessibility violations. Testing is currently skipped but violations need to
// be fixed in a timely manner or result in escalation. Once all violations have been fixed, you can remove
// the next line and associated import. For more information, see go/afm-a11y-tooling:jest
skipAutoA11yFile();

let initializeCompletedSpy: jest.SpiedFunction<typeof FeatureGates.initializeCompleted>;
let checkGateSpy: jest.SpiedFunction<typeof FeatureGates.checkGate>;

describe('<UploadingEmojiPicker />', () => {
	let ufoStartSpy: jest.SpyInstance;
	let ufoSuccessSpy: jest.SpyInstance;
	let ufoFailureSpy: jest.SpyInstance;

	const experience = ufoExperiences['emoji-uploaded'];

	beforeEach(async () => {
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

			it('restores tabs, search and focus to the delete button after cancelling delete', async () => {
				const user = userEvent.setup();
				passGate('platform_ally_emoji_fixes_various');
				passGate('platform_ally_emoji_fixes_various_2');
				await helper.setupPicker({ emojiProvider: deleteProvider });
				await openDeletePrompt(user);
				await clickCancelDelete();

				await waitFor(() => {
					expect(screen.queryByTestId(emojiDeletePreviewTestId)).not.toBeInTheDocument();
				});
				expect(screen.getByRole('tablist')).toBeInTheDocument();
				expect(screen.getByRole('searchbox')).toBeInTheDocument();
				await waitFor(() => {
					expect(screen.getByTestId('emoji-delete-button')).toHaveFocus();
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
