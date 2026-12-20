import React from 'react';

import * as reactVirtual from '@tanstack/react-virtual';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IntlProvider } from 'react-intl';

import FeatureGates from '@atlaskit/feature-gate-js-client/feature-gates';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { RENDER_EMOJI_DELETE_BUTTON_TESTID } from '../../../../components/common/DeleteButton';
import { tonePreviewTestId } from '../../../../components/common/TonePreviewButton';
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
import * as constants from '../../../../util/constants';
import {
	defaultEmojiPickerSize,
	deleteEmojiLabel,
	EMOJI_LIST_COLUMNS,
	frequentCategory,
} from '../../../../util/constants';
import {
	atlassianEmojis,
	emojis as allEmojis,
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
	const createProductivityEmoji = (
		color: string,
		number = '0',
		numberName = 'zero',
		shape = 'square',
	): EmojiDescription => ({
		...imageEmoji,
		id: `${number}_${numberName}_${shape}_${color}`,
		name: `${numberName} ${shape} ${color}`,
		shortName: `:${number}_${numberName}_${shape}_${color}:`,
		type: 'ATLASSIAN',
		category: 'PRODUCTIVITY',
		color,
		order: color === 'red' ? 1 : 2,
	});
	const createProductivityStarEmoji = (
		color: string,
		format: 'color-first' | 'star-first',
	): EmojiDescription => {
		const id = format === 'color-first' ? `${color}_star` : `star_${color}`;

		return {
			...imageEmoji,
			id,
			name: `${color} star`,
			shortName: `:${id}:`,
			type: 'ATLASSIAN',
			category: 'PRODUCTIVITY',
			color,
			order: color === 'red' ? 3 : 4,
		};
	};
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
	const renderEmojiPickerListWithTranslations = (
		translations: Record<string, string>,
		customProps: Partial<EmojiPickerListProps> = {},
	) =>
		render(
			<IntlProvider locale="fr" defaultLocale="fr" messages={translations}>
				<EmojiPickerList {...defaultProps} {...customProps} />
			</IntlProvider>,
		);

	describe('list', () => {
		it('offers the upload action in a refreshed empty search and forwards it', async () => {
			const user = userEvent.setup();
			const onOpenUpload = jest.fn();
			renderEmojiPickerList({ emojis: [], query: 'missing', uploadEnabled: true, onOpenUpload });

			const upload = await screen.findByRole('button', { name: 'Add custom emoji' });
			await user.click(upload);
			expect(onOpenUpload).toHaveBeenCalledTimes(1);
		});

		it('scrolls to the uploaded search result and moves focus only when requested', async () => {
			const listRef = React.createRef<PickerListRef>();
			const useVirtualizer = jest.spyOn(reactVirtual, 'useVirtualizer');
			const first = createTestEmoji('First result', 'CUSTOM', 1);
			const intermediate = Array.from({ length: EMOJI_LIST_COLUMNS - 1 }, (_, index) =>
				createTestEmoji(`Intermediate result ${index}`, 'CUSTOM', index + 2),
			);
			const uploaded = createTestEmoji('Uploaded result', 'CUSTOM', EMOJI_LIST_COLUMNS + 1);
			renderWithIntl(
				<EmojiPickerList
					{...defaultProps}
					ref={listRef}
					emojis={[first, ...intermediate, uploaded]}
					query="result"
				/>,
			);
			const firstResult = await screen.findByRole('button', {
				name: 'Change emoji, currently First result',
			});
			const uploadedResult = await screen.findByRole('button', {
				name: 'Change emoji, currently Uploaded result',
			});
			// @ts-expect-error - TS2532 - Value may be undefined.
			const scrollToIndex = jest.spyOn(useVirtualizer.mock.results[0].value, 'scrollToIndex');
			act(() => firstResult.focus());
			scrollToIndex.mockClear();

			act(() => listRef.current!.scrollToRecentlyUploaded(uploaded, false));
			const uploadedRow = Number(uploadedResult.dataset.focusIndex?.split('-')[0]);
			expect(scrollToIndex).toHaveBeenCalledWith(uploadedRow, { align: 'start' });
			expect(firstResult).toHaveFocus();

			act(() => listRef.current!.scrollToRecentlyUploaded(uploaded));
			await waitFor(() => expect(uploadedResult).toHaveFocus());
		});

		it('should contain search ', async () => {
			renderEmojiPickerList();

			const wrapper = await screen.findByRole('tabpanel', {
				name: 'Emojis actions and list panel',
			});
			expect(wrapper).toBeInTheDocument();
			expect(wrapper).toHaveCompiledCss('flex-grow', '1');
			expect(wrapper).toHaveCompiledCss('flex-shrink', '1');
			expect(wrapper).toHaveCompiledCss('flex-basis', 'auto');
		});

		it('should show people category first if no frequently used', async () => {
			renderEmojiPickerList();
			const peopleHeadingItem = await screen.findByText(messages.peopleCategory.defaultMessage);
			expect(peopleHeadingItem).toBeInTheDocument();
		});

		it('should render category headings as h2 elements for screen reader accessibility', async () => {
			renderEmojiPickerList();
			const headings = await screen.findAllByRole('heading', { level: 2 });
			expect(headings.length).toBeGreaterThan(0);
			expect(headings[0]).toHaveTextContent(messages.peopleCategory.defaultMessage);
		});

		it('renders emoji rows as lists with listitem emojis', async () => {
			renderEmojiPickerList({ emojis: allEmojis });

			const container = await screen.findByTestId('virtual-list-scroll-container');
			await waitFor(() => expect(within(container).getAllByRole('list').length).toBeGreaterThan(0));
			expect(within(container).getAllByRole('listitem').length).toBeGreaterThan(0);
		});

		it('should show frequently used category first if present', async () => {
			const frequentEmoji: EmojiDescription = {
				id: 'freq-1',
				shortName: ':frequent_thing:',
				name: 'Frequent',
				type: 'standard',
				category: 'FREQUENT',
				order: 1032,
				representation: {
					imagePath: 'https://path-to-image.png',
					width: 24,
					height: 24,
				},
				ascii: undefined,
				searchable: true,
			};

			const emojisWithFrequent = [...emojis, frequentEmoji];
			renderEmojiPickerList({ emojis: emojisWithFrequent });

			const headingItems = await screen.findAllByTestId(
				RENDER_EMOJI_PICKER_CATEGORY_HEADING_TESTID,
			);
			expect(headingItems).toBeDefined();
			expect(headingItems.length).toBe(2);
			// @ts-expect-error - TS2532 - Value may be undefined.
			expect(headingItems[0].textContent).toEqual(messages.frequentCategory.defaultMessage);
			// @ts-expect-error - TS2532 - Value may be undefined.
			expect(headingItems[1].textContent).toEqual(messages.peopleCategory.defaultMessage);
		});

		it('should order emoji inside category', async () => {
			const outOfOrderEmojis: EmojiDescription[] = [
				{
					...atlassianEmojis[0],
					order: 10,
				},
				{
					...atlassianEmojis[1],
					order: 0,
				},
			];

			renderEmojiPickerList({
				emojis: outOfOrderEmojis,
			});

			const images = await screen.findAllByRole('img');
			expect(images).toBeDefined();
			expect(images.length).toEqual(outOfOrderEmojis.length);

			expect(images[0]).toHaveAttribute('alt', atlassianEmojis[1].name);
			expect(images[0]).toHaveAttribute('data-emoji-id', atlassianEmojis[1].id);

			expect(images[1]).toHaveAttribute('alt', atlassianEmojis[0].name);
			expect(images[1]).toHaveAttribute('data-emoji-id', atlassianEmojis[0].id);
		});

		it('should show new-format atlassian emojis under the productivity subcategory', async () => {
			const productivityEmoji = createProductivityEmoji('blue');

			renderEmojiPickerList({
				emojis: [productivityEmoji],
			});

			expect(await screen.findByText('Productivity')).toBeInTheDocument();
			expect(screen.getByTestId('image-emoji-:0_zero_square_blue:')).toBeInTheDocument();
		});

		it('should translate Atlassian subcategory headings when the feature gate is enabled', async () => {
			passGate('platform_ally_emoji_fixes_various');
			const facesEmoji = createTestEmoji('faces-atlassian', 'FACES', 0, {
				type: 'ATLASSIAN',
			});

			renderEmojiPickerListWithTranslations(
				{ [messages.atlassianFacesSubcategory.id]: 'Visages' },
				{ emojis: [facesEmoji] },
			);

			expect(await screen.findByRole('heading', { name: 'Visages' })).toBeInTheDocument();
			expect(screen.queryByRole('heading', { name: 'Faces' })).not.toBeInTheDocument();
			await expect(document.body).toBeAccessible();
		});

		it('should preserve untranslated Atlassian subcategory headings when the feature gate is disabled', async () => {
			failGate('platform_ally_emoji_fixes_various');
			const facesEmoji = createTestEmoji('faces-atlassian', 'FACES', 0, {
				type: 'ATLASSIAN',
			});

			renderEmojiPickerListWithTranslations(
				{ [messages.atlassianFacesSubcategory.id]: 'Visages' },
				{ emojis: [facesEmoji] },
			);

			expect(await screen.findByRole('heading', { name: 'Faces' })).toBeInTheDocument();
			expect(screen.queryByRole('heading', { name: 'Visages' })).not.toBeInTheDocument();
		});

		it('should not render emojis with a hidden metadata tag', async () => {
			const visibleEmoji: EmojiDescription = {
				...imageEmoji,
				id: 'visible-emoji',
				name: 'Visible emoji',
				shortName: ':visible_emoji:',
			};
			const hiddenEmoji = {
				...imageEmoji,
				id: 'hidden-emoji',
				name: 'Hidden emoji',
				shortName: ':hidden_emoji:',
				metadata: {
					tags: ['hidden'],
				},
			} as EmojiDescription & { metadata: { tags: string[] } };

			renderEmojiPickerList({
				emojis: [visibleEmoji, hiddenEmoji],
			});

			expect(await screen.findByTestId('image-emoji-:visible_emoji:')).toBeInTheDocument();
			expect(screen.queryByTestId('image-emoji-:hidden_emoji:')).not.toBeInTheDocument();
		});

		it('should not order frequent category emojis', async () => {
			const frequentCategoryEmojis: EmojiDescription[] = [
				{
					...atlassianEmojis[0],
					category: 'FREQUENT',
					order: 10,
				},
				{
					...atlassianEmojis[1],
					category: 'FREQUENT',
					order: 0,
				},
			];
			renderEmojiPickerList({
				emojis: frequentCategoryEmojis,
			});
			const images = await screen.findAllByRole('img');
			expect(images).toBeDefined();
			expect(images.length).toEqual(frequentCategoryEmojis.length);

			expect(images[0]).toHaveAttribute('alt', atlassianEmojis[0].name);
			expect(images[0]).toHaveAttribute('data-emoji-id', atlassianEmojis[0].id);

			expect(images[1]).toHaveAttribute('alt', atlassianEmojis[1].name);
			expect(images[1]).toHaveAttribute('data-emoji-id', atlassianEmojis[1].id);
		});

		it('should keep frequent category before atlassian subcategories', async () => {
			const frequentAtlassianEmoji: EmojiDescription = {
				...atlassianEmojis[0],
				id: 'frequent-atlassian',
				name: 'Frequent Atlassian',
				shortName: ':frequent_atlassian:',
				type: 'ATLASSIAN',
				category: 'FREQUENT',
				order: 10,
			};
			const handsAtlassianEmoji: EmojiDescription = {
				...atlassianEmojis[1],
				id: 'hands-atlassian',
				name: 'Hands Atlassian',
				shortName: ':hands_atlassian:',
				type: 'ATLASSIAN',
				category: 'HANDS',
				order: 2,
			};
			const facesAtlassianEmoji: EmojiDescription = {
				...atlassianEmojis[2],
				id: 'faces-atlassian',
				name: 'Faces Atlassian',
				shortName: ':faces_atlassian:',
				type: 'ATLASSIAN',
				category: 'FACES',
				order: 1,
			};

			renderEmojiPickerList({
				emojis: [handsAtlassianEmoji, frequentAtlassianEmoji, facesAtlassianEmoji],
			});

			const headingItems = await screen.findAllByTestId(
				RENDER_EMOJI_PICKER_CATEGORY_HEADING_TESTID,
			);
			expect(headingItems.map((headingItem) => headingItem.textContent)).toEqual([
				messages.frequentCategory.defaultMessage,
				'Faces',
				'Hands',
			]);
		});

		it('should filter productivity number and star variants by selected colour', async () => {
			const redZeroEmoji = createProductivityEmoji('red');
			const blueZeroEmoji = createProductivityEmoji('blue');
			const redZeroCircleEmoji = createProductivityEmoji('red', '0', 'zero', 'circle');
			const blueZeroCircleEmoji = createProductivityEmoji('blue', '0', 'zero', 'circle');
			const redTenEmoji = createProductivityEmoji('red', '10', 'ten');
			const blueTenEmoji = createProductivityEmoji('blue', '10', 'ten');
			const redStarEmoji = createProductivityStarEmoji('red', 'color-first');
			const blueStarEmoji = createProductivityStarEmoji('blue', 'star-first');
			const logoEmoji: EmojiDescription = {
				...atlassianEmojis[0],
				id: 'atlassian-logo',
				name: 'Atlassian logo',
				shortName: ':atlassian_logo:',
				type: 'ATLASSIAN',
				category: 'LOGOS',
				order: 3,
			};

			renderEmojiPickerList({
				emojis: [
					redZeroEmoji,
					blueZeroEmoji,
					redZeroCircleEmoji,
					blueZeroCircleEmoji,
					redTenEmoji,
					blueTenEmoji,
					redStarEmoji,
					blueStarEmoji,
					logoEmoji,
				],
				selectedProductivityColor: 'blue',
			});

			expect(await screen.findByTestId('image-emoji-:0_zero_square_blue:')).toBeInTheDocument();
			expect(screen.queryByTestId('image-emoji-:0_zero_square_red:')).not.toBeInTheDocument();
			expect(screen.getByTestId('image-emoji-:0_zero_circle_blue:')).toBeInTheDocument();
			expect(screen.queryByTestId('image-emoji-:0_zero_circle_red:')).not.toBeInTheDocument();
			expect(screen.getByTestId('image-emoji-:10_ten_square_blue:')).toBeInTheDocument();
			expect(screen.queryByTestId('image-emoji-:10_ten_square_red:')).not.toBeInTheDocument();
			expect(screen.getByTestId('image-emoji-:star_blue:')).toBeInTheDocument();
			expect(screen.queryByTestId('image-emoji-:red_star:')).not.toBeInTheDocument();
			expect(screen.getByTestId('image-emoji-:atlassian_logo:')).toBeInTheDocument();
		});

		it('should filter coloured productivity emojis from endpoint metadata when the selected colour variant is unavailable', async () => {
			const limeSquareEmoji: EmojiDescription = {
				...imageEmoji,
				id: 'atlassian-14_fourteen_square_lime',
				name: '14 Fourteen Square Lime',
				shortName: ':14_fourteen_square_lime:',
				fallback: ':14_fourteen_square_lime:',
				type: 'ATLASSIAN',
				category: 'PRODUCTIVITY',
				color: 'lime',
				variantBase: false,
				variantParent: '14_fourteen_square_blue',
				hidden: true,
			};
			const greenCircleEmoji: EmojiDescription = {
				...imageEmoji,
				id: 'atlassian-5_five_circle_green',
				name: '5 Five Circle Green',
				shortName: ':5_five_circle_green:',
				fallback: ':5_five_circle_green:',
				type: 'ATLASSIAN',
				category: 'PRODUCTIVITY',
				color: 'green',
				variantBase: false,
				variantParent: '5_five_circle_blue',
				hidden: false,
			};
			const redStarEmoji: EmojiDescription = {
				...imageEmoji,
				id: 'atlassian-red_star',
				name: 'Red Star',
				shortName: ':red_star:',
				fallback: ':red_star:',
				type: 'ATLASSIAN',
				category: 'PRODUCTIVITY',
				color: 'red',
				variantBase: false,
				variantParent: 'blue_star',
				hidden: false,
			};
			const hiddenTaggedBlueStarEmoji = {
				...imageEmoji,
				id: 'atlassian-blue_star_hidden',
				name: 'Blue Star Hidden',
				shortName: ':blue_star_hidden:',
				type: 'ATLASSIAN',
				category: 'PRODUCTIVITY',
				color: 'blue',
				hidden: true,
			};
			const logoEmoji: EmojiDescription = {
				...atlassianEmojis[0],
				id: 'atlassian-logo',
				name: 'Atlassian logo',
				shortName: ':atlassian_logo:',
				type: 'ATLASSIAN',
				category: 'LOGOS',
				order: 3,
			};

			renderEmojiPickerList({
				emojis: [
					limeSquareEmoji,
					greenCircleEmoji,
					redStarEmoji,
					hiddenTaggedBlueStarEmoji,
					logoEmoji,
				],
				selectedProductivityColor: 'blue',
			});

			expect(screen.queryByTestId('image-emoji-:14_fourteen_square_lime:')).not.toBeInTheDocument();
			expect(screen.queryByTestId('image-emoji-:5_five_circle_green:')).not.toBeInTheDocument();
			expect(screen.queryByTestId('image-emoji-:red_star:')).not.toBeInTheDocument();
			expect(screen.queryByTestId('image-emoji-:blue_star_hidden:')).not.toBeInTheDocument();
			expect(await screen.findByTestId('image-emoji-:atlassian_logo:')).toBeInTheDocument();
		});

		it('should not infer productivity colour from emoji identifiers', async () => {
			const emojiWithoutColorMetadata: EmojiDescription = {
				...imageEmoji,
				id: 'atlassian-red_star',
				name: 'Red Star',
				shortName: ':red_star:',
				fallback: ':red_star:',
				type: 'ATLASSIAN',
				category: 'PRODUCTIVITY',
			};

			renderEmojiPickerList({
				emojis: [emojiWithoutColorMetadata],
				selectedProductivityColor: 'blue',
			});

			expect(await screen.findByTestId('image-emoji-:red_star:')).toBeInTheDocument();
		});

		it('should filter coloured Atlassian emojis from frequent category by selected colour metadata', async () => {
			const frequentRedStarEmoji = {
				...createProductivityStarEmoji('red', 'color-first'),
				category: frequentCategory,
			};
			const frequentBlueStarEmoji = {
				...createProductivityStarEmoji('blue', 'color-first'),
				category: frequentCategory,
			};

			renderEmojiPickerList({
				emojis: [frequentRedStarEmoji, frequentBlueStarEmoji],
				selectedProductivityColor: 'blue',
			});

			expect(screen.queryByTestId('image-emoji-:red_star:')).not.toBeInTheDocument();
			expect(await screen.findByTestId('image-emoji-:blue_star:')).toBeInTheDocument();
		});

		it('should use the selected colour zero square emoji for the productivity colour button preview', async () => {
			const blueStarEmoji = createProductivityStarEmoji('blue', 'color-first');
			const blueZeroSquareEmoji: EmojiDescription = {
				...imageEmoji,
				id: 'atlassian-0_zero_square_blue',
				name: '0 Zero Square Blue',
				shortName: ':0_zero_square_blue:',
				type: 'ATLASSIAN',
				category: 'PRODUCTIVITY',
				color: 'blue',
				keywords: ['0', 'zero'],
				variantBase: true,
				variantChildren: ['0_zero_square_red'],
			};

			renderEmojiPickerList({
				activeCategoryId: 'ATLASSIAN',
				emojis: [blueStarEmoji, blueZeroSquareEmoji],
				onProductivityColorSelected: jest.fn(),
				selectedProductivityColor: 'blue',
			});

			const productivityColorButton = await screen.findByTestId(tonePreviewTestId);

			expect(
				within(productivityColorButton).getByTestId('image-emoji-:0_zero_square_blue:'),
			).toBeInTheDocument();
			expect(
				within(productivityColorButton).queryByTestId('image-emoji-:blue_star:'),
			).not.toBeInTheDocument();
		});
	});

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
