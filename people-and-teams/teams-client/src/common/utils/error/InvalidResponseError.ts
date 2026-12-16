/** Identifies a malformed response while preserving existing SyntaxError checks. */
export class InvalidResponseError extends SyntaxError {
	readonly field: string;

	constructor(field: string) {
		super('Invalid response field: ' + field);
		Object.setPrototypeOf(this, InvalidResponseError.prototype);
		this.name = 'InvalidResponseError';
		this.field = field;
	}
}
