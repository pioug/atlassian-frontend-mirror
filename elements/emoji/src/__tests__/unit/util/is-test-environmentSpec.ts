import { isTestEnvironment } from '../../../util/is-test-environment';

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
