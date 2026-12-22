import React from 'react';

import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import FeatureGates from '@atlaskit/feature-gate-js-client/feature-gates';

import { RENDER_EMOJI_DELETE_BUTTON_TESTID } from '../../../../components/common/DeleteButton';
import { messages } from '../../../../components/i18n';
import { RENDER_EMOJI_PICKER_CATEGORY_HEADING_TESTID } from '../../../../components/picker/EmojiPickerCategoryHeading';
import {
	EmojiPickerVirtualListInternal as EmojiPickerList,
	type PickerListRef,
	type Props as EmojiPickerListProps,
} from '../../../../components/picker/EmojiPickerList';
import * as scrollToRowModule from '../../../../components/picker/scrollToRow';
import { virtualListScrollContainerTestId } from '../../../../components/picker/VirtualList';
import type { EmojiDescription } from '../../../../types';
import { defaultEmojiPickerSize, deleteEmojiLabel } from '../../../../util/constants';
import {
	atlassianEmojis,
	emojis as allEmojis,
	imageEmoji,
	siteEmojiFoo,
	siteEmojiWtf,
} from '../../_test-data';
import { mockReactDomWarningGlobal, renderWithIntl } from '../../_testing-library';
import * as helperTestingLibrary from './_emoji-picker-helpers-testing-library';

