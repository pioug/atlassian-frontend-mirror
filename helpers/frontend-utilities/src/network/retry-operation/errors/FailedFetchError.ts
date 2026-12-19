export interface FailedFetchErrorProps {
	error: Error;
	method: string;
	path: string;
}

export class FailedFetchError extends Error {
	method: string;
	originalName: string;
	path: string;
	stack?: string;

	constructor({ error, path, method }: FailedFetchErrorProps) {
		super();
		this.name = 'FailedFetchError';
		this.message = error.message || 'Unknown fetch error';
		this.stack = error.stack;
		this.originalName = error.name;
		this.method = method;
		const p = path.split('?')[0];
		// @ts-expect-error - TS2322 - Type 'string | undefined' is not assignable to type 'string'. | TS2345 - Argument of type 'string | undefined' is not assignable to parameter of type 'string'.
		this.path = /^[/-a-z]+$/i.test(p) ? p : '';
	}
}

export default FailedFetchError;
