/* eslint-disable testing-library/no-node-access */

import { mainThemes, verifyBrandRefreshColors } from './brand-refresh-assertion-helper.mock';

import { waitFor } from '@testing-library/react';

import __noop from '@atlaskit/ds-lib/noop';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import {
	COLOR_MODE_ATTRIBUTE,
	CONTRAST_MODE_ATTRIBUTE,
	CUSTOM_THEME_ATTRIBUTE,
	THEME_DATA_ATTRIBUTE,
} from '../../constants';
import * as customThemeUtils from '../../custom-theme';
// This import is just to get types
import type * as enableGlobalThemeTypes from '../../enable-global-theme';
import type * as setGlobalThemeTypes from '../../set-global-theme';
import { type ThemeIdsWithOverrides } from '../../theme-config';
import type { ThemeOptionsSchema } from '../../theme-options-schema';
import { hash } from '../../utils/hash';

// Mock window.matchMedia before importing setGlobalTheme
const matchMediaObject = {
	matches: false,
	media: '',
	onchange: null,
	addEventListener: jest.fn(),
	removeEventListener: jest.fn(),
	dispatchEvent: jest.fn(),
};

Object.defineProperty(window, 'matchMedia', {
	writable: true,
	value: jest.fn().mockImplementation((_) => matchMediaObject),
});

// Imported using `require` to allow us to mock matchMedia before importing
const {
	default: enableGlobalTheme,
}: typeof enableGlobalThemeTypes = require('../../enable-global-theme');
const { setGlobalTheme }: typeof setGlobalThemeTypes = require('../../set-global-theme');

/**
 * Set the result of a dark mode media query
 */
function setMatchMedia(matchesDark: boolean) {
	matchMediaObject.matches = matchesDark;
}

const UNSAFE_themeOptions: ThemeOptionsSchema = {
	brandColor: '#ff0000',
};
const customStyleHashId = hash(JSON.stringify(UNSAFE_themeOptions));

/**
 * Cleans the DOM by clearing the html tag and re-setting the media query
 */
const cleanDOM = () => {
	// Clear the DOM after each test
	const html = document.documentElement;

	// Remove attributes on html
	[...html.attributes].forEach((attr) => html.removeAttribute(attr.name));

	html.innerHTML = '';
	setMatchMedia(false);
};

