import React from 'react';

import noop from '@atlaskit/ds-lib/noop';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import { screen } from '@atlassian/testing-library/screen';
import { render } from '@atlassian/testing-library/testing-library/react';

import FlagActions from '../../flag-actions';
import { type AppearanceTypes } from '../../types';

const GATE = 'platform-dst-focus-ring-inverse-on-bold';
const INVERSE_RING = 'var(--ds-border-focused-inverse,#fff)';
const BOLD_RING = 'var(--ds-border-focused-bold,#292a2e)';
const DARK_MODE_PREFIX = 'html[data-color-mode=dark] ';

/**
 * Returns the focus ring colour that applies to the element in light or dark mode.
 *
 * The ring is set with a doubled class (`&&:focus-visible`), which `toHaveCompiledCss` can't
 * match, so this reads the rules Compiled inserted.
 */
const getFocusRingColor = (element: HTMLElement, mode: 'light' | 'dark') => {
	const classNames = (element.getAttribute('class') ?? '').split(' ');
	const rules = Array.from(document.styleSheets)
		.flatMap((sheet) => Array.from(sheet.cssRules))
		.filter((rule): rule is CSSStyleRule => rule instanceof CSSStyleRule)
		.map((rule) => ({
			match: rule.selectorText.match(/^(html\[data-color-mode=dark\] )?\.(\w+)\.\2:focus-visible$/),
			color: rule.style.getPropertyValue('outline-color'),
		}))
		.filter(({ match, color }) => !!match && !!color && classNames.includes(match[2] ?? ''));

	const light = rules.find(({ match }) => !match?.[1])?.color;
	const dark = rules.find(({ match }) => match?.[1] === DARK_MODE_PREFIX)?.color;
	return mode === 'dark' ? (dark ?? light) : light;
};

const renderFlagActions = (appearance: AppearanceTypes) =>
	render(
		<FlagActions
			appearance={appearance}
			actions={[{ content: 'Undo', onClick: noop, testId: 'action' }]}
		/>,
	);

describe('Flag action focus ring', () => {
	(['error', 'info', 'success'] as const).forEach((appearance) => {
		it(`uses the inverse focus ring on bold ${appearance} flags when ${GATE} is on`, () => {
			passGate(GATE);
			renderFlagActions(appearance);
			const action = screen.getByTestId('action');

			expect(getFocusRingColor(action, 'light')).toBe(INVERSE_RING);
			expect(getFocusRingColor(action, 'dark')).toBe(INVERSE_RING);
		});
	});

	it(`uses the bold ring in light mode and the inverse ring in dark mode on bold warning flags when ${GATE} is on`, async () => {
		passGate(GATE);
		const { container } = renderFlagActions('warning');
		const action = screen.getByTestId('action');

		expect(getFocusRingColor(action, 'light')).toBe(BOLD_RING);
		expect(getFocusRingColor(action, 'dark')).toBe(INVERSE_RING);
		await expect(container).toBeAccessible();
	});

	(['error', 'info', 'success', 'warning'] as const).forEach((appearance) => {
		it(`keeps the default focus ring on bold ${appearance} flags when ${GATE} is off`, () => {
			failGate(GATE);
			renderFlagActions(appearance);
			const action = screen.getByTestId('action');

			expect(getFocusRingColor(action, 'light')).toBeUndefined();
			expect(getFocusRingColor(action, 'dark')).toBeUndefined();
		});
	});
});
