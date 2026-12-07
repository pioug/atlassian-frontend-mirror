import React from 'react';

import { fireEvent, screen } from '@testing-library/react';

import { EmojiFallback } from '../../../../components/common/EmojiFallback';
import { renderWithIntl } from '../../_testing-library';
import { teamWaveEmoji as emoji } from '../_component-test-data';

describe('EmojiFallback', () => {
	it.each([
		['👋', '👋'],
		['', ':team-wave:'],
		[undefined, ':team-wave:'],
	])('renders the expected text for fallback %s', (fallback, text) => {
		renderWithIntl(<EmojiFallback emoji={{ ...emoji, fallback }} />);

		expect(screen.getByText(text)).toBeInTheDocument();
	});

	it('preserves selection and hover styling on the interactive emoji', () => {
		const onSelected = jest.fn();
		renderWithIntl(
			<EmojiFallback
				emoji={emoji}
				selected
				selectOnHover
				shouldBeInteractive
				onSelected={onSelected}
			/>,
		);
		const wrapper = screen.getByRole('button');

		expect(wrapper).toHaveClass(
			'emoji-common-node',
			'emoji-common-selected',
			'emoji-common-select-on-hover',
		);
		fireEvent.mouseDown(wrapper);
		expect(onSelected).toHaveBeenCalledWith(
			expect.objectContaining({ id: 'team-wave', shortName: ':team-wave:' }),
			emoji,
			expect.anything(),
		);
	});
});
