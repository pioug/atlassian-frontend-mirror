import React from 'react';

import InteractionContext from '@atlaskit/interaction-context';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import { render } from '@atlassian/testing-library/render';

import Select from '../../state-manager';

const renderLoadingSelect = (hold: jest.Mock) =>
	render(
		<InteractionContext.Provider value={{ hold, tracePress: jest.fn() }}>
			<Select aria-label="Options" isLoading options={[]} />
		</InteractionContext.Provider>,
	);

describe('loading indicator interaction name', () => {
	it('names the loading spinner hold when the gate is on', async () => {
		passGate('platform_ufo_name_spinner_holds');
		const hold = jest.fn();

		const { container } = renderLoadingSelect(hold);

		expect(hold).toHaveBeenCalledWith('select-loading-indicator', { isVisualHold: true });
		await expect(container).toBeAccessible();
	});

	it('leaves the loading spinner hold unnamed when the gate is off', () => {
		failGate('platform_ufo_name_spinner_holds');
		const hold = jest.fn();

		renderLoadingSelect(hold);

		expect(hold).toHaveBeenCalledWith(undefined, { isVisualHold: true });
	});
});
