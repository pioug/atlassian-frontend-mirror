import { verifyDarkColor, verifyLightColor } from './brand-refresh-assertion-helper.mock';

import { THEME_DATA_ATTRIBUTE } from '../../constants';
import { type ThemeIdsWithOverrides } from '../../theme-config';
import { loadAndAppendThemeCss } from '../../utils/theme-loading';

describe('loadAndAppendThemeCss', () => {
	beforeEach(() => {
		// Clear the DOM after each test
		// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
		document.getElementsByTagName('html')[0].innerHTML = '';
	});

	async function verifyTheme(theme: ThemeIdsWithOverrides, verifyColor: (content: string) => void) {
		await loadAndAppendThemeCss(theme);
		const lightStyleElement = document.head.querySelector(
			`style[${THEME_DATA_ATTRIBUTE}="${theme}"]`,
		);
		expect(lightStyleElement).not.toBeNull();
		const lightContent = lightStyleElement?.textContent;
		expect(lightContent).toBeDefined();
		expect(lightContent).not.toBeNull();
		verifyColor(lightContent!);
	}

	describe('should add themes to the page when requested', () => {
		it('should add light theme', async () => {
			await verifyTheme('light', verifyLightColor);
		});
		it('should add dark theme', async () => {
			await verifyTheme('dark', verifyDarkColor);
		});
		it('should add an increased-contrast override for explicit and automatic contrast modes', async () => {
			await verifyTheme('light-increased-contrast-finesse', (content) => {
				expect(content).toContain('[data-theme~="light:light-increased-contrast"]');
				expect(content).toContain('[data-contrast-mode="more"][data-theme~="light:light"]');
			});
		});
	});

	it('should not add a theme a second time if one is already present on the page', async () => {
		await loadAndAppendThemeCss('dark');
		await loadAndAppendThemeCss('dark');
		const styleElements = document.head.querySelectorAll(`style[${THEME_DATA_ATTRIBUTE}]`);
		expect(styleElements).toHaveLength(1);
	});
});
