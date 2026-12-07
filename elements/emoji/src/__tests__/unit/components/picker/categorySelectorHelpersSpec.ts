import type { CategoryGroupKey } from '../../../../components/picker/categories';
import { categorySelectorCategoryTestId } from '../../../../components/picker/categorySelectorCategoryTestId';
import { sortCategoriesNew } from '../../../../components/picker/sortCategoriesNew';

describe('categorySelectorCategoryTestId', () => {
	it.each(['FREQUENT', 'USER_CUSTOM', 'PEOPLE'])('names the tab for %s', (category) => {
		expect(categorySelectorCategoryTestId(category)).toBe(`category-selector-${category}`);
	});
});

describe('sortCategoriesNew', () => {
	it('orders frequent and productivity categories before the standard categories and uploads', () => {
		const categories: CategoryGroupKey[] = ['CUSTOM', 'PEOPLE', 'ATLASSIAN', 'FREQUENT'];
		expect(categories.sort(sortCategoriesNew)).toEqual([
			'FREQUENT',
			'ATLASSIAN',
			'PEOPLE',
			'CUSTOM',
		]);
	});
});
