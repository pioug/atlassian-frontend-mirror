import { renderHook } from '@testing-library/react';

import { usePrevious } from '../../../hooks/usePrevious';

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
