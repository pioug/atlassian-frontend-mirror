import React from 'react';

import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { mockReactDomWarningGlobal, renderWithIntl } from '../__tests__/_testing-library';
import { defaultAddReactionTooltip, RENDER_TOOLTIP_TRIGGER_TESTID, Trigger } from './Trigger';

// Compiled renders inline <style> elements in Jest. Tooltip puts `aria-describedby` on its first
// child element, which would be a <style> here instead of the trigger button.
jest.mock('@compiled/react/runtime', () => ({
	...jest.requireActual('@compiled/react/runtime'),
	CS: () => null,
}));

const hiddenTooltipTestId = `${RENDER_TOOLTIP_TRIGGER_TESTID}-hidden`;

describe('@atlaskit/reactions/components/Trigger tooltip announcement', () => {
	mockReactDomWarningGlobal();

	it('does not describe the trigger with the default tooltip when the gate is on', async () => {
		passGate('platform_reactions_dedupe_picker_tooltip');
		renderWithIntl(<Trigger tooltipContent={defaultAddReactionTooltip} />);
		const trigger = screen.getByRole('button', { name: 'Add a reaction' });

		await userEvent.setup().hover(trigger);

		expect(await screen.findByTestId(RENDER_TOOLTIP_TRIGGER_TESTID)).toHaveTextContent(
			'Add reaction',
		);
		expect(trigger).not.toHaveAttribute('aria-describedby');
		expect(screen.queryByTestId(hiddenTooltipTestId)).not.toBeInTheDocument();
	});

	it('describes the trigger with the default tooltip when the gate is off', async () => {
		failGate('platform_reactions_dedupe_picker_tooltip');
		renderWithIntl(<Trigger tooltipContent={defaultAddReactionTooltip} />);
		const trigger = screen.getByRole('button', { name: 'Add a reaction' });

		await userEvent.setup().hover(trigger);

		const hiddenTooltip = await screen.findByTestId(hiddenTooltipTestId);
		expect(hiddenTooltip).toHaveAttribute('hidden');
		expect(trigger).toHaveAttribute('aria-describedby', hiddenTooltip.id);
		expect(trigger).toHaveAccessibleDescription('Add reaction');
	});

	it('describes the trigger with custom tooltip content when the gate is on', async () => {
		passGate('platform_reactions_dedupe_picker_tooltip');
		renderWithIntl(<Trigger tooltipContent="Choose an emoji from the list" />);
		const trigger = screen.getByRole('button', { name: 'Add a reaction' });

		await userEvent.setup().hover(trigger);

		const hiddenTooltip = await screen.findByTestId(hiddenTooltipTestId);
		expect(hiddenTooltip).toHaveAttribute('hidden');
		expect(trigger).toHaveAttribute('aria-describedby', hiddenTooltip.id);
		expect(trigger).toHaveAccessibleDescription('Choose an emoji from the list');
	});
});
