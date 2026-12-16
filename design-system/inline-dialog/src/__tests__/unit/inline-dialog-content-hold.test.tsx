import React from 'react';

import { act, render, screen } from '@testing-library/react';

import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import InlineDialog from '../../index';

/**
 * What `InlineDialog` shows during its exit. The legacy path has no exit: the content goes at once.
 * The top-layer path has an exit, and keeps the content from the last open render for it.
 */

// Runs the polyfill's task-queued `toggle` events, but not the exit.
function flushTasks() {
	act(() => {
		jest.advanceTimersByTime(1);
	});
}

describe.each([false, true])(
	'InlineDialog content during the exit (platform-dst-top-layer=%s)',
	(isTopLayer) => {
		const originalMatchMedia = window.matchMedia;
		const originalGetAnimations = Object.getOwnPropertyDescriptor(
			HTMLElement.prototype,
			'getAnimations',
		);
		let finishAnimation: () => void;

		beforeEach(() => {
			jest.useFakeTimers();
			if (isTopLayer) {
				passGate('platform-dst-top-layer');
			} else {
				failGate('platform-dst-top-layer');
			}
			window.matchMedia = () => ({ matches: false }) as MediaQueryList;
			const finished = new Promise<Animation>((resolve) => {
				finishAnimation = () => resolve({} as Animation);
			});
			const pendingAnimation = { finished } as Animation;
			Object.defineProperty(HTMLElement.prototype, 'getAnimations', {
				configurable: true,
				value: () => [pendingAnimation],
			});
		});

		afterEach(() => {
			jest.useRealTimers();
			window.matchMedia = originalMatchMedia;
			Object.defineProperty(
				HTMLElement.prototype,
				'getAnimations',
				// jsdom has no `getAnimations`. `undefined` is the same for the layers.
				originalGetAnimations ?? { configurable: true, value: undefined },
			);
		});

		it.each([
			{ name: 'an element', open: <div data-testid="content" />, closed: null },
			{ name: 'a function', open: () => <div data-testid="content" />, closed: () => null },
		])(
			'should keep content from $name when the consumer passes `null` with the close (top-layer only)',
			async ({ open, closed }) => {
				const { rerender } = render(
					<InlineDialog isOpen content={open}>
						<button type="button">trigger</button>
					</InlineDialog>,
				);
				flushTasks();
				rerender(
					<InlineDialog isOpen={false} content={closed}>
						<button type="button">trigger</button>
					</InlineDialog>,
				);
				flushTasks();
				expect(screen.queryAllByTestId('content')).toHaveLength(isTopLayer ? 1 : 0);

				await act(async () => {
					finishAnimation();
					jest.runAllTimers();
				});
				expect(screen.queryByTestId('content')).not.toBeInTheDocument();
			},
		);
	},
);
