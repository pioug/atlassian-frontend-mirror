import React from 'react';

import { fireEvent, render, screen } from '@testing-library/react';

import InteractionContext, { type InteractionContextType } from '@atlaskit/interaction-context';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import Button from '../../../new-button/variants/default/button';
import variants from '../../../utils/variants';

const mockTraceInteraction = jest.fn();
const mockHold = jest.fn();
const mockOnClick = jest.fn();

const context: InteractionContextType = {
	hold: mockHold,
	tracePress: mockTraceInteraction,
};

it.each([false, true])(
	'uses the loading hold name only when TST is enabled, always as a visual hold (%s)',
	(enabled) => {
		if (enabled) {
			passGate('platform_ufo_loading_state_tst');
		} else {
			failGate('platform_ufo_loading_state_tst');
		}
		const hold = jest.fn();

		render(
			<InteractionContext.Provider value={{ ...context, hold }}>
				<Button isLoading interactionName="test-button">
					Button
				</Button>
			</InteractionContext.Provider>,
		);

		expect(hold).toHaveBeenCalledWith(enabled ? 'test-button_spinner' : undefined, {
			isVisualHold: true,
		});
	},
);

Object.values(variants).forEach(({ name, Component }) => {
	// eslint-disable-next-line @atlassian/a11y/require-jest-coverage
	describe(`${name} press-tracing`, () => {
		afterEach(() => {
			jest.resetAllMocks();
		});

		it('should call click handler when context is not present', () => {
			render(
				<Component onClick={mockOnClick} testId={name}>
					Button
				</Component>,
			);

			fireEvent.click(screen.getByTestId(name));

			expect(mockTraceInteraction).not.toHaveBeenCalled();
			expect(mockOnClick).toHaveBeenCalled();
		});

		it('should call click handler even when interactionName is not present', () => {
			render(
				<InteractionContext.Provider value={context}>
					<Component onClick={mockOnClick} testId={name}>
						Button
					</Component>
				</InteractionContext.Provider>,
			);

			fireEvent.click(screen.getByTestId(name));

			expect(mockTraceInteraction).toHaveBeenCalled();
			expect(mockOnClick).toHaveBeenCalled();
		});

		it('should not throw error when no click handler exists', () => {
			render(<Component testId={name}>Button</Component>);

			expect(() => {
				fireEvent.click(screen.getByTestId(name));
			}).not.toThrow();
			expect(mockOnClick).not.toHaveBeenCalled();
		});

		it('should trace button press with interactionName', () => {
			const interactionName = 'ufo.event';
			render(
				<InteractionContext.Provider value={context}>
					<Component onClick={mockOnClick} testId={name} interactionName={interactionName}>
						Button
					</Component>
				</InteractionContext.Provider>,
			);

			fireEvent.click(screen.getByTestId(name));

			expect(mockTraceInteraction).toHaveBeenCalled();
			expect(mockTraceInteraction).toHaveBeenCalledWith(interactionName, expect.any(Number));
			expect(mockOnClick).toHaveBeenCalled();
		});
	});
});
