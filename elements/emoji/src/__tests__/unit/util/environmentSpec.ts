import { isSSR } from '../../../util/is-ssr';
import { isTestEnvironment } from '../../../util/is-test-environment';
import storageAvailable from '../../../util/storage-available';

describe('isSSR', () => {
	const originalReactSsr = process.env.REACT_SSR;
	const originalProcess = global.process;

	beforeEach(() => {
		delete process.env.REACT_SSR;
	});

	afterEach(() => {
		jest.restoreAllMocks();
		global.process = originalProcess;
		// Remove first: the property may have been redefined as an accessor by a test
		delete process.env.REACT_SSR;
		if (originalReactSsr !== undefined) {
			process.env.REACT_SSR = originalReactSsr;
		}
	});

	it('returns false in a browser-like environment with a document and no SSR flag', () => {
		expect(typeof document).toBe('object');
		expect(isSSR()).toBe(false);
	});

	it('returns true when there is no document', () => {
		jest.spyOn(global, 'document', 'get').mockReturnValue(undefined as unknown as Document);

		expect(isSSR()).toBe(true);
	});

	it('returns true when a document is defined but the REACT_SSR environment variable is set', () => {
		process.env.REACT_SSR = 'true';

		expect(isSSR()).toBe(true);
	});

	it('returns false when the REACT_SSR environment variable is empty', () => {
		process.env.REACT_SSR = '';

		expect(isSSR()).toBe(false);
	});

	it('returns true when there is neither a document nor a REACT_SSR environment variable', () => {
		jest.spyOn(global, 'document', 'get').mockReturnValue(undefined as unknown as Document);
		process.env.REACT_SSR = '';

		expect(isSSR()).toBe(true);
	});

	it('returns false when a document is defined and process is not available', () => {
		let result: boolean;
		try {
			global.process = undefined as unknown as NodeJS.Process;
			result = isSSR();
		} finally {
			global.process = originalProcess;
		}

		expect(result).toBe(false);
	});

	it('returns false when a document is defined and process has no env', () => {
		let result: boolean;
		try {
			global.process = {} as unknown as NodeJS.Process;
			result = isSSR();
		} finally {
			global.process = originalProcess;
		}

		expect(result).toBe(false);
	});

	it('returns false instead of throwing when reading the environment fails', () => {
		Object.defineProperty(process.env, 'REACT_SSR', {
			configurable: true,
			enumerable: true,
			get: () => {
				throw new Error('environment is not readable');
			},
		});

		expect(isSSR()).toBe(false);
	});
});

