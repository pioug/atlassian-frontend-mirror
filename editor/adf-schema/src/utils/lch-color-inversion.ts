/* eslint-disable @atlaskit/editor/no-re-export -- VOLTC-139 tracks removal of these deprecated compatibility re-export shims. */

export type RGB = { b: number; g: number; r: number };
export type LCH = { c: number; h: number; l: number };

export const FULL_HEX_REGEX: RegExp = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/iu;

export { clampLightness } from './clamp-lightness';

export { getDarkModeLCHColor } from './get-dark-mode-lch-color';

export { rgbFromHex } from './rgb-from-hex';

export { rgbToLch } from './rgb-to-lch';

// https://en.wikipedia.org/wiki/HCL_color_space
// https://en.wikipedia.org/wiki/CIE_1931_color_space#CIE_xy_chromaticity_diagram_and_the_CIE_xyY_color_space
// https://en.wikipedia.org/wiki/CIELAB_color_space
export { expandShorthandHex } from './expand-shorthand-hex';
export { rgbToXyz } from './rgb-to-xyz';
export { xyzToLab } from './xyz-to-lab';
export { labToLch } from './lab-to-lch';
export type { XYZ } from './xyz';
export type { LAB } from './lab';
