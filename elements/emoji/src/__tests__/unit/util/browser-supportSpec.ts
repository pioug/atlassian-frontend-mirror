type BrowserSupportModule = {
	default: { mac: boolean; supportsIntersectionObserver: boolean };
};

type MutableWindow = Record<string, unknown>;

const loadBrowserSupport = (): BrowserSupportModule['default'] => {
	// browser-support computes its result at module load, so load a fresh module each time
	jest.resetModules();
	return (require('../../../util/browser-support') as BrowserSupportModule).default;
};

const setPlatform = (platform: string): void => {
	Object.defineProperty(window.navigator, 'platform', { value: platform, configurable: true });
};

const setWindowProperty = (name: string, value: unknown): void => {
	Object.defineProperty(window, name, { value, configurable: true, writable: true });
};

describe('browser-support', () => {
	const mutableWindow = window as unknown as MutableWindow;
	const originalPlatform = Object.getOwnPropertyDescriptor(window.navigator, 'platform');
	const originalObserver = Object.getOwnPropertyDescriptor(window, 'IntersectionObserver');
	const originalObserverEntry = Object.getOwnPropertyDescriptor(
		window,
		'IntersectionObserverEntry',
	);

	const restore = (target: object, name: string, descriptor?: PropertyDescriptor) => {
		delete (target as MutableWindow)[name];
		if (descriptor) {
			Object.defineProperty(target, name, descriptor);
		}
	};

	const defineFullIntersectionObserverSupport = () => {
		class FakeIntersectionObserverEntry {}
		Object.defineProperty(FakeIntersectionObserverEntry.prototype, 'intersectionRatio', {
			value: 0,
			configurable: true,
		});
		setWindowProperty('IntersectionObserver', class FakeIntersectionObserver {});
		setWindowProperty('IntersectionObserverEntry', FakeIntersectionObserverEntry);
	};

	afterEach(() => {
		restore(window.navigator, 'platform', originalPlatform);
		restore(window, 'IntersectionObserver', originalObserver);
		restore(window, 'IntersectionObserverEntry', originalObserverEntry);
	});

	describe('mac', () => {
		it.each(['MacIntel', 'MacPPC', 'Macintosh'])('is true for the %s platform', (platform) => {
			setPlatform(platform);

			expect(loadBrowserSupport().mac).toBe(true);
		});

		it.each(['Win32', 'Linux x86_64', 'iPhone', ''])(
			'is false for the "%s" platform',
			(platform) => {
				setPlatform(platform);

				expect(loadBrowserSupport().mac).toBe(false);
			},
		);

		it('is case-sensitive about the platform name', () => {
			setPlatform('macintel');

			expect(loadBrowserSupport().mac).toBe(false);
		});
	});

	describe('supportsIntersectionObserver', () => {
		it('is true when IntersectionObserver and IntersectionObserverEntry.intersectionRatio exist', () => {
			defineFullIntersectionObserverSupport();

			expect(loadBrowserSupport().supportsIntersectionObserver).toBe(true);
		});

		it('is false when IntersectionObserver is missing', () => {
			defineFullIntersectionObserverSupport();
			delete mutableWindow.IntersectionObserver;

			expect(loadBrowserSupport().supportsIntersectionObserver).toBe(false);
		});

		it('is false when IntersectionObserverEntry is missing', () => {
			defineFullIntersectionObserverSupport();
			delete mutableWindow.IntersectionObserverEntry;

			expect(loadBrowserSupport().supportsIntersectionObserver).toBe(false);
		});

		it('is false when IntersectionObserverEntry does not expose intersectionRatio', () => {
			setWindowProperty('IntersectionObserver', class FakeIntersectionObserver {});
			setWindowProperty('IntersectionObserverEntry', class FakeIntersectionObserverEntry {});

			expect(loadBrowserSupport().supportsIntersectionObserver).toBe(false);
		});

		it('is independent of the platform', () => {
			defineFullIntersectionObserverSupport();
			setPlatform('Win32');

			const browserSupport = loadBrowserSupport();

			expect(browserSupport.mac).toBe(false);
			expect(browserSupport.supportsIntersectionObserver).toBe(true);
		});
	});

	describe('without a navigator', () => {
		const originalNavigator = Object.getOwnPropertyDescriptor(global, 'navigator');

		afterEach(() => {
			restore(global, 'navigator', originalNavigator);
		});

		it('reports no support for anything', () => {
			defineFullIntersectionObserverSupport();
			Object.defineProperty(global, 'navigator', { value: undefined, configurable: true });

			expect(loadBrowserSupport()).toEqual({ mac: false, supportsIntersectionObserver: false });
		});
	});
});
