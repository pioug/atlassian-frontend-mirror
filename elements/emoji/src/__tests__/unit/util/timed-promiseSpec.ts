import { promiseWithTimeout } from '../../../util/timed-promise';

describe('promiseWithTimeout', () => {
	beforeEach(() => {
		jest.useFakeTimers();
	});

	afterEach(() => {
		jest.useRealTimers();
	});

	it('should resolve the promise if it resolves before the timeout', async () => {
		const promise = Promise.resolve('resolved');
		const result = promiseWithTimeout(promise, 200);

		jest.advanceTimersByTime(100); // Advance time to less than the timeout
		await expect(result).resolves.toBe('resolved');
	});

	it('should reject the promise if it rejects before the timeout', async () => {
		const promise = Promise.reject('rejected');
		const result = promiseWithTimeout(promise, 200);

		jest.advanceTimersByTime(100); // Advance time to less than the timeout
		await expect(result).rejects.toBe('rejected');
	});

	it('should reject the promise if it takes longer than the timeout', async () => {
		const promise = new Promise((resolve) => setTimeout(() => resolve('resolved'), 200));
		const result = promiseWithTimeout(promise, 100);

		jest.advanceTimersByTime(100); // Advance time to the timeout
		await expect(result).rejects.toThrow('Timed out');
	});

	it('should reject with the provided error message when it times out', async () => {
		const promise = new Promise(() => {});
		const result = promiseWithTimeout(promise, 100, 'Emoji provider took too long');

		jest.advanceTimersByTime(100);
		await expect(result).rejects.toThrow('Emoji provider took too long');
	});

	it('should reject with an Error instance when it times out', async () => {
		const result = promiseWithTimeout(new Promise(() => {}), 100);

		jest.advanceTimersByTime(100);
		await expect(result).rejects.toBeInstanceOf(Error);
	});

	it('should stay pending until the timeout has fully elapsed', async () => {
		const onSettled = jest.fn();
		const result = promiseWithTimeout(new Promise(() => {}), 100);
		result.then(onSettled, onSettled);

		await jest.advanceTimersByTimeAsync(99);
		expect(onSettled).not.toHaveBeenCalled();

		await jest.advanceTimersByTimeAsync(1);
		expect(onSettled).toHaveBeenCalledTimes(1);
		expect(onSettled).toHaveBeenCalledWith(new Error('Timed out'));
	});

	it('should resolve with the value of a promise that settles asynchronously before the timeout', async () => {
		const promise = new Promise((resolve) => setTimeout(() => resolve('resolved'), 99));
		const result = promiseWithTimeout(promise, 100);

		jest.advanceTimersByTime(99);
		await expect(result).resolves.toBe('resolved');
	});

	it('should keep the resolved value once the timeout elapses afterwards', async () => {
		const result = promiseWithTimeout(Promise.resolve('resolved'), 100);

		await jest.advanceTimersByTimeAsync(200);
		await expect(result).resolves.toBe('resolved');
	});

	it('should reject with the original reason when the promise rejects asynchronously before the timeout', async () => {
		const reason = new Error('request failed');
		const promise = new Promise((_, reject) => setTimeout(() => reject(reason), 50));
		const result = promiseWithTimeout(promise, 100, 'Too slow');

		jest.advanceTimersByTime(50);
		await expect(result).rejects.toBe(reason);
	});

	it('should time out a pending promise on the next timer tick when the timeout is zero', async () => {
		const result = promiseWithTimeout(new Promise(() => {}), 0);

		jest.advanceTimersByTime(0);
		await expect(result).rejects.toThrow('Timed out');
	});

	it('should resolve an already resolved promise even when the timeout is zero', async () => {
		const result = promiseWithTimeout(Promise.resolve('resolved'), 0);

		jest.advanceTimersByTime(0);
		await expect(result).resolves.toBe('resolved');
	});
});
