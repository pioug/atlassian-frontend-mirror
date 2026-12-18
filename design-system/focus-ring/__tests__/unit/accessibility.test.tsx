import React from 'react';

import { render } from '@testing-library/react';

import { axe } from '@af/accessibility-testing/jest-axe';

import FocusRing from '../../src/focus-ring';

describe('focus ring', () => {
	it('Basic focus ring with button should pass axe audit', async () => {
		const { container } = render(
			<FocusRing>
				<button type="button">Native Button</button>
			</FocusRing>,
		);
		await axe(container);
	});
});
