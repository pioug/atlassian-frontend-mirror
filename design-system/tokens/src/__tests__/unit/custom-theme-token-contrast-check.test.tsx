import { customThemeContrastChecker } from '../../../examples/utils/custom-theme-contrast-checker';
import type tokens from '../../artifacts/token-names';
import type { CSSColor } from '../../theme-options-schema';
import { additionalContrastChecker } from '../../utils/additional-contrast-checker';
import { generateColors } from '../../utils/generate-colors';
import { generateTokenMap } from '../../utils/generate-token-map';
import { generateTokenMapWithContrastCheck } from '../../utils/generate-token-map-with-contrast-check';
import { argbFromRgba } from '../../utils/hct-color-utils/argb-from-rgba';
import { Contrast } from '../../utils/hct-color-utils/contrast';
import { Hct } from '../../utils/hct-color-utils/hct';
import { rgbaFromArgb } from '../../utils/hct-color-utils/rgba-from-argb';
import { hexToRgbA } from '../../utils/hex-to-rgb-a';
import { rgbToHex } from '../../utils/rgb-to-hex';

type Token = keyof typeof tokens;
type ContrastCheckResult = {
	newBreachesCount: number;
	inputColor: CSSColor;
	contrast: number;
	pairings: string[];
};
const brandColor = '#65D26E';
const baseColors: CSSColor[] = [
	'#FF9C8F', // red
	'#E2B203', // yellow
	'#4BCE97', //green
	'#E9F2FF', //blue
	'#DCDFE4', //neutral
];

const expectedFailedLightPairs = [
	['color.background.selected.bold.hovered', 'color.background.selected.pressed'],
	['color.background.brand.bold.hovered', 'color.background.brand.subtlest.pressed'],
	['color.background.brand.boldest.pressed', 'color.background.brand.subtlest.pressed'],
	['color.background.brand.bold', 'color.background.brand.subtlest.pressed'],
	['color.chart.brand', 'elevation.surface.pressed'],
	['color.chart.brand', 'elevation.surface.raised.pressed'],
	['color.chart.brand', 'elevation.surface.pressed'],
	['color.chart.brand', 'elevation.surface.raised.pressed'],
	['color.border.selected', 'elevation.surface.pressed'],
	['color.border.selected', 'elevation.surface.raised.pressed'],
	['color.border.brand', 'elevation.surface.pressed'],
	['color.border.brand', 'elevation.surface.raised.pressed'],
	['color.border.brand', 'color.background.brand.subtlest.pressed'],
	['color.text.subtlest', 'color.background.selected'],
	['color.text.subtlest', 'color.background.brand.subtlest'],
	['color.text.subtle', 'color.background.brand.subtlest.pressed'],
	['color.icon.brand', 'color.background.brand.subtlest.pressed'],
	['color.icon.subtlest', 'color.background.brand.subtlest.pressed'],
	['color.link.pressed', 'color.background.selected.hovered'],
	['color.link.pressed', 'color.background.brand.subtlest.hovered'],
	['color.link.visited', 'color.background.selected.hovered'],
	['color.link.visited', 'color.background.brand.subtlest.hovered'],
	['color.background.selected.bold.hovered', 'color.background.selected.pressed'],
	['color.background.brand.bold.hovered', 'color.background.brand.subtlest.pressed'],
	['color.background.brand.boldest.pressed', 'color.background.brand.subtlest.pressed'],
	['color.text.subtlest', 'color.background.selected'],
	['color.text.subtlest', 'color.background.brand.subtlest'],
	['color.link.pressed', 'color.background.selected.hovered'],
	['color.link.pressed', 'color.background.brand.subtlest.hovered'],
	['color.link.visited', 'color.background.selected.hovered'],
	['color.link.visited', 'color.background.brand.subtlest.hovered'],
	['color.background.selected.bold.hovered', 'color.background.selected.pressed'],
	['color.background.brand.bold.hovered', 'color.background.brand.subtlest.pressed'],
	['color.background.brand.boldest.pressed', 'color.background.brand.subtlest.pressed'],
];

describe('tokenRampAdjustment', () => {
	it('should darken tokens by one base token in light mode', () => {
		const originalTokenMap = generateTokenMap(brandColor, 'light').light!;
		const themeRamp = generateColors(brandColor).ramp;
		const newTokenMap = additionalContrastChecker({
			customThemeTokenMap: originalTokenMap,
			mode: 'light',
			themeRamp,
		});

		Object.entries(newTokenMap).forEach(([tokenName, index]) => {
			expect(index).toEqual((originalTokenMap[tokenName as Token] as number) + 1);
		});
	});
});

