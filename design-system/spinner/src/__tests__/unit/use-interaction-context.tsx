import React from 'react';

import { render } from '@testing-library/react';

import InteractionContext from '@atlaskit/interaction-context';

import Spinner from '../../spinner';

// eslint-disable-next-line @atlassian/a11y/require-jest-coverage
describe('spinner', () => {
	it.each(['load.event', undefined])('tracks one hold for %s until unmount', (interactionName) => {
		const release = jest.fn();
		const mockHold = jest.fn(() => release);

		const context = {
			labelStack: null,
			segmentStack: null,
			hold: mockHold,
			tracePress: jest.fn(),
		};

		const { unmount } = render(
			<InteractionContext.Provider value={context}>
				<Spinner size={4000} testId="spinner" interactionName={interactionName} />
			</InteractionContext.Provider>,
		);

		expect(mockHold).toHaveBeenCalledTimes(1);
		expect(mockHold).toHaveBeenCalledWith(interactionName, { isVisualHold: true });
		expect(release).not.toHaveBeenCalled();
		unmount();
		expect(release).toHaveBeenCalledTimes(1);
	});

	it('does not throw errors when no context is provided', () => {
		expect(() => render(<Spinner size={4000} testId="spinner" />)).not.toThrow();
	});
});
