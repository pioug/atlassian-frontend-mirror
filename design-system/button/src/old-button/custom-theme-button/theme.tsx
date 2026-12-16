import { createTheme } from '@atlaskit/theme/create-theme';

import { type ThemeProps, type ThemeTokens } from './custom-theme-button-types';
import { getCustomCss } from './get-custom-css';

const Theme: ReturnType<typeof createTheme<ThemeTokens, ThemeProps>> = createTheme<
	ThemeTokens,
	ThemeProps
>((themeProps) => ({
	buttonStyles: getCustomCss(themeProps),
	// No styles being applied directly to spinner by default
	// Keeping this for legacy compat. We could remove it, but given
	// that we are changing theme soon there is no point
	spinnerStyles: {},
}));

export default Theme;
