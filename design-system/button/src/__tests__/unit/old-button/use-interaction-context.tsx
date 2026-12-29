import React from 'react';

import { fireEvent, render, screen } from '@testing-library/react';

import InteractionContext, { type InteractionContextType } from '@atlaskit/interaction-context';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import Button from '../../../old-button/button';
import LoadingButton from '../../../old-button/loading-button';

const mockTraceInteraction = jest.fn();
const mockHold = jest.fn();
const mockOnClick = jest.fn();

const context: InteractionContextType = {
	hold: mockHold,
	tracePress: mockTraceInteraction,
};

it.each([false, true])(
	'names the loading spinner hold only when TST is enabled, always as a visual hold (%s)',
	async (enabled) => {
		if (enabled) {
			passGate('platform_ufo_name_spinner_holds');
		} else {
			failGate('platform_ufo_name_spinner_holds');
		}
		const hold = jest.fn();

		const { container } = render(
			<InteractionContext.Provider value={{ ...context, hold }}>
				<LoadingButton isLoading interactionName="test-button">
					Button
				</LoadingButton>
			</InteractionContext.Provider>,
		);

		expect(hold).toHaveBeenCalledWith(enabled ? 'test-button_spinner' : undefined, {
			isVisualHold: true,
		});
		await expect(container).toBeAccessible();
	},
);

describe('press-tracing', () => {
	afterEach(() => {
		jest.resetAllMocks();
	});

	it('should call click handler when context is not present', () => {
		render(
			<Button onClick={mockOnClick} testId="iamTheDataTestId">
				Button
			</Button>,
		);

		fireEvent.click(screen.getByTestId('iamTheDataTestId'));

		expect(mockTraceInteraction).not.toHaveBeenCalled();
		expect(mockOnClick).toHaveBeenCalled();
	});

	it('should call click handler even when interactionName is not present', () => {
		render(
			<InteractionContext.Provider value={context}>
				<Button onClick={mockOnClick} testId="iamTheDataTestId">
					Button
				</Button>
			</InteractionContext.Provider>,
		);

		fireEvent.click(screen.getByTestId('iamTheDataTestId'));

		expect(mockTraceInteraction).toHaveBeenCalled();
		expect(mockOnClick).toHaveBeenCalled();
	});

	it('should not explode when no click handler exists', () => {
		render(<Button testId="iamTheDataTestId">Button</Button>);

		expect(() => {
			fireEvent.click(screen.getByTestId('iamTheDataTestId'));
		}).not.toThrow();
		expect(mockOnClick).not.toHaveBeenCalled();
	});

	it('should trace button press with interactionName', () => {
		const interactionName = 'ufo.event';
		render(
			<InteractionContext.Provider value={context}>
				<Button onClick={mockOnClick} testId="iamTheDataTestId" interactionName={interactionName}>
					Button
				</Button>
			</InteractionContext.Provider>,
		);

		fireEvent.click(screen.getByTestId('iamTheDataTestId'));

		expect(mockTraceInteraction).toHaveBeenCalled();
		expect(mockTraceInteraction).toHaveBeenCalledWith(interactionName, expect.any(Number));
		expect(mockOnClick).toHaveBeenCalled();
	});
});
