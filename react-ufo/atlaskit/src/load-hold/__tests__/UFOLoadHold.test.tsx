import React from 'react';

import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import { screen } from '@atlassian/testing-library/screen';
import { act, render } from '@atlassian/testing-library/testing-library/react';

import UFOInteractionContext, { type UFOInteractionContextType } from '../../interaction-context';
import UFOInteractionIDContext from '../../interaction-id-context';
import DefaultInteractionID from '../../interaction-id-context/defaultInteractionId';
import Placeholder from '../../placeholder';
import Suspense from '../../suspense';
import UFOLoadHold from '../UFOLoadHold';

// Mock functions to track calls
const mockHold = jest.fn();
const mockTracePress = jest.fn();

// Create a proper mock context that satisfies the UFOInteractionContextType interface
const createMockContext = (
	overrides: Partial<UFOInteractionContextType> = {},
): UFOInteractionContextType => ({
	hold: mockHold,
	tracePress: mockTracePress,
	labelStack: [],
	segmentIdMap: new Map(),
	addMark: jest.fn(),
	addCustomData: jest.fn(),
	addCustomTimings: jest.fn(),
	addApdex: jest.fn(),
	...overrides,
});

describe('UFOLoadHold', () => {
	beforeEach(() => {
		jest.clearAllMocks();
		// Reset the default interaction ID
		DefaultInteractionID.current = null;
	});

	describe('basic functionality', () => {
		it('should capture and report a11y violations', async () => {
			const mockContext = createMockContext();
			const { container } = render(
				<UFOInteractionIDContext.Provider value={DefaultInteractionID}>
					<UFOInteractionContext.Provider value={mockContext}>
						<UFOLoadHold name="test-hold" />
					</UFOInteractionContext.Provider>
				</UFOInteractionIDContext.Provider>,
			);

			await expect(container).toBeAccessible();
		});

		it('should call hold when component mounts with context', () => {
			const mockContext = createMockContext();

			render(
				<UFOInteractionIDContext.Provider value={DefaultInteractionID}>
					<UFOInteractionContext.Provider value={mockContext}>
						<UFOLoadHold name="test-hold" />
					</UFOInteractionContext.Provider>
				</UFOInteractionIDContext.Provider>,
			);

			expect(mockHold).toHaveBeenCalledWith('test-hold');
			expect(mockHold).toHaveBeenCalledTimes(1);
		});

		it('should not call hold when context is null', () => {
			render(
				<UFOInteractionIDContext.Provider value={DefaultInteractionID}>
					<UFOInteractionContext.Provider value={null}>
						<UFOLoadHold name="test-hold" />
					</UFOInteractionContext.Provider>
				</UFOInteractionIDContext.Provider>,
			);

			expect(mockHold).not.toHaveBeenCalled();
		});

		it('should not call hold when hold prop is false', () => {
			const mockContext = createMockContext();

			render(
				<UFOInteractionIDContext.Provider value={DefaultInteractionID}>
					<UFOInteractionContext.Provider value={mockContext}>
						<UFOLoadHold name="test-hold" hold={false} />
					</UFOInteractionContext.Provider>
				</UFOInteractionIDContext.Provider>,
			);

			expect(mockHold).not.toHaveBeenCalled();
		});

		it('should call hold with default name when name is not provided', () => {
			const mockContext = createMockContext();

			render(
				<UFOInteractionIDContext.Provider value={DefaultInteractionID}>
					<UFOInteractionContext.Provider value={mockContext}>
						<UFOLoadHold name="" />
					</UFOInteractionContext.Provider>
				</UFOInteractionIDContext.Provider>,
			);

			expect(mockHold).toHaveBeenCalledWith('');
		});
	});

	it('keeps the original hold when classification props change with the gate off', () => {
		failGate('platform_ufo_loading_state_tst');
		const release = jest.fn();
		const context = createMockContext({ hold: jest.fn(() => release) });
		const tree = (type: 'network' | 'bundle', isVisualHold: boolean) => (
			<UFOInteractionContext.Provider value={context}>
				<UFOLoadHold name="results" type={type} isVisualHold={isVisualHold} />
			</UFOInteractionContext.Provider>
		);
		const { rerender, unmount } = render(tree('network', true));
		rerender(tree('bundle', false));
		expect(context.hold).toHaveBeenCalledTimes(1);
		expect(context.hold).toHaveBeenCalledWith('results');
		expect(release).not.toHaveBeenCalled();
		unmount();
		expect(release).toHaveBeenCalledTimes(1);
	});

	it('re-registers a classified hold only when its type changes', () => {
		passGate('platform_ufo_loading_state_tst');
		const release = jest.fn();
		mockHold.mockReturnValue(release);
		const context = createMockContext();
		const tree = (type: 'network' | 'bundle') => (
			<UFOInteractionContext.Provider value={context}>
				<UFOLoadHold name="results" type={type} />
			</UFOInteractionContext.Provider>
		);
		const { rerender, unmount } = render(tree('network'));
		expect(mockHold).toHaveBeenCalledWith('results', { type: 'network' });
		rerender(tree('network'));
		expect(mockHold).toHaveBeenCalledTimes(1);
		expect(release).not.toHaveBeenCalled();
		rerender(tree('bundle'));
		expect(release).toHaveBeenCalledTimes(1);
		expect(mockHold).toHaveBeenLastCalledWith('results', { type: 'bundle' });
		unmount();
		expect(release).toHaveBeenCalledTimes(2);
		mockHold.mockReset();
	});

	it.each([false, true])(
		'keeps the initial visual classification (%s) until release',
		(initial) => {
			passGate('platform_ufo_loading_state_tst');
			const release = jest.fn();
			const context = createMockContext({ hold: jest.fn(() => release) });
			const tree = (hold: boolean, isVisualHold: boolean) => (
				<UFOInteractionContext.Provider value={context}>
					<UFOLoadHold name="results" hold={hold} isVisualHold={isVisualHold} />
				</UFOInteractionContext.Provider>
			);

			const { rerender, unmount } = render(tree(true, initial));
			rerender(tree(true, !initial));
			expect(context.hold).toHaveBeenCalledTimes(1);
			expect(context.hold).toHaveBeenLastCalledWith(
				'results',
				expect.objectContaining({ isVisualHold: initial }),
			);
			expect(release).not.toHaveBeenCalled();

			rerender(tree(false, !initial));
			expect(release).toHaveBeenCalledTimes(1);
			rerender(tree(true, !initial));
			expect(context.hold).toHaveBeenCalledTimes(2);
			expect(context.hold).toHaveBeenLastCalledWith(
				'results',
				expect.objectContaining({ isVisualHold: !initial }),
			);
			unmount();
			expect(release).toHaveBeenCalledTimes(2);
		},
	);

	describe('deprecated experimental mode', () => {
		it('should ignore the experimental prop and call regular hold', () => {
			const mockContext = createMockContext();

			render(
				<UFOInteractionIDContext.Provider value={DefaultInteractionID}>
					<UFOInteractionContext.Provider value={mockContext}>
						<UFOLoadHold name="experimental-hold" experimental={true} />
					</UFOInteractionContext.Provider>
				</UFOInteractionIDContext.Provider>,
			);

			expect(mockHold).toHaveBeenCalledWith('experimental-hold');
		});
	});

	describe('children rendering', () => {
		it('should render children when provided', () => {
			const mockContext = createMockContext();

			render(
				<UFOInteractionIDContext.Provider value={DefaultInteractionID}>
					<UFOInteractionContext.Provider value={mockContext}>
						<UFOLoadHold name="test-hold">
							<div>Loading content</div>
						</UFOLoadHold>
					</UFOInteractionContext.Provider>
				</UFOInteractionIDContext.Provider>,
			);

			expect(screen.getByText('Loading content')).toBeInTheDocument();
		});

		it('should render multiple children', () => {
			const mockContext = createMockContext();

			render(
				<UFOInteractionIDContext.Provider value={DefaultInteractionID}>
					<UFOInteractionContext.Provider value={mockContext}>
						<UFOLoadHold name="test-hold">
							<div>First child</div>
							<div>Second child</div>
						</UFOLoadHold>
					</UFOInteractionContext.Provider>
				</UFOInteractionIDContext.Provider>,
			);

			expect(screen.getByText('First child')).toBeInTheDocument();
			expect(screen.getByText('Second child')).toBeInTheDocument();
		});

		it('should render null when no children are provided', () => {
			const mockContext = createMockContext();

			const { container } = render(
				<UFOInteractionIDContext.Provider value={DefaultInteractionID}>
					<UFOInteractionContext.Provider value={mockContext}>
						<UFOLoadHold name="test-hold" />
					</UFOInteractionContext.Provider>
				</UFOInteractionIDContext.Provider>,
			);

			expect(container.firstChild).toBeNull();
		});
	});

	describe('interaction ID tracking', () => {
		it('should call hold again when interaction ID changes', () => {
			const mockContext = createMockContext();

			const { rerender } = render(
				<UFOInteractionIDContext.Provider value={DefaultInteractionID}>
					<UFOInteractionContext.Provider value={mockContext}>
						<UFOLoadHold name="test-hold" />
					</UFOInteractionContext.Provider>
				</UFOInteractionIDContext.Provider>,
			);

			// Should be called once initially
			expect(mockHold).toHaveBeenCalledTimes(1);
			expect(mockHold).toHaveBeenCalledWith('test-hold');

			// Clear the mock to test the next change
			mockHold.mockClear();

			// Simulate an interaction starting by setting the interaction ID
			act(() => {
				DefaultInteractionID.current = 'interaction-1';
			});

			// The subscription system should trigger a re-render
			rerender(
				<UFOInteractionIDContext.Provider value={DefaultInteractionID}>
					<UFOInteractionContext.Provider value={mockContext}>
						<UFOLoadHold name="test-hold" />
					</UFOInteractionContext.Provider>
				</UFOInteractionIDContext.Provider>,
			);

			// Should be called again due to interaction ID change
			expect(mockHold).toHaveBeenCalledTimes(1);
			expect(mockHold).toHaveBeenCalledWith('test-hold');
		});

		it('should automatically react to interaction ID changes via subscription', () => {
			let holdCallCount = 0;
			const trackingMockHold = jest.fn(() => {
				holdCallCount++;
			});
			const trackingMockContext = createMockContext({ hold: trackingMockHold });

			render(
				<UFOInteractionIDContext.Provider value={DefaultInteractionID}>
					<UFOInteractionContext.Provider value={trackingMockContext}>
						<UFOLoadHold name="subscription-test" />
					</UFOInteractionContext.Provider>
				</UFOInteractionIDContext.Provider>,
			);

			// Should be called once initially
			expect(holdCallCount).toBe(1);

			// Set interaction ID - this should trigger the subscription
			act(() => {
				DefaultInteractionID.current = 'subscription-test-1';
			});

			// The subscription should have triggered a state update and re-render
			expect(holdCallCount).toBe(2);

			// Change interaction ID again
			act(() => {
				DefaultInteractionID.current = 'subscription-test-2';
			});

			// Should trigger again
			expect(holdCallCount).toBe(3);
		});

		it('should handle rapid interaction ID changes', () => {
			let holdCallCount = 0;
			const trackingMockHold = jest.fn(() => {
				holdCallCount++;
			});
			const trackingMockContext = createMockContext({ hold: trackingMockHold });

			render(
				<UFOInteractionIDContext.Provider value={DefaultInteractionID}>
					<UFOInteractionContext.Provider value={trackingMockContext}>
						<UFOLoadHold name="rapid-test" />
					</UFOInteractionContext.Provider>
				</UFOInteractionIDContext.Provider>,
			);

			// Initial call
			expect(holdCallCount).toBe(1);

			// Rapid changes
			act(() => {
				DefaultInteractionID.current = 'rapid-1';
				DefaultInteractionID.current = 'rapid-2';
				DefaultInteractionID.current = 'rapid-3';
			});

			// Should handle all changes (final count depends on React batching)
			expect(holdCallCount).toBeGreaterThan(1);
		});
	});

	describe('cleanup and lifecycle', () => {
		it('should handle component unmounting gracefully', () => {
			const mockContext = createMockContext();

			const { unmount } = render(
				<UFOInteractionIDContext.Provider value={DefaultInteractionID}>
					<UFOInteractionContext.Provider value={mockContext}>
						<UFOLoadHold name="cleanup-test" />
					</UFOInteractionContext.Provider>
				</UFOInteractionIDContext.Provider>,
			);

			expect(mockHold).toHaveBeenCalledWith('cleanup-test');

			// Should not throw when unmounting
			expect(() => unmount()).not.toThrow();
		});

		it('should handle context changes', () => {
			const mockContext1 = createMockContext();
			const mockContext2 = createMockContext();

			const { rerender } = render(
				<UFOInteractionIDContext.Provider value={DefaultInteractionID}>
					<UFOInteractionContext.Provider value={mockContext1}>
						<UFOLoadHold name="context-change-test" />
					</UFOInteractionContext.Provider>
				</UFOInteractionIDContext.Provider>,
			);

			expect(mockContext1.hold).toHaveBeenCalledWith('context-change-test');

			// Change context
			rerender(
				<UFOInteractionIDContext.Provider value={DefaultInteractionID}>
					<UFOInteractionContext.Provider value={mockContext2}>
						<UFOLoadHold name="context-change-test" />
					</UFOInteractionContext.Provider>
				</UFOInteractionIDContext.Provider>,
			);

			expect(mockContext2.hold).toHaveBeenCalledWith('context-change-test');
		});

		it('should handle prop changes', () => {
			const mockContext = createMockContext();

			const { rerender } = render(
				<UFOInteractionIDContext.Provider value={DefaultInteractionID}>
					<UFOInteractionContext.Provider value={mockContext}>
						<UFOLoadHold name="prop-change-test" hold={true} />
					</UFOInteractionContext.Provider>
				</UFOInteractionIDContext.Provider>,
			);

			expect(mockHold).toHaveBeenCalledWith('prop-change-test');
			mockHold.mockClear();

			// Change hold prop to false
			rerender(
				<UFOInteractionIDContext.Provider value={DefaultInteractionID}>
					<UFOInteractionContext.Provider value={mockContext}>
						<UFOLoadHold name="prop-change-test" hold={false} />
					</UFOInteractionContext.Provider>
				</UFOInteractionIDContext.Provider>,
			);

			// Should not be called when hold is false
			expect(mockHold).not.toHaveBeenCalled();

			// Change hold prop back to true
			rerender(
				<UFOInteractionIDContext.Provider value={DefaultInteractionID}>
					<UFOInteractionContext.Provider value={mockContext}>
						<UFOLoadHold name="prop-change-test" hold={true} />
					</UFOInteractionContext.Provider>
				</UFOInteractionIDContext.Provider>,
			);

			// Should be called again when hold is true
			expect(mockHold).toHaveBeenCalledWith('prop-change-test');
		});
	});

	describe('edge cases', () => {
		it('should handle undefined interaction context gracefully', () => {
			render(
				<UFOInteractionIDContext.Provider value={DefaultInteractionID}>
					<UFOLoadHold name="undefined-context-test" />
				</UFOInteractionIDContext.Provider>,
			);

			// Should not throw and should not call hold
			expect(mockHold).not.toHaveBeenCalled();
		});

		it('should handle special characters in name', () => {
			const mockContext = createMockContext();
			const specialName = 'test-hold-with-special-chars-!@#$%^&*()';

			render(
				<UFOInteractionIDContext.Provider value={DefaultInteractionID}>
					<UFOInteractionContext.Provider value={mockContext}>
						<UFOLoadHold name={specialName} />
					</UFOInteractionContext.Provider>
				</UFOInteractionIDContext.Provider>,
			);

			expect(mockHold).toHaveBeenCalledWith(specialName);
		});

		it('should handle very long names', () => {
			const mockContext = createMockContext();
			const longName = 'a'.repeat(1000);

			render(
				<UFOInteractionIDContext.Provider value={DefaultInteractionID}>
					<UFOInteractionContext.Provider value={mockContext}>
						<UFOLoadHold name={longName} />
					</UFOInteractionContext.Provider>
				</UFOInteractionIDContext.Provider>,
			);

			expect(mockHold).toHaveBeenCalledWith(longName);
		});

		it('should handle null interaction ID context', () => {
			const mockContext = createMockContext();

			render(
				<UFOInteractionIDContext.Provider value={null as any}>
					<UFOInteractionContext.Provider value={mockContext}>
						<UFOLoadHold name="null-id-context-test" />
					</UFOInteractionContext.Provider>
				</UFOInteractionIDContext.Provider>,
			);

			// Should still call hold (the interaction ID context being null doesn't prevent holds)
			expect(mockHold).toHaveBeenCalledWith('null-id-context-test');
		});
	});
});

describe.each(['Placeholder', 'Suspense'] as const)('%s fallback holds', (boundary) => {
	const Pending = React.lazy(() => new Promise<{ default: React.ComponentType }>(() => {}));
	const EmptyComponent = () => null;

	it.each([
		[undefined, false],
		[null, false],
		[false, false],
		['', false],
		[<></>, false],
		[[null, false], false],
		['Loading…', true],
		[0, true],
		[<span>Loading…</span>, true],
		[<EmptyComponent />, true],
	] as const)('classifies fallback %# at registration', (fallback, expected) => {
		passGate('platform_ufo_loading_state_tst');
		const context = createMockContext({ hold: jest.fn() });
		render(
			<UFOInteractionContext.Provider value={context}>
				{boundary === 'Placeholder' ? (
					<Placeholder name="panel" fallback={fallback}>
						<Pending />
					</Placeholder>
				) : (
					<Suspense interactionName="panel" fallback={fallback}>
						<Pending />
					</Suspense>
				)}
			</UFOInteractionContext.Provider>,
		);
		expect(context.hold).toHaveBeenCalledWith(
			'panel',
			expect.objectContaining({ isVisualHold: expected }),
		);
	});
});
