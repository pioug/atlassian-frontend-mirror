import React from 'react';

import * as reactVirtual from '@tanstack/react-virtual';
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IntlProvider } from 'react-intl';

import FeatureGates from '@atlaskit/feature-gate-js-client/feature-gates';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { tonePreviewTestId } from '../../../../components/common/TonePreviewButton';
import { messages } from '../../../../components/i18n';
import { RENDER_EMOJI_PICKER_CATEGORY_HEADING_TESTID } from '../../../../components/picker/EmojiPickerCategoryHeading';
import {
	EmojiPickerVirtualListInternal as EmojiPickerList,
	type PickerListRef,
	type Props as EmojiPickerListProps,
} from '../../../../components/picker/EmojiPickerList';
import * as scrollToRowModule from '../../../../components/picker/scrollToRow';
import type { EmojiDescription } from '../../../../types';
import {
	defaultEmojiPickerSize,
	EMOJI_LIST_COLUMNS,
	frequentCategory,
} from '../../../../util/constants';
import { atlassianEmojis, emojis as allEmojis, imageEmoji } from '../../_test-data';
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
});