describe('isTestEnvironment', () => {
	const originalNodeEnv = process.env.NODE_ENV;
	const originalJestWorkerId = process.env.JEST_WORKER_ID;
	const originalProcess = global.process;
	const originalWebdriver = Object.getOwnPropertyDescriptor(navigator, 'webdriver');

	const restoreEnv = (key: 'NODE_ENV' | 'JEST_WORKER_ID', value: string | undefined) => {
		// Remove first: the property may have been redefined as an accessor by a test
		delete process.env[key];
		if (value !== undefined) {
			Object.assign(process.env, { [key]: value });
		}
	};

	const setEnv = (env: { JEST_WORKER_ID?: string; NODE_ENV?: string }) => {
		restoreEnv('NODE_ENV', env.NODE_ENV);
		restoreEnv('JEST_WORKER_ID', env.JEST_WORKER_ID);
	};

	const setWebdriver = (value: boolean | undefined) => {
		Object.defineProperty(navigator, 'webdriver', { configurable: true, value });
	};

	beforeEach(() => {
		// Start every test from an environment where nothing indicates a test run
		setEnv({ NODE_ENV: 'production' });
		setWebdriver(false);
	});

	afterEach(() => {
		jest.restoreAllMocks();
		global.process = originalProcess;
		restoreEnv('NODE_ENV', originalNodeEnv);
		restoreEnv('JEST_WORKER_ID', originalJestWorkerId);
		if (originalWebdriver) {
			Object.defineProperty(navigator, 'webdriver', originalWebdriver);
		} else {
			delete (navigator as { webdriver?: boolean }).webdriver;
		}
	});

	it('returns false when nothing indicates a test environment', () => {
		expect(isTestEnvironment()).toBe(false);
	});

	it('returns true when NODE_ENV is test', () => {
		setEnv({ NODE_ENV: 'test' });

		expect(isTestEnvironment()).toBe(true);
	});

	it.each(['development', 'production', 'TEST', ''])(
		'returns false when NODE_ENV is "%s" and there is no Jest worker',
		(nodeEnv) => {
			setEnv({ NODE_ENV: nodeEnv });

			expect(isTestEnvironment()).toBe(false);
		},
	);

	it('returns false when NODE_ENV is not set and there is no Jest worker', () => {
		setEnv({});

		expect(isTestEnvironment()).toBe(false);
	});

	it('returns true when running in a Jest worker even if NODE_ENV was overridden', () => {
		setEnv({ NODE_ENV: 'production', JEST_WORKER_ID: '1' });

		expect(isTestEnvironment()).toBe(true);
	});

	it('returns true when the Jest worker id is an empty string', () => {
		setEnv({ NODE_ENV: 'production', JEST_WORKER_ID: '' });

		expect(isTestEnvironment()).toBe(true);
	});

	it('returns true in an automated browser that sets navigator.webdriver', () => {
		setEnv({ NODE_ENV: 'development' });
		setWebdriver(true);

		expect(isTestEnvironment()).toBe(true);
	});

	it('returns false when navigator.webdriver is not defined', () => {
		setWebdriver(undefined);

		expect(isTestEnvironment()).toBe(false);
	});

	it('returns true in an automated browser when process is not available', () => {
		setWebdriver(true);
		let result: boolean;
		try {
			global.process = undefined as unknown as NodeJS.Process;
			result = isTestEnvironment();
		} finally {
			global.process = originalProcess;
		}

		expect(result).toBe(true);
	});

	it('returns false when process is not available and the browser is not automated', () => {
		let result: boolean;
		try {
			global.process = undefined as unknown as NodeJS.Process;
			result = isTestEnvironment();
		} finally {
			global.process = originalProcess;
		}

		expect(result).toBe(false);
	});

	it('returns false when process has no env and the browser is not automated', () => {
		let result: boolean;
		try {
			global.process = {} as unknown as NodeJS.Process;
			result = isTestEnvironment();
		} finally {
			global.process = originalProcess;
		}

		expect(result).toBe(false);
	});

	it('returns true for a Jest worker when there is no navigator', () => {
		setEnv({ NODE_ENV: 'production', JEST_WORKER_ID: '1' });
		jest.spyOn(global, 'navigator', 'get').mockReturnValue(undefined as unknown as Navigator);

		expect(isTestEnvironment()).toBe(true);
	});

	it('returns false when there is no navigator and nothing else indicates a test environment', () => {
		jest.spyOn(global, 'navigator', 'get').mockReturnValue(undefined as unknown as Navigator);

		expect(isTestEnvironment()).toBe(false);
	});

	it('returns false instead of throwing when reading the environment fails', () => {
		Object.defineProperty(process.env, 'NODE_ENV', {
			configurable: true,
			enumerable: true,
			get: () => {
				throw new Error('environment is not readable');
			},
		});
		setWebdriver(true);

		expect(isTestEnvironment()).toBe(false);
	});

	it('returns false instead of throwing when reading navigator.webdriver fails', () => {
		Object.defineProperty(navigator, 'webdriver', {
			configurable: true,
			get: () => {
				throw new Error('navigator is not readable');
			},
		});

		expect(isTestEnvironment()).toBe(false);
	});
});

