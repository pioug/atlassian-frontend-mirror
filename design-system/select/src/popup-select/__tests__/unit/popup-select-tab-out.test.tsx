import React from 'react';

import { skipA11yAudit } from '@af/accessibility-testing/skip-a11y-audit';
import { passGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import { screen } from '@atlassian/testing-library/screen';
import { act, render } from '@atlassian/testing-library/testing-library/react';
import { userEvent } from '@atlassian/testing-library/user-event';

import { type OptionsType } from '../../../types';
import { PopupSelect } from '../../popup-select';

/**
 * Smoke test, top layer only. By default Tab closes an uncontrolled popup and focus moves on from the
 * trigger: the popup then has no role, so no focus wrap takes the Tab. When Tab stays in the popup,
 * it is a named `role="dialog"` layer.
 *
 * Shift+Tab is not tested here: the browser moves focus on from the trigger, and `user-event` does
 * not do that as a browser does (it starts from the event target, which is in the closed popup). The
 * browser test is `__tests__/playwright/ff-testing/platform-dst-top-layer/tab-out.spec.tsx`.
 */

const OPTIONS: OptionsType = [
	{ label: 'Adelaide', value: 'adelaide' },
	{ label: 'Brisbane', value: 'brisbane' },
];

const user = userEvent.setup();

/**
 * Lets the queued `toggle` events and focus returns run.
 */
async function flushTasks() {
	await act(async () => {
		await new Promise((resolve) => setTimeout(resolve, 20));
	});
}

function TabOutPopupSelect({ shouldCloseMenuOnTab }: { shouldCloseMenuOnTab?: boolean }) {
	return (
		<>
			<button type="button">Before</button>
			<PopupSelect
				options={OPTIONS}
				label="Cities"
				testId="popup"
				shouldCloseMenuOnTab={shouldCloseMenuOnTab}
				target={({ isOpen: _isOpen, ...triggerProps }) => (
					<button type="button" {...triggerProps}>
						Choose
					</button>
				)}
			/>
			<button type="button">After</button>
		</>
	);
}

async function open() {
	await user.click(screen.getByRole('button', { name: 'Choose' }));
	expect(await screen.findByText('Brisbane')).toBeInTheDocument();
	await flushTasks();
}

describe('PopupSelect top-layer: Tab out', () => {
	beforeEach(() => {
		skipA11yAudit();
		passGate('platform-dst-top-layer');
	});

	it('should close on Tab and focus the control after the trigger', async () => {
		render(<TabOutPopupSelect />);
		await open();

		await user.keyboard('{Tab}');
		await flushTasks();

		expect(screen.queryByText('Brisbane')).not.toBeInTheDocument();
		expect(screen.getByRole('button', { name: 'After' })).toHaveFocus();
	});

	it('should have no role when Tab closes the popup', async () => {
		render(<TabOutPopupSelect />);
		await open();

		expect(screen.getByTestId('popup--content')).not.toHaveAttribute('role');
		expect(screen.getByTestId('popup--content')).not.toHaveAttribute('aria-label');
	});

	it('should leave focus on content that takes focus itself when the popup opens', async () => {
		render(
			<PopupSelect
				options={OPTIONS}
				label="Cities"
				footer={
					// eslint-disable-next-line jsx-a11y/no-autofocus -- the case under test
					<button type="button" autoFocus>
						Footer action
					</button>
				}
				target={({ isOpen: _isOpen, ...triggerProps }) => (
					<button type="button" {...triggerProps}>
						Choose
					</button>
				)}
			/>,
		);
		await open();

		expect(screen.getByRole('button', { name: 'Footer action' })).toHaveFocus();
	});

	it('should be a named dialog when Tab stays in the popup', async () => {
		render(<TabOutPopupSelect shouldCloseMenuOnTab={false} />);
		await open();

		expect(screen.getByTestId('popup--content')).toHaveAttribute('role', 'dialog');
		expect(screen.getByTestId('popup--content')).toHaveAttribute('aria-label', 'Cities');
	});

	it('should be a named dialog when `isOpen` is controlled', async () => {
		render(
			<PopupSelect
				options={OPTIONS}
				label="Cities"
				testId="popup"
				isOpen
				target={({ isOpen: _isOpen, ...triggerProps }) => (
					<button type="button" {...triggerProps}>
						Choose
					</button>
				)}
			/>,
		);
		expect(await screen.findByText('Brisbane')).toBeInTheDocument();
		await flushTasks();

		expect(screen.getByTestId('popup--content')).toHaveAttribute('role', 'dialog');
		expect(screen.getByTestId('popup--content')).toHaveAttribute('aria-label', 'Cities');
	});
});
