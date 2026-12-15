import React from 'react';

import { render } from '@atlassian/testing-library/render';
import { screen } from '@atlassian/testing-library/screen';

// `LoadableCoreIcon` must not load the Icon Lab registry, so requiring either module fails the test.
jest.mock('../../src/utils/generated-lab-loadable-icons', () => {
	throw new Error('LoadableCoreIcon loaded the Icon Lab registry');
});
jest.mock('@atlaskit/icon-lab/core-icon-loaders', () => {
	throw new Error('LoadableCoreIcon loaded the Icon Lab loaders');
});

// Runtime imports follow the Icon Lab mocks.
/* eslint-disable import/order */
import { LoadableCoreIcon } from '../../src/entry-points/loadable-core-icon';
/* eslint-enable import/order */

describe('LoadableCoreIcon', () => {
	it('renders a real core icon without loading Icon Lab', async () => {
		render(<LoadableCoreIcon name="add" label="Add" testId="icon" />);

		expect(await screen.findByTestId('icon')).toHaveAccessibleName('Add');
	});
});
