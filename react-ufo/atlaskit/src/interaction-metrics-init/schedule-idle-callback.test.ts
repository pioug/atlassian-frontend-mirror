import scheduleIdleCallback from './schedule-idle-callback';

describe('scheduleIdleCallback', () => {
	const originalRequestIdleCallback = window.requestIdleCallback;
	let originalScheduler: unknown;

	beforeEach(() => {
		originalScheduler = (globalThis as any).scheduler;
		jest.useFakeTimers();
	});

	afterEach(() => {
		window.requestIdleCallback = originalRequestIdleCallback;
		(globalThis as any).scheduler = originalScheduler;
		jest.useRealTimers();
		jest.clearAllMocks();
	});

	it('uses requestIdleCallback when available', () => {
		const work = jest.fn();
		const postTask = jest.fn(() => Promise.resolve());
		window.requestIdleCallback = jest.fn();
		(globalThis as any).scheduler = { postTask };

		scheduleIdleCallback(work);

		expect(window.requestIdleCallback).toHaveBeenCalledWith(work);
		expect(postTask).not.toHaveBeenCalled();
	});

	it('falls back to scheduler.postTask with background priority when requestIdleCallback is unavailable', () => {
		const work = jest.fn();
		const postTask = jest.fn(() => Promise.resolve());
		// @ts-ignore - simulate browsers without requestIdleCallback (e.g. Safari)
		window.requestIdleCallback = undefined;
		(globalThis as any).scheduler = { postTask };

		scheduleIdleCallback(work);

		expect(postTask).toHaveBeenCalledWith(work, { priority: 'background' });
	});

	it('falls back to setTimeout when neither requestIdleCallback nor scheduler.postTask is available', () => {
		const work = jest.fn();
		// @ts-ignore - simulate browsers without requestIdleCallback (e.g. Safari)
		window.requestIdleCallback = undefined;
		(globalThis as any).scheduler = undefined;

		scheduleIdleCallback(work);

		expect(work).not.toHaveBeenCalled();
		jest.runAllTimers();
		expect(work).toHaveBeenCalledTimes(1);
	});
});