describe('<EmojiPickerList />', () => {
	mockReactDomWarningGlobal();
	let checkGateSpy: jest.SpiedFunction<typeof FeatureGates.checkGate>;

	beforeEach(() => {
		jest
			.spyOn(scrollToRowModule, 'scrollToRow')
			.mockImplementation((listRef?: any, index?: number) =>
				helperTestingLibrary.scrollToIndex(index || 0),
			);
		jest.spyOn(FeatureGates, 'initializeCompleted').mockReturnValue(true);
		jest
			.spyOn(FeatureGates, 'getExperimentValue')
			.mockImplementation((_experimentName, _parameterName, defaultValue) => defaultValue);
		checkGateSpy = jest.spyOn(FeatureGates, 'checkGate').mockReturnValue(false);
	});

	afterEach(() => {
		checkGateSpy.mockRestore();
		jest.restoreAllMocks();
	});

	const emojis = [imageEmoji];
	const customEmojis: EmojiDescription[] = [siteEmojiFoo, siteEmojiWtf];
	const createTestEmoji = (
		id: string,
		category: EmojiDescription['category'],
		order: number,
		overrides: Partial<EmojiDescription> = {},
	): EmojiDescription => ({
		...imageEmoji,
		id,
		name: id,
		shortName: `:${id}:`,
		category,
		order,
		...overrides,
	});

	const defaultProps: EmojiPickerListProps = {
		uploading: false,
		uploadEnabled: false,
		onUploadEmoji: jest.fn(),
		onUploadCancelled: jest.fn(),
		onDeleteEmoji: jest.fn(),
		onCloseDelete: () => {},
		onOpenUpload: () => {},
		emojis,
		size: defaultEmojiPickerSize,
	};

	const renderEmojiPickerList = (customProps: Partial<EmojiPickerListProps> = {}) =>
		renderWithIntl(<EmojiPickerList {...defaultProps} {...customProps} />);
	describe('custom upload display', () => {
		it('should render user custom emojis under Your Uploads', async () => {
			renderEmojiPickerList({
				emojis: customEmojis,
				currentUser: { id: 'hulk' },
			});

			// testing the categories list is correct
			const headingItems = await screen.findAllByTestId(
				RENDER_EMOJI_PICKER_CATEGORY_HEADING_TESTID,
			);
			expect(headingItems).toBeDefined();
			expect(headingItems.length).toBe(2);
			// @ts-expect-error - TS2532 - Value may be undefined.
			expect(headingItems[0].textContent).toEqual(
				messages.userUploadsCustomCategory.defaultMessage,
			);
			// @ts-expect-error - TS2532 - Value may be undefined.
			expect(headingItems[1].textContent).toEqual(messages.allUploadsCustomCategory.defaultMessage);

			// expected 3 emojis: foo in "Your Uploads", foo/wtf in "All uploads"
			// With @compiled/react, getting all the imgs is also including the delete button
			// The class for visibility:hidden is present for the component but the style is not being applied
			const unfilteredImages = await screen.findAllByRole('img');
			expect(unfilteredImages).toBeDefined();
			const images = unfilteredImages.filter(
				(image) => image.getAttribute('aria-label') !== 'delete-emoji',
			);
			expect(images.length).toEqual(customEmojis.length + 1);

			expect(images[0]).toHaveAttribute('alt', siteEmojiFoo.name);
			expect(images[0]).toHaveAttribute('data-emoji-id', siteEmojiFoo.id);

			expect(images[1]).toHaveAttribute('alt', siteEmojiFoo.name);
			expect(images[1]).toHaveAttribute('data-emoji-id', siteEmojiFoo.id);

			expect(images[2]).toHaveAttribute('alt', siteEmojiWtf.name);
			expect(images[2]).toHaveAttribute('data-emoji-id', siteEmojiWtf.id);
		});

		it('should not render user custom emojis section if user has none', async () => {
			renderEmojiPickerList({
				emojis: customEmojis,
				currentUser: { id: 'alex' },
			});
			// testing the categories list is correct
			const headingItems = await screen.findAllByTestId(
				RENDER_EMOJI_PICKER_CATEGORY_HEADING_TESTID,
			);
			expect(headingItems).toBeDefined();
			expect(headingItems.length).toBe(1);
			// @ts-expect-error - TS2532 - Value may be undefined.
			expect(headingItems[0].textContent).toEqual(messages.allUploadsCustomCategory.defaultMessage);

			// expected 2 custom emojis: foo and wtf
			const images = await screen.findAllByRole('img');
			expect(images).toBeDefined();
			expect(images.length).toEqual(customEmojis.length);

			expect(images[0]).toHaveAttribute('alt', siteEmojiFoo.name);
			expect(images[0]).toHaveAttribute('data-emoji-id', siteEmojiFoo.id);

			expect(images[1]).toHaveAttribute('alt', siteEmojiWtf.name);
			expect(images[1]).toHaveAttribute('data-emoji-id', siteEmojiWtf.id);
		});

		it('should not render user custom emojis section if currentUser is undefined', async () => {
			renderEmojiPickerList({
				emojis: customEmojis,
			});
			// testing the categories list is correct
			const headingItems = await screen.findAllByTestId(
				RENDER_EMOJI_PICKER_CATEGORY_HEADING_TESTID,
			);
			expect(headingItems).toBeDefined();
			expect(headingItems.length).toBe(1);
			// @ts-expect-error - TS2532 - Value may be undefined.
			expect(headingItems[0].textContent).toEqual(messages.allUploadsCustomCategory.defaultMessage);

			// expected 2 custom emojis: foo and wtf
			const images = await screen.findAllByRole('img');
			expect(images).toBeDefined();
			expect(images.length).toEqual(customEmojis.length);

			expect(images[0]).toHaveAttribute('alt', siteEmojiFoo.name);
			expect(images[0]).toHaveAttribute('data-emoji-id', siteEmojiFoo.id);

			expect(images[1]).toHaveAttribute('alt', siteEmojiWtf.name);
			expect(images[1]).toHaveAttribute('data-emoji-id', siteEmojiWtf.id);
		});

		it('should not trigger onCategoryActivated in search results', async () => {
			const mockOnCategoryActivated = jest.fn();
			renderEmojiPickerList({
				emojis: allEmojis,
				onCategoryActivated: mockOnCategoryActivated,
				query: 'gr',
			});
			const virtualListWrapper = await screen.findByTestId(virtualListScrollContainerTestId);
			expect(virtualListWrapper).toBeInTheDocument();
			expect(mockOnCategoryActivated).not.toHaveBeenCalled();
		});

		describe('with the refreshed emoji picker', () => {
			it('should keep category activation callback working when revealing nature', async () => {
				const mockOnCategoryActivated = jest.fn();
				const pickerListRef = React.createRef<PickerListRef>();
				renderWithIntl(
					<EmojiPickerList
						{...defaultProps}
						ref={pickerListRef}
						emojis={[
							...Array.from({ length: 80 }).map((_, idx) =>
								createTestEmoji(`people-${idx}`, 'PEOPLE', idx + 1),
							),
							createTestEmoji('nature-emoji', 'NATURE', 200),
						]}
						onCategoryActivated={mockOnCategoryActivated}
					/>,
				);
				await screen.findByTestId(virtualListScrollContainerTestId);
				await waitFor(() => {
					act(() => {
						pickerListRef.current?.reveal('NATURE');
					});
					expect(mockOnCategoryActivated).toHaveBeenCalled();
				});
			});

			it('should keep category activation callback working when revealing custom uploads', async () => {
				const mockOnCategoryActivated = jest.fn();
				const pickerListRef = React.createRef<PickerListRef>();
				renderWithIntl(
					<EmojiPickerList
						{...defaultProps}
						ref={pickerListRef}
						emojis={[
							...Array.from({ length: 80 }).map((_, idx) =>
								createTestEmoji(`people-${idx}`, 'PEOPLE', idx + 1),
							),
							createTestEmoji('custom-emoji', 'CUSTOM', 200, {
								creatorUserId: 'hulk',
							}),
						]}
						onCategoryActivated={mockOnCategoryActivated}
						currentUser={{ id: 'hulk' }}
					/>,
				);
				await screen.findByTestId(virtualListScrollContainerTestId);
				await waitFor(() => {
					act(() => {
						pickerListRef.current?.reveal('CUSTOM');
					});
					expect(mockOnCategoryActivated).toHaveBeenCalled();
				});
			});

			it('should keep category activation callback working when revealing activity', async () => {
				const mockOnCategoryActivated = jest.fn();
				const pickerListRef = React.createRef<PickerListRef>();
				renderWithIntl(
					<EmojiPickerList
						{...defaultProps}
						ref={pickerListRef}
						emojis={[
							...Array.from({ length: 80 }).map((_, idx) =>
								createTestEmoji(`people-${idx}`, 'PEOPLE', idx + 1),
							),
							createTestEmoji('activity-emoji', 'ACTIVITY', 200),
						]}
						onCategoryActivated={mockOnCategoryActivated}
					/>,
				);
				await screen.findByTestId(virtualListScrollContainerTestId);
				await waitFor(() => {
					act(() => {
						pickerListRef.current?.reveal('ACTIVITY');
					});
					expect(mockOnCategoryActivated).toHaveBeenCalled();
				});
			});

			it('should keep category activation callback working for bottom custom category', async () => {
				const onCategoryActivated = jest.fn();
				const pickerListRef = React.createRef<PickerListRef>();
				renderWithIntl(
					<EmojiPickerList
						{...defaultProps}
						ref={pickerListRef}
						emojis={[
							...Array.from({ length: 40 }).map((_, idx) =>
								createTestEmoji(`people-${idx}`, 'PEOPLE', idx + 1),
							),
							...Array.from({ length: 10 }).map((_, idx) =>
								createTestEmoji(`custom-${idx}`, 'CUSTOM', idx + 100, {
									creatorUserId: 'hulk',
								}),
							),
						]}
						onCategoryActivated={onCategoryActivated}
					/>,
				);

				onCategoryActivated.mockReset();
				await waitFor(() => {
					act(() => {
						pickerListRef.current?.reveal('CUSTOM');
					});
					expect(onCategoryActivated).toHaveBeenCalled();
				});
			});
		});

		it('should not break while finding category in an empty list', async () => {
			const onCategoryActivated = jest.fn();
			renderEmojiPickerList({
				emojis: allEmojis,
				onCategoryActivated: onCategoryActivated,
			});

			onCategoryActivated.mockReset();
			helperTestingLibrary.scrollToIndex(0);
			expect(onCategoryActivated.mock.calls).toHaveLength(0);
		});

		it('should trigger onCategoryActivated for first category', async () => {
			const onCategoryActivated = jest.fn();
			const pickerListRef = React.createRef<PickerListRef>();
			const activityEmoji: EmojiDescription = {
				...imageEmoji,
				id: 'activity-emoji',
				name: 'Activity emoji',
				shortName: ':activity_emoji:',
				category: 'ACTIVITY',
			};
			renderWithIntl(
				<EmojiPickerList
					{...defaultProps}
					ref={pickerListRef}
					emojis={[...allEmojis, activityEmoji]}
					onCategoryActivated={onCategoryActivated}
				/>,
			);

			act(() => {
				pickerListRef.current?.reveal('ACTIVITY');
			});
			onCategoryActivated.mockReset();
			helperTestingLibrary.scrollToIndex(0);

			expect(onCategoryActivated.mock.calls).toHaveLength(1);
			expect(onCategoryActivated).toHaveBeenLastCalledWith('ATLASSIAN');
		});
	});

	describe('delete', () => {
		it('should render user custom emoji with delete button', async () => {
			renderEmojiPickerList({
				emojis: customEmojis,
				currentUser: { id: 'hulk' },
			});
			// testing the categories list is correct
			const headingItems = await screen.findAllByTestId(
				RENDER_EMOJI_PICKER_CATEGORY_HEADING_TESTID,
			);
			expect(headingItems).toBeDefined();
			expect(headingItems.length).toBe(customEmojis.length);
			// @ts-expect-error - TS2532 - Value may be undefined.
			expect(headingItems[0].textContent).toEqual(
				messages.userUploadsCustomCategory.defaultMessage,
			);

			// expected 2 custom emojis: foo and wtf
			// With @compiled/react, getting all the imgs is also including the delete button
			// The class for visibility:hidden is present for the component but the style is not being applied
			const unfilteredImages = await screen.findAllByRole('img');
			expect(unfilteredImages).toBeDefined();
			const images = unfilteredImages.filter(
				(image) => image.getAttribute('aria-label') !== 'delete-emoji',
			);
			expect(images.length).toEqual(customEmojis.length + 1);

			// expected first to be :foo: under "Your uploads"
			expect(images[0]).toHaveAttribute('alt', siteEmojiFoo.name);
			expect(images[0]).toHaveAttribute('data-emoji-id', siteEmojiFoo.id);

			const deleteButton = await screen.findByTestId(RENDER_EMOJI_DELETE_BUTTON_TESTID);
			expect(deleteButton).toBeInTheDocument();
		});

		it('should not render delete button if not user custom emoji', async () => {
			renderEmojiPickerList({
				emojis: customEmojis,
				currentUser: { id: 'alex' },
			});
			// testing the categories list is correct
			const headingItems = await screen.findAllByTestId(
				RENDER_EMOJI_PICKER_CATEGORY_HEADING_TESTID,
			);
			expect(headingItems).toBeDefined();
			// @ts-expect-error - TS2532 - Value may be undefined.
			expect(headingItems[0].textContent).toEqual(messages.allUploadsCustomCategory.defaultMessage);
			// expected 2 custom emojis: foo and wtf
			const images = await screen.findAllByRole('img');
			expect(images).toBeDefined();
			expect(images.length).toEqual(customEmojis.length);

			// expected first to be :foo: under "All uploads"
			expect(images[0]).toHaveAttribute('alt', siteEmojiFoo.name);
			expect(images[0]).toHaveAttribute('data-emoji-id', siteEmojiFoo.id);

			const deleteButton = screen.queryByTestId(RENDER_EMOJI_DELETE_BUTTON_TESTID);
			expect(deleteButton).toBeNull();
		});

		it('should have label "delete-emoji" on delete button', async () => {
			renderEmojiPickerList({
				emojis: customEmojis,
				currentUser: { id: 'hulk' },
			});
			// needs label of "delete-emoji" to prevent selection on click
			const deleteImages = await screen.findAllByLabelText(deleteEmojiLabel);
			expect(deleteImages).toBeDefined();
			expect(deleteImages.length).toBeGreaterThanOrEqual(1);
		});

		it('should call onEmojiDelete if delete button is clicked', async () => {
			const user = userEvent.setup();
			const mockOnDelete = jest.fn();
			renderEmojiPickerList({
				emojis: customEmojis,
				currentUser: { id: 'hulk' },
				onEmojiDelete: mockOnDelete,
			});
			const deleteBtn = await screen.findByTestId(RENDER_EMOJI_DELETE_BUTTON_TESTID);
			expect(deleteBtn).toBeInTheDocument();
			await user.click(within(deleteBtn).getByLabelText(deleteEmojiLabel));
			expect(mockOnDelete).toHaveBeenCalledTimes(1);
		});

		it('should not call onEmojiSelected if delete button is clicked', async () => {
			const user = userEvent.setup();
			const mockOnEmojiSelected = jest.fn();
			renderEmojiPickerList({
				emojis: customEmojis,
				currentUser: { id: 'hulk' },
				onEmojiSelected: mockOnEmojiSelected,
			});
			const deleteBtn = await screen.findByTestId(RENDER_EMOJI_DELETE_BUTTON_TESTID);
			expect(deleteBtn).toBeInTheDocument();
			await user.click(within(deleteBtn).getByLabelText(deleteEmojiLabel));
			expect(mockOnEmojiSelected).not.toHaveBeenCalled();
		});

		/**
		 * x x x x x x x x
		 * x x x x x x
		 * Your uploads
		 * x               <- start
		 * All uploads
		 * x x
		 */
		it('should be able to press backspace to delete', async () => {
			const user = userEvent.setup();
			const mockOnDelete = jest.fn();
			renderEmojiPickerList({
				emojis: [...atlassianEmojis, ...customEmojis],
				currentUser: { id: 'hulk' },
				onEmojiDelete: mockOnDelete,
			});
			const emojisList = await screen.getAllByRole('button');
			const firstCell = emojisList[atlassianEmojis.length];
			// @ts-expect-error - TS18048 - Value may be undefined.
			act(() => firstCell.focus());
			// @ts-expect-error - TS18048 - Value may be undefined.
			await waitFor(() => expect(firstCell.tabIndex).toEqual(0));
			await user.keyboard('{Backspace}');
			expect(mockOnDelete).toHaveBeenCalledTimes(1);
		});
	});
});
