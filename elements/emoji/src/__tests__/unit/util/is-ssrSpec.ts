import { isSSR } from '../../../util/is-ssr';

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
