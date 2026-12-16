import {
	darkViolationsVisualRefresh,
	lightViolationsVisualRefresh,
} from './contrast-violation-registry.mock';

import checkThemePairContrasts, {
	type lightResults,
} from '../../../examples/contrast-checker-utils/utils/check-pair-contrasts';
import rawTokensDark from '../../artifacts/tokens-raw/atlassian-dark';
import rawTokensLight from '../../artifacts/tokens-raw/atlassian-light';

const getViolations = (
	results: typeof lightResults.fullResults,
): ({ foreground: string; background: string } | undefined)[] =>
	Object.keys(results)
		.map((key) => {
			const pair = results[key];
			// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
			if (!pair.isInteraction && !pair.middleLayer && pair.meetsRequiredContrast === 'FAIL') {
				return {
					// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
					foreground: pair.foreground,
					// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
					background: pair.background,
				};
			}
		})
		.filter(Boolean);

describe('Contrast checking for valid token pairings should pass', () => {
	it('should have the same violations for light mode', () => {
		const visualRefreshLight = checkThemePairContrasts(rawTokensLight, 'light').fullResults;
		const newLightViolations = getViolations(visualRefreshLight);
		expect(newLightViolations).toEqual(lightViolationsVisualRefresh);
	});
	it('should have the same violations for dark mode', () => {
		const visualRefreshDark = checkThemePairContrasts(rawTokensDark, 'dark').fullResults;
		const newDarkViolations = getViolations(visualRefreshDark);
		expect(newDarkViolations).toEqual(darkViolationsVisualRefresh);
	});
});
