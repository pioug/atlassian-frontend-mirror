import React from 'react';

import { render } from '@testing-library/react';

import SearchNoResultDark from '../../../../../../../components/picker/assets/spot/search-no-result/SearchNoResultDark';

describe('SearchNoResultDark', () => {
	it('renders the dark search illustration at the intended size', async () => {
		const { container } = render(<SearchNoResultDark />);
		const illustration = container.querySelector('svg');

		expect(illustration).toHaveAttribute('viewBox', '0 0 275 275');
		expect(illustration).toHaveAttribute('height', '200');
		expect(illustration).toHaveAttribute('width', '200');
		expect(illustration?.querySelector('path')).toHaveAttribute('fill', '#4B4D51');
		await expect(container).toBeAccessible();
	});
});
