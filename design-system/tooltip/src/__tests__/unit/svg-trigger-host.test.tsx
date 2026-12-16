import React from 'react';

import { render } from '@atlassian/testing-library/render';
import { screen } from '@atlassian/testing-library/screen';

import { getSvgTriggerHost } from '../../internal/svg-trigger-host';

function renderTriggers() {
	render(
		<div data-testid="chart">
			<svg>
				<g data-testid="mark" />
			</svg>
			<svg data-testid="outermost-svg" />
			<button type="button" data-testid="button" />
		</div>,
	);
}

describe('getSvgTriggerHost', () => {
	it('returns the HTML ancestor of a trigger inside an svg', () => {
		renderTriggers();

		expect(getSvgTriggerHost({ targetRef: { current: screen.getByTestId('mark') } })).toEqual({
			type: 'outside-svg',
			container: screen.getByTestId('chart'),
		});
	});

	it('keeps the host in place while there is no trigger', () => {
		expect(getSvgTriggerHost({ targetRef: { current: null } })).toEqual({ type: 'in-place' });
	});

	it.each(['outermost-svg', 'button'])('keeps the host in place for the %s trigger', (testId) => {
		renderTriggers();

		expect(getSvgTriggerHost({ targetRef: { current: screen.getByTestId(testId) } })).toEqual({
			type: 'in-place',
		});
	});
});