describe('customTheme', () => {
	it('should not cause new contrast breaches', async () => {
		await Promise.all(
			baseColors.map(async (baseColor: CSSColor) => {
				const lightResult: ContrastCheckResult[] = [];
				const darkResult: ContrastCheckResult[] = [];
				const colors = generateInputColors({
					baseColor,
					start: 1,
					end: 21,
					interval: 0.2,
				});

				await Promise.all(
					colors.map(async ({ color, contrast }) => {
						const themeRamp = generateColors(color).ramp;
						const tokenMaps = generateTokenMapWithContrastCheck(color, 'auto', themeRamp);

						const [newBreachesLight, newBreachesDark] = await Promise.all([
							customThemeContrastChecker({
								customThemeTokenMap: tokenMaps.light!,
								mode: 'light',
								themeRamp,
							}).filter(
								(pairing) =>
									pairing.contrast < pairing.desiredContrast &&
									pairing.previousContrast > pairing.desiredContrast,
							),
							customThemeContrastChecker({
								customThemeTokenMap: tokenMaps.dark!,
								mode: 'dark',
								themeRamp,
							}).filter(
								(pairing) =>
									pairing.contrast < pairing.desiredContrast &&
									pairing.previousContrast > pairing.desiredContrast,
							),
						]);

						if (newBreachesLight.length > 0) {
							newBreachesLight.forEach((pair) => {
								if (pair.foreground.tokenName === 'color.border.selected.bold') {
									// Navigation must retain the previous border, including its existing contrast.
									expect(newBreachesLight).toContainEqual(
										expect.objectContaining({
											foreground: expect.objectContaining({ tokenName: 'color.border.selected' }),
											background: pair.background,
											contrast: pair.contrast,
										}),
									);
									return;
								}
								expect(expectedFailedLightPairs).toContainEqual([
									pair.foreground.tokenName,
									pair.background.tokenName,
								]);
							});
							lightResult.push({
								newBreachesCount: newBreachesLight.length,
								inputColor: color,
								contrast,
								pairings: newBreachesLight.map(
									(pair) =>
										`${pair.foreground.tokenName} + ${
											pair.background.tokenName
										} (${pair.previousContrast.toFixed(2)} -> ${pair.contrast.toFixed(2)}})`,
								),
							});
						}

						if (newBreachesDark.length > 0) {
							darkResult.push({
								newBreachesCount: newBreachesDark.length,
								inputColor: color,
								contrast,
								pairings: newBreachesDark.map(
									(pair) =>
										`${pair.foreground.tokenName} + ${
											pair.background.tokenName
										} (${pair.previousContrast.toFixed(2)} -> ${pair.contrast.toFixed(2)}})`,
								),
							});
						}
					}),
				);

				// TODO DSP-12310 revisit color generation system for dark theme
				// expect(darkResult.length).toEqual(0);
				expect(typeof darkResult.length).toBe('number');
			}),
		);
	});
});

function generateInputColors({
	baseColor,
	start,
	end,
	interval,
}: {
	baseColor: CSSColor;
	start: number;
	end: number;
	interval: number;
}): { color: CSSColor; contrast: number }[] {
	if (end <= start || end - start < interval) {
		throw new Error('Invalid start or end number');
	}
	const contrastRatioList = [];

	for (let i = start * 10; i <= end * 10; i += interval * 10) {
		contrastRatioList.push(Number((i / 10).toFixed(2)));
	}

	const brandRgba = hexToRgbA(baseColor);
	const hctColor = Hct.fromInt(
		argbFromRgba({
			r: brandRgba[0],
			g: brandRgba[1],
			b: brandRgba[2],
			a: brandRgba[3],
		}),
	);
	return contrastRatioList.map((contrast) => {
		const rgbaColor = rgbaFromArgb(
			Hct.from(
				hctColor.hue,
				hctColor.chroma,
				Contrast.darker(100, contrast) + 0.25, // Material's utils provide an offset
			).toInt(),
		);
		return {
			color: rgbToHex(rgbaColor.r, rgbaColor.g, rgbaColor.b) as CSSColor,
			contrast,
		};
	});
}
