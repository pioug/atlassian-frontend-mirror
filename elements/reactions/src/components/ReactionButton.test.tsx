import React from 'react';

import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { RENDER_FLASHANIMATION_TESTID } from './FlashAnimation';
import { ReactionButton } from './ReactionButton';

it('exposes caller-provided label, state, content and data attributes', async () => {
	const { container, rerender } = render(
		<ReactionButton
			ariaLabel="Remove thumbs up reaction"
			ariaPressed
			ariaExpanded={false}
			dataAttributes={{ 'data-emoji-id': '1f44d' }}
			onClick={jest.fn()}
			testId="thumbs-up"
		>
			2
		</ReactionButton>,
	);

	const button = screen.getByRole('button', {
		name: 'Remove thumbs up reaction',
		pressed: true,
		expanded: false,
	});
	expect(button).toHaveAttribute('data-testid', 'thumbs-up');
	expect(button).toHaveAttribute('data-emoji-id', '1f44d');
	expect(within(button).getByText('2')).toBeInTheDocument();
	await expect(container).toBeAccessible();

	rerender(<ReactionButton ariaLabel="Add thumbs up reaction" onClick={jest.fn()} />);

	const addButton = screen.getByRole('button', { name: 'Add thumbs up reaction' });
	expect(addButton).not.toHaveAttribute('aria-pressed');
	expect(addButton).not.toHaveAttribute('aria-expanded');
	await expect(container).toBeAccessible();
});

it('forwards mouse and keyboard interactions to the respective callbacks', async () => {
	const user = userEvent.setup();
	const onClick = jest.fn();
	const onFocus = jest.fn();
	const onMouseEnter = jest.fn();
	const onMouseLeave = jest.fn();

	render(
		<ReactionButton
			ariaLabel="Thumbs up"
			onClick={onClick}
			onFocus={onFocus}
			onMouseEnter={onMouseEnter}
			onMouseLeave={onMouseLeave}
		/>,
	);

	const button = screen.getByRole('button', { name: 'Thumbs up' });
	await user.hover(button);
	expect(onMouseEnter).toHaveBeenCalledTimes(1);

	await user.unhover(button);
	expect(onMouseLeave).toHaveBeenCalledTimes(1);

	await user.tab();
	expect(button).toHaveFocus();
	expect(onFocus).toHaveBeenCalledTimes(1);

	await user.keyboard('{Enter}');
	expect(onClick).toHaveBeenCalledTimes(1);
});

it('starts the flash animation when requested', () => {
	const props = { ariaLabel: 'Thumbs up', onClick: jest.fn() };
	const { rerender } = render(<ReactionButton {...props} />);

	expect(screen.getByTestId(RENDER_FLASHANIMATION_TESTID)).not.toHaveCompiledCss({
		animationDuration: '.7s',
	});

	rerender(<ReactionButton {...props} flash />);

	expect(screen.getByTestId(RENDER_FLASHANIMATION_TESTID)).toHaveCompiledCss({
		animationDuration: '.7s',
	});
});

it('keeps selection styling when subtle and opaque styles are requested', () => {
	render(
		<ReactionButton
			ariaLabel="Thumbs up"
			onClick={jest.fn()}
			reacted
			showOpaqueBackground
			showSubtleStyle
			useCompactStyles
		/>,
	);

	expect(screen.getByRole('button', { name: 'Thumbs up' })).toHaveCompiledCss({
		backgroundColor: 'var(--ds-background-selected,#e9f2fe)',
		borderStyle: 'solid',
		height: '20px',
	});
});

it.each([false, true])('uses the matching flash shape with visual refresh set to %s', (refresh) => {
	if (refresh) {
		passGate('platform-component-visual-refresh');
	} else {
		failGate('platform-component-visual-refresh');
	}
	render(<ReactionButton ariaLabel="Thumbs up" onClick={jest.fn()} />);

	expect(screen.getByTestId(RENDER_FLASHANIMATION_TESTID)).toHaveCompiledCss({
		borderRadius: refresh ? 'var(--ds-radius-xsmall,2px)' : '10px',
	});
});
