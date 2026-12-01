type NativeScheduler = {
	postTask: (callback: () => void, options?: { priority?: 'background' }) => Promise<unknown>;
};

const getNativeScheduler = (): NativeScheduler | undefined => {
	const nativeScheduler = (globalThis as { scheduler?: Partial<NativeScheduler> }).scheduler;
	return typeof nativeScheduler?.postTask === 'function'
		? (nativeScheduler as NativeScheduler)
		: undefined;
};

/**
 * Schedules `work` to run at idle priority using native browser APIs, in order of preference:
 * `requestIdleCallback`, then `scheduler.postTask` with `background` priority, then
 * `setTimeout(work, 0)` (e.g. Safari or SSR, where neither API is available).
 *
 * Native replacement for the `scheduler` npm package, which was removed for React 19 compatibility.
 */
function scheduleIdleCallback(work: () => void): void {
	if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
		window.requestIdleCallback(work);
		return;
	}

	const nativeScheduler = getNativeScheduler();
	if (nativeScheduler) {
		nativeScheduler.postTask(work, { priority: 'background' });
		return;
	}

	setTimeout(work, 0);
}
export default scheduleIdleCallback;
