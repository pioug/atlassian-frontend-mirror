import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import FeatureGates from '@atlaskit/feature-gate-js-client/feature-gates';
// These imports are not included in the manifest file to avoid circular package dependencies blocking our Typescript and bundling tooling
import { MockEmojiResource } from '@atlaskit/util-data-test/mock-emoji-resource';
import { skipAutoA11yFile } from '@atlassian/a11y-jest-testing/skip-file-decorator';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import EmojiRepository from '../../../../api/EmojiRepository';
import { emojiDeletePreviewTestId } from '../../../../components/common/EmojiDeletePreview';
import * as scrollToRowModule from '../../../../components/picker/scrollToRow';
import { deleteBeginEvent } from '../../../../util/analytics/deleteBeginEvent';
import { deleteCancelEvent } from '../../../../util/analytics/deleteCancelEvent';
import { deleteConfirmEvent } from '../../../../util/analytics/deleteConfirmEvent';
import { ufoExperiences } from '../../../../util/analytics/ufoExperiences';
import * as constants from '../../../../util/constants';
import { getEmojiResourcePromiseFromRepository, mediaEmoji, siteEmojiFoo } from '../../_test-data';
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

		// The 'Delete emoji' button of the deletable emoji in 'Your uploads'
		const getEmojiDeleteButton = () => screen.getByTestId('emoji-delete-button');

		// The 'Delete emoji' button belonging to one specific emoji, when several are deletable.
		// Each emoji is rendered twice ('Your uploads' and 'All uploads'), only the first has a
		// delete button.
		const getDeleteButtonForEmoji = (shortName: string) => {
			const deletableEmoji = screen
				.getAllByTestId(`image-emoji-${shortName}`)
				.find((emoji) => emoji.querySelector('[data-testid="emoji-delete-button"]'));
			if (!deletableEmoji) {
				throw new Error(`No deletable emoji found for ${shortName}`);
			}
			return within(deletableEmoji).getByTestId('emoji-delete-button');
		};

		it('restores focus to the delete button after cancel when the gate is enabled', async () => {
			const user = userEvent.setup();
			passGate('platform_ally_emoji_fixes_various');
			passGate('platform_ally_emoji_fixes_various_2');
			await helper.setupPicker({ emojiProvider }, undefined, onEvent);
			await openDeletePrompt(user);
			await clickCancelDelete();
			await waitFor(() => {
				expect(queryEmojiDeletePreview()).not.toBeInTheDocument();
			});
			await waitFor(() => {
				expect(getEmojiDeleteButton()).toHaveFocus();
			});
		});

		it('restores focus to the delete button of the emoji that was being deleted', async () => {
			const user = userEvent.setup();
			passGate('platform_ally_emoji_fixes_various');
			passGate('platform_ally_emoji_fixes_various_2');
			// a second emoji uploaded by the current user, so 'Your uploads' has two delete buttons
			const siteEmojiBar = {
				...siteEmojiFoo,
				id: 'bar',
				name: 'bar',
				shortName: ':bar:',
				fallback: ':bar:',
				order: -999,
			};
			const repository = new EmojiRepository(
				JSON.parse(JSON.stringify([mediaEmoji, siteEmojiFoo, siteEmojiBar])),
			);
			await helper.setupPicker(
				{
					emojiProvider: getEmojiResourcePromiseFromRepository(repository, {
						currentUser: { id: 'hulk' },
					}),
				},
				undefined,
				onEvent,
			);
			await waitFor(() => {
				expect(helperTestingLibrary.getVirtualList()).toBeInTheDocument();
			});

			// delete the second emoji, so the first delete button is not the expected focus target
			const deleteButton = await waitFor(() => getDeleteButtonForEmoji(':bar:'));
			await user.click(within(deleteButton).getByLabelText(constants.deleteEmojiLabel));
			await waitFor(() => {
				expect(getEmojiDeletePreview()).toBeInTheDocument();
			});

			await clickCancelDelete();
			await waitFor(() => {
				expect(queryEmojiDeletePreview()).not.toBeInTheDocument();
			});
			await waitFor(() => {
				expect(getDeleteButtonForEmoji(':bar:')).toHaveFocus();
			});
			expect(getDeleteButtonForEmoji(':foo:')).not.toHaveFocus();
		});

		it('restores focus when a failed deletion is cancelled', async () => {
			const user = userEvent.setup();
			passGate('platform_ally_emoji_fixes_various');
			passGate('platform_ally_emoji_fixes_various_2');
			const provider = await emojiProvider;
			const deleteSiteEmoji = jest.spyOn(provider, 'deleteSiteEmoji').mockResolvedValueOnce(false);

			await helper.setupPicker({ emojiProvider }, undefined, onEvent);
			await openDeletePrompt(user);
			await clickRemove();
			expect(await within(getEmojiDeletePreview()).findByText('Retry')).toBeInTheDocument();
			expect(deleteSiteEmoji).toHaveBeenCalledWith(siteEmojiFoo);

			await clickCancelDelete();

			await waitFor(() => expect(queryEmojiDeletePreview()).not.toBeInTheDocument());
			await waitFor(() => expect(getEmojiDeleteButton()).toHaveFocus());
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
				expect(getEmojiDeleteButton()).not.toHaveFocus();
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

			// Same number of emoji. The list is hidden while the delete preview is open.
			// Filter out the delete button since the class for visibility:hidden is present for the parent
			// but the style is not being applied
			const emoji = within(helperTestingLibrary.getVirtualList())
				.getAllByRole('button', { hidden: true })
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
});
