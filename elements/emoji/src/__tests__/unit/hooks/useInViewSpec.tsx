import { renderHook } from '@testing-library/react';
import { useInView as useInViewLib } from 'react-intersection-observer';

import { useInView } from '../../../hooks/useInView';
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
