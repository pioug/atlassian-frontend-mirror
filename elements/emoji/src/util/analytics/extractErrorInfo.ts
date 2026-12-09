/**
 * Used for store failure metadata for analytics
 * @param error The error could be a service error with {code, reason} or an Error
 * @returns `{ name, message }` for an Error, otherwise the original value.
 * The return type stays `any` on purpose: callers put the result into UFO `metadata`,
 * whose `CustomData` type does not accept `unknown`, so narrowing it would break them.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- see above
export const extractErrorInfo = (error: unknown): any => {
	if (error instanceof Error) {
		return {
			name: error.name,
			message: error.message,
		};
	}
	return error;
};
