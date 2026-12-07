import storageAvailable from '../../../util/storage-available';

const storageTestKey = '__storage_test__';

const createDomException = (name: string, code?: number): DOMException => {
	const exception = new DOMException('storage failure', name);
	if (code !== undefined) {
		Object.defineProperty(exception, 'code', { configurable: true, value: code });
	}
	return exception;
};

describe('storageAvailable', () => {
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
