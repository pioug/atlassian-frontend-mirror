import React from 'react';

import { screen } from '@testing-library/react';

import type { CategoryGroupKey } from '../../../../components/picker/categories';
import EmojiPickerCategoryHeading from '../../../../components/picker/EmojiPickerCategoryHeading';
import { renderWithIntl } from '../../_testing-library';

describe('EmojiPickerCategoryHeading', () => {
	it.each([
		['PEOPLE', 'peopleCategory', 'People'],
		['CUSTOM', 'Team favorites', 'Team favorites'],
	] as const)('renders an accessible heading for %s', (id: CategoryGroupKey, title, name) => {
		renderWithIntl(<EmojiPickerCategoryHeading id={id} title={title} />);

		const heading = screen.getByRole('heading', { name, level: 2 });
		expect(heading.closest('[data-category-id]')).toHaveAttribute('data-category-id', id);
		expect(screen.queryByRole('rowheader')).toBeNull();
	});
});
