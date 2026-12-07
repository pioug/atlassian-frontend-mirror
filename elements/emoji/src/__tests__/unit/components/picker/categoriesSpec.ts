import { CategoryDescriptionMapNew } from '../../../../components/picker/categories';

describe('emoji category definitions', () => {
	it('gives each visible category a distinct order and reserves search for results', () => {
		const definitions = Object.values(CategoryDescriptionMapNew);
		expect(new Set(definitions.map(({ order }) => order)).size).toBe(definitions.length);
		expect(CategoryDescriptionMapNew.SEARCH).toEqual({
			id: 'SEARCH',
			name: 'categoriesSearchResults',
			icon: undefined,
			order: 0,
		});
		expect(CategoryDescriptionMapNew.FREQUENT.order).toBe(1);
		expect(CategoryDescriptionMapNew.USER_CUSTOM.id).toBe(CategoryDescriptionMapNew.CUSTOM.id);
		expect(CategoryDescriptionMapNew.USER_CUSTOM.name).not.toBe(
			CategoryDescriptionMapNew.CUSTOM.name,
		);
		expect(CategoryDescriptionMapNew.USER_CUSTOM.order).toBeLessThan(
			CategoryDescriptionMapNew.CUSTOM.order,
		);
	});
});
