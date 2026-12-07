import { extractErrorInfo } from '../../../../util/analytics/extractErrorInfo';

describe('extractErrorInfo', () => {
	it('reduces an Error to its name and message', () => {
		expect(extractErrorInfo(new Error('Request failed'))).toStrictEqual({
			name: 'Error',
			message: 'Request failed',
		});
	});

	it('keeps the name of built-in Error subclasses', () => {
		expect(extractErrorInfo(new TypeError('Not a function'))).toStrictEqual({
			name: 'TypeError',
			message: 'Not a function',
		});
	});

	it('keeps a custom name and drops any other properties of a custom Error', () => {
		class UploadError extends Error {
			code = 413;

			constructor(message: string) {
				super(message);
				this.name = 'UploadError';
			}
		}

		expect(extractErrorInfo(new UploadError('File too large'))).toStrictEqual({
			name: 'UploadError',
			message: 'File too large',
		});
	});

	it('reports an empty message for an Error created without one', () => {
		expect(extractErrorInfo(new Error())).toStrictEqual({ name: 'Error', message: '' });
	});

	it('returns a service error object untouched', () => {
		const serviceError = { code: 500, reason: 'Internal Server Error' };

		expect(extractErrorInfo(serviceError)).toBe(serviceError);
	});

	it('does not treat a plain object that only looks like an Error as an Error', () => {
		const errorLike = { name: 'Error', message: 'nope', stack: 'trace' };

		expect(extractErrorInfo(errorLike)).toBe(errorLike);
	});

	it.each([
		['a string', 'boom'],
		['a number', 404],
		['null', null],
		['undefined', undefined],
	])('returns %s as is', (_description, value) => {
		expect(extractErrorInfo(value)).toBe(value);
	});
});
