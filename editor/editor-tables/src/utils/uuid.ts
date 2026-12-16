/**
 * Direct copy from adf-schema to kill circular dependency without pulling into
 * a new package
 */

export const generateUuid = (): string =>
	// Ignored via go/ees005
	// eslint-disable-next-line require-unicode-regexp
	'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
		const r = (Math.random() * 16) | 0;
		return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
	});

let staticValue: string | false = false;

export const uuid = {
	setStatic(value: string | false): void {
		staticValue = value;
	},

	generate(): string {
		return staticValue || generateUuid();
	},
};
