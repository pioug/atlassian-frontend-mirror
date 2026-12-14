const isPerformanceAvailable = (): boolean => {
	return typeof window !== 'undefined' && 'performance' in window && !!performance.now;
};

const performanceAvailable = isPerformanceAvailable();

let initialPageTime: number | undefined;

export const getPageTime = (): number => {
	if (performanceAvailable) {
		return performance.now();
	}

	if (initialPageTime === undefined) {
		initialPageTime = Date.now();
	}
	return Date.now() - initialPageTime;
};
