import React from 'react';

import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { EmojiFallback } from '../../../../components/common/EmojiFallback';
import { renderWithIntl } from '../../_testing-library';
import { teamWaveEmoji as emoji } from '../_component-test-data';

describe('EmojiFallback', () => {
	it.each([
		['👋', '👋'],
		['', ':team-wave:'],
		[undefined, ':team-wave:'],
	])('renders the expected text for fallback %s', async (fallback, text) => {
		const { container } = renderWithIntl(<EmojiFallback emoji={{ ...emoji, fallback }} />);

		expect(screen.getByText(text)).toBeInTheDocument();
		expect(
			screen.getByRole('img', { name: 'Change emoji, currently Team wave' }),
		).toBeInTheDocument();
		await expect(container).toBeAccessible();
	});

	it.each(['{Enter}', ' '])('selects the focused fallback emoji with %j', async (key) => {
		const user = userEvent.setup();
		const onSelected = jest.fn();
		const { container } = renderWithIntl(
			<EmojiFallback emoji={emoji} selected shouldBeInteractive onSelected={onSelected} />,
		);
		const button = screen.getByRole('button', { name: 'Change emoji, currently Team wave' });

		await user.tab();
		expect(button).toHaveFocus();
		await user.keyboard(key);
		expect(onSelected).toHaveBeenCalledTimes(1);
		await expect(container).toBeAccessible();
	});

	it('preserves selection and hover styling on the interactive emoji', async () => {
		const user = userEvent.setup();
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
		await user.pointer({ target: wrapper, keys: '[MouseLeft>]' });
		expect(onSelected).toHaveBeenCalledWith(
			expect.objectContaining({ id: 'team-wave', shortName: ':team-wave:' }),
			emoji,
			expect.anything(),
		);
	});
});
