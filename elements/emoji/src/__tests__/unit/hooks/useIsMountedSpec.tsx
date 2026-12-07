import { renderHook } from '@testing-library/react';

import { useIsMounted } from '../../../hooks/useIsMounted';

describe('useIsMounted', () => {
	it('should return false during the first render, before the component has mounted', () => {
		const renderedValues: boolean[] = [];

		renderHook(() => {
			const isMounted = useIsMounted();
			renderedValues.push(isMounted);
			return isMounted;
		});

		expect(renderedValues[0]).toBe(false);
	});

	it('should return true on renders that happen after mounting', () => {
		const { result, rerender } = renderHook(() => useIsMounted());

		rerender();

		expect(result.current).toBe(true);
	});

	it('should keep returning true across further re-renders', () => {
		const { result, rerender } = renderHook(() => useIsMounted());

		rerender();
		rerender();
		rerender();

		expect(result.current).toBe(true);
	});

	it('should return a boolean value', () => {
		const { result, rerender } = renderHook(() => useIsMounted());

		expect(typeof result.current).toBe('boolean');
		rerender();
		expect(typeof result.current).toBe('boolean');
	});

	it('should track the mounted state separately for each component using the hook', () => {
		const first = renderHook(() => useIsMounted());
		first.rerender();

		const second = renderHook(() => useIsMounted());

		expect(first.result.current).toBe(true);
		expect(second.result.current).toBe(false);
	});

	it('should start again from false when the component is mounted afresh after an unmount', () => {
		const first = renderHook(() => useIsMounted());
		first.rerender();
		expect(first.result.current).toBe(true);
		first.unmount();

		const remounted = renderHook(() => useIsMounted());

		expect(remounted.result.current).toBe(false);
		remounted.rerender();
		expect(remounted.result.current).toBe(true);
	});

	it('should unmount without errors', () => {
		const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
		const { rerender, unmount } = renderHook(() => useIsMounted());
		rerender();

		expect(() => unmount()).not.toThrow();
		expect(consoleError).not.toHaveBeenCalled();

		consoleError.mockRestore();
	});
});
