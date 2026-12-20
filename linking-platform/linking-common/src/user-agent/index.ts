const result = {
	mac: false,
	ie: false,
	ie_version: 0,
	gecko: false,
	chrome: false,
	chrome_version: 0,
	android: false,
	ios: false,
	webkit: false,
	safari: false,
	supportsIntersectionObserver: false,
	supportsResizeObserver: false,
};

if (typeof navigator !== 'undefined') {
	const ieEdge = /Edge\/(\d+)/.exec(navigator.userAgent);
	const ieUpTo10 = /MSIE \d/.test(navigator.userAgent);
	const ie11up = /Trident\/(?:[7-9]|\d{2,})\..*rv:(\d+)/.exec(navigator.userAgent);

	result.mac = /Mac/.test(navigator.platform);
	let ie = (result.ie = !!(ieUpTo10 || ie11up || ieEdge));
	result.ie_version = ieUpTo10
		? (document as any).documentMode || 6
		: ie11up
			? // @ts-expect-error - TS2532 - FUN-1770: indexed values may be undefined under noUncheckedIndexedAccess.
				+ie11up[1]
			: ieEdge
				? // @ts-expect-error - TS2532 - FUN-1770: indexed values may be undefined under noUncheckedIndexedAccess.
					+ieEdge[1]
				: null;
	result.gecko = !ie && /gecko\/\d/i.test(navigator.userAgent);
	result.chrome = !ie && /Chrome\//.test(navigator.userAgent);
	// @ts-expect-error - TS2345 - FUN-1770: indexed values may be undefined under noUncheckedIndexedAccess.
	result.chrome_version = parseInt((navigator.userAgent.match(/Chrome\/(\d+)/) || [])[1], 10);
	result.android = /Android \d/.test(navigator.userAgent);
	result.ios =
		!ie && /AppleWebKit/.test(navigator.userAgent) && /Mobile\/\w+/.test(navigator.userAgent);
	result.webkit =
		!ie && !!document.documentElement && 'WebkitAppearance' in document.documentElement.style;

	result.safari = Boolean(
		navigator.vendor &&
		navigator.vendor.indexOf('Apple') > -1 &&
		navigator.userAgent &&
		navigator.userAgent.indexOf('CriOS') === -1 &&
		navigator.userAgent.indexOf('FxiOS') === -1,
	);

	result.supportsIntersectionObserver =
		typeof window !== 'undefined' &&
		'IntersectionObserver' in window &&
		'IntersectionObserverEntry' in window &&
		'intersectionRatio' in (window as any).IntersectionObserverEntry.prototype;

	result.supportsResizeObserver =
		typeof window !== 'undefined' && 'ResizeObserver' in window && 'ResizeObserverEntry' in window;
}

export function browser(): {
	mac: boolean;
	ie: boolean;
	ie_version: number;
	gecko: boolean;
	chrome: boolean;
	chrome_version: number;
	android: boolean;
	ios: boolean;
	webkit: boolean;
	safari: boolean;
	supportsIntersectionObserver: boolean;
	supportsResizeObserver: boolean;
} {
	return result;
}
