import React from 'react';

import { render } from '@testing-library/react';

import SearchNoResultLight from '../../../../../../../components/picker/assets/spot/search-no-result/SearchNoResultLight';

describe('SearchNoResultLight', () => {
	it('renders the light search illustration at the intended size', async () => {
		const { container } = render(<SearchNoResultLight />);
		const illustration = container.querySelector('svg');

		expect(illustration).toHaveAttribute('viewBox', '0 0 275 275');
		expect(illustration).toHaveAttribute('height', '200');
		expect(illustration).toHaveAttribute('width', '200');
		expect(illustration?.querySelector('path')).toHaveAttribute('fill', 'white');
		await expect(container).toBeAccessible();
	});
});
