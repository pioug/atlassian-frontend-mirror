import React from 'react';

import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { messages } from '../../../../components/i18n';
import { CategoryDescriptionMapNew } from '../../../../components/picker/categories';
import type { Props } from '../../../../components/picker/CategorySelector';
import CategorySelector from '../../../../components/picker/CategorySelector';
import { RENDER_EMOJI_PICKER_LIST_TESTID } from '../../../../components/picker/EmojiPickerList';
import { sortCategoriesNew } from '../../../../components/picker/sortCategoriesNew';
import type { CategoryId } from '../../../../types';
import { defaultCategories } from '../../../../util/constants';
import { isMessagesKey } from '../../../../util/is-messages-key';
import { renderWithIntl } from '../../_testing-library';
import { expectTabIndexFromList } from './_emoji-picker-test-helpers';

describe('<CategorySelector />', () => {
	const setupComponent = (props?: Props) => renderWithIntl(<CategorySelector {...props} />);
	const setupComponentWithTabPanel = (props?: Props) =>
		renderWithIntl(
			<div data-emoji-picker-container>
				<CategorySelector {...props} />
				<input aria-label="Search emojis" />
				<div id={RENDER_EMOJI_PICKER_LIST_TESTID} />
			</div>,
		);

	afterEach(() => {
		jest.restoreAllMocks();
	});

	it('exposes the selected tab and activates it with Enter', async () => {
		passGate('platform_ally_emoji_fixes_various');
		const user = userEvent.setup();
		const onCategorySelected = jest.fn();
		const { container } = setupComponentWithTabPanel({
			activeCategoryId: 'PEOPLE',
			onCategorySelected,
		});
		const people = screen.getByRole('tab', { name: 'People', selected: true });

		expect(people).toHaveFocus();
		await user.keyboard('{Enter}');
		expect(onCategorySelected).toHaveBeenCalledWith('PEOPLE');
		await expect(container).toBeAccessible();
	});

	it('does not label category icons when the accessibility gate is enabled', async () => {
		passGate('platform_ally_emoji_fixes_various');
		await setupComponent();

		screen.getAllByRole('tab').forEach((tab) => {
			expect(tab).toHaveAttribute('aria-label');
			expect(tab.querySelectorAll('[aria-label]')).toHaveLength(0);
		});
	});

	it('labels category icons when the accessibility gate is disabled', async () => {
		failGate('platform_ally_emoji_fixes_various');
		await setupComponent();

		screen.getAllByRole('tab').forEach((tab) => {
			expect(tab.querySelectorAll('[aria-label]').length).toBeGreaterThan(0);
		});
	});

	it('insets the category focus outline when the accessibility gate is enabled', async () => {
		passGate('platform_ally_emoji_fixes_various');
		await setupComponent();

		expect(screen.getAllByRole('tab')[0]).toHaveCompiledCss(
			'outline-offset',
			'var(--ds-space-negative-025,-2px)',
			{ target: ':focus-visible' },
		);
	});

	it('does not apply the category focus outline when the accessibility gate is disabled', async () => {
		failGate('platform_ally_emoji_fixes_various');
		await setupComponent();

		expect(screen.getAllByRole('tab')[0]).not.toHaveCompiledCss(
			'outline-offset',
			'var(--ds-space-negative-025,-2px)',
			{ target: ':focus-visible' },
		);
	});

	it('all standard categories visible by default', async () => {
		await setupComponent();
		const categoryButtons = await screen.getAllByRole('tab');
		expect(categoryButtons.length).toEqual(defaultCategories.length);
	});

	it('adds categories dynamically based on what has been passed in', async () => {
		await setupComponent({
			dynamicCategories: ['CUSTOM', 'FREQUENT'],
		});
		const categoryButtons = await screen.getAllByRole('tab');
		expect(categoryButtons.length).toEqual(defaultCategories.length + 2);
	});

	it('displays categories in sorted order', async () => {
		const dynamicCategories: CategoryId[] = ['CUSTOM', 'FREQUENT', 'ATLASSIAN'];
		await setupComponent({
			dynamicCategories,
		});
		const orderedCategories = dynamicCategories.concat(defaultCategories).sort(sortCategoriesNew);
		const categoryButtons = await screen.getAllByRole('tab');
		orderedCategories.forEach((categoryId, i) => {
			// @ts-expect-error - TS2322 - Value may be undefined.
			const button: HTMLElement = categoryButtons[i];
			const categoryKey = CategoryDescriptionMapNew[categoryId].name;
			// eslint-disable-next-line
			expect(isMessagesKey(categoryKey)).toBeTruthy();
			if (isMessagesKey(categoryKey)) {
				expect(button).toHaveAttribute('aria-label', messages[categoryKey].defaultMessage);
			}
		});
	});

	it('all categories disabled if flag is set', async () => {
		await setupComponent({ disableCategories: true });
		const categoryButtons = await screen.getAllByRole('tab');
		expect(categoryButtons.length).toEqual(defaultCategories.length);
		defaultCategories.forEach((categoryId, i) => {
			const button = categoryButtons[i];
			const categoryKey = CategoryDescriptionMapNew[categoryId].name;
			expect(isMessagesKey(categoryKey)).toBeTruthy();
			if (isMessagesKey(categoryKey)) {
				expect(button).toHaveAttribute('aria-label', messages[categoryKey].defaultMessage);

				expect(button).toBeDisabled();
			}
		});
	});

	it('does not activate a category through a disabled tab', async () => {
		passGate('platform_ally_emoji_fixes_various');
		const user = userEvent.setup();
		const onCategorySelected = jest.fn();
		const { container } = setupComponentWithTabPanel({
			disableCategories: true,
			onCategorySelected,
		});

		const people = screen.getByRole('tab', { name: 'People' });
		expect(people).toBeDisabled();
		await user.click(people);
		// A disabled tab cannot receive a keyboard event through normal focus navigation.
		fireEvent.keyDown(people, { key: 'Enter' });
		expect(onCategorySelected).not.toHaveBeenCalled();
		await expect(container).toBeAccessible();
	});

	it('onCategorySelected called which clicking a category', async () => {
		const user = userEvent.setup();
		let selectedCategoryId;
		await setupComponent({
			dynamicCategories: ['CUSTOM', 'FREQUENT'],
			onCategorySelected: (id) => {
				selectedCategoryId = id;
			},
		});
		const categoryButtons = await screen.getAllByRole('tab');
		const button = categoryButtons[defaultCategories.length + 1];
		// @ts-expect-error - TS2345 - Value may be undefined.
		await user.click(button);
		expect(selectedCategoryId).toEqual('CUSTOM');
	});

	it('active category highlighted', async () => {
		const activeCategoryId = defaultCategories[3];
		await setupComponentWithTabPanel({
			activeCategoryId,
		});
		const categoryButtons = await screen.getAllByRole('tab');
		// screen.debug()
		expect(categoryButtons.length).toEqual(defaultCategories.length);
		defaultCategories.forEach((categoryId, i) => {
			const button = categoryButtons[i];
			const categoryKey = CategoryDescriptionMapNew[categoryId].name;
			// eslint-disable-next-line
			expect(isMessagesKey(categoryKey)).toBeTruthy();
			if (isMessagesKey(categoryKey)) {
				expect(button).toHaveAttribute('aria-label', messages[categoryKey].defaultMessage);
			}
			const shouldBeActive = i === 3;
			if (shouldBeActive) {
				expect(button).toHaveAttribute('aria-selected', 'true');
			} else {
				expect(button).toHaveAttribute('aria-selected', 'false');
			}
		});
	});

	it('navigate categories via arrow keys', async () => {
		const user = userEvent.setup();
		await setupComponent({
			dynamicCategories: ['CUSTOM', 'FREQUENT'],
		});
		const categoryButtons = await screen.getAllByRole('tab');
		const lastCategoryIndex = defaultCategories.length + 1;
		const customCategoryButton = categoryButtons[lastCategoryIndex];

		// first category should have tabIndex=0 by default
		expectTabIndexFromList(categoryButtons, 0);

		// focus on first category of categories
		// @ts-expect-error - TS2532 - Value may be undefined.
		categoryButtons[0].focus();
		expect(categoryButtons[0]).toHaveFocus();

		// press key left on first category, should move focus to last category
		await user.keyboard('{ArrowLeft}');
		expect(customCategoryButton).toHaveFocus();
		expectTabIndexFromList(categoryButtons, lastCategoryIndex);

		// press key right on last category, should move focus to first category
		await user.keyboard('{ArrowRight}');
		expect(categoryButtons[0]).toHaveFocus();
		expectTabIndexFromList(categoryButtons, 0);

		// press key right on first category, should move focus to next one on the right hand side
		await user.keyboard('{ArrowRight}');
		expect(categoryButtons[1]).toHaveFocus();
		expectTabIndexFromList(categoryButtons, 1);

		// press key left on 2nd category, should move focus to next one on the left hand side
		await user.keyboard('{ArrowLeft}');
		expect(categoryButtons[0]).toHaveFocus();
		expectTabIndexFromList(categoryButtons, 0);

		// press key end should move focus to last category
		await user.keyboard('{End}');
		expect(customCategoryButton).toHaveFocus();
		expectTabIndexFromList(categoryButtons, lastCategoryIndex);

		// press key home should move focus to first category
		await user.keyboard('{Home}');
		expect(categoryButtons[0]).toHaveFocus();
		expectTabIndexFromList(categoryButtons, 0);
	});

	it('focuses the selected category', async () => {
		const activeCategoryId = defaultCategories[0];

		await setupComponentWithTabPanel({ activeCategoryId });

		await waitFor(() => {
			expect(screen.getByTestId(`category-selector-${activeCategoryId}`)).toHaveFocus();
		});
	});

	it('focuses the selected dynamic frequent category', async () => {
		await setupComponentWithTabPanel({
			activeCategoryId: 'FREQUENT',
			dynamicCategories: ['FREQUENT'],
		});

		await waitFor(() => {
			expect(screen.getByTestId('category-selector-FREQUENT')).toHaveFocus();
		});
	});

	it('does not focus any tab on mount when platform_emoji_search_top is enabled', async () => {
		passGate('platform_emoji_search_top');
		await setupComponentWithTabPanel({ activeCategoryId: defaultCategories[0] });

		// allow effects to flush
		await act(async () => {});
		screen.getAllByRole('tab').forEach((tab) => expect(tab).not.toHaveFocus());
		expect(document.body).toHaveFocus();
	});

	it('focuses the selected category on mount when platform_emoji_search_top is disabled', async () => {
		failGate('platform_emoji_search_top');
		const activeCategoryId = defaultCategories[0];
		await setupComponentWithTabPanel({ activeCategoryId });

		await waitFor(() => {
			expect(screen.getByTestId(`category-selector-${activeCategoryId}`)).toHaveFocus();
		});
	});

	it('only sets initial focus once', async () => {
		const user = userEvent.setup();
		const initialCategoryId = defaultCategories[0];
		const laterCategoryId = defaultCategories[2];
		const { rerender } = await setupComponentWithTabPanel({
			activeCategoryId: initialCategoryId,
		});
		const categoryButtons = screen.getAllByRole('tab');

		await waitFor(() => {
			expect(categoryButtons[0]).toHaveFocus();
		});

		await user.keyboard('{ArrowRight}');
		expect(categoryButtons[1]).toHaveFocus();

		rerender(
			<div data-emoji-picker-container>
				<CategorySelector activeCategoryId={laterCategoryId} />
				<input aria-label="Search emojis" />
				<div id={RENDER_EMOJI_PICKER_LIST_TESTID} />
			</div>,
		);

		await waitFor(() => {
			expect(categoryButtons[1]).toHaveFocus();
			expectTabIndexFromList(categoryButtons, 1);
		});
	});

	it('does not move focus when the user focuses search before the active category is set', async () => {
		const activeCategoryId = defaultCategories[0];
		const { rerender } = await setupComponentWithTabPanel();
		const searchInput = screen.getByRole('textbox', { name: 'Search emojis' });

		searchInput.focus();
		expect(searchInput).toHaveFocus();

		rerender(
			<div data-emoji-picker-container>
				<CategorySelector activeCategoryId={activeCategoryId} />
				<input aria-label="Search emojis" />
				<div id={RENDER_EMOJI_PICKER_LIST_TESTID} />
			</div>,
		);

		await waitFor(() => {
			expect(searchInput).toHaveFocus();
		});
	});
});
