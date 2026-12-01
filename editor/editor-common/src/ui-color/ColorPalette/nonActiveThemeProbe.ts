import { getDocument } from '@atlaskit/browser-apis';
import { themeImportMap } from '@atlaskit/tokens/artifacts/theme-import-map';
import { getGlobalTheme } from '@atlaskit/tokens/get-global-theme';
import { getThemeOverridePreferences } from '@atlaskit/tokens/get-theme-override-preferences';
import { themeConfig, type ThemeIdsWithOverrides } from '@atlaskit/tokens/theme-config';
import type { ThemeState } from '@atlaskit/tokens/theme-state';

type ThemeMode = 'light' | 'dark';

type NonActiveTheme = {
	key: string;
	mode: ThemeMode;
	themeIds: ThemeIdsWithOverrides[];
};

type Probe = {
	element: HTMLElement;
	host: HTMLElement;
	key: string;
};

let probe: Probe | undefined;
const pendingProbes = new Map<string, Promise<void>>();

// A probe whose host has left the page no longer resolves any styles.
const getConnectedProbe = (): Probe | undefined => (probe?.host.isConnected ? probe : undefined);

const getNonActiveTheme = (): NonActiveTheme | undefined => {
	const globalTheme = getGlobalTheme();
	const nonActiveMode = globalTheme.colorMode === 'dark' ? 'light' : 'dark';
	const theme = Object.values(themeConfig).find(({ id }) => id === globalTheme[nonActiveMode]);

	// The styles of a theme that overrides another one are written against the other theme's id, so
	// they would not match the probe, which would then inherit the active theme's values.
	if (!theme || theme.override) {
		return undefined;
	}

	// Increased contrast is left out on purpose. It is a personal setting, so the standard theme is
	// the best guess at what other people see. Override themes are rolled out to everyone.
	const themeIds = [
		theme.id,
		...getThemeOverridePreferences({
			colorMode: nonActiveMode,
			contrastMode: 'no-preference',
			dark: globalTheme.dark,
			light: globalTheme.light,
		} as ThemeState),
	];

	return {
		key: themeIds.map((themeId) => `${nonActiveMode}:${themeId}`).join(' '),
		mode: nonActiveMode,
		themeIds,
	};
};

const createProbe = (doc: Document, { key, mode }: NonActiveTheme, themeCss: string[]): Probe => {
	const host = doc.createElement('div');
	host.hidden = true;
	host.setAttribute('aria-hidden', 'true');

	// The shadow root keeps the non-active theme's styles away from the rest of the page.
	const shadowRoot = host.attachShadow({ mode: 'open' });
	themeCss.forEach((css) => {
		const style = doc.createElement('style');
		style.textContent = css;
		shadowRoot.appendChild(style);
	});

	const element = doc.createElement('div');
	element.setAttribute('data-subtree-theme', '');
	element.setAttribute('data-color-mode', mode);
	element.setAttribute('data-theme', key);
	shadowRoot.appendChild(element);

	doc.body.appendChild(host);

	return { element, host, key };
};

/**
 * Loads the styles of the theme in the page's other color mode slot, and applies them to a hidden
 * element so that token values can be read from it.
 */
export const loadNonActiveThemeProbe = (): Promise<void> => {
	const theme = getNonActiveTheme();

	if (!theme || getConnectedProbe()?.key === theme.key) {
		return Promise.resolve();
	}

	const pendingProbe = pendingProbes.get(theme.key);
	if (pendingProbe) {
		return pendingProbe;
	}

	const loadingProbe = Promise.all(
		theme.themeIds.map(async (themeId) => (await themeImportMap[themeId]()).default),
	)
		.then((themeCss) => {
			const doc = getDocument();

			// The theme may have changed again while the styles were loading.
			if (!doc || getNonActiveTheme()?.key !== theme.key) {
				return;
			}

			probe?.host.remove();
			probe = createProbe(doc, theme, themeCss);
		})
		.finally(() => {
			pendingProbes.delete(theme.key);
		});

	pendingProbes.set(theme.key, loadingProbe);

	return loadingProbe;
};

/**
 * Returns the key of the loaded probe, or undefined when no probe matches the page's current theme.
 */
export const getNonActiveThemeProbeKey = (): string | undefined => {
	const theme = getNonActiveTheme();
	const connectedProbe = getConnectedProbe();

	return theme && connectedProbe?.key === theme.key ? connectedProbe.key : undefined;
};

/**
 * Reads a CSS variable as the theme of the other color mode defines it. Returns undefined when the
 * probe for the page's current theme has not loaded.
 */
export const getNonActiveThemeProbeValue = (cssVariable: string): string | undefined => {
	if (!probe || getNonActiveThemeProbeKey() === undefined) {
		return undefined;
	}

	return window.getComputedStyle(probe.element).getPropertyValue(cssVariable).trim();
};
