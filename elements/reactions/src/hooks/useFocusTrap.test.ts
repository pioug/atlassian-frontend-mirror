import { act, renderHook } from '@testing-library/react';

import { useFocusTrap } from './useFocusTrap';

jest.mock('focus-trap', () => ({
	__esModule: true,
	default: jest.fn(),
}));

const createFocusTrap: jest.Mock = jest.requireMock('focus-trap').default;

describe('useFocusTrap', () => {
	const focusTrap = {
		activate: jest.fn(),
		deactivate: jest.fn(),
		pause: jest.fn(),
		unpause: jest.fn(),
	};
	let requestFrame: jest.SpyInstance;
	let cancelFrame: jest.SpyInstance;

	beforeEach(() => {
		jest.clearAllMocks();
		createFocusTrap.mockReturnValue(focusTrap);
		requestFrame = jest.spyOn(window, 'requestAnimationFrame').mockReturnValue(42);
		cancelFrame = jest.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});
	});

	afterEach(() => {
		jest.restoreAllMocks();
	});

	it('does not create a focus trap without a target', () => {
		renderHook(() => useFocusTrap({ targetRef: null, initialFocusRef: null }));

		expect(createFocusTrap).not.toHaveBeenCalled();
		expect(requestFrame).not.toHaveBeenCalled();
		expect(cancelFrame).not.toHaveBeenCalled();
	});

	it('configures the requested initial focus and dismissal behavior', () => {
		const targetRef = document.createElement('div');
		const initialFocusRef = document.createElement('button');
		renderHook(() => useFocusTrap({ targetRef, initialFocusRef }));

		expect(createFocusTrap).toHaveBeenCalledWith(targetRef, {
			clickOutsideDeactivates: true,
			escapeDeactivates: true,
			initialFocus: initialFocusRef,
			fallbackFocus: targetRef,
			returnFocusOnDeactivate: false,
		});
	});

	it('uses the target as initial focus when no initial focus element exists', () => {
		const targetRef = document.createElement('div');
		renderHook(() => useFocusTrap({ targetRef, initialFocusRef: null }));

		expect(createFocusTrap).toHaveBeenCalledWith(
			targetRef,
			expect.objectContaining({ initialFocus: targetRef, fallbackFocus: targetRef }),
		);
	});

	it('activates the trap only on the next animation frame', () => {
		const targetRef = document.createElement('div');
		renderHook(() => useFocusTrap({ targetRef, initialFocusRef: null }));

		expect(focusTrap.activate).not.toHaveBeenCalled();
		act(() => requestFrame.mock.calls[0][0](0));

		expect(focusTrap.activate).toHaveBeenCalledTimes(1);
	});

	it('cancels pending activation and deactivates on unmount', () => {
		const targetRef = document.createElement('div');
		const { unmount } = renderHook(() => useFocusTrap({ targetRef, initialFocusRef: null }));

		unmount();

		expect(cancelFrame).toHaveBeenCalledWith(42);
		expect(focusTrap.activate).not.toHaveBeenCalled();
		expect(focusTrap.deactivate).toHaveBeenCalledTimes(1);
	});

	it('deactivates without cancelling a completed animation frame', () => {
		const targetRef = document.createElement('div');
		const { unmount } = renderHook(() => useFocusTrap({ targetRef, initialFocusRef: null }));
		act(() => requestFrame.mock.calls[0][0](0));

		unmount();

		expect(cancelFrame).not.toHaveBeenCalled();
		expect(focusTrap.deactivate).toHaveBeenCalledTimes(1);
	});

	it('replaces the trap when the target changes', () => {
		const targetRef = document.createElement('div');
		const nextTarget = document.createElement('div');
		const { rerender } = renderHook(
			({ target }) => useFocusTrap({ targetRef: target, initialFocusRef: null }),
			{ initialProps: { target: targetRef } },
		);

		rerender({ target: nextTarget });

		expect(cancelFrame).toHaveBeenCalledWith(42);
		expect(focusTrap.deactivate).toHaveBeenCalledTimes(1);
		expect(createFocusTrap).toHaveBeenCalledTimes(2);
		expect(createFocusTrap).toHaveBeenLastCalledWith(nextTarget, expect.any(Object));
	});

	it('replaces the trap when the initial focus element changes', () => {
		const targetRef = document.createElement('div');
		const initialFocusRef = document.createElement('button');
		const nextInitialFocusRef = document.createElement('button');
		const { rerender } = renderHook(
			({ initialFocus }) => useFocusTrap({ targetRef, initialFocusRef: initialFocus }),
			{ initialProps: { initialFocus: initialFocusRef } },
		);

		rerender({ initialFocus: nextInitialFocusRef });

		expect(focusTrap.deactivate).toHaveBeenCalledTimes(1);
		expect(createFocusTrap).toHaveBeenLastCalledWith(
			targetRef,
			expect.objectContaining({ initialFocus: nextInitialFocusRef }),
		);
	});

	it('preserves the trap while both element references are unchanged', () => {
		const targetRef = document.createElement('div');
		const initialFocusRef = document.createElement('button');
		const { rerender } = renderHook(() => useFocusTrap({ targetRef, initialFocusRef }));

		rerender();

		expect(createFocusTrap).toHaveBeenCalledTimes(1);
		expect(focusTrap.deactivate).not.toHaveBeenCalled();
	});
});
