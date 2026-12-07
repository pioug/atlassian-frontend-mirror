import { isPromise } from '../../../util/is-promise';

describe('isPromise', () => {
	it('returns true for a resolved promise', () => {
		expect(isPromise(Promise.resolve('value'))).toBe(true);
	});

	it('returns true for a pending promise', () => {
		expect(isPromise(new Promise(() => {}))).toBe(true);
	});

	it('returns true for a rejected promise', () => {
		const rejected = Promise.reject(new Error('rejected'));
		// Avoid an unhandled rejection failing the test run
		rejected.catch(() => {});

		expect(isPromise(rejected)).toBe(true);
	});

	it('returns true for the promise returned by an async function', () => {
		const asyncFn = async () => 'value';

		expect(isPromise(asyncFn())).toBe(true);
	});

	it('returns true for a thenable object', () => {
		expect(isPromise({ then: () => {} })).toBe(true);
	});

	it.each([
		['undefined', undefined],
		['null', null],
		['false', false],
		['true', true],
		['zero', 0],
		['a non-zero number', 42],
		['an empty string', ''],
		['a non-empty string', 'then'],
		['an empty object', {}],
		['an array', [Promise.resolve()]],
		['a function', () => Promise.resolve()],
		['an object with an undefined then', { then: undefined }],
		['an emoji-like object', { id: '1f600', shortName: ':grinning:' }],
	])('returns false for %s', (_description, value) => {
		expect(isPromise(value)).toBe(false);
	});

	it('narrows a value-or-promise union', async () => {
		const values: (string | Promise<string>)[] = ['sync', Promise.resolve('async')];

		const resolved = await Promise.all(
			values.map((value) => (isPromise<string>(value) ? value.then((v) => `${v}!`) : value)),
		);

		expect(resolved).toEqual(['sync', 'async!']);
	});
});
