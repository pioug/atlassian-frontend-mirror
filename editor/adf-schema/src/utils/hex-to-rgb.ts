// eslint-disable-line import/no-namespace

import { isHex } from './is-hex';

/**
 * Converts hex color format to rgb.
 * Works well with full hex color format and shortcut as well.
 *
 * @param hex - hex color string (#xxx, or #xxxxxx)
 */
export function hexToRgb(color: string): string | null {
	if (!isHex(color)) {
		return null;
	}

	let colorBits = color.substring(1).split('');
	if (colorBits.length === 3) {
		colorBits = [
			// @ts-expect-error TS2322: current noUncheckedIndexedAccess diagnostic.
			colorBits[0],
			// @ts-expect-error TS2322: hex color digit lookup may be undefined.
			colorBits[0],
			// @ts-expect-error TS2322: current noUncheckedIndexedAccess diagnostic.
			colorBits[1],
			// @ts-expect-error TS2322: hex color digit lookup may be undefined.
			colorBits[1],
			// @ts-expect-error TS2322: current noUncheckedIndexedAccess diagnostic.
			colorBits[2],
			// @ts-expect-error TS2322: hex color digit lookup may be undefined.
			colorBits[2],
		];
	}

	const rgb = Number(`0x${colorBits.join('')}`);

	return `rgb(${(rgb >> 16) & 255},${(rgb >> 8) & 255},${rgb & 255})`;
}
