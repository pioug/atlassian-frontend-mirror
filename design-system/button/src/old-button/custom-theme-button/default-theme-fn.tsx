import { type ThemeProps, type ThemeTokens } from './custom-theme-button-types';

export function defaultThemeFn(
	current: (values: ThemeProps) => ThemeTokens,
	values: ThemeProps,
): ThemeTokens {
	return current(values);
}
