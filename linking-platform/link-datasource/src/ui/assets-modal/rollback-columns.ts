const NESTED_COLUMN_KEY_SEPARATOR = '::';

export const isDirectColumnKey = (key: string): boolean =>
	!key.includes(NESTED_COLUMN_KEY_SEPARATOR);