describe('setGlobalTheme style loading', () => {
	beforeEach(cleanDOM);

	describe('should load theme CSS on the page when specified', () => {
		it('with platform_increased-contrast-themes on', async () => {
			passGate('platform_increased-contrast-themes');

			await setGlobalTheme({
				dark: 'dark',
				light: 'light',
				shape: 'shape',
				spacing: 'spacing',
				typography: 'typography',
			});

			// Wait for styles to be added to the page
			await waitFor(() => {
				const styleElements = document.querySelectorAll(`style[${THEME_DATA_ATTRIBUTE}]`);
				expect(styleElements).toHaveLength(8);
			});

			// Validate that the data-theme attributes match the expected values

			const styleElements = document.querySelectorAll('style');
			const dataThemes = Array.from(styleElements).map((el) => el.getAttribute('data-theme'));

			expect(dataThemes.sort()).toEqual([
				'dark',
				'dark-increased-contrast',
				'light',
				'light-increased-contrast',
				'motion',
				'shape',
				'spacing',
				'typography',
			]);
		});

		it('with platform_increased-contrast-themes off', async () => {
			failGate('platform_increased-contrast-themes');

			const testWithVisualRefreshVariation = async (
				verify: (css: string, id: ThemeIdsWithOverrides) => void,
			) => {
				await setGlobalTheme({
					dark: 'dark',
					light: 'light',
					shape: 'shape',
					spacing: 'spacing',
					typography: 'typography',
				});

				// Wait for styles to be added to the page
				await waitFor(() => {
					const styleElements = document.querySelectorAll(`style[${THEME_DATA_ATTRIBUTE}]`);
					expect(styleElements).toHaveLength(6);
				});

				// Validate that the data-theme attributes match the expected values
				const styleElements = document.querySelectorAll('style');

				// Create a Map to store data-themes by key
				const themeMap = new Map();
				// Add data-themes to the Map
				styleElements.forEach((element) => {
					const dataTheme = element.getAttribute('data-theme');
					if (dataTheme) {
						themeMap.set(dataTheme, element);
					}
				});

				// Validate that the data-theme attributes match the expected values
				const dataThemes = Array.from(themeMap.keys()).sort();
				expect(dataThemes).toEqual(['dark', 'light', 'motion', 'shape', 'spacing', 'typography']);

				mainThemes.forEach((theme) => {
					const styleElement = themeMap.get(theme);
					if (styleElement) {
						verify(styleElement.textContent, theme);
					} else {
						throw new Error(`Style element for ${theme} theme not found`);
					}
				});
			};

			await testWithVisualRefreshVariation(verifyBrandRefreshColors);
		});
	});

	describe('should load custom theme CSS on the page when specified', () => {
		it('with platform_increased-contrast-themes on', async () => {
			passGate('platform_increased-contrast-themes');

			// prompt a duplication of styles
			await setGlobalTheme({
				dark: 'dark',
				light: 'light',
				UNSAFE_themeOptions,
			});

			// Wait for styles to be added to the page
			await waitFor(() => {
				const styleElements = document.querySelectorAll(`style[${THEME_DATA_ATTRIBUTE}]`);
				expect(styleElements).toHaveLength(10);
			});
			const customStyleElements = document.querySelectorAll(`style[${CUSTOM_THEME_ATTRIBUTE}]`);
			expect(customStyleElements).toHaveLength(2);

			const styleElements = document.querySelectorAll('style');

			const dataThemes = Array.from(styleElements).map(
				(el) =>
					(el.hasAttribute(CUSTOM_THEME_ATTRIBUTE) ? 'custom-' : '') +
					el.getAttribute(THEME_DATA_ATTRIBUTE),
			);

			// Validate that the custom style elements come after other style element
			expect(dataThemes).toEqual([
				'custom-light',
				'custom-dark',
				'light',
				'dark',
				'light-increased-contrast',
				'dark-increased-contrast',
				'shape',
				'spacing',
				'typography',
				'motion',
			]);
		});

		it('with platform_increased-contrast-themes off', async () => {
			failGate('platform_increased-contrast-themes');

			// prompt a duplication of styles
			await setGlobalTheme({
				dark: 'dark',
				light: 'light',
				UNSAFE_themeOptions,
			});

			// Wait for styles to be added to the page
			await waitFor(() => {
				const styleElements = document.querySelectorAll(`style[${THEME_DATA_ATTRIBUTE}]`);
				expect(styleElements).toHaveLength(8);
			});
			const customStyleElements = document.querySelectorAll(`style[${CUSTOM_THEME_ATTRIBUTE}]`);
			expect(customStyleElements).toHaveLength(2);

			const styleElements = document.querySelectorAll('style');

			const dataThemes = Array.from(styleElements).map(
				(el) =>
					(el.hasAttribute(CUSTOM_THEME_ATTRIBUTE) ? 'custom-' : '') +
					el.getAttribute(THEME_DATA_ATTRIBUTE),
			);

			// Validate that the custom style elements come after other style element
			expect(dataThemes).toEqual([
				'custom-light',
				'custom-dark',
				'light',
				'dark',
				'shape',
				'spacing',
				'typography',
				'motion',
			]);
		});
	});

	it('should gracefully omit themes when falsy values are passed in', async () => {
		await setGlobalTheme({
			colorMode: 'light',
			dark: 'dark',
			// @ts-expect-error
			light: '',
		});

		// Wait for styles to be added to the page
		await waitFor(() => {
			const styleElements = document.querySelectorAll(`style[${THEME_DATA_ATTRIBUTE}]`);
			expect(styleElements).toHaveLength(4);
		});

		// Validate that the data-theme attributes match the expected values
		const styleElements = document.querySelectorAll('style');
		const dataThemes = Array.from(styleElements).map((el) => el.getAttribute('data-theme'));

		expect(dataThemes.sort()).toEqual(['motion', 'shape', 'spacing', 'typography']);
	});

	it('should gracefully omit themes when falsy values are passed in with auto color mode', async () => {
		await setGlobalTheme({
			colorMode: 'auto',
			dark: 'dark',
			// @ts-expect-error
			light: null,
		});

		// Wait for styles to be added to the page
		await waitFor(() => {
			const styleElements = document.querySelectorAll(`style[${THEME_DATA_ATTRIBUTE}]`);
			expect(styleElements).toHaveLength(5);
		});

		// Validate that the data-theme attributes match the expected values
		const styleElements = document.querySelectorAll('style');
		const dataThemes = Array.from(styleElements).map((el) => el.getAttribute('data-theme'));

		expect(dataThemes.sort()).toEqual(['dark', 'motion', 'shape', 'spacing', 'typography']);
	});

	it('Should not unset initialised themes when updating theme settings', async () => {
		await setGlobalTheme({ light: 'light', dark: 'dark' });

		const htmlElement = document.getElementsByTagName('html')[0];
		expect(htmlElement).toHaveAttribute(COLOR_MODE_ATTRIBUTE, 'light');
		expect(htmlElement).toHaveAttribute(
			THEME_DATA_ATTRIBUTE,
			'dark:dark light:light motion:motion shape:shape spacing:spacing typography:typography',
		);

		// Updating theme color mode using the function argument to only update color mode
		await setGlobalTheme((prev) => ({ ...prev, colorMode: 'dark' }));

		expect(htmlElement).toHaveAttribute(COLOR_MODE_ATTRIBUTE, 'dark');
		expect(htmlElement).toHaveAttribute(
			THEME_DATA_ATTRIBUTE,
			'dark:dark light:light motion:motion shape:shape spacing:spacing typography:typography',
		);

		// Updating theme color mode using the object argument overrides non-defined theme settings to defaults
		await setGlobalTheme({ colorMode: 'light' });

		expect(htmlElement).toHaveAttribute(COLOR_MODE_ATTRIBUTE, 'light');
		expect(htmlElement).toHaveAttribute(
			THEME_DATA_ATTRIBUTE,
			'dark:dark light:light motion:motion shape:shape spacing:spacing typography:typography',
		);
	});

	it('should load a minimal set of themes when auto switching is disabled', async () => {
		await setGlobalTheme({
			colorMode: 'light',
			contrastMode: 'no-preference',
			dark: 'dark',
			light: 'light',
			shape: 'shape',
			spacing: 'spacing',
			typography: 'typography',
		});

		// Wait for styles to be added to the page
		await waitFor(() => {
			const styleElements = document.querySelectorAll(`style[${THEME_DATA_ATTRIBUTE}]`);
			expect(styleElements).toHaveLength(5);
		});

		// Validate that the data-theme attributes match the expected values
		const styleElements = document.querySelectorAll('style');
		const dataThemes = Array.from(styleElements).map((el) => el.getAttribute('data-theme'));

		expect(dataThemes.sort()).toEqual(['light', 'motion', 'shape', 'spacing', 'typography']);
	});

	describe('should load theme CSS on the page without duplicates', () => {
		it('with platform_increased-contrast-themes on', async () => {
			passGate('platform_increased-contrast-themes');

			// prompt a duplication of styles
			await setGlobalTheme({
				light: 'dark',
				dark: 'dark',
				spacing: 'spacing',
				shape: 'shape',
				typography: 'typography',
			});

			// Wait for styles to be added to the page
			await waitFor(() => {
				const styleElements = document.querySelectorAll(`style[${THEME_DATA_ATTRIBUTE}]`);
				expect(styleElements).toHaveLength(6);
			});

			// Validate that the data-theme attributes match the expected values
			const styleElements = document.querySelectorAll('style');
			const dataThemes = Array.from(styleElements).map((el) => el.getAttribute('data-theme'));

			expect(dataThemes.sort()).toEqual([
				'dark',
				'dark-increased-contrast',
				'motion',
				'shape',
				'spacing',
				'typography',
			]);
		});

		it('with platform_increased-contrast-themes off', async () => {
			failGate('platform_increased-contrast-themes');

			// prompt a duplication of styles
			await setGlobalTheme({
				light: 'dark',
				dark: 'dark',
				spacing: 'spacing',
				typography: 'typography',
				shape: 'shape',
			});

			// Wait for styles to be added to the page
			await waitFor(() => {
				const styleElements = document.querySelectorAll(`style[${THEME_DATA_ATTRIBUTE}]`);
				expect(styleElements).toHaveLength(5);
			});

			// Validate that the data-theme attributes match the expected values
			const styleElements = document.querySelectorAll('style');
			const dataThemes = Array.from(styleElements).map((el) => el.getAttribute('data-theme'));

			expect(dataThemes.sort()).toEqual(['dark', 'motion', 'shape', 'spacing', 'typography']);
		});
	});

	it('should load all feature flagged themes in the expected order', async () => {
		await setGlobalTheme({
			dark: 'dark',
			light: 'light',
		});

		// Wait for styles to be added to the page
		await waitFor(() => {
			const styleElements = document.querySelectorAll(`style[${THEME_DATA_ATTRIBUTE}]`);
			expect(styleElements).toHaveLength(6);
		});

		// Validate that the data-theme attributes match the expected values
		const styleElements = document.querySelectorAll('style');
		const dataThemes = Array.from(styleElements).map((el) => el.getAttribute('data-theme'));

		expect(dataThemes).toEqual(['light', 'dark', 'shape', 'spacing', 'typography', 'motion']);
	});

	it('should load all feature flagged themes in the expected order when switching color modes', async () => {
		await setGlobalTheme({
			colorMode: 'light',
		});

		await setGlobalTheme({
			colorMode: 'dark',
		});

		// Wait for styles to be added to the page
		await waitFor(() => {
			const styleElements = document.querySelectorAll(`style[${THEME_DATA_ATTRIBUTE}]`);
			expect(styleElements).toHaveLength(6);
		});

		// Validate that the data-theme attributes match the expected values
		const styleElements = document.querySelectorAll('style');
		const dataThemes = Array.from(styleElements).map((el) => el.getAttribute('data-theme'));

		expect(dataThemes).toEqual(['light', 'shape', 'spacing', 'typography', 'motion', 'dark']);
	});

	it('should load all feature flagged themes in the expected order when switching feature flags', async () => {
		// (getBooleanFF as jest.Mock).mockImplementation((name) =>
		//   ['NOTE-include-future-feature-flags-here'].includes(name),
		// );

		await setGlobalTheme({});

		// Wait for styles to be added to the page
		await waitFor(() => {
			const styleElements = document.querySelectorAll(`style[${THEME_DATA_ATTRIBUTE}]`);
			expect(styleElements).toHaveLength(6);
		});

		// Validate that the data-theme attributes match the expected values
		const styleElements = document.querySelectorAll('style');
		const dataThemes = Array.from(styleElements).map((el) => el.getAttribute('data-theme'));

		expect(dataThemes).toEqual(['light', 'dark', 'shape', 'spacing', 'typography', 'motion']);
	});

	describe('should set the correct themes, contrast mode, and color mode when a theme loader is provided', () => {
		it('with platform_increased-contrast-themes on', async () => {
			passGate('platform_increased-contrast-themes');

			await setGlobalTheme(
				{
					light: 'light',
					dark: 'dark',
					spacing: 'spacing',
					typography: 'typography',
					shape: 'shape',
					colorMode: 'light',
					contrastMode: 'more',
				},
				__noop,
			);

			const htmlElement = document.getElementsByTagName('html')[0];

			expect(htmlElement).toHaveAttribute(
				THEME_DATA_ATTRIBUTE,
				'dark:dark light:light motion:motion shape:shape spacing:spacing typography:typography',
			);

			expect(htmlElement).toHaveAttribute(COLOR_MODE_ATTRIBUTE, 'light');
			expect(htmlElement).toHaveAttribute(CONTRAST_MODE_ATTRIBUTE, 'more');
		});

		it('with platform_increased-contrast-themes off', async () => {
			failGate('platform_increased-contrast-themes');

			await setGlobalTheme(
				{
					light: 'light',
					dark: 'dark',
					spacing: 'spacing',
					typography: 'typography',
					shape: 'shape',
					colorMode: 'light',
					contrastMode: 'more',
				},
				__noop,
			);

			const htmlElement = document.getElementsByTagName('html')[0];

			expect(htmlElement).toHaveAttribute(
				THEME_DATA_ATTRIBUTE,
				'dark:dark light:light motion:motion shape:shape spacing:spacing typography:typography',
			);

			expect(htmlElement).toHaveAttribute(COLOR_MODE_ATTRIBUTE, 'light');
			expect(htmlElement).not.toHaveAttribute(CONTRAST_MODE_ATTRIBUTE, 'more');
		});
	});

	it('should NOT add style elements by default when a theme loader is provided', async () => {
		await setGlobalTheme(
			{
				light: 'light',
				dark: 'dark',
				spacing: 'spacing',
				typography: 'typography',
				colorMode: 'light',
				contrastMode: 'more',
			},
			__noop,
		);

		await waitFor(() => {
			const styleElements = document.querySelectorAll(`style[${THEME_DATA_ATTRIBUTE}]`);
			expect(styleElements).toHaveLength(0);
		});
	});

	describe('should use the provided theme loader to load styles', () => {
		it('with platform_increased-contrast-themes on', async () => {
			passGate('platform_increased-contrast-themes');

			const themeLoaderMock = jest.fn();

			await setGlobalTheme(
				{
					light: 'light',
					dark: 'dark',
					spacing: 'spacing',
					typography: 'typography',
					shape: 'shape',
					colorMode: 'light',
				},
				themeLoaderMock,
			);

			// Should be called for each theme it injects (light, increased contrast, motion, spacing, shape, typography)
			expect(themeLoaderMock).toHaveBeenCalledTimes(6);

			await waitFor(() => {
				// There should be no style elements since the default theme loader should not be called
				const styleElements = document.getElementsByTagName('style');
				expect(styleElements).toHaveLength(0);
			});
		});

		it('with platform_increased-contrast-themes off', async () => {
			failGate('platform_increased-contrast-themes');

			const themeLoaderMock = jest.fn();

			await setGlobalTheme(
				{
					light: 'light',
					dark: 'dark',
					spacing: 'spacing',
					typography: 'typography',
					shape: 'shape',
					colorMode: 'light',
				},
				themeLoaderMock,
			);

			// Should be called for each theme it injects (light, motion, spacing, shape, typography)
			expect(themeLoaderMock).toHaveBeenCalledTimes(5);

			await waitFor(() => {
				// There should be no style elements since the default theme loader should not be called
				const styleElements = document.getElementsByTagName('style');
				expect(styleElements).toHaveLength(0);
			});
		});
	});

	it('should not load custom theme if provided brand color is invalid', async () => {
		// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
		document.getElementsByTagName('html')[0].removeAttribute(CUSTOM_THEME_ATTRIBUTE);

		await setGlobalTheme({
			colorMode: 'light',
			UNSAFE_themeOptions: {
				brandColor: '#ff00',
			},
		});

		await setGlobalTheme({
			colorMode: 'light',
			UNSAFE_themeOptions: {
				// @ts-ignore
				brandColor: '',
			},
		});

		await setGlobalTheme({
			colorMode: 'light',
			// @ts-ignore
			UNSAFE_themeOptions: {},
		});

		const customStyleElements = document.querySelectorAll(`style[${CUSTOM_THEME_ATTRIBUTE}]`);
		expect(customStyleElements).toHaveLength(0);

		const htmlElement = document.getElementsByTagName('html')[0];
		expect(htmlElement).not.toHaveAttribute(CUSTOM_THEME_ATTRIBUTE);
	});

	it('should not load custom styles if a theme loader is provided', async () => {
		const beforeHtmlElement = document.getElementsByTagName('html')[0];
		// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
		beforeHtmlElement.removeAttribute(CUSTOM_THEME_ATTRIBUTE);
		const themeLoaderMock = jest.fn();

		await setGlobalTheme(
			{
				colorMode: 'light',
				UNSAFE_themeOptions,
			},
			themeLoaderMock,
		);
		const customStyleElements = document.querySelectorAll(`style[${CUSTOM_THEME_ATTRIBUTE}]`);
		expect(customStyleElements).toHaveLength(0);

		const htmlElement = document.getElementsByTagName('html')[0];
		expect(htmlElement).not.toHaveAttribute(CUSTOM_THEME_ATTRIBUTE);
	});
});

