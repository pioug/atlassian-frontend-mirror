import React from 'react';

import { setBooleanFeatureFlagResolver } from '@atlaskit/platform-feature-flags/setBooleanFeatureFlagResolver';
import { screen } from '@atlassian/testing-library/screen';
import { render } from '@atlassian/testing-library/testing-library/react';

import { Modal } from '../../index';

// The test setup turns these gates on. The resolvers in this file keep them on.
const TOP_LAYER_GATES = new Set(['platform-dst-top-layer', 'platform-dst-top-layer-tooltip']);

const HEADING = 'Experience your new tools';

const renderModal = () =>
	render(
		<Modal heading={HEADING} actions={[{ onClick: () => {}, text: 'Switch' }]}>
			<p>Body</p>
		</Modal>,
	);

describe('modal title', () => {
	afterEach(() => {
		setBooleanFeatureFlagResolver((flag) => TOP_LAYER_GATES.has(flag));
	});

	it('names the dialog through ModalTitle', () => {
		setBooleanFeatureFlagResolver((flag) => TOP_LAYER_GATES.has(flag));
		renderModal();
		const heading = screen.getByRole('heading', { level: 1, name: HEADING });
		// ModalTitle puts the title id on an inner span, not on the h1 itself.
		expect(screen.getByRole('dialog', { name: HEADING })).not.toHaveAttribute(
			'aria-labelledby',
			heading.id,
		);
		expect(heading).toHaveTextContent(HEADING);
	});
});
