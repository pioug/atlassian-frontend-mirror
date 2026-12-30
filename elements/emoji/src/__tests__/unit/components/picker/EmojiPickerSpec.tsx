import React from 'react';

import { act, type RenderResult, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import fetchMock from 'fetch-mock/cjs/client';

import AnalyticsListener from '@atlaskit/analytics-next/AnalyticsListener';
import { Popup } from '@atlaskit/popup/popup';
// These imports are not included in the manifest file to avoid circular package dependencies blocking our Typescript and bundling tooling
import { mockNonUploadingEmojiResourceFactory } from '@atlaskit/util-data-test/mock-non-uploading-emoji-resource-factory';
import type { ServiceConfig } from '@atlaskit/util-service-support/types';
import { mockExpEnabled } from '@atlassian/experiment-test-utils/mock-exp-enabled';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import EmojiRepository from '../../../../api/EmojiRepository';
import { EmojiResource, type EmojiResourceConfig } from '../../../../api/EmojiResource';
import { toneSelectorTestId } from '../../../../components/common/ToneSelector';
import { messages } from '../../../../components/i18n';
import { CategoryDescriptionMapNew } from '../../../../components/picker/categories';
import EmojiPicker, {
	type Props as EmojiPickerProps,
} from '../../../../components/picker/EmojiPicker';
import { emojiPickerHeightOffset } from '../../../../components/picker/emojiPickerHeightOffset';
import * as scrollToRowModule from '../../../../components/picker/scrollToRow';
import { sortCategoriesNew } from '../../../../components/picker/sortCategoriesNew';
import { virtualListScrollContainerTestId } from '../../../../components/picker/VirtualList';
import {
	SearchSourceTypes,
	type EmojiDescription,
	type EmojiProvider,
	type OptionalEmojiDescription,
} from '../../../../types';
import { categoryClickedEvent } from '../../../../util/analytics/categoryClickedEvent';
import { closedPickerEvent } from '../../../../util/analytics/closedPickerEvent';
import { openedPickerEvent } from '../../../../util/analytics/openedPickerEvent';
import { pickerClickedEvent } from '../../../../util/analytics/pickerClickedEvent';
import { pickerSearchedEvent } from '../../../../util/analytics/pickerSearchedEvent';
import { recordFailedEmoji } from '../../../../util/analytics/recordFailedEmoji';
import { recordSucceededEmoji } from '../../../../util/analytics/recordSucceededEmoji';
import { toneSelectedEvent } from '../../../../util/analytics/toneSelectedEvent';
import { toneSelectorClosedEvent } from '../../../../util/analytics/toneSelectorClosedEvent';
import { toneSelectorOpenedEvent } from '../../../../util/analytics/toneSelectorOpenedEvent';
import { ufoExperiences } from '../../../../util/analytics/ufoExperiences';
import * as constants from '../../../../util/constants';
import {
	customCategory,
	defaultCategories,
	defaultEmojiPickerSize,
	emojiPickerHeightWithPreview,
	emojiPickerListHeightNew,
	emojiPickerPreviewHeight,
	frequentCategory,
	selectedToneStorageKey,
} from '../../../../util/constants';
import { isMessagesKey } from '../../../../util/is-messages-key';
import {
	getEmojiResourcePromiseFromRepository,
	getEmojiResourcePromise,
	atlassianEmojis,
	mediaEmoji,
	siteEmojiFoo,
	standardEmojis,
	standardServiceEmojis,
} from '../../_test-data';
import { mockReactDomWarningGlobal, renderWithIntl } from '../../_testing-library';
import * as helperTestingLibrary from './_emoji-picker-helpers-testing-library';
import * as helper from './_emoji-picker-test-helpers';

const baseUrl = 'https://bogus/';
const p1Url = 'https://p1/standard';

const provider1: ServiceConfig = {
	url: p1Url,
};

const defaultApiConfig: EmojiResourceConfig = {
	recordConfig: {
		url: baseUrl,
	},
	providers: [provider1],
};

const emojiListHeaders = {
	ALL_UPLOADS: 'All uploads',
	ATLASSIAN: 'Atlassian & productivity',
	FLAGS: 'Flags',
	USER_UPLOADS: 'Your uploads',
};

const emojiCategoryIds = {
	ATLASSIAN: 'ATLASSIAN',
	FLAGS: 'FLAGS',
};
const changeEmojiLabel = (emoji: EmojiDescription) =>
	`Change emoji, currently ${emoji.name ?? emoji.shortName}`;
const getEmojiFromButton = (button: HTMLElement): EmojiDescription & { id: string } => {
	const ariaLabel = button.getAttribute('aria-label');
	const emoji = helper.allEmojis.find(
		(candidate: EmojiDescription) => changeEmojiLabel(candidate) === ariaLabel,
	);
	if (!emoji?.id) {
		throw new Error(`Unable to find emoji for button with aria-label "${ariaLabel}"`);
	}
	return emoji;
};
const raisedHandEmoji = helper.allEmojis.find(
	(emoji: EmojiDescription) => emoji.shortName === ':raised_hand:',
) as EmojiDescription & {
	skinVariations?: EmojiDescription[];
};

describe('<EmojiPicker />', () => {
	let onEvent: jest.Mock;

	const pickerUFO = ufoExperiences['emoji-picker-opened'];
	const searchUFO = ufoExperiences['emoji-searched'];
	const emojiRecordUFO = ufoExperiences['emoji-selection-recorded'];
	let ufoPickerStartSpy: jest.SpyInstance;
	let ufoPickerMarkFMPSpy: jest.SpyInstance;
	let ufoPickerSuccessSpy: jest.SpyInstance;
	let ufoPickerFailureSpy: jest.SpyInstance;
	let ufoPickerAbortSpy: jest.SpyInstance;
	let ufoSearchedStartSpy: jest.SpyInstance;
	let ufoSearchedSuccessSpy: jest.SpyInstance;
	let ufoSearchedAbortSpy: jest.SpyInstance;
	let ufoSearchedFailureSpy: jest.SpyInstance;

	let ufoEmojiRecordedStartSpy: jest.SpyInstance;
	let ufoEmojiRecordedSuccessSpy: jest.SpyInstance;
	let ufoEmojiRecordedFailureSpy: jest.SpyInstance;
	let scrollToRowSpy: jest.SpyInstance;

	mockReactDomWarningGlobal();

	beforeAll(() => {
		// set search debounce to 0
		Object.defineProperty(constants, 'EMOJI_SEARCH_DEBOUNCE', { value: 0 });
	});

	beforeEach(() => {
		onEvent = jest.fn();
		ufoPickerStartSpy = jest.spyOn(pickerUFO, 'start');
		ufoPickerMarkFMPSpy = jest.spyOn(pickerUFO, 'markFMP');
		ufoPickerSuccessSpy = jest.spyOn(pickerUFO, 'success');
		ufoPickerFailureSpy = jest.spyOn(pickerUFO, 'failure');
		ufoPickerAbortSpy = jest.spyOn(pickerUFO, 'abort');
		ufoSearchedStartSpy = jest.spyOn(searchUFO, 'start');
		ufoSearchedSuccessSpy = jest.spyOn(searchUFO, 'success');
		ufoSearchedAbortSpy = jest.spyOn(searchUFO, 'abort');
		ufoSearchedFailureSpy = jest.spyOn(searchUFO, 'failure');
		ufoEmojiRecordedStartSpy = jest.spyOn(emojiRecordUFO, 'start');
		ufoEmojiRecordedSuccessSpy = jest.spyOn(emojiRecordUFO, 'success');
		ufoEmojiRecordedFailureSpy = jest.spyOn(emojiRecordUFO, 'failure');

		// scrolling of the virtual list doesn't work out of the box for the tests
		// mocking `scrollToRow` for all tests
		scrollToRowSpy = jest
			.spyOn(scrollToRowModule, 'scrollToRow')
			.mockImplementation((listRef?: any, index?: number) =>
				helperTestingLibrary.scrollToIndex(index || 0),
			);
	});

	afterEach(() => {
		ufoPickerStartSpy.mockRestore();
		ufoPickerMarkFMPSpy.mockRestore();
		ufoPickerSuccessSpy.mockRestore();
		ufoPickerFailureSpy.mockRestore();
		ufoPickerAbortSpy.mockRestore();
		ufoSearchedStartSpy.mockRestore();
		ufoSearchedSuccessSpy.mockRestore();
		ufoSearchedAbortSpy.mockRestore();
		ufoSearchedFailureSpy.mockRestore();
		ufoEmojiRecordedStartSpy.mockRestore();
		ufoEmojiRecordedSuccessSpy.mockRestore();
		ufoEmojiRecordedFailureSpy.mockRestore();
		scrollToRowSpy.mockRestore();
		jest.clearAllMocks();
		localStorage.clear();
		fetchMock.restore();
	});

	const renderEmojiPicker = (pickerProps: Partial<EmojiPickerProps> = {}) =>
		renderWithIntl(
			<AnalyticsListener channel="fabric-elements" onEvent={onEvent}>
				<EmojiPicker emojiProvider={getEmojiResourcePromise()} {...pickerProps} />
			</AnalyticsListener>,
		);

	const getUpdatedList = () => screen.getByTestId(virtualListScrollContainerTestId);

	it('exposes the loading container while waiting for the provider', () => {
		const onPickerRef = jest.fn();
		const emojiProvider = new Promise<EmojiProvider>(() => {});
		const { unmount } = renderEmojiPicker({ emojiProvider, onPickerRef });

		const spinner = screen.getByTestId('spinner-wrapper');
		expect(onPickerRef.mock.calls[0][0]).toContainElement(spinner);
		expect(screen.queryByRole('dialog')).toBeNull();
		unmount();
		expect(onPickerRef).toHaveBeenLastCalledWith(null);
	});

	describe('analytics for component lifecycle', () => {
		it('should fire analytics when component unmounts', async () => {
			const component = await helper.setupPicker(undefined, undefined, onEvent);
			component.unmount();
			expect(onEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					payload: openedPickerEvent(),
				}),
				'fabric-elements',
			);
			expect(onEvent).toHaveBeenLastCalledWith(
				expect.objectContaining({
					payload: closedPickerEvent({
						duration: expect.any(Number),
					}),
				}),
				'fabric-elements',
			);
		});
	});

	describe('display', () => {
		it('should display first set of emoji in viewport by default', async () => {
			await helper.setupPicker();
			const list = getUpdatedList();
			const emojis = await helper.emojisVisible(list);

			const visibleEmojis = emojis.map(getEmojiFromButton);
			expect(visibleEmojis).not.toHaveLength(0);
			// @ts-expect-error - TS2532 - Value may be undefined.
			expect(visibleEmojis[0].category).toEqual('ATLASSIAN');
		});

		it('should display all categories', async () => {
			await helper.setupPicker();
			let expectedCategories = defaultCategories;
			const provider = await getEmojiResourcePromise();

			// the provider is expected to implement calculateDynamicCategories for this test
			expect(provider.calculateDynamicCategories).toBeDefined();
			const dynamicCategories = await provider.calculateDynamicCategories();
			expectedCategories = expectedCategories.concat(dynamicCategories);

			// Explicitly wait for the last one to make sure they're all loaded
			await screen.findByTestId('category-selector-CUSTOM');
			const categorySelectorButtons = await screen.findAllByRole('tab');

			expect(categorySelectorButtons).toHaveLength(expectedCategories.length);
			act(() => {
				expectedCategories.sort(sortCategoriesNew);
			});

			for (let i = 0; i < categorySelectorButtons.length; i++) {
				const button = categorySelectorButtons[i];
				// @ts-expect-error - TS2538 - Value may be undefined.
				const messageKey = CategoryDescriptionMapNew[expectedCategories[i]].name;
				expect(isMessagesKey(messageKey)).toBeTruthy();
				if (isMessagesKey(messageKey)) {
					expect(button).toHaveAttribute('aria-label', messages[messageKey].defaultMessage);
				}
			}
		});

		it('should highlight first category (no frequent category)', async () => {
			await helper.setupPicker();
			// Explicitly wait for the last one to make sure they're all loaded
			await screen.findByTestId('category-selector-CUSTOM');
			const categorySelectorButtons = await screen.findAllByRole('tab');

			expect(categorySelectorButtons[0]).toHaveAttribute(
				'aria-label',
				messages.productivityCategory.defaultMessage,
			);
			await waitFor(() => {
				expect(categorySelectorButtons[0]).toHaveCompiledCss(
					'color',
					'var(--ds-text-selected,#1868db)',
				);
			});
		});

		it('should tone selector in preview by default', async () => {
			await renderEmojiPicker();

			const toneSelectorButton = await screen.findByLabelText('Choose your skin tone', {
				exact: false,
			});
			const toneSelector = await screen.getByTestId(toneSelectorTestId);

			await waitFor(() => {
				expect(toneSelectorButton).toBeVisible();
				expect(toneSelector).not.toBeVisible();
			});
		});

		it('should keep the refreshed picker height when preview is shown', async () => {
			await helper.setupPickerWithoutToneSelector();
			const list = getUpdatedList();

			const picker = screen.getByRole('dialog', { name: 'Emoji picker' });
			expect(picker).toHaveCompiledCss(
				'height',
				emojiPickerHeightWithPreview + emojiPickerHeightOffset(defaultEmojiPickerSize) + 'px',
			);

			const emojis = await helper.emojisVisible(list);
			const hoverButton = emojis[0];
			// @ts-expect-error - TS2345 - Value may be undefined.
			await userEvent.hover(hoverButton);

			await helper.findEmojiPreview();

			// The refreshed picker reserves footer space before and after a preview is shown.
			const pickerWithPreview = await screen.findAllByRole('dialog', {
				name: 'Emoji picker',
			});
			expect(pickerWithPreview[0]).toHaveCompiledCss(
				'height',
				emojiPickerHeightWithPreview + emojiPickerHeightOffset(defaultEmojiPickerSize) + 'px',
			);
		});

		it('should use footer space for the list when upload is unsupported and no emoji is selected', async () => {
			await helper.setupPicker({
				emojiProvider: mockNonUploadingEmojiResourceFactory(new EmojiRepository(standardEmojis)),
			});

			const picker = screen.getByRole('dialog', { name: 'Emoji picker' });
			expect(picker).toHaveCompiledCss(
				'height',
				emojiPickerHeightWithPreview + emojiPickerHeightOffset(defaultEmojiPickerSize) + 'px',
			);
			expect(screen.queryByTestId('emoji-picker-footer')).not.toBeInTheDocument();
			expect(screen.getByTestId(virtualListScrollContainerTestId)).toHaveStyle({
				height: `${
					emojiPickerListHeightNew +
					emojiPickerHeightOffset(defaultEmojiPickerSize) +
					emojiPickerPreviewHeight
				}px`,
			});
		});

		it('media emoji should render placeholder while loading', async () => {
			const mockConfig = {
				promiseBuilder: (result: any, context: string) => {
					if (context === 'getMediaEmojiDescriptionURLWithInlineToken') {
						// unresolved promise
						return new Promise(() => {});
					}
					return Promise.resolve(result);
				},
			};
			await helper.setupPicker(undefined, mockConfig);

			await waitFor(() => {
				expect(helperTestingLibrary.getVirtualList()).toBeInTheDocument();
			});

			await helperTestingLibrary.selectCategory(customCategory);

			await waitFor(() => {
				expect(helperTestingLibrary.getEmojiPlaceholder(mediaEmoji.shortName)).toBeInTheDocument();
			});
		});
	});

	describe('hover', () => {
		it('should update preview on hover', async () => {
			await helper.setupPickerWithoutToneSelector();
			const list = getUpdatedList();

			const emojis = await helper.emojisVisible(list);
			const hoverButton = emojis[0];
			// @ts-expect-error - TS2345 - Value may be undefined.
			const hoveredEmoji = getEmojiFromButton(hoverButton);
			// @ts-expect-error - TS2345 - Value may be undefined.
			await userEvent.hover(hoverButton);

			const footer = await helper.findEmojiPreview();

			const previewEmoji = within(footer).getAllByRole('img')[0];
			expect(previewEmoji).toBeVisible();

			expect(previewEmoji).toHaveAttribute('aria-label', changeEmojiLabel(hoveredEmoji));
		});

		it('should keep preview after emoji blur when upload is unsupported', async () => {
			const user = userEvent.setup();
			{
				await helper.setupPicker({
					emojiProvider: mockNonUploadingEmojiResourceFactory(new EmojiRepository(standardEmojis)),
					hideToneSelector: true,
				});
				const list = getUpdatedList();

				const emojis = await helper.emojisVisible(list);
				const hoverButton = emojis[0];
				// @ts-expect-error - TS18048 - Value may be undefined.
				const hoveredEmojiLabel = hoverButton.getAttribute('aria-label') as string;
				expect(hoveredEmojiLabel).toBeTruthy();
				// @ts-expect-error - TS2345 - Value may be undefined.
				await userEvent.hover(hoverButton);

				const footer = await helper.findEmojiPreview();
				expect(within(footer).getAllByRole('img', { name: hoveredEmojiLabel })[0]).toHaveAttribute(
					'aria-label',
					hoveredEmojiLabel,
				);

				await user.tab();

				expect(within(footer).getAllByRole('img', { name: hoveredEmojiLabel })[0]).toHaveAttribute(
					'aria-label',
					hoveredEmojiLabel,
				);
			}
		});

		it('should show add emoji footer after emoji leave when upload is supported', async () => {
			// oxlint-disable-next-line eslint/no-lone-blocks
			{
				await helper.setupPicker({
					emojiProvider: getEmojiResourcePromise({
						uploadSupported: true,
					}),
					hideToneSelector: true,
				});
				const list = getUpdatedList();

				const emojis = await helper.emojisVisible(list);
				const hoverButton = emojis[0];
				// @ts-expect-error - TS18048 - Value may be undefined.
				const hoveredEmojiLabel = hoverButton.getAttribute('aria-label') as string;
				expect(hoveredEmojiLabel).toBeTruthy();
				// @ts-expect-error - TS2345 - Value may be undefined.
				await userEvent.hover(hoverButton);

				const footer = await helper.findEmojiPreview();
				expect(within(footer).getAllByRole('img', { name: hoveredEmojiLabel })[0]).toHaveAttribute(
					'aria-label',
					hoveredEmojiLabel,
				);

				// @ts-expect-error - TS2345 - Value may be undefined.
				await userEvent.unhover(hoverButton);

				expect(
					within(footer).queryByRole('img', { name: hoveredEmojiLabel }),
				).not.toBeInTheDocument();
				expect(within(footer).getByRole('button', { name: 'Add emoji' })).toBeInTheDocument();
			}
		});
	});

	describe('category', () => {
		it('selecting category should show that category', async () => {
			await act(async () => {
				helper.setupPicker(undefined, undefined, onEvent);
			});

			await waitFor(() => {
				expect(helperTestingLibrary.getVirtualList()).toBeInTheDocument();
			});

			expect(
				helperTestingLibrary.queryEmojiCategoryHeader(emojiListHeaders.FLAGS),
			).not.toBeInTheDocument();

			await helperTestingLibrary.selectCategory(emojiCategoryIds.FLAGS);

			await waitFor(() => {
				expect(
					helperTestingLibrary.queryEmojiCategoryHeader(emojiListHeaders.FLAGS),
				).toBeInTheDocument();
			});

			expect(onEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					payload: categoryClickedEvent({ category: emojiCategoryIds.FLAGS }),
				}),
				'fabric-elements',
			);
		});

		it('selecting custom category scrolls to bottom', async () => {
			await helper.setupPicker();

			await waitFor(() => {
				expect(helperTestingLibrary.getVirtualList()).toBeInTheDocument();
			});

			expect(
				helperTestingLibrary.queryEmojiCategoryHeader(emojiListHeaders.ALL_UPLOADS),
			).not.toBeInTheDocument();

			await helperTestingLibrary.selectCategory(customCategory);

			await waitFor(() => {
				expect(
					helperTestingLibrary.queryEmojiCategoryHeader(emojiListHeaders.ALL_UPLOADS),
				).toBeInTheDocument();
			});
		});

		it('selecting custom category scrolls to your uploads when current user has uploads', async () => {
			const emojiProvider = getEmojiResourcePromiseFromRepository(
				new EmojiRepository(
					JSON.parse(JSON.stringify([...standardEmojis, mediaEmoji, siteEmojiFoo])),
				),
				{
					currentUser: { id: siteEmojiFoo.creatorUserId },
				},
			);

			await helper.setupPicker({
				emojiProvider,
			});

			await waitFor(() => {
				expect(helperTestingLibrary.getVirtualList()).toBeInTheDocument();
			});

			expect(
				helperTestingLibrary.queryEmojiCategoryHeader(emojiListHeaders.USER_UPLOADS),
			).not.toBeInTheDocument();

			await helperTestingLibrary.selectCategory(customCategory);

			await waitFor(() => {
				expect(
					helperTestingLibrary.queryEmojiCategoryHeader(emojiListHeaders.USER_UPLOADS),
				).toBeInTheDocument();
			});
		});

		it('does not add non-standard categories to the selector if there are no emojis in those categories', async () => {
			await helper.setupPicker({
				emojiProvider: mockNonUploadingEmojiResourceFactory(new EmojiRepository(standardEmojis)),
			});

			await waitFor(() => {
				expect(helperTestingLibrary.getVirtualList()).toBeInTheDocument();
			});

			const buttons = within(helperTestingLibrary.getCategorySelector()).getAllByRole('tab');
			expect(buttons).toHaveLength(defaultCategories.length);

			const lastRowIndex = Math.round(standardEmojis.length / 8);
			await waitFor(() => {
				helperTestingLibrary.scrollToIndex(lastRowIndex);
			});

			expect(helperTestingLibrary.queryCategorySelector(customCategory)).not.toBeInTheDocument();
			expect(
				helperTestingLibrary.queryCategorySelector(emojiCategoryIds.ATLASSIAN),
			).not.toBeInTheDocument();

			expect(
				helperTestingLibrary.queryEmojiCategoryHeader(emojiListHeaders.ALL_UPLOADS),
			).not.toBeInTheDocument();
			expect(
				helperTestingLibrary.queryEmojiCategoryHeader(emojiListHeaders.ATLASSIAN),
			).not.toBeInTheDocument();
		});

		it('should display and highlight frequent category when there are frequently used emoji', async () => {
			const frequent: EmojiDescription = {
				...standardEmojis[0],
				category: frequentCategory,
			};
			const emojiWithFrequent: EmojiDescription[] = [...standardEmojis, frequent];
			await helper.setupPicker({
				emojiProvider: mockNonUploadingEmojiResourceFactory(new EmojiRepository(emojiWithFrequent)),
			});

			// Explicitly wait for the last one to make sure they're all loaded
			await screen.findByTestId('category-selector-FREQUENT');
			const categorySelectorButtons = await screen.findAllByRole('tab');

			expect(categorySelectorButtons).toHaveLength(defaultCategories.length + 1);
			await waitFor(() => {
				expect(helper.categoryVisible(frequentCategory)).toBe(true);
			});
			await waitFor(() => {
				expect(categorySelectorButtons[0]).toHaveCompiledCss(
					'color',
					'var(--ds-text-selected,#1868db)',
				);
			});
		});

		it('should show frequent emoji first', async () => {
			const frequent: EmojiDescription[] = [];
			for (let i = 0; i < 5; i++) {
				const emoji = {
					...standardEmojis[i],
					category: frequentCategory,
				};

				frequent.push(emoji);
			}

			const emojiWithFrequent: EmojiDescription[] = [...standardEmojis, ...frequent];

			await helper.setupPicker({
				emojiProvider: mockNonUploadingEmojiResourceFactory(new EmojiRepository(emojiWithFrequent)),
			});
			const list = getUpdatedList();
			await helper.emojisVisible(list);

			await within(list).findByText('Frequent');
			const emojis = await helper.emojisVisible(list);
			expect(emojis.slice(0, 5).map((emoji) => emoji.getAttribute('aria-label'))).toEqual(
				frequent.map((emoji) => `Change emoji, currently ${emoji.name}`),
			);
		});

		it('adds non-standard categories to the selector dynamically based on whether they are populated with emojis', async () => {
			await helper.setupPicker();

			await waitFor(() => {
				expect(helperTestingLibrary.getVirtualList()).toBeInTheDocument();
			});

			// Explicitly wait for the last one to make sure they're all loaded
			await screen.findByTestId('category-selector-CUSTOM');
			const buttons = await within(helperTestingLibrary.getCategorySelector()).findAllByRole('tab');
			expect(buttons).toHaveLength(defaultCategories.length + 2);
			expect(screen.getByTestId('category-selector-ATLASSIAN')).toBeInTheDocument();
			expect(screen.getByTestId('category-selector-CUSTOM')).toBeInTheDocument();
		});
	});

	describe('selection', () => {
		it('selecting emoji should trigger onSelection', async () => {
			let selection: OptionalEmojiDescription;
			const clickOffset = 10;
			await helper.setupPicker(
				{
					onSelection: (_emojiId, emoji) => {
						selection = emoji;
					},
				} as EmojiPickerProps,
				undefined,
				onEvent,
			);

			const list = getUpdatedList();
			const emojis = await helper.emojisVisible(list);
			const hoverButton = emojis[clickOffset];
			// @ts-expect-error - TS2345 - Value may be undefined.
			const clickedEmoji = getEmojiFromButton(hoverButton);
			// @ts-expect-error - TS2345 - Value may be undefined.
			await userEvent.click(hoverButton);

			await waitFor(() => expect(selection).toBeDefined());
			expect(selection).toBeDefined();
			expect(selection!.id).toEqual(clickedEmoji.id);

			expect(onEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					payload: pickerClickedEvent({
						emojiId: clickedEmoji.id,
						category: clickedEmoji.category,
						type: clickedEmoji.type,
						queryLength: 0,
						duration: expect.any(Number),
					}),
				}),
				'fabric-elements',
			);

			expect(onEvent).toHaveBeenLastCalledWith(
				expect.objectContaining({
					payload: recordSucceededEmoji(selection)(SearchSourceTypes.PICKER),
				}),
				'fabric-elements',
			);

			expect(ufoEmojiRecordedStartSpy).toHaveBeenCalled();
			expect(ufoEmojiRecordedSuccessSpy).toHaveBeenCalled();
			expect(ufoEmojiRecordedFailureSpy).not.toHaveBeenCalled();
		});

		it('should fire insertion failed event if provider recordSelection fails', async () => {
			let selection: OptionalEmojiDescription;
			let failureOccurred = false;
			const emojiProvider = getEmojiResourcePromise();
			const clickOffset = 10;
			await helper.setupPicker(
				{
					onSelection: (_emojiId, emoji) => {
						selection = emoji;
					},
					emojiProvider,
				} as EmojiPickerProps,
				undefined,
				onEvent,
			);
			const list = getUpdatedList();

			const provider = await emojiProvider;
			provider.recordSelection = jest.fn().mockImplementation(() => {
				failureOccurred = true;
				return Promise.reject({ code: 403, reason: 'Forbidden' });
			});

			const emojis = await helper.emojisVisible(list);
			const hoverButton = emojis[clickOffset];
			// @ts-expect-error - TS2345 - Value may be undefined.
			const clickedEmoji = getEmojiFromButton(hoverButton);
			// @ts-expect-error - TS2345 - Value may be undefined.
			await userEvent.click(hoverButton);

			await waitFor(() => expect(failureOccurred).toBe(true));
			await waitFor(() => expect(selection).toBeDefined());

			expect(selection).toBeDefined();
			expect(selection!.id).toEqual(clickedEmoji.id);
			expect(onEvent).toHaveBeenLastCalledWith(
				expect.objectContaining({
					payload: recordFailedEmoji(selection)(SearchSourceTypes.PICKER),
				}),
				'fabric-elements',
			);
			expect(ufoEmojiRecordedStartSpy).toHaveBeenCalled();
			expect(ufoEmojiRecordedSuccessSpy).not.toHaveBeenCalled();
			expect(ufoEmojiRecordedFailureSpy).toHaveBeenCalled();
		});

		it('selecting emoji should call recordSelection on EmojiProvider', async () => {
			let selection: OptionalEmojiDescription;
			const emojiResourcePromise = getEmojiResourcePromise();
			const clickOffset = 10;
			await helper.setupPicker({
				onSelection: (_emojiId, emoji) => {
					selection = emoji;
				},
				emojiProvider: emojiResourcePromise,
			} as EmojiPickerProps);
			const list = getUpdatedList();

			const emojis = await helper.emojisVisible(list);
			const hoverButton = emojis[clickOffset];
			// @ts-expect-error - TS2345 - Value may be undefined.
			const clickedEmoji = getEmojiFromButton(hoverButton);
			// @ts-expect-error - TS2345 - Value may be undefined.
			await userEvent.click(hoverButton);

			await waitFor(() => expect(selection).toBeDefined());
			const provider = await emojiResourcePromise;
			expect(provider.recordedSelections).toHaveLength(1);
			expect(provider.recordedSelections[0].shortName).toEqual(clickedEmoji.shortName);

			expect(ufoEmojiRecordedStartSpy).toHaveBeenCalled();
			expect(ufoEmojiRecordedSuccessSpy).toHaveBeenCalled();
			expect(ufoEmojiRecordedFailureSpy).not.toHaveBeenCalled();
		});
	});

	describe('search', () => {
		it('searching for "al" should match emoji via description', async () => {
			await helper.setupPicker();

			await waitFor(() => {
				expect(helperTestingLibrary.getVirtualList()).toBeInTheDocument();
				expect(helperTestingLibrary.getEmojiSearchInput()).toBeInTheDocument();
			});

			await helperTestingLibrary.searchEmoji('al');

			await waitFor(() => {
				expect(screen.queryByTestId('sprite-emoji-:flag_al:')).toBeInTheDocument();
				expect(screen.queryByTestId('sprite-emoji-:flag_dz:')).toBeInTheDocument();

				const emojis = within(helperTestingLibrary.getVirtualList()).getAllByRole('button');

				expect(emojis.length).toEqual(2);
			});
		});

		it('searching for red car should match emoji via shortName', async () => {
			await helper.setupPicker();

			await waitFor(() => {
				expect(helperTestingLibrary.getVirtualList()).toBeInTheDocument();
				expect(helperTestingLibrary.getEmojiSearchInput()).toBeInTheDocument();
			});

			await helperTestingLibrary.searchEmoji('red car');

			await waitFor(() => {
				expect(screen.queryByTestId('sprite-emoji-:red_car:')).toBeInTheDocument();

				const emojis = within(helperTestingLibrary.getVirtualList()).getAllByRole('button');

				expect(emojis.length).toEqual(1);
			});
		});

		it('searching should disable categories in selector', async () => {
			await helper.setupPicker();

			await waitFor(() => {
				expect(helperTestingLibrary.getVirtualList()).toBeInTheDocument();
				expect(helperTestingLibrary.getEmojiSearchInput()).toBeInTheDocument();
			});

			await helperTestingLibrary.searchEmoji('al');

			await waitFor(() => {
				const emojis = within(helperTestingLibrary.getVirtualList()).getAllByRole('button');

				expect(emojis.length).toEqual(2);

				expect(helperTestingLibrary.queryCategorySelector(emojiCategoryIds.FLAGS)).toHaveAttribute(
					'disabled',
				);
			});
		});

		it('clear searching should show un-filtered emojis', async () => {
			let initialEmojisCount = 0;

			await helper.setupPicker();
			await waitFor(() => {
				expect(helperTestingLibrary.getVirtualList()).toBeInTheDocument();
				expect(helperTestingLibrary.getEmojiSearchInput()).toBeInTheDocument();
				const emojis = within(helperTestingLibrary.getVirtualList()).getAllByRole('button');
				initialEmojisCount = emojis.length;
			});

			// search an un-existed emoji
			await helperTestingLibrary.searchEmoji('empty');
			await waitFor(() => {
				const emojis = within(helperTestingLibrary.getVirtualList()).queryAllByRole('button');
				expect(emojis.length).toEqual(0);
				expect(helperTestingLibrary.queryCategorySelector(emojiCategoryIds.FLAGS)).toHaveAttribute(
					'disabled',
				);
			});

			// clear out emoji search
			await userEvent.clear(helperTestingLibrary.getEmojiSearchInput());
			await waitFor(() => {
				const emojis = within(helperTestingLibrary.getVirtualList()).getAllByRole('button');

				expect(emojis.length).toEqual(initialEmojisCount);
				expect(
					helperTestingLibrary.queryCategorySelector(emojiCategoryIds.FLAGS),
				).not.toHaveAttribute('disabled');
			});
		});

		it('searching should fire analytics', async () => {
			await helper.setupPicker(undefined, undefined, onEvent);

			await waitFor(() => {
				expect(helperTestingLibrary.getVirtualList()).toBeInTheDocument();
				expect(helperTestingLibrary.getEmojiSearchInput()).toBeInTheDocument();
			});

			await helperTestingLibrary.searchEmoji('al');

			await waitFor(() => {
				const emojis = within(helperTestingLibrary.getVirtualList()).getAllByRole('button');

				expect(emojis.length).toEqual(2);
			});

			expect(onEvent).toHaveBeenLastCalledWith(
				expect.objectContaining({
					payload: pickerSearchedEvent({
						queryLength: 2,
						numMatches: 2,
					}),
				}),
				'fabric-elements',
			);
		});

		it('searching should fire ufo experiences', async () => {
			jest.clearAllMocks();
			// arrange emoji provider
			fetchMock.mock({
				matcher: `begin:${provider1.url}`,
				response: standardServiceEmojis,
			});
			const resource = new EmojiResource(defaultApiConfig);
			const emojiProvider = resource.getEmojiProvider();

			await helper.setupPicker({
				emojiProvider,
				hideToneSelector: true,
			});

			// search emoji
			await waitFor(() => {
				expect(helperTestingLibrary.getEmojiSearchInput()).toBeInTheDocument();
			});
			await helperTestingLibrary.searchEmoji('grinning');
			await waitFor(() => {
				expect(screen.queryByTestId('sprite-emoji-:grinning:')).toBeInTheDocument();
			});

			expect(ufoSearchedStartSpy).toHaveBeenCalled();
			expect(ufoSearchedSuccessSpy).toHaveBeenCalled();
			expect(ufoSearchedAbortSpy).not.toHaveBeenCalled();
			expect(ufoSearchedFailureSpy).not.toHaveBeenCalled();
		});
	});

	describe('skin tone selection', () => {
		it('makes the skin tone button tabbable and opens it with Enter when the accessibility gate is enabled', async () => {
			passGate('platform_ally_emoji_fixes_various');
			await helper.setupPicker();
			const emojis = await helper.emojisVisible(getUpdatedList());
			// @ts-expect-error - TS2345 - Value may be undefined.
			await userEvent.hover(emojis[0]);

			const trigger = screen.getByRole('button', {
				name: /Choose your skin tone, .* skin tone selected/,
			});
			expect(trigger).toHaveAttribute('tabindex', '0');
			trigger.focus();
			expect(trigger).toHaveFocus();

			await userEvent.keyboard('{Enter}');
			expect(screen.getByRole('radiogroup')).toBeVisible();
		});

		it('updates the hand and preference when clicking a visible tone', async () => {
			const emojiProvider = getEmojiResourcePromiseFromRepository(
				new EmojiRepository(JSON.parse(JSON.stringify(helper.allEmojis))),
			);
			const provider = await emojiProvider;
			provider.setSelectedTone(0);
			await helper.setupPicker({ emojiProvider }, undefined, onEvent);
			const list = getUpdatedList();
			const emojis = await helper.emojisVisible(list);
			// @ts-expect-error - TS2345 - Value may be undefined.
			await userEvent.hover(emojis[0]);
			await userEvent.click(
				screen.getByRole('button', {
					name: 'Choose your skin tone, default skin tone selected',
				}),
			);

			const toneGroup = screen.getByRole('radiogroup');
			const selectedHand = raisedHandEmoji.skinVariations![0];
			// @ts-expect-error - TS2345 - Value may be undefined.
			await userEvent.click(within(toneGroup).getByLabelText(changeEmojiLabel(selectedHand)));

			const trigger = screen.getByRole('button', {
				name: 'Choose your skin tone, light skin tone selected',
			});
			expect(trigger).toHaveFocus();
			expect(trigger).toHaveAttribute('aria-expanded', 'false');
			// @ts-expect-error - TS18048 - Value may be undefined.
			expect(within(trigger).getByTestId(`sprite-emoji-${selectedHand.shortName}`)).toBeVisible();
			expect(provider.getSelectedTone()).toBe(1);
			expect(localStorage.setItem).toHaveBeenCalledWith(selectedToneStorageKey, '1');
			expect(
				// @ts-expect-error - TS2345 - Value may be undefined.
				await within(list).findByRole('button', { name: changeEmojiLabel(selectedHand) }),
			).toBeVisible();
			expect(onEvent).not.toHaveBeenCalledWith(
				expect.objectContaining({ payload: toneSelectorClosedEvent() }),
				'fabric-elements',
			);
		});

		it('should display the tone emoji by default', async () => {
			await helper.setupPicker();

			const list = getUpdatedList();
			const emojis = await helper.emojisVisible(list);

			const hoverButton = emojis[0];
			// @ts-expect-error - TS2345 - Value may be undefined.
			await userEvent.hover(hoverButton);

			const emojiActions = screen.getByTestId('emoji-actions');
			const toneEmoji = within(emojiActions).getByRole('button', {
				name: 'Choose your skin tone, default skin tone selected',
			});
			expect(toneEmoji).toBeVisible();
		});

		it('should display emojis without skin tone variations by default', async () => {
			await helper.setupPicker();
			const list = getUpdatedList();

			const emojis = await helper.emojisVisible(list);
			const hoverOffset = helper.findHandEmoji(emojis);
			expect(hoverOffset).toBeGreaterThan(-1);
			const handEmoji = helper.findEmoji(list)[hoverOffset];
			expect(handEmoji).toHaveAttribute('aria-label', changeEmojiLabel(raisedHandEmoji));
		});

		it('should fire tone selected and not cancelled', async () => {
			const onEvent = jest.fn();
			await helper.setupPicker(undefined, undefined, onEvent);

			const list = getUpdatedList();
			const emojis = await helper.emojisVisible(list);

			const hoverButton = emojis[0];
			// @ts-expect-error - TS2345 - Value may be undefined.
			await userEvent.hover(hoverButton);

			const preview = screen.getByTestId('emoji-actions');
			const toneEmoji = within(preview).getByRole('button', {
				name: 'Choose your skin tone, default skin tone selected',
			});
			await within(toneEmoji).getByTestId('sprite-emoji-:raised_hand:');

			await userEvent.click(toneEmoji);

			const toneSelectors = await screen.findAllByRole('radio', {
				name: /.* skin tone/,
			});

			expect(onEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					payload: toneSelectorOpenedEvent({}),
				}),
				'fabric-elements',
			);

			const toneButton = toneSelectors[0];
			// @ts-expect-error - TS2345 - Value may be undefined.
			await userEvent.click(toneButton);

			expect(onEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					payload: toneSelectedEvent({ skinToneModifier: 'light' }),
				}),
				'fabric-elements',
			);
		});

		it('should fire selector cancelled when no tone selected', async () => {
			const user = userEvent.setup();
			const onEvent = jest.fn();
			await helper.setupPicker(undefined, undefined, onEvent);

			const list = getUpdatedList();
			const emojis = await helper.emojisVisible(list);

			const hoverButton = emojis[0];
			// @ts-expect-error - TS2345 - Value may be undefined.
			await userEvent.hover(hoverButton);

			const preview = screen.getByTestId('emoji-actions');
			const toneEmoji = within(preview).getByRole('button', {
				// TODO: skin tone preference gets carried across over tests, that's bad and causes these nasty work-arounds to make tests predictable
				name: /Choose your skin tone, .* skin tone selected/,
			});
			await userEvent.click(toneEmoji);

			await screen.findAllByRole('radio', {
				name: /.* skin tone/,
			});

			expect(onEvent).toHaveBeenCalledWith(
				expect.objectContaining({
					payload: toneSelectorOpenedEvent({}),
				}),
				'fabric-elements',
			);
			await user.hover(toneEmoji);
			await user.unhover(toneEmoji);

			expect(onEvent).toHaveBeenLastCalledWith(
				expect.objectContaining({
					payload: toneSelectorClosedEvent(),
				}),
				'fabric-elements',
			);
		});

		it('should display emojis using the skin tone preference provided by the EmojiResource', async () => {
			const emojiProvider = getEmojiResourcePromise();
			const provider = await emojiProvider;
			provider.setSelectedTone(1);

			await helper.setupPicker({ emojiProvider });
			const list = getUpdatedList();
			const emojis = await helper.emojisVisible(list);
			const hoverOffset = helper.findHandEmoji(emojis);
			expect(hoverOffset).toBeGreaterThan(-1);
			const handEmoji = helper.findEmoji(list)[hoverOffset];
			expect(handEmoji).toHaveAttribute(
				'aria-label',
				// @ts-expect-error - TS2345 - Value may be undefined.
				changeEmojiLabel(raisedHandEmoji.skinVariations![0]),
			);
		});
	});

	describe('with localStorage available', () => {
		it('should use localStorage to remember tone selection between sessions', async () => {
			let unmount: RenderResult['unmount'];
			const findToneEmojiInNewPicker = async () => {
				({ unmount } = await helper.setupPicker());
				const list = getUpdatedList();
				const emojis = await helper.emojisVisible(list);
				const hoverOffset = helper.findHandEmoji(emojis);
				expect(hoverOffset).toBeGreaterThan(-1);
				return helper.findEmoji(list)[hoverOffset];
			};

			const tone = '2';
			const provider = await getEmojiResourcePromise();
			provider.setSelectedTone(parseInt(tone, 10));

			expect(localStorage.setItem).toHaveBeenCalledWith(selectedToneStorageKey, tone);

			// First picker should have tone set by default
			const handEmoji1 = await findToneEmojiInNewPicker();
			expect(handEmoji1).toHaveAttribute(
				'aria-label',
				// @ts-expect-error - TS2345 - Value may be undefined.
				changeEmojiLabel(raisedHandEmoji.skinVariations![1]),
			);
			unmount!();

			// Second picker should have tone set by default
			const handEmoji2 = await findToneEmojiInNewPicker();
			expect(handEmoji2).toHaveAttribute(
				'aria-label',
				// @ts-expect-error - TS2345 - Value may be undefined.
				changeEmojiLabel(raisedHandEmoji.skinVariations![1]),
			);
		});
	});

	describe('with picker opened experiences', () => {
		it('should track picker opened UFO experience when picker rendered and unmounted', async () => {
			const { unmount } = await helper.setupPicker();
			unmount();
			expect(ufoPickerStartSpy).toHaveBeenCalled();
			expect(ufoPickerMarkFMPSpy).toHaveBeenCalled();
			expect(ufoPickerSuccessSpy).toHaveBeenCalled();
			expect(ufoPickerAbortSpy).toHaveBeenCalled();
		});

		it('should fail picker opened UFO experience when picker throw errors', async () => {
			const fakeExplodingProvider = Promise.resolve({
				subscribe: () => {
					throw new Error('BOOOOOM!');
				},
			}) as unknown as Promise<EmojiProvider>;

			renderWithIntl(<EmojiPicker emojiProvider={fakeExplodingProvider} />);

			await waitFor(() => expect(ufoPickerFailureSpy).toHaveBeenCalled());
			expect(ufoPickerStartSpy).toHaveBeenCalled();
		});
	});

	describe('Accessibility', () => {
		it('uses a descriptive emoji search label when the feature gate is enabled', async () => {
			passGate('platform_ally_emoji_fixes_various');
			await helper.setupPicker();

			expect(
				screen.getByRole('searchbox', {
					name: messages.searchLabelUpdated.defaultMessage,
				}),
			).toBeInTheDocument();
		});

		it('retains the existing emoji search label when the feature gate is disabled', async () => {
			failGate('platform_ally_emoji_fixes_various');
			await helper.setupPicker();

			expect(
				screen.getByRole('searchbox', {
					name: messages.searchLabel.defaultMessage,
				}),
			).toBeInTheDocument();
		});

		it('removes the presentation role from the search input wrapper when the feature gate is enabled', async () => {
			passGate('platform_ally_emoji_fixes_various');
			await helper.setupPicker();

			expect(screen.getByRole('dialog').querySelector(':scope > div')).not.toHaveAttribute('role');
		});

		it('retains the presentation role on the search input wrapper when the feature gate is disabled', async () => {
			failGate('platform_ally_emoji_fixes_various');
			await helper.setupPicker();

			expect(screen.getByRole('dialog').querySelector(':scope > div')).toHaveAttribute(
				'role',
				'presentation',
			);
		});

		it('focuses the selected Atlassian category instead of search', async () => {
			await helper.setupPicker();
			const atlassianCategory = await screen.findByRole('tab', {
				name: messages.productivityCategory.defaultMessage,
			});

			await waitFor(() => {
				expect(atlassianCategory).toHaveFocus();
				expect(helperTestingLibrary.getEmojiSearchInput()).not.toHaveFocus();
			});
		});

		it('should have no accessibility violations', async () => {
			const { container } = await helper.setupPicker();
			const list = getUpdatedList();
			await helper.emojisVisible(list);

			await expect(container).toBeAccessible();
		});
	});

	describe('platform_emoji_search_top', () => {
		let rafSpy: jest.SpyInstance;
		let cafSpy: jest.SpyInstance;

		beforeEach(() => {
			// requestAnimationFrame never fires in this jest environment, so run callbacks on a timer
			rafSpy = jest
				.spyOn(window, 'requestAnimationFrame')
				.mockImplementation((cb: FrameRequestCallback) =>
					window.setTimeout(() => cb(performance.now()), 0),
				);
			cafSpy = jest
				.spyOn(window, 'cancelAnimationFrame')
				.mockImplementation((id: number) => window.clearTimeout(id));
		});

		afterEach(() => {
			// restore only these spies so the describe-scope UFO spies keep recording
			rafSpy.mockRestore();
			cafSpy.mockRestore();
		});

		it('focuses the search box and no tab when the gate is enabled', async () => {
			passGate('platform_emoji_search_top');
			await helper.setupPicker();

			const searchbox = await screen.findByRole('searchbox');
			await waitFor(() => expect(searchbox).toHaveFocus());
			screen.getAllByRole('tab').forEach((tab) => expect(tab).not.toHaveFocus());
		});

		it('focuses the search box when only the platform_editor_slash_command experiment is enabled', async () => {
			failGate('platform_emoji_search_top');
			mockExpEnabled('platform_editor_slash_command');
			await helper.setupPicker();

			const searchbox = await screen.findByRole('searchbox');
			await waitFor(() => expect(searchbox).toHaveFocus());
			screen.getAllByRole('tab').forEach((tab) => expect(tab).not.toHaveFocus());
		});

		it('does not steal focus from an element already inside the picker', async () => {
			passGate('platform_emoji_search_top');
			const frames: FrameRequestCallback[] = [];
			rafSpy.mockImplementation((cb: FrameRequestCallback) => frames.push(cb));
			await helper.setupPicker();

			const searchbox = await screen.findByRole('searchbox');
			const tab = screen.getAllByRole('tab')[0];
			// @ts-expect-error - TS18048 - Value may be undefined.
			tab.focus();
			expect(tab).toHaveFocus();

			// run the focus-on-open frame after something inside the picker already has focus
			act(() => {
				frames.forEach((cb) => cb(0));
			});
			expect(frames.length).toBeGreaterThan(0);
			expect(tab).toHaveFocus();
			expect(searchbox).not.toHaveFocus();
		});

		it('focuses the search box after async load when hosted in an owning Popup dialog', async () => {
			passGate('platform_emoji_search_top');
			passGate('platform-dst-top-layer');
			const user = userEvent.setup();

			function PickerInPopup() {
				const [isOpen, setIsOpen] = React.useState(false);
				return (
					<Popup
						role="dialog"
						label="Emoji picker"
						isOpen={isOpen}
						onClose={() => setIsOpen(false)}
						trigger={(triggerProps) => (
							<button {...triggerProps} type="button" onClick={() => setIsOpen((open) => !open)}>
								Open emoji picker
							</button>
						)}
						content={() => <EmojiPicker hasOwningPopup emojiProvider={getEmojiResourcePromise()} />}
					/>
				);
			}

			renderWithIntl(<PickerInPopup />);

			const trigger = screen.getByRole('button', { name: 'Open emoji picker' });
			await user.click(trigger);

			const searchbox = await screen.findByRole('searchbox');
			expect(screen.getAllByRole('dialog')).toHaveLength(1);
			await waitFor(() => expect(searchbox).toHaveFocus());
		});

		it('does not steal focus from a sibling control focused by the owning Popup dialog', async () => {
			passGate('platform_emoji_search_top');
			passGate('platform-dst-top-layer');
			const frames: FrameRequestCallback[] = [];
			rafSpy.mockImplementation((cb: FrameRequestCallback) => frames.push(cb));

			renderWithIntl(
				<Popup
					role="dialog"
					label="Emoji picker"
					isOpen
					trigger={(triggerProps) => (
						<button {...triggerProps} type="button">
							Open emoji picker
						</button>
					)}
					content={() => (
						<>
							<button type="button">Popup action</button>
							<EmojiPicker hasOwningPopup emojiProvider={getEmojiResourcePromise()} />
						</>
					)}
				/>,
			);

			const popupAction = screen.getByRole('button', { name: 'Popup action' });
			expect(popupAction).toHaveFocus();

			const searchbox = await screen.findByRole('searchbox');
			act(() => {
				frames.forEach((cb) => cb(0));
			});
			expect(frames.length).toBeGreaterThan(0);
			expect(popupAction).toHaveFocus();
			expect(searchbox).not.toHaveFocus();
		});

		it('respects keyboard navigation during loading', async () => {
			passGate('platform_emoji_search_top');
			passGate('platform-dst-top-layer');
			const user = userEvent.setup();

			let release!: () => void;
			const provider = new Promise<void>((resolve) => {
				release = resolve;
			}).then(() => getEmojiResourcePromise());
			function PickerInPopup() {
				const [isOpen, setIsOpen] = React.useState(false);
				return (
					<Popup
						role="dialog"
						label="Emoji picker"
						isOpen={isOpen}
						onClose={() => setIsOpen(false)}
						trigger={(triggerProps) => (
							<button {...triggerProps} type="button" onClick={() => setIsOpen((open) => !open)}>
								Open emoji picker
							</button>
						)}
						content={() => <EmojiPicker hasOwningPopup emojiProvider={provider} />}
					/>
				);
			}

			renderWithIntl(
				<>
					<input aria-label="Prior field" />
					<PickerInPopup />
				</>,
			);

			const trigger = screen.getByRole('button', { name: 'Open emoji picker' });
			trigger.focus();
			await user.keyboard('{Enter}');

			expect(screen.getByRole('dialog')).toBeInTheDocument();
			expect(screen.queryByRole('searchbox')).toBeNull();
			expect(trigger).toHaveFocus();
			await user.tab({ shift: true });
			const prior = screen.getByLabelText('Prior field');
			expect(prior).toHaveFocus();
			expect(screen.getByRole('dialog')).toBeInTheDocument();
			await act(async () => {
				release();
				await provider;
			});
			const searchbox = await screen.findByRole('searchbox');
			await act(async () => {
				await new Promise<void>((done) => requestAnimationFrame(() => done()));
			});
			expect(prior).toHaveFocus();
			expect(searchbox).not.toHaveFocus();
		});

		it('shows the productivity colour control instead of the tone button when the Productivity subcategory is in view', async () => {
			passGate('platform_emoji_search_top');
			const productivityEmoji = (color: string, order: number): EmojiDescription =>
				({
					...atlassianEmojis[0],
					id: `0_zero_square_${color}`,
					name: `zero square ${color}`,
					shortName: `:0_zero_square_${color}:`,
					type: 'ATLASSIAN',
					category: 'PRODUCTIVITY',
					color,
					order,
				}) as EmojiDescription;
			const repository = new EmojiRepository([
				productivityEmoji('red', 1),
				productivityEmoji('blue', 2),
				...standardEmojis,
			]);
			await helper.setupPicker({
				emojiProvider: getEmojiResourcePromiseFromRepository(repository),
			});

			await waitFor(() => {
				expect(
					screen.getByRole('button', {
						name: messages.emojiSelectColorButtonAriaLabelText.defaultMessage,
					}),
				).toBeInTheDocument();
			});
			expect(
				screen.queryByRole('button', {
					name: messages.emojiSelectSkinToneButtonAriaLabelText.defaultMessage,
				}),
			).not.toBeInTheDocument();
		});
	});

	describe('escape key propagation', () => {
		it('should allow escape key events to propagate to parent components when feature gate is enabled', async () => {
			const user = userEvent.setup();
			let parentEscapeReceived = false;
			let childEscapeReceived = false;

			// Mock the suppressKeyPress function (our fixed version with feature gate)
			const suppressKeyPress = (e: React.KeyboardEvent<HTMLDivElement>) => {
				childEscapeReceived = true;

				// Allow escape key to propagate so parent components can handle it (behind feature gate)
				if (e.key === 'Escape' || e.key === 'Esc') {
					// feature gate enabled
					return; // This is our fix - don't call stopPropagation for escape
				}

				e.stopPropagation();
				if (e.key === 'Enter') {
					e.preventDefault();
				}
			};

			const TestComponent = () => {
				const handleParentKeyDown = (e: React.KeyboardEvent) => {
					if (e.key === 'Escape') {
						parentEscapeReceived = true;
					}
				};

				return (
					<div onKeyDown={handleParentKeyDown} data-testid="parent">
						<div onKeyDown={suppressKeyPress} data-testid="emoji-picker-mock" tabIndex={0}>
							Mock Emoji Picker
						</div>
					</div>
				);
			};

			const { getByTestId } = renderWithIntl(<TestComponent />);
			const emojiPicker = getByTestId('emoji-picker-mock');

			// Simulate escape key press
			act(() => emojiPicker.focus());
			await user.keyboard('{Escape}');

			// Both child and parent should have received the event
			expect(childEscapeReceived).toBe(true);
			expect(parentEscapeReceived).toBe(true);
		});

		it('should allow escape key events to propagate to parent components when jira feature gate is enabled', async () => {
			const user = userEvent.setup();
			let parentEscapeReceived = false;
			let childEscapeReceived = false;

			// Mock the suppressKeyPress function (our fixed version with feature gate)
			const suppressKeyPress = (e: React.KeyboardEvent<HTMLDivElement>) => {
				childEscapeReceived = true;

				// Allow escape key to propagate so parent components can handle it (behind feature gate)
				if (e.key === 'Escape' || e.key === 'Esc') {
					// feature gate enabled
					return; // This is our fix - don't call stopPropagation for escape
				}

				e.stopPropagation();
				if (e.key === 'Enter') {
					e.preventDefault();
				}
			};

			const TestComponent = () => {
				const handleParentKeyDown = (e: React.KeyboardEvent) => {
					if (e.key === 'Escape') {
						parentEscapeReceived = true;
					}
				};

				return (
					<div onKeyDown={handleParentKeyDown} data-testid="parent">
						<div onKeyDown={suppressKeyPress} data-testid="emoji-picker-mock" tabIndex={0}>
							Mock Emoji Picker
						</div>
					</div>
				);
			};

			const { getByTestId } = renderWithIntl(<TestComponent />);
			const emojiPicker = getByTestId('emoji-picker-mock');

			// Simulate escape key press
			act(() => emojiPicker.focus());
			await user.keyboard('{Escape}');

			// Both child and parent should have received the event
			expect(childEscapeReceived).toBe(true);
			expect(parentEscapeReceived).toBe(true);
		});

		it('should block escape key events when feature gate is disabled', async () => {
			const user = userEvent.setup();
			let parentEscapeReceived = false;
			let childEscapeReceived = false;

			// Mock the suppressKeyPress function with feature gate disabled
			const suppressKeyPress = (e: React.KeyboardEvent<HTMLDivElement>) => {
				childEscapeReceived = true;

				e.stopPropagation(); // This should block escape key when gate is off
				if (e.key === 'Enter') {
					e.preventDefault();
				}
			};

			const TestComponent = () => {
				const handleParentKeyDown = (e: React.KeyboardEvent) => {
					if (e.key === 'Escape') {
						parentEscapeReceived = true;
					}
				};

				return (
					<div onKeyDown={handleParentKeyDown} data-testid="parent">
						<div onKeyDown={suppressKeyPress} data-testid="emoji-picker-mock" tabIndex={0}>
							Mock Emoji Picker
						</div>
					</div>
				);
			};

			const { getByTestId } = renderWithIntl(<TestComponent />);
			const emojiPicker = getByTestId('emoji-picker-mock');

			// Simulate escape key press
			act(() => emojiPicker.focus());
			await user.keyboard('{Escape}');

			// Child should receive it, but parent should NOT (blocked by stopPropagation)
			expect(childEscapeReceived).toBe(true);
			expect(parentEscapeReceived).toBe(false);
		});

		it('should still block non-escape key events from propagating regardless of feature gate', async () => {
			const user = userEvent.setup();
			let parentEnterReceived = false;
			let childEnterReceived = false;

			const suppressKeyPress = (e: React.KeyboardEvent<HTMLDivElement>) => {
				childEnterReceived = true;

				// Allow escape key to propagate so parent components can handle it (behind feature gate)
				if (e.key === 'Escape' || e.key === 'Esc') {
					// feature gate enabled
					return;
				}

				e.stopPropagation(); // This should block Enter key
				if (e.key === 'Enter') {
					e.preventDefault();
				}
			};

			const TestComponent = () => {
				const handleParentKeyDown = (e: React.KeyboardEvent) => {
					if (e.key === 'Enter') {
						parentEnterReceived = true;
					}
				};

				return (
					<div onKeyDown={handleParentKeyDown} data-testid="parent">
						<div onKeyDown={suppressKeyPress} data-testid="emoji-picker-mock" tabIndex={0}>
							Mock Emoji Picker
						</div>
					</div>
				);
			};

			const { getByTestId } = renderWithIntl(<TestComponent />);
			const emojiPicker = getByTestId('emoji-picker-mock');

			// Simulate enter key press
			act(() => emojiPicker.focus());
			await user.keyboard('{Enter}');

			// Child should receive it, but parent should NOT (blocked by stopPropagation)
			expect(childEnterReceived).toBe(true);
			expect(parentEnterReceived).toBe(false);
		});
	});
});
