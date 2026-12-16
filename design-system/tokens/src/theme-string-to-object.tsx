import { isColorMode } from './is-color-mode';
import { isThemeIds } from './is-theme-ids';
import { isThemeKind } from './is-theme-kind';
import type { ThemeState } from './theme-state';

const customThemeOptions = 'UNSAFE_themeOptions';

/**
 * Converts a string that is formatted for the `data-theme` HTML attribute
 * to an object that can be passed to `setGlobalTheme`.
 *
 * @param {string} themes The themes that should be applied.
 *
 * @example
 * ```
 * themeStringToObject('dark:dark light:light spacing:spacing');
 * // returns { dark: 'dark', light: 'light', spacing: 'spacing' }
 * ```
 */
export const themeStringToObject = (themeState: string): Partial<ThemeState> => {
	return themeState
		.split(' ')
		.map((theme) => theme.split(/:(.*)/s))
		.reduce<Partial<ThemeState>>((themeObject, [kind, id]) => {
			// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
			if (kind === 'colorMode' && isColorMode(id)) {
				themeObject[kind] = id;
			}

			// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
			if (isThemeKind(kind) && isThemeIds(id)) {
				// @ts-expect-error FIXME - this is a valid ts error
				themeObject[kind] = id;
			}

			if (kind === customThemeOptions) {
				try {
					// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
					themeObject[customThemeOptions] = JSON.parse(id);
				} catch {
					new Error('Invalid custom theme string');
				}
			}

			return themeObject;
		}, {});
};
