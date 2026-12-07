import { act, renderHook } from '@testing-library/react';

import { skipAutoA11yFile } from '@atlassian/a11y-jest-testing/skip-file-decorator';

import { useDelayedState } from './useDelayedState';

jest.useFakeTimers();

// This file exposes one or more accessibility violations. Testing is currently skipped but violations need to
// be fixed in a timely manner or result in escalation. Once all violations have been fixed, you can remove
// the next line and associated import. For more information, see go/afm-a11y-tooling:jest
skipAutoA11yFile();

describe('useDelayedState', () => {
	it('should initialize with the provided initial state', () => {
		const initialState = 'initial';
		const { result } = renderHook(() => useDelayedState(initialState, 1000));

		expect(result.current[0]).toBe(initialState);
	});

	it('should update state immediately when immediate is true', () => {
		const { result } = renderHook(() => useDelayedState('initial', 1000));

		act(() => {
			result.current[1]('new value', true);
		});

		expect(result.current[0]).toBe('new value');
	});

	it('should update state immediately when delay is 0', () => {
		const { result } = renderHook(() => useDelayedState('initial', 0));

		act(() => {
			result.current[1]('new value', false);
		});

		expect(result.current[0]).toBe('new value');
	});

	it('should update state after delay when immediate is false', () => {
		const { result } = renderHook(() => useDelayedState('initial', 1000));

		act(() => {
			result.current[1]('new value');
		});

		// State should not change immediately
		expect(result.current[0]).toBe('initial');

		// Fast-forward time
		act(() => {
			jest.advanceTimersByTime(1000);
		});

		// State should update after delay
		expect(result.current[0]).toBe('new value');
	});

	it('should clear previous timeout when scheduling a new update', () => {
		const { result } = renderHook(() => useDelayedState('initial', 1000));

		act(() => {
			result.current[1]('first update');
		});

		// Schedule another update before the first one completes
		act(() => {
			result.current[1]('second update');
		});

		// Fast-forward time
		act(() => {
			jest.advanceTimersByTime(1000);
		});

		// Should only have the second update
		expect(result.current[0]).toBe('second update');
	});

	it('should clear timeout on unmount', () => {
		const { result, unmount } = renderHook(() => useDelayedState('initial', 1000));

		act(() => {
			result.current[1]('new value');
		});

		// Spy on clearTimeout
		const clearTimeoutSpy = jest.spyOn(window, 'clearTimeout');

		// Unmount the component
		unmount();

		// Verify clearTimeout was called
		expect(clearTimeoutSpy).toHaveBeenCalled();
	});

	it('restarts the full delay when a pending update is replaced', () => {
		const { result } = renderHook(() => useDelayedState('initial', 1000));
		act(() => result.current[1]('first'));
		act(() => jest.advanceTimersByTime(500));
		act(() => result.current[1]('second'));

		act(() => jest.advanceTimersByTime(500));
		expect(result.current[0]).toBe('initial');
		act(() => jest.advanceTimersByTime(499));
		expect(result.current[0]).toBe('initial');
		act(() => jest.advanceTimersByTime(1));
		expect(result.current[0]).toBe('second');
	});

	it('cancels a pending delayed value when an immediate value is set', () => {
		const { result } = renderHook(() => useDelayedState('initial', 1000));
		act(() => result.current[1]('delayed'));
		act(() => result.current[1]('immediate', true));

		expect(result.current[0]).toBe('immediate');
		act(() => jest.advanceTimersByTime(1000));
		expect(result.current[0]).toBe('immediate');
	});

	it('cancels a pending value when the delay becomes zero and a new value is set', () => {
		const { result, rerender } = renderHook(({ delay }) => useDelayedState('initial', delay), {
			initialProps: { delay: 1000 },
		});
		act(() => result.current[1]('delayed'));

		rerender({ delay: 0 });
		act(() => result.current[1]('immediate'));
		expect(result.current[0]).toBe('immediate');
		act(() => jest.advanceTimersByTime(1000));
		expect(result.current[0]).toBe('immediate');
	});

	it('uses the latest delay for future updates', () => {
		const { result, rerender } = renderHook(({ delay }) => useDelayedState('initial', delay), {
			initialProps: { delay: 1000 },
		});

		rerender({ delay: 100 });
		act(() => result.current[1]('updated'));
		act(() => jest.advanceTimersByTime(99));
		expect(result.current[0]).toBe('initial');
		act(() => jest.advanceTimersByTime(1));
		expect(result.current[0]).toBe('updated');
	});

	it('preserves the updater across state changes with the same delay', () => {
		const { result, rerender } = renderHook(() => useDelayedState('initial', 1000));
		const update = result.current[1];

		act(() => update('updated', true));
		rerender();

		expect(result.current[0]).toBe('updated');
		expect(result.current[1]).toBe(update);
	});
});
