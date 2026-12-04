import React, { useRef } from 'react';

import { bind } from 'bind-event-listener';

import { screen } from '@atlassian/testing-library/screen';
import { render } from '@atlassian/testing-library/testing-library/react';

import { type TPhase } from '../../src/internal/use-animated-visibility';
import { useFocusWrap } from '../../src/internal/use-focus-wrap';

/**
 * Smoke tests for `useFocusWrap`. The wrap-forward / wrap-back Tab cycling
 * is covered in the Playwright suite where a real browser implements
 * `:focus` correctly.
 */
function FocusWrapHarness({
	children,
	phase = 'open',
}: {
	children: React.ReactNode;
	phase?: TPhase;
}) {
	const ref = useRef<HTMLDivElement>(null);
	// `useFocusWrap` only attaches its listener when the role requires
	// wrapping (`dialog` is the canonical case) AND `phase !== 'closed'`.
	useFocusWrap({
		elementRef: ref,
		role: 'dialog',
		phase,
	});

	return (
		<div>
			<button type="button" data-testid="outside-before">
				outside before
			</button>
			<div ref={ref} data-testid="container">
				{children}
			</div>
			<button type="button" data-testid="outside-after">
				outside after
			</button>
		</div>
	);
}

describe('useFocusWrap', () => {
	it('should be accessible', async () => {
		const { container } = render(
			<FocusWrapHarness>
				<button type="button">inner</button>
			</FocusWrapHarness>,
		);
		await expect(container).toBeAccessible();
	});

	it('does NOT intercept non-Tab keys', () => {
		render(
			<FocusWrapHarness>
				<button type="button" data-testid="inner-a">
					A
				</button>
			</FocusWrapHarness>,
		);

		const event = new KeyboardEvent('keydown', {
			key: 'Enter',
			bubbles: true,
			cancelable: true,
		});
		screen.getByTestId('container').dispatchEvent(event);

		expect(event.defaultPrevented).toBe(false);
	});

	it('does NOT attach the Tab listener when phase is closed', () => {
		render(
			<FocusWrapHarness phase="closed">
				<button type="button" data-testid="inner-a">
					A
				</button>
			</FocusWrapHarness>,
		);

		const event = new KeyboardEvent('keydown', {
			key: 'Tab',
			bubbles: true,
			cancelable: true,
		});
		screen.getByTestId('container').dispatchEvent(event);

		// No listener bound, so `preventDefault` is never called.
		expect(event.defaultPrevented).toBe(false);
	});

	it('attaches the Tab listener during exiting phase (regression guard)', () => {
		// WCAG 2.4.3 regression: during animated exit, `isOpen` flips to
		// `false` while the dialog host is still mounted. Tab must still be
		// trapped. `phase === 'exiting'` represents this window.
		render(
			<FocusWrapHarness phase="exiting">
				<button type="button" data-testid="inner-a">
					A
				</button>
			</FocusWrapHarness>,
		);

		const event = new KeyboardEvent('keydown', {
			key: 'Tab',
			bubbles: true,
			cancelable: true,
		});
		screen.getByTestId('container').dispatchEvent(event);

		// Listener IS bound during exiting, so the Tab keydown is intercepted.
		expect(event.defaultPrevented).toBe(true);
	});

	it('does not move focus for a Tab that an earlier listener cancelled', () => {
		render(
			<FocusWrapHarness>
				<button type="button" data-testid="inner-a">
					A
				</button>
				<button type="button" data-testid="inner-b">
					B
				</button>
			</FocusWrapHarness>,
		);
		const innerA = screen.getByTestId('inner-a');
		const innerB = screen.getByTestId('inner-b');
		innerA.focus();

		// A focus trap inside the container: it cancels the Tab and moves focus itself, as
		// `focus-trap` does from a `document` capture listener.
		const unbind = bind(document, {
			type: 'keydown',
			listener(event: KeyboardEvent) {
				if (event.key !== 'Tab') {
					return;
				}
				event.preventDefault();
				innerB.focus();
			},
			options: { capture: true },
		});

		try {
			innerA.dispatchEvent(
				new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true }),
			);
		} finally {
			unbind();
		}

		// Without the `defaultPrevented` check, the wrap moves focus on from B and wraps to A.
		expect(innerB).toHaveFocus();
	});
});
