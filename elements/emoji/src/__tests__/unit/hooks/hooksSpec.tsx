import { renderHook } from '@testing-library/react';
import { useInView as useInViewLib } from 'react-intersection-observer';

import { useInView } from '../../../hooks/useInView';
import { useIsMounted } from '../../../hooks/useIsMounted';
import { usePrevious } from '../../../hooks/usePrevious';
import browserSupport from '../../../util/browser-support';

jest.mock('react-intersection-observer', () => ({
	useInView: jest.fn(),
}));

jest.mock('../../../util/browser-support', () => ({
	__esModule: true,
	default: { mac: false, supportsIntersectionObserver: true },
}));

const useInViewLibMock = useInViewLib as jest.Mock;

describe('useInView', () => {
	const libRef = jest.fn();
	const libEntry = { isIntersecting: false };
	const libResult = [libRef, false, libEntry];

	beforeEach(() => {
		useInViewLibMock.mockReset();
		useInViewLibMock.mockReturnValue(libResult);
		browserSupport.supportsIntersectionObserver = true;
	});

	describe('when the browser supports IntersectionObserver', () => {
		it('should return the result of the react-intersection-observer hook', () => {
			const { result } = renderHook(() => useInView());

			expect(result.current).toBe(libResult);
		});

		it('should expose the ref, inView flag and entry from react-intersection-observer', () => {
			const { result } = renderHook(() => useInView());
			const [ref, inView, entry] = result.current;

			expect(ref).toBe(libRef);
			expect(inView).toBe(false);
			expect(entry).toBe(libEntry);
		});

		it('should pass the options on to react-intersection-observer', () => {
			const options = { triggerOnce: true, threshold: 0.5, rootMargin: '10px' };

			renderHook(() => useInView(options));

			expect(useInViewLibMock).toHaveBeenCalledWith(options);
		});

		it('should pass undefined options when called without arguments', () => {
			renderHook(() => useInView());

			expect(useInViewLibMock).toHaveBeenCalledWith(undefined);
		});

		it('should reflect a changed inView value on re-render', () => {
			const { result, rerender } = renderHook(() => useInView());
			expect(result.current[1]).toBe(false);

			useInViewLibMock.mockReturnValue([libRef, true, { isIntersecting: true }]);
			rerender();

			expect(result.current[0]).toBe(libRef);
			expect(result.current[1]).toBe(true);
		});
	});

	describe('when the browser does not support IntersectionObserver', () => {
		beforeEach(() => {
			browserSupport.supportsIntersectionObserver = false;
		});

		it('should return no ref and report the element as in view', () => {
			const { result } = renderHook(() => useInView());

			expect(result.current).toEqual([undefined, true]);
			expect(result.current).toHaveLength(2);
		});

		it('should ignore the result of react-intersection-observer', () => {
			useInViewLibMock.mockReturnValue([libRef, false, libEntry]);

			const { result } = renderHook(() => useInView({ triggerOnce: true }));

			expect(result.current[0]).toBeUndefined();
			expect(result.current[1]).toBe(true);
		});

		it('should keep reporting in view on re-render', () => {
			const { result, rerender } = renderHook(() => useInView());

			rerender();

			expect(result.current).toEqual([undefined, true]);
		});

		it('should still call the react-intersection-observer hook so the hook order stays stable', () => {
			const options = { threshold: 1 };

			renderHook(() => useInView(options));

			expect(useInViewLibMock).toHaveBeenCalledWith(options);
		});
	});

	it('should switch between results without errors when support changes between renders', () => {
		const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});
		const { result, rerender } = renderHook(() => useInView());
		expect(result.current).toBe(libResult);

		browserSupport.supportsIntersectionObserver = false;
		rerender();
		expect(result.current).toEqual([undefined, true]);

		browserSupport.supportsIntersectionObserver = true;
		rerender();
		expect(result.current).toBe(libResult);
		expect(consoleError).not.toHaveBeenCalled();

		consoleError.mockRestore();
	});
});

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

describe('usePrevious', () => {
	it('should return undefined on the first render', () => {
		const { result } = renderHook(({ value }) => usePrevious(value), {
			initialProps: { value: 'first' },
		});

		expect(result.current).toBeUndefined();
	});

	it('should return the value from the previous render after the value changes', () => {
		const { result, rerender } = renderHook(({ value }) => usePrevious(value), {
			initialProps: { value: 'first' },
		});

		rerender({ value: 'second' });
		expect(result.current).toBe('first');

		rerender({ value: 'third' });
		expect(result.current).toBe('second');
	});

	it('should return the current value when re-rendered without the value changing', () => {
		const { result, rerender } = renderHook(({ value }) => usePrevious(value), {
			initialProps: { value: 'same' },
		});

		rerender({ value: 'same' });

		expect(result.current).toBe('same');
	});

	it('should catch up to the latest value after re-rendering twice with it', () => {
		const { result, rerender } = renderHook(({ value }) => usePrevious(value), {
			initialProps: { value: 1 },
		});

		rerender({ value: 2 });
		expect(result.current).toBe(1);

		rerender({ value: 2 });
		expect(result.current).toBe(2);
	});

	it('should return the same object reference that was previously passed in', () => {
		const first = { categories: ['PEOPLE'] };
		const second = { categories: ['PEOPLE'] };
		const { result, rerender } = renderHook(({ value }) => usePrevious(value), {
			initialProps: { value: first },
		});

		rerender({ value: second });

		expect(result.current).toBe(first);
		expect(result.current).not.toBe(second);
	});

	it('should remember a previous null value', () => {
		const { result, rerender } = renderHook(
			({ value }: { value: string | null }) => usePrevious(value),
			{ initialProps: { value: null as string | null } },
		);

		rerender({ value: 'now set' });

		expect(result.current).toBeNull();
	});

	it('should remember a previous undefined value', () => {
		const { result, rerender } = renderHook(
			({ value }: { value: string | undefined }) => usePrevious(value),
			{ initialProps: { value: 'was set' as string | undefined } },
		);

		rerender({ value: undefined });
		expect(result.current).toBe('was set');

		rerender({ value: 'set again' });
		expect(result.current).toBeUndefined();
	});

	it.each([
		['zero', 0],
		['an empty string', ''],
		['false', false],
	])('should remember a previous falsy value of %s', (_label, falsyValue) => {
		const { result, rerender } = renderHook(({ value }: { value: unknown }) => usePrevious(value), {
			initialProps: { value: falsyValue as unknown },
		});

		rerender({ value: 'truthy' });

		expect(result.current).toBe(falsyValue);
	});

	it('should track previous values separately for each use of the hook', () => {
		const { result, rerender } = renderHook(
			({ a, b }) => ({ previousA: usePrevious(a), previousB: usePrevious(b) }),
			{ initialProps: { a: 'a1', b: 'b1' } },
		);

		rerender({ a: 'a2', b: 'b1' });

		expect(result.current).toEqual({ previousA: 'a1', previousB: 'b1' });
	});

	it('should start from undefined again when mounted afresh', () => {
		const first = renderHook(({ value }) => usePrevious(value), {
			initialProps: { value: 'first' },
		});
		first.rerender({ value: 'second' });
		first.unmount();

		const second = renderHook(({ value }) => usePrevious(value), {
			initialProps: { value: 'third' },
		});

		expect(second.result.current).toBeUndefined();
	});
});