it('should load only necessary color modes on repeat calls', async () => {
	const themeOptions = {
		brandColor: '#ff0000',
	} as const;

	// Call once with light mode
	await setGlobalTheme({
		colorMode: 'dark',
		UNSAFE_themeOptions: themeOptions,
	});

	const customStyleElements = document.querySelectorAll(`style[${CUSTOM_THEME_ATTRIBUTE}]`);
	expect(customStyleElements).toHaveLength(1);
	expect(customStyleElements[0]).toHaveAttribute(THEME_DATA_ATTRIBUTE, 'dark');

	// Mock theme loader
	const customThemeSpy = jest.spyOn(customThemeUtils, 'loadAndAppendCustomThemeCss');

	// Second "auto" call should only load "dark" theme.
	await setGlobalTheme({
		colorMode: 'auto',
		UNSAFE_themeOptions: themeOptions,
	});

	expect(customThemeSpy).toHaveBeenCalledWith({
		colorMode: 'light',
		UNSAFE_themeOptions: themeOptions,
	});
	customThemeSpy.mockRestore();
});

(
	[
		[setGlobalTheme, 'setGlobalTheme'],
		[enableGlobalTheme, 'enableGlobalTheme'],
	] as const
).forEach(([themeSetter, name]) => {
	describe(name, () => {
		beforeEach(cleanDOM);
		describe('should set the correct themes, color mode, and contrast mode', () => {
			it('with platform_increased-contrast-themes on', async () => {
				passGate('platform_increased-contrast-themes');

				await themeSetter({
					light: 'light',
					dark: 'dark',
					shape: 'shape',
					spacing: 'spacing',
					typography: 'typography',
					colorMode: 'light',
					contrastMode: 'more',
				});
				const htmlElement = document.getElementsByTagName('html')[0];
				expect(htmlElement).toHaveAttribute(
					THEME_DATA_ATTRIBUTE,
					'dark:dark light:light motion:motion shape:shape spacing:spacing typography:typography',
				);
				expect(htmlElement).toHaveAttribute(COLOR_MODE_ATTRIBUTE, 'light');
				expect(htmlElement).toHaveAttribute(CONTRAST_MODE_ATTRIBUTE, 'more');
			});

			it('with platform_increased-contrast-themes off', async () => {
				failGate('platform_increased-contrast-themes');

				await themeSetter({
					light: 'light',
					dark: 'dark',
					shape: 'shape',
					spacing: 'spacing',
					typography: 'typography',
					colorMode: 'light',
					contrastMode: 'more',
				});
				const htmlElement = document.getElementsByTagName('html')[0];
				expect(htmlElement).toHaveAttribute(
					THEME_DATA_ATTRIBUTE,
					'dark:dark light:light motion:motion shape:shape spacing:spacing typography:typography',
				);
				expect(htmlElement).toHaveAttribute(COLOR_MODE_ATTRIBUTE, 'light');
				expect(htmlElement).not.toHaveAttribute(CONTRAST_MODE_ATTRIBUTE, 'more');
			});
		});

		describe('should set the correct custom theme attribute, contrast mode, and color mode when customTheme specified', () => {
			it('with platform_increased-contrast-themes on', async () => {
				passGate('platform_increased-contrast-themes');

				await themeSetter({
					light: 'light',
					dark: 'dark',
					shape: 'shape',
					spacing: 'spacing',
					typography: 'typography',
					colorMode: 'light',
					contrastMode: 'more',
					UNSAFE_themeOptions,
				});
				const htmlElement = document.getElementsByTagName('html')[0];
				expect(htmlElement).toHaveAttribute(
					THEME_DATA_ATTRIBUTE,
					'dark:dark light:light motion:motion shape:shape spacing:spacing typography:typography',
				);
				expect(htmlElement).toHaveAttribute(COLOR_MODE_ATTRIBUTE, 'light');
				expect(htmlElement).toHaveAttribute(CONTRAST_MODE_ATTRIBUTE, 'more');
				expect(htmlElement).toHaveAttribute(CUSTOM_THEME_ATTRIBUTE, customStyleHashId);
			});

			it('with platform_increased-contrast-themes off', async () => {
				failGate('platform_increased-contrast-themes');

				await themeSetter({
					light: 'light',
					dark: 'dark',
					shape: 'shape',
					spacing: 'spacing',
					typography: 'typography',
					colorMode: 'light',
					contrastMode: 'more',
					UNSAFE_themeOptions,
				});
				const htmlElement = document.getElementsByTagName('html')[0];
				expect(htmlElement).toHaveAttribute(
					THEME_DATA_ATTRIBUTE,
					'dark:dark light:light motion:motion shape:shape spacing:spacing typography:typography',
				);
				expect(htmlElement).toHaveAttribute(COLOR_MODE_ATTRIBUTE, 'light');
				expect(htmlElement).not.toHaveAttribute(CONTRAST_MODE_ATTRIBUTE, 'more');
				expect(htmlElement).toHaveAttribute(CUSTOM_THEME_ATTRIBUTE, customStyleHashId);
			});
		});

		describe('should set the default themes, color mode, and contrast mode when they are not specified', () => {
			it('with platform_increased-contrast-themes on', async () => {
				passGate('platform_increased-contrast-themes');

				await themeSetter();
				const htmlElement = document.getElementsByTagName('html')[0];
				expect(htmlElement).toHaveAttribute(
					THEME_DATA_ATTRIBUTE,
					'dark:dark light:light motion:motion shape:shape spacing:spacing typography:typography',
				);
				expect(htmlElement).toHaveAttribute(COLOR_MODE_ATTRIBUTE, 'light');
				expect(htmlElement).toHaveAttribute(CONTRAST_MODE_ATTRIBUTE, 'no-preference');
			});

			it('with platform_increased-contrast-themes off', async () => {
				failGate('platform_increased-contrast-themes');

				await themeSetter();
				const htmlElement = document.getElementsByTagName('html')[0];
				expect(htmlElement).toHaveAttribute(
					THEME_DATA_ATTRIBUTE,
					'dark:dark light:light motion:motion shape:shape spacing:spacing typography:typography',
				);
				expect(htmlElement).toHaveAttribute(COLOR_MODE_ATTRIBUTE, 'light');
				expect(htmlElement).not.toHaveAttribute(CONTRAST_MODE_ATTRIBUTE, 'no-preference');
			});
		});

		describe('color mode', () => {
			it('should automatically switch theme by default', async () => {
				setMatchMedia(true);

				await themeSetter({ light: 'light' });
				const htmlElement = document.getElementsByTagName('html')[0];
				await waitFor(() => expect(htmlElement).toHaveAttribute(COLOR_MODE_ATTRIBUTE, 'dark'));
			});

			it('should switch theme correctly when colorMode set to "auto" (light mode)', async () => {
				await themeSetter({ colorMode: 'auto' });
				const htmlElement = document.getElementsByTagName('html')[0];
				await waitFor(() => expect(htmlElement).toHaveAttribute(COLOR_MODE_ATTRIBUTE, 'light'));
			});

			it('should switch theme correctly when colorMode set to "auto" (dark mode)', async () => {
				setMatchMedia(true);

				await themeSetter({ colorMode: 'auto' });
				const htmlElement = document.getElementsByTagName('html')[0];
				await waitFor(() => expect(htmlElement).toHaveAttribute(COLOR_MODE_ATTRIBUTE, 'dark'));
			});
		});

		describe('contrast mode', () => {
			describe('should automatically switch theme by default', () => {
				it('with platform_increased-contrast-themes on', async () => {
					passGate('platform_increased-contrast-themes');

					setMatchMedia(true);

					await themeSetter({ light: 'light' });
					const htmlElement = document.getElementsByTagName('html')[0];
					await waitFor(() => expect(htmlElement).toHaveAttribute(CONTRAST_MODE_ATTRIBUTE, 'more'));
				});

				it('with platform_increased-contrast-themes off', async () => {
					failGate('platform_increased-contrast-themes');

					setMatchMedia(true);

					await themeSetter({ light: 'light' });
					const htmlElement = document.getElementsByTagName('html')[0];
					await waitFor(() =>
						expect(htmlElement).not.toHaveAttribute(CONTRAST_MODE_ATTRIBUTE, 'more'),
					);
				});
			});

			describe('should switch theme correctly when contrastMode set to "auto" (no preference)', () => {
				it('with platform_increased-contrast-themes on', async () => {
					passGate('platform_increased-contrast-themes');

					await themeSetter({ contrastMode: 'auto' });
					const htmlElement = document.getElementsByTagName('html')[0];
					await waitFor(() =>
						expect(htmlElement).toHaveAttribute(CONTRAST_MODE_ATTRIBUTE, 'no-preference'),
					);
				});

				it('with platform_increased-contrast-themes off', async () => {
					failGate('platform_increased-contrast-themes');

					await themeSetter({ contrastMode: 'auto' });
					const htmlElement = document.getElementsByTagName('html')[0];
					await waitFor(() =>
						expect(htmlElement).not.toHaveAttribute(CONTRAST_MODE_ATTRIBUTE, 'no-preference'),
					);
				});
			});

			describe('should switch theme correctly when contrastMode set to "auto" (prefers more contrast)', () => {
				it('with platform_increased-contrast-themes on', async () => {
					passGate('platform_increased-contrast-themes');

					setMatchMedia(true);

					await themeSetter({ contrastMode: 'auto' });
					const htmlElement = document.getElementsByTagName('html')[0];
					await waitFor(() => expect(htmlElement).toHaveAttribute(CONTRAST_MODE_ATTRIBUTE, 'more'));
				});

				it('with platform_increased-contrast-themes off', async () => {
					failGate('platform_increased-contrast-themes');

					setMatchMedia(true);

					await themeSetter({ contrastMode: 'auto' });
					const htmlElement = document.getElementsByTagName('html')[0];
					await waitFor(() =>
						expect(htmlElement).not.toHaveAttribute(CONTRAST_MODE_ATTRIBUTE, 'more'),
					);
				});
			});
		});

		describe('should set the correct themes, contrast mode, and color mode when a theme loader is provided', () => {
			it('with platform_increased-contrast-themes on', async () => {
				passGate('platform_increased-contrast-themes');

				await themeSetter(
					{
						light: 'light',
						dark: 'dark',
						spacing: 'spacing',
						typography: 'typography',
						shape: 'shape',
						colorMode: 'light',
						contrastMode: 'more',
					},
					__noop,
				);

				const htmlElement = document.getElementsByTagName('html')[0];

				expect(htmlElement).toHaveAttribute(
					THEME_DATA_ATTRIBUTE,
					'dark:dark light:light motion:motion shape:shape spacing:spacing typography:typography',
				);

				expect(htmlElement).toHaveAttribute(COLOR_MODE_ATTRIBUTE, 'light');
				expect(htmlElement).toHaveAttribute(CONTRAST_MODE_ATTRIBUTE, 'more');
			});

			it('with platform_increased-contrast-themes off', async () => {
				failGate('platform_increased-contrast-themes');

				await themeSetter(
					{
						light: 'light',
						dark: 'dark',
						spacing: 'spacing',
						typography: 'typography',
						shape: 'shape',
						colorMode: 'light',
						contrastMode: 'more',
					},
					__noop,
				);

				const htmlElement = document.getElementsByTagName('html')[0];

				expect(htmlElement).toHaveAttribute(
					THEME_DATA_ATTRIBUTE,
					'dark:dark light:light motion:motion shape:shape spacing:spacing typography:typography',
				);

				expect(htmlElement).toHaveAttribute(COLOR_MODE_ATTRIBUTE, 'light');
				expect(htmlElement).not.toHaveAttribute(CONTRAST_MODE_ATTRIBUTE, 'more');
			});
		});

		describe('should use the provided theme loader to load styles', () => {
			it('with platform_increased-contrast-themes on', async () => {
				passGate('platform_increased-contrast-themes');

				const themeLoaderMock = jest.fn();

				await themeSetter(
					{
						light: 'light',
						dark: 'dark',
						spacing: 'spacing',
						typography: 'typography',
						colorMode: 'light',
						shape: 'shape',
					},
					themeLoaderMock,
				);

				// Should be called for each theme it injects (light, increased contrast, motion, spacing, typography, shape)
				expect(themeLoaderMock).toHaveBeenCalledTimes(6);

				await waitFor(() => {
					// There should be no style elements since the default theme loader should not be called
					const styleElements = document.getElementsByTagName('style');
					expect(styleElements).toHaveLength(0);
				});
			});

			it('with platform_increased-contrast-themes off', async () => {
				failGate('platform_increased-contrast-themes');

				const themeLoaderMock = jest.fn();

				await themeSetter(
					{
						light: 'light',
						dark: 'dark',
						spacing: 'spacing',
						typography: 'typography',
						colorMode: 'light',
						shape: 'shape',
					},
					themeLoaderMock,
				);

				// Should be called for each theme it injects (light, motion, spacing, typography, shape)
				expect(themeLoaderMock).toHaveBeenCalledTimes(5);

				await waitFor(() => {
					// There should be no style elements since the default theme loader should not be called
					const styleElements = document.getElementsByTagName('style');
					expect(styleElements).toHaveLength(0);
				});
			});
		});
	});
});