describe('browser-support', () => {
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

describe('storageAvailable', () => {
	const storageTestKey = '__storage_test__';

	const createDomException = (name: string, code?: number): DOMException => {
		const exception = new DOMException('storage failure', name);
		if (code !== undefined) {
			Object.defineProperty(exception, 'code', { configurable: true, value: code });
		}
		return exception;
	};

	beforeEach(() => {
		localStorage.clear();
		jest.clearAllMocks();
	});

	afterEach(() => {
		jest.restoreAllMocks();
		localStorage.clear();
		jest.clearAllMocks();
	});

	// `Once` so the jest-localstorage-mock implementation is back in place after the single probe
	const makeSetItemThrow = (error: unknown) => {
		jest.mocked(localStorage.setItem).mockImplementationOnce(() => {
			throw error;
		});
	};

	const setStoredItemCount = (count: number) => {
		jest.spyOn(localStorage, 'length', 'get').mockReturnValue(count);
	};

	describe('when storage is usable', () => {
		it('returns true', () => {
			expect(storageAvailable('localStorage')).toBe(true);
		});

		it('probes the storage by writing and then removing a test key', () => {
			storageAvailable('localStorage');

			expect(localStorage.setItem).toHaveBeenCalledWith(storageTestKey, storageTestKey);
			expect(localStorage.removeItem).toHaveBeenCalledWith(storageTestKey);
			expect(jest.mocked(localStorage.setItem).mock.invocationCallOrder[0]).toBeLessThan(
				// @ts-expect-error - TS2345 - Value may be undefined.
				jest.mocked(localStorage.removeItem).mock.invocationCallOrder[0],
			);
		});
	});

	describe('when there is no window', () => {
		it('returns false without touching storage', () => {
			jest
				.spyOn(global, 'window', 'get')
				.mockReturnValue(undefined as unknown as Window & typeof globalThis);

			let result: boolean | undefined;
			try {
				result = storageAvailable('localStorage');
			} finally {
				jest.restoreAllMocks();
			}

			expect(result).toBe(false);
			expect(localStorage.setItem).not.toHaveBeenCalled();
		});
	});

	describe('when writing to storage fails', () => {
		it('returns false for an error that is not a DOMException', () => {
			makeSetItemThrow(new Error('QuotaExceededError'));
			setStoredItemCount(3);

			expect(storageAvailable('localStorage')).toBe(false);
		});

		it('returns false for a DOMException that is not quota related', () => {
			makeSetItemThrow(createDomException('SecurityError'));
			setStoredItemCount(3);

			expect(storageAvailable('localStorage')).toBe(false);
		});

		it.each([
			['the QuotaExceededError name', createDomException('QuotaExceededError', 0)],
			['the legacy quota exceeded code 22', createDomException('UnknownError', 22)],
			[
				'the Firefox NS_ERROR_DOM_QUOTA_REACHED name',
				createDomException('NS_ERROR_DOM_QUOTA_REACHED', 0),
			],
			['the Firefox quota reached code 1014', createDomException('UnknownError', 1014)],
		])(
			'returns true for a quota error identified by %s when storage already holds items',
			(_description, exception) => {
				makeSetItemThrow(exception);
				setStoredItemCount(3);

				expect(storageAvailable('localStorage')).toBe(true);
			},
		);

		it('returns false for a quota error when storage is empty', () => {
			makeSetItemThrow(createDomException('QuotaExceededError'));
			setStoredItemCount(0);

			expect(storageAvailable('localStorage')).toBe(false);
		});

		it('does not try to remove the test key when writing it failed', () => {
			makeSetItemThrow(createDomException('QuotaExceededError'));

			storageAvailable('localStorage');

			expect(localStorage.removeItem).not.toHaveBeenCalled();
		});
	});

	describe('when removing the test key fails', () => {
		it('returns false for an error that is not quota related', () => {
			jest.mocked(localStorage.removeItem).mockImplementationOnce(() => {
				throw new Error('cannot remove');
			});

			expect(storageAvailable('localStorage')).toBe(false);
		});
	});

	describe('when accessing storage fails', () => {
		it('returns false when access to storage is denied', () => {
			jest.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
				throw createDomException('SecurityError');
			});

			expect(storageAvailable('localStorage')).toBe(false);
		});

		it('is not available when storage does not exist', () => {
			jest.spyOn(window, 'localStorage', 'get').mockReturnValue(undefined as unknown as Storage);

			expect(storageAvailable('localStorage')).toBe(false);
		});
	});
});
