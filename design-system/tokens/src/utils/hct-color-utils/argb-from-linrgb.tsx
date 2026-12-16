import { argbFromRgb } from './argb-from-rgb';
import { delinearized } from './delinearized';

/**
 * Converts a color from linear RGB components to ARGB format.
 */
export function argbFromLinrgb(linrgb: number[]): number {
	// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
	const r = delinearized(linrgb[0]);
	// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
	const g = delinearized(linrgb[1]);
	// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
	const b = delinearized(linrgb[2]);
	return argbFromRgb(r, g, b);
}
