import React from 'react';

import { render } from '@atlassian/testing-library/render';
import { renderHook } from '@atlassian/testing-library/render-hook';
import { screen } from '@atlassian/testing-library/screen';

import { useSvgTriggerHost } from '../../internal/svg-trigger-host';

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

describe('useSvgTriggerHost', () => {
	it('returns the HTML ancestor and a hidden box that is removed on unmount', () => {
		renderTriggers();
		const targetRef = { current: screen.getByTestId('mark') };
		const utils = renderHook(() => useSvgTriggerHost({ targetRef, isEnabled: true }));

		expect(utils.current).toMatchObject({
			type: 'outside-svg',
			container: screen.getByTestId('chart'),
		});
		const box = utils.current.anchorRef.current;
		expect(box).toHaveAttribute('aria-hidden', 'true');
		expect(document.body).toContainElement(box);

		utils.unmount();
		expect(document.body).not.toContainElement(box);
	});

	it('makes no box while disabled', () => {
		renderTriggers();
		const targetRef = { current: screen.getByTestId('mark') };
		const utils = renderHook(() => useSvgTriggerHost({ targetRef, isEnabled: false }));

		expect(utils.current).toMatchObject({
			type: 'outside-svg',
			container: screen.getByTestId('chart'),
		});
		expect(utils.current.anchorRef.current).toBeNull();
	});

	it.each(['outermost-svg', 'button'])('keeps the host in place for the %s trigger', (testId) => {
		renderTriggers();
		const targetRef = { current: screen.getByTestId(testId) };
		const utils = renderHook(() => useSvgTriggerHost({ targetRef, isEnabled: true }));

		expect(utils.current).toEqual({ type: 'in-place', anchorRef: targetRef });
	});
});
