import React from 'react';

import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import FeatureGates from '@atlaskit/feature-gate-js-client/feature-gates';

import {
	EmojiPickerVirtualListInternal as EmojiPickerList,
	type Props as EmojiPickerListProps,
} from '../../../../components/picker/EmojiPickerList';
import * as scrollToRowModule from '../../../../components/picker/scrollToRow';
import type { EmojiDescription } from '../../../../types';
import * as constants from '../../../../util/constants';
import { defaultEmojiPickerSize, EMOJI_LIST_COLUMNS } from '../../../../util/constants';
import {
	atlassianEmojis,
	imageEmoji,
	siteEmojiFoo,
	siteEmojiWtf,
	standardEmojis,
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
	describe('arrow keys navigation', () => {
		// the end column of grid
		const lastColumnIndex = EMOJI_LIST_COLUMNS - 1;

		beforeAll(() => {
			// change page up/down row count
			Object.defineProperty(constants, 'EMOJI_LIST_PAGE_COUNT', { value: 2 });
		});

		/**
		 * S x x x x x x x   <- press arrow left, arrow up, page up, home key, or ctrl+home key won't move it
		 * x x x x x x
		 * All uploads
		 * x x
		 */
		it('should not be able to move left or top when at first cell of row', async () => {
			const user = userEvent.setup();
			renderEmojiPickerList({
				emojis: standardEmojis,
				currentUser: { id: 'hulk' },
			});
			const emojisList = await screen.queryAllByRole('button');
			const emojiAtFirstCell = emojisList[0];
			// @ts-expect-error - TS18048 - Value may be undefined.
			act(() => emojiAtFirstCell.focus());
			await user.keyboard('{ArrowUp}');
			await user.keyboard('{ArrowLeft}');
			await user.keyboard('{PageUp}');
			await user.keyboard('{Home}');
			await user.keyboard('{Control>}{Home}{/Control}');
			await waitFor(() => expect(emojiAtFirstCell).toHaveFocus());
			// @ts-expect-error - TS18048 - Value may be undefined.
			expect(emojiAtFirstCell.tabIndex).toEqual(0);
		});

		/**
		 * x x x x x x x x
		 * x x x x x x
		 * All uploads
		 * x S                <- press arrow right, arrow down, page down, end key or ctrl+end key won't move it
		 */
		it('should not be able to move to right or bottom when at last cell of row', async () => {
			const user = userEvent.setup();
			renderEmojiPickerList({
				emojis: [...atlassianEmojis, ...customEmojis],
			});
			const emojisList = await screen.queryAllByRole('button');
			const emojiAtLastCell = emojisList[emojisList.length - 1];
			// @ts-expect-error - TS18048 - Value may be undefined.
			act(() => emojiAtLastCell.focus());
			await user.keyboard('{ArrowRight}');
			await user.keyboard('{ArrowDown}');
			await user.keyboard('{PageDown}');
			await user.keyboard('{End}');
			await user.keyboard('{Control>}{End}{/Control}');
			await waitFor(() => expect(emojiAtLastCell).toHaveFocus());
			// @ts-expect-error - TS18048 - Value may be undefined.
			expect(emojiAtLastCell.tabIndex).toEqual(0);
		});

		/**
		 * x x x x x x x S    <- start from S, press arrow right to go to E
		 * E x x x x x        <- press arrow left to go back to E
		 */
		it('should be able to move to next available emoji if at start/end of row', async () => {
			const user = userEvent.setup();
			renderEmojiPickerList({
				emojis: atlassianEmojis,
			});
			const emojisList = await screen.queryAllByRole('button');
			const startCell = emojisList[lastColumnIndex];
			// target is next emoji which is shown at first cell of 2nd row
			const targetCell = emojisList[lastColumnIndex + 1];
			// @ts-expect-error - TS18048 - Value may be undefined.
			act(() => startCell.focus());
			// @ts-expect-error - TS18048 - Value may be undefined.
			await waitFor(() => expect(startCell.tabIndex).toEqual(0));
			await user.keyboard('{ArrowRight}');
			expect(targetCell).toHaveFocus();
			// @ts-expect-error - TS18048 - Value may be undefined.
			expect(targetCell.tabIndex).toEqual(0);
			await user.keyboard('{ArrowLeft}');
			expect(startCell).toHaveFocus();
			// @ts-expect-error - TS18048 - Value may be undefined.
			expect(startCell.tabIndex).toEqual(0);
		});

		/**
		 * x x x x x x x x
		 * x x x x x S      <- start from S, press arrow right to go to E
		 * All uploads
		 * E x              <- press arrow left to go back to S
		 */
		it('should be able to move to the first cell of next row if having gaps on the right, and be able to move it back', async () => {
			const user = userEvent.setup();
			renderEmojiPickerList({
				emojis: [...atlassianEmojis, ...customEmojis],
			});
			const emojisList = await screen.queryAllByRole('button');
			// start is last cell of 2nd row
			const startCell = emojisList[atlassianEmojis.length - 1];
			// target is next emoji which is shown at first cell of 2nd row
			const nextCell = emojisList[atlassianEmojis.length];
			// @ts-expect-error - TS18048 - Value may be undefined.
			act(() => startCell.focus());
			// @ts-expect-error - TS18048 - Value may be undefined.
			await waitFor(() => expect(startCell.tabIndex).toEqual(0));
			await user.keyboard('{ArrowRight}');
			expect(nextCell).toHaveFocus();
			// @ts-expect-error - TS18048 - Value may be undefined.
			expect(nextCell.tabIndex).toEqual(0);
			await user.keyboard('{ArrowLeft}');
			expect(startCell).toHaveFocus();
			// @ts-expect-error - TS18048 - Value may be undefined.
			expect(startCell.tabIndex).toEqual(0);
		});

		/**
		 * x x x x x x x x
		 * x S x x x x      <- start from S, press arrow down to go to E
		 * All uploads
		 * x E              <- press arrow up to go back to S
		 */
		it('should be able to move up/down to the correct column of next row if having gaps in between rows', async () => {
			const user = userEvent.setup();
			renderEmojiPickerList({
				emojis: [...atlassianEmojis, ...customEmojis],
			});
			const emojisList = await screen.queryAllByRole('button');
			// start is 2nd cell of 2nd row
			const startCell = emojisList[lastColumnIndex + 2];
			// target is 2nd cell of 4th row, 3rd row is category heading "All uploads"
			const nextCell = emojisList[emojisList.length - 1];
			// @ts-expect-error - TS18048 - Value may be undefined.
			act(() => startCell.focus());
			// @ts-expect-error - TS18048 - Value may be undefined.
			await waitFor(() => expect(startCell.tabIndex).toEqual(0));
			await user.keyboard('{ArrowDown}');
			expect(nextCell).toHaveFocus();
			// @ts-expect-error - TS18048 - Value may be undefined.
			expect(nextCell.tabIndex).toEqual(0);
			await user.keyboard('{ArrowUp}');
			expect(startCell).toHaveFocus();
			// @ts-expect-error - TS18048 - Value may be undefined.
			expect(startCell.tabIndex).toEqual(0);
		});

		/**
		 * A B x x x x x x   <- start from A, press arrow right to go to B, press arrow left to go to A
		 * x x x x x x
		 */
		it('should be able to move to right or left if have a emoji in same row', async () => {
			const user = userEvent.setup();
			renderEmojiPickerList({
				emojis: atlassianEmojis,
			});
			const emojisList = await screen.queryAllByRole('button');
			const firstCell = emojisList[0];
			const secondCell = emojisList[1];
			// @ts-expect-error - TS18048 - Value may be undefined.
			act(() => firstCell.focus());
			// @ts-expect-error - TS18048 - Value may be undefined.
			expect(firstCell.tabIndex).toEqual(0);
			await user.keyboard('{ArrowRight}');
			expect(secondCell).toHaveFocus();
			// @ts-expect-error - TS18048 - Value may be undefined.
			expect(secondCell.tabIndex).toEqual(0);
			await user.keyboard('{ArrowLeft}');
			expect(firstCell).toHaveFocus();
			// @ts-expect-error - TS18048 - Value may be undefined.
			expect(firstCell.tabIndex).toEqual(0);
		});

		/**
		 * A x x x x x x x   <- start from A, press arrow down to go to B, press arrow down to go to A
		 * B x x x x x
		 */
		it('should be able to move to up or down if have emojis in same column with no gaps', async () => {
			const user = userEvent.setup();
			renderEmojiPickerList({
				emojis: atlassianEmojis,
			});
			const emojisList = await screen.queryAllByRole('button');
			const firstCell = emojisList[0];
			const secondCell = emojisList[lastColumnIndex + 1];
			// @ts-expect-error - TS18048 - Value may be undefined.
			act(() => firstCell.focus());
			// @ts-expect-error - TS18048 - Value may be undefined.
			expect(firstCell.tabIndex).toEqual(0);
			await user.keyboard('{ArrowDown}');
			expect(secondCell).toHaveFocus();
			// @ts-expect-error - TS18048 - Value may be undefined.
			expect(secondCell.tabIndex).toEqual(0);
			await user.keyboard('{ArrowUp}');
			expect(firstCell).toHaveFocus();
			// @ts-expect-error - TS18048 - Value may be undefined.
			expect(firstCell.tabIndex).toEqual(0);
		});

		/**
		 * A x x S x x x B   <- start from A, press home key should go to A, press end key should go to B
		 * x x x x x x
		 */
		it('should be able to move to start or end of row', async () => {
			const user = userEvent.setup();
			renderEmojiPickerList({
				emojis: atlassianEmojis,
			});
			const emojisList = await screen.queryAllByRole('button');
			const firstCell = emojisList[0];
			const midCell = emojisList[3];
			const lastCell = emojisList[lastColumnIndex];
			// @ts-expect-error - TS18048 - Value may be undefined.
			act(() => midCell.focus());
			// @ts-expect-error - TS18048 - Value may be undefined.
			await waitFor(() => expect(midCell.tabIndex).toEqual(0));
			await user.keyboard('{Home}');
			expect(firstCell).toHaveFocus();
			// @ts-expect-error - TS18048 - Value may be undefined.
			expect(firstCell.tabIndex).toEqual(0);
			await user.keyboard('{End}');
			expect(lastCell).toHaveFocus();
			// @ts-expect-error - TS18048 - Value may be undefined.
			expect(lastCell.tabIndex).toEqual(0);
		});

		/**
		 * x x x x x x x x   <- start from A, press home key should go to A, press end key should go to B
		 * A x S x x B
		 * All uploads
		 * x x
		 */
		it('should be able to move to start or end of row', async () => {
			const user = userEvent.setup();
			renderEmojiPickerList({
				emojis: [...atlassianEmojis, ...customEmojis],
			});
			const emojisList = await screen.queryAllByRole('button');
			const startCell = emojisList[lastColumnIndex + 1];
			const midCell = emojisList[lastColumnIndex + 3];
			const endCell = emojisList[atlassianEmojis.length - 1];
			// @ts-expect-error - TS18048 - Value may be undefined.
			act(() => midCell.focus());
			// @ts-expect-error - TS18048 - Value may be undefined.
			await waitFor(() => expect(midCell.tabIndex).toEqual(0));
			await user.keyboard('{Home}');
			expect(startCell).toHaveFocus();
			// @ts-expect-error - TS18048 - Value may be undefined.
			expect(startCell.tabIndex).toEqual(0);
			await user.keyboard('{End}');
			expect(endCell).toHaveFocus();
			// @ts-expect-error - TS18048 - Value may be undefined.
			expect(endCell.tabIndex).toEqual(0);
		});

		/**
		 * A x x x x x x x   <- press ctrl + home key should go to A
		 * x S x x x x       <- start
		 * All uploads
		 * x B               <- press ctrl + end key should go to B
		 */
		it('should be able to move to first cell of first row, or the last cell of last row', async () => {
			jest.useFakeTimers();
			const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
			renderEmojiPickerList({
				emojis: [...atlassianEmojis, ...customEmojis],
			});
			const emojisList = await screen.queryAllByRole('button');
			// first cell of first row
			const firstCell = emojisList[0];
			// 2nd cell of 2nd row
			const midCell = emojisList[lastColumnIndex + 2];
			// last cell of last row
			const lastCell = emojisList[emojisList.length - 1];
			// @ts-expect-error - TS18048 - Value may be undefined.
			act(() => midCell.focus());
			// @ts-expect-error - TS18048 - Value may be undefined.
			await waitFor(() => expect(midCell.tabIndex).toEqual(0));
			await user.keyboard('{Control>}{Home}{/Control}');
			jest.runAllTimers();
			expect(firstCell).toHaveFocus();
			// @ts-expect-error - TS18048 - Value may be undefined.
			await waitFor(() => expect(firstCell.tabIndex).toEqual(0));

			jest.useFakeTimers();
			await user.keyboard('{Control>}{End}{/Control}');
			jest.runAllTimers();
			expect(lastCell).toHaveFocus();
			// @ts-expect-error - TS18048 - Value may be undefined.
			await waitFor(() => expect(lastCell.tabIndex).toEqual(0));
		});

		/**
		 * x x x x x x x x
		 * S x x x x x     <- start from here, page up 3 rows, or page down 3 rows won't make it move
		 * All uploads
		 * x x
		 */
		// FIXME: Jest upgrade
		// focused element do not match
		it.skip('should not be able to page up/down if target row is out side of grid', async () => {
			Object.defineProperty(constants, 'EMOJI_LIST_PAGE_COUNT', { value: 3 });
			jest.useFakeTimers();
			const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
			renderEmojiPickerList({
				emojis: [...atlassianEmojis, ...customEmojis],
			});
			const emojisList = await screen.queryAllByRole('button');
			const firstCell = emojisList[lastColumnIndex + 1];
			// @ts-expect-error - TS18048 - Value may be undefined.
			act(() => firstCell.focus());
			// @ts-expect-error - TS18048 - Value may be undefined.
			await waitFor(() => expect(firstCell.tabIndex).toEqual(0));
			await user.keyboard('{PageDown}');
			jest.runAllTimers();
			expect(firstCell).toHaveFocus();
			// @ts-expect-error - TS18048 - Value may be undefined.
			expect(firstCell.tabIndex).toEqual(0);
			jest.useFakeTimers();
			await user.keyboard('{PageUp}');
			jest.runAllTimers();
			expect(firstCell).toHaveFocus();
			// @ts-expect-error - TS18048 - Value may be undefined.
			expect(firstCell.tabIndex).toEqual(0);
		});

		/**
		 * S x x x x x x x <- start, and page down 2 rows
		 * x x x x x x
		 * All uploads    <- target, but will skip due to no emoji, and look up to find closest
		 * E x             <- expect
		 */
		it('should still be able to page down if no emoji in the target row, and move to the next row of the target row', async () => {
			jest.useFakeTimers();
			const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
			renderEmojiPickerList({
				emojis: [...atlassianEmojis, ...customEmojis],
			});
			const emojisList = await screen.queryAllByRole('button');
			const firstCell = emojisList[0];
			const nextCell = emojisList[atlassianEmojis.length];
			// @ts-expect-error - TS18048 - Value may be undefined.
			act(() => firstCell.focus());
			// @ts-expect-error - TS18048 - Value may be undefined.
			expect(firstCell.tabIndex).toEqual(0);
			await user.keyboard('{PageDown}');
			jest.runAllTimers();
			expect(nextCell).toHaveFocus();
			// @ts-expect-error - TS18048 - Value may be undefined.
			await waitFor(() => expect(nextCell.tabIndex).toEqual(0));
		});

		/**
		 * x x x x x x x x
		 * E x x x x x     <- expect
		 * Your uploads    <- target, but will skip due to no emoji, and look down till find available row
		 * x
		 * All uploads
		 * S x             <- start
		 */
		it('should still be able to page up if no emoji in the target row, and move to the upper row to the target row', async () => {
			Object.defineProperty(constants, 'EMOJI_LIST_PAGE_COUNT', { value: 3 });
			jest.useFakeTimers();
			const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
			renderEmojiPickerList({
				emojis: [...atlassianEmojis, ...customEmojis],
				currentUser: { id: 'hulk' },
			});
			const emojisList = await screen.queryAllByRole('button');
			const firstCell = emojisList[emojisList.length - 2];
			const nextCell = emojisList[lastColumnIndex + 1];
			// @ts-expect-error - TS18048 - Value may be undefined.
			act(() => firstCell.focus());
			// @ts-expect-error - TS18048 - Value may be undefined.
			await waitFor(() => expect(firstCell.tabIndex).toEqual(0));
			await user.keyboard('{PageUp}');
			jest.runAllTimers();
			expect(nextCell).toHaveFocus();
			// @ts-expect-error - TS18048 - Value may be undefined.
			await waitFor(() => expect(nextCell.tabIndex).toEqual(0));
		});

		/**
		 * S x x x x x x x   <- start
		 * x x x x x x
		 * All uploads      <- target, but will skip due to no emoji
		 * E x               <- expect
		 */
		it('should be able to page up/down if there is a emoji in the target row', async () => {
			Object.defineProperty(constants, 'EMOJI_LIST_PAGE_COUNT', { value: 3 });
			jest.useFakeTimers();
			const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
			renderEmojiPickerList({
				emojis: [...atlassianEmojis, ...customEmojis],
			});
			const emojisList = await screen.queryAllByRole('button');
			const firstCell = emojisList[0];
			const nextCell = emojisList[atlassianEmojis.length];
			// @ts-expect-error - TS18048 - Value may be undefined.
			act(() => firstCell.focus());
			// @ts-expect-error - TS18048 - Value may be undefined.
			expect(firstCell.tabIndex).toEqual(0);
			await user.keyboard('{PageDown}');
			jest.runAllTimers();
			expect(nextCell).toHaveFocus();
			// @ts-expect-error - TS18048 - Value may be undefined.
			await waitFor(() => expect(nextCell.tabIndex).toEqual(0));
			/**
			 * E x x x x x x x <- expect
			 * x x x x x x
			 * All uploads
			 * S x             <- start
			 */
			jest.useFakeTimers();
			await user.keyboard('{PageUp}');
			jest.runAllTimers();
			expect(firstCell).toHaveFocus();
			// @ts-expect-error - TS18048 - Value may be undefined.
			await waitFor(() => expect(firstCell.tabIndex).toEqual(0));
		});
	});
});
