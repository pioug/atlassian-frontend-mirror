import { Gateway } from '../../../../api/internal/Gateway';

describe('Gateway', () => {
	beforeEach(() => {
		jest.useFakeTimers();
	});

	afterEach(() => {
		jest.clearAllTimers();
		jest.useRealTimers();
	});

	describe('constructor', () => {
		it.each([0, -1, 0.5, -Infinity])(
			'should throw a RangeError when maximumPermitted is %p',
			(maximumPermitted) => {
				expect(() => new Gateway(maximumPermitted)).toThrow(RangeError);
				expect(() => new Gateway(maximumPermitted)).toThrow(
					'The maximumPermitted parameter must be 1 or more.',
				);
			},
		);

		it.each([1, 2, 100])('should accept a maximumPermitted of %p', (maximumPermitted) => {
			expect(() => new Gateway(maximumPermitted)).not.toThrow();
		});
	});

	describe('submit', () => {
		it('should accept work but not run it synchronously', () => {
			const gateway = new Gateway(1);
			const work = jest.fn();

			expect(gateway.submit(work)).toBe(true);
			expect(work).not.toHaveBeenCalled();
		});

		it('should run accepted work exactly once, asynchronously', () => {
			const gateway = new Gateway(1);
			const work = jest.fn();

			gateway.submit(work);
			jest.runOnlyPendingTimers();

			expect(work).toHaveBeenCalledTimes(1);

			jest.runAllTimers();

			expect(work).toHaveBeenCalledTimes(1);
		});

		it('should accept work up to the maximum permitted and reject anything beyond it', () => {
			const gateway = new Gateway(3);

			expect(gateway.submit(jest.fn())).toBe(true);
			expect(gateway.submit(jest.fn())).toBe(true);
			expect(gateway.submit(jest.fn())).toBe(true);
			expect(gateway.submit(jest.fn())).toBe(false);
			expect(gateway.submit(jest.fn())).toBe(false);
		});

		it('should never run work that was rejected', () => {
			const gateway = new Gateway(1);
			const accepted = jest.fn();
			const rejected = jest.fn();

			gateway.submit(accepted);
			expect(gateway.submit(rejected)).toBe(false);
			jest.runAllTimers();

			expect(accepted).toHaveBeenCalledTimes(1);
			expect(rejected).not.toHaveBeenCalled();
		});

		it('should run all accepted work in the order it was submitted', () => {
			const gateway = new Gateway(3);
			const calls: number[] = [];

			gateway.submit(() => calls.push(1));
			gateway.submit(() => calls.push(2));
			gateway.submit(() => calls.push(3));
			jest.runAllTimers();

			expect(calls).toEqual([1, 2, 3]);
		});

		it('should accept the full capacity of work again once in-flight work completes', () => {
			const gateway = new Gateway(2);

			gateway.submit(jest.fn());
			gateway.submit(jest.fn());
			expect(gateway.submit(jest.fn())).toBe(false);

			jest.runOnlyPendingTimers();

			expect(gateway.submit(jest.fn())).toBe(true);
			expect(gateway.submit(jest.fn())).toBe(true);
			expect(gateway.submit(jest.fn())).toBe(false);
		});

		it('should still count work as in flight while it is running', () => {
			const gateway = new Gateway(1);
			const nested = jest.fn();
			let nestedAccepted: boolean | undefined;

			gateway.submit(() => {
				nestedAccepted = gateway.submit(nested);
			});
			jest.runAllTimers();

			expect(nestedAccepted).toBe(false);
			expect(nested).not.toHaveBeenCalled();
			expect(gateway.submit(jest.fn())).toBe(true);
		});

		it('should release the slot when the work throws', () => {
			const gateway = new Gateway(1);
			const error = new Error('work failed');

			expect(
				gateway.submit(() => {
					throw error;
				}),
			).toBe(true);
			expect(gateway.submit(jest.fn())).toBe(false);

			expect(() => jest.runOnlyPendingTimers()).toThrow(error);

			const next = jest.fn();
			expect(gateway.submit(next)).toBe(true);
			jest.runOnlyPendingTimers();
			expect(next).toHaveBeenCalledTimes(1);
		});

		it('should not wait for a promise returned by the work before releasing the slot', () => {
			const gateway = new Gateway(1);

			gateway.submit((() => new Promise<void>(() => {})) as () => void);
			jest.runOnlyPendingTimers();

			expect(gateway.submit(jest.fn())).toBe(true);
		});

		it('should track in-flight work separately for each gateway', () => {
			const first = new Gateway(1);
			const second = new Gateway(1);

			expect(first.submit(jest.fn())).toBe(true);
			expect(first.submit(jest.fn())).toBe(false);
			expect(second.submit(jest.fn())).toBe(true);
		});
	});
});
