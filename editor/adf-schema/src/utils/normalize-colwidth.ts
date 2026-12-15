const isFiniteNumber = (value: unknown): value is number =>
	typeof value === 'number' && Number.isFinite(value);

const isWidth = (value: number | null): value is number => value !== null;

// Matches `akEditorTableCellMinWidth` / `tableCellMinWidth` (`adf-schema` sits below both packages).
// Master and the control arm trim `"200"` to `"2"` via `colwidth.slice(0, colspan)`; treating
// malformed widths below the minimum cell width as unreadable falls back to default even widths
// instead of locking the column at 48px.
const MIN_TABLE_CELL_WIDTH = 48;

// Matches the widths written to `data-colwidth`, which models copy back as strings.
const NUMERIC_WIDTH = /^\d+(?:\.\d+)?$/u;

const parseWidth = (value: unknown): number | null => {
	if (isFiniteNumber(value)) {
		return value >= MIN_TABLE_CELL_WIDTH ? value : null;
	}
	if (typeof value === 'string' && NUMERIC_WIDTH.test(value.trim())) {
		const width = Number(value.trim());
		// A long enough digit string overflows to Infinity.
		return Number.isFinite(width) && width >= MIN_TABLE_CELL_WIDTH ? width : null;
	}
	return null;
};

/**
 * Converts a table cell's `colwidth` to an array of numbers, or `null` when it can't be read.
 * A `null` width makes the cell fall back to the default width.
 *
 * - An array of finite numbers is returned unchanged.
 * - An array of numeric strings becomes an array of numbers.
 * - A finite number becomes a one-item array when `colspan` is 1.
 * - A comma-separated string becomes an array of numbers when it has one value per spanned column.
 * @param colwidth - The cell's `colwidth` attribute
 * @param colspan - The cell's `colspan` attribute
 * @example
 * ```ts
 * normalizeColwidth('200,150', 2); // [200, 150]
 * normalizeColwidth('200', 2); // null
 * ```
 * @returns Array<number> | null
 */
export function normalizeColwidth(colwidth: unknown, colspan: number): number[] | null {
	if (Array.isArray(colwidth)) {
		if (colwidth.every(isFiniteNumber)) {
			return colwidth;
		}
		const widths = colwidth.map(parseWidth);
		return widths.every(isWidth) ? widths : null;
	}
	if (isFiniteNumber(colwidth)) {
		const width = parseWidth(colwidth);
		return colspan === 1 && width !== null ? [width] : null;
	}
	if (typeof colwidth === 'string') {
		const widths = colwidth.split(',').map(parseWidth);
		return widths.length === colspan && widths.every(isWidth) ? widths : null;
	}
	return null;
}
