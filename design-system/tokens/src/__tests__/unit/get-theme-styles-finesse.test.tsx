import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import getThemeStyles, { type ThemeStyles } from '../../get-theme-styles';

function getThemeData(themes: ThemeStyles[]) {
	return themes.reduce((acc: Omit<ThemeStyles, 'css'>[], { css: _css, ...rest }) => {
		acc.push({ ...rest });
		return acc;
	}, []);
}

describe('getThemeStyles finesse overrides', () => {
	it.each([true, false])(
		'preserves blue drag feedback with Finesse enabled: %s',
		async (enabled) => {
			if (enabled) {
				passGate('platform-dst-tokens-finesse');
			} else {
				failGate('platform-dst-tokens-finesse');
			}

			const results = await getThemeStyles({ contrastMode: 'no-preference' });
			for (const id of ['light', 'dark']) {
				const base = results.find((theme) => theme.id === id);
				const finesse = results.find((theme) => theme.id === `${id}-finesse`);
				for (const property of [
					'--ds-border-dropindicator',
					'--ds-border-dropindicator-warning',
					'--ds-background-droptarget',
					'--ds-background-droptarget-hovered',
					'--ds-background-draghandle',
					'--ds-background-draghandle-hovered',
					'--ds-background-draghandle-pressed',
				]) {
					expect(base?.css).toContain(`${property}:`);
					if (enabled) {
						expect(finesse).toBeDefined();
						expect(finesse?.css).not.toContain(`${property}:`);
					}
				}
			}
		},
	);

	it.each([
		['light', '#292A2E'],
		['dark', '#CECFD2'],
	])('uses the original selected border for bold in %s Finesse themes', async (mode, original) => {
		passGate('platform-dst-tokens-finesse');
		passGate('platform_increased-contrast-themes');

		const themes = await getThemeStyles('all');
		for (const id of [`${mode}-finesse`, `${mode}-increased-contrast-finesse`]) {
			const css = themes.find((theme) => theme.id === id)?.css;
			expect(css).toContain('--ds-border-selected-bold: ' + original);
		}
	});

	it.each([
		['light', '#1868DB'],
		['dark', '#669DF1'],
		['light-increased-contrast', '#1558BC'],
		['dark-increased-contrast', '#8FB8F6'],
	])('preserves %s selected colours with Finesse off', async (id, original) => {
		failGate('platform-dst-tokens-finesse');
		passGate('platform_increased-contrast-themes');

		const themes = await getThemeStyles('all');
		const css = themes.find((theme) => theme.id === id)?.css;
		expect(css).toContain('--ds-border-selected: ' + original);
		expect(css).toContain('--ds-border-selected-bold: ' + original);
		expect(css).toContain('--ds-icon-selected: ' + original);
	});

	it('includes only state-relevant finesse overrides when the gate is on', async () => {
		passGate('platform-dst-tokens-finesse');
		failGate('platform_increased-contrast-themes');

		const results = await getThemeStyles({ contrastMode: 'no-preference' });
		const allResults = await getThemeStyles('all');

		expect(getThemeData(results)).toEqual([
			{ id: 'light', attrs: { 'data-theme': 'light' } },
			{ id: 'dark', attrs: { 'data-theme': 'dark' } },
			{ id: 'shape', attrs: { 'data-theme': 'shape' } },
			{ id: 'spacing', attrs: { 'data-theme': 'spacing' } },
			{ id: 'typography', attrs: { 'data-theme': 'typography' } },
			{ id: 'motion', attrs: { 'data-theme': 'motion' } },
			{ id: 'light-finesse', attrs: { 'data-theme': 'light-finesse' } },
			{ id: 'dark-finesse', attrs: { 'data-theme': 'dark-finesse' } },
			{ id: 'typography-finesse', attrs: { 'data-theme': 'typography-finesse' } },
		]);
		expect(getThemeData(allResults)).toEqual([
			{ id: 'light', attrs: { 'data-theme': 'light' } },
			{ id: 'light-future', attrs: { 'data-theme': 'light-future' } },
			{ id: 'UNSAFE-dynamic', attrs: { 'data-theme': 'UNSAFE-dynamic' } },
			{ id: 'UNSAFE-dynamic-dark', attrs: { 'data-theme': 'UNSAFE-dynamic-dark' } },
			{ id: 'UNSAFE-test-light', attrs: { 'data-theme': 'UNSAFE-test-light' } },
			{ id: 'dark', attrs: { 'data-theme': 'dark' } },
			{ id: 'UNSAFE-test-dark', attrs: { 'data-theme': 'UNSAFE-test-dark' } },
			{ id: 'dark-future', attrs: { 'data-theme': 'dark-future' } },
			{ id: 'spacing', attrs: { 'data-theme': 'spacing' } },
			{ id: 'UNSAFE-spacing', attrs: { 'data-theme': 'UNSAFE-spacing' } },
			{ id: 'shape', attrs: { 'data-theme': 'shape' } },
			{ id: 'typography', attrs: { 'data-theme': 'typography' } },
			{ id: 'UNSAFE-typography', attrs: { 'data-theme': 'UNSAFE-typography' } },
			{ id: 'motion', attrs: { 'data-theme': 'motion' } },
			{ id: 'light-finesse', attrs: { 'data-theme': 'light-finesse' } },
			{ id: 'dark-finesse', attrs: { 'data-theme': 'dark-finesse' } },
			{ id: 'typography-finesse', attrs: { 'data-theme': 'typography-finesse' } },
		]);

		const testLight = allResults.find(({ id }) => id === 'UNSAFE-test-light');
		expect(testLight?.css).toContain('--ds-background-brand-bold: #964AC0');
		expect(testLight?.css).toContain('--ds-background-selected-bold: #227D9B');
		const lightFinesse = results.find(({ id }) => id === 'light-finesse');
		expect(lightFinesse?.css).not.toContain('--ds-border-focused');
		expect(lightFinesse?.css).toContain('--ds-background-selected: #0515240F');
		expect(lightFinesse?.css).toContain('--ds-background-neutral-subtle-hovered: #17171708');
		expect(lightFinesse?.css).toContain('--ds-background-neutral-subtle-pressed: #0515240F');

		const darkFinesse = results.find(({ id }) => id === 'dark-finesse');
		expect(darkFinesse?.css).toContain('--ds-background-neutral-subtle-hovered: #BDBDBD0A');
		expect(darkFinesse?.css).toContain('--ds-background-neutral-subtle-pressed: #CECED912');

		const typographyFinesse = results.find(({ id }) => id === 'typography-finesse');
		for (const size of ['xxlarge', 'xlarge', 'large', 'medium', 'small', 'xsmall', 'xxsmall']) {
			expect(typographyFinesse?.css).toContain(`--ds-font-heading-${size}: normal 600`);
		}
		expect(typographyFinesse?.css).not.toContain('--ds-font-body');
		expect(typographyFinesse?.css).not.toContain('--ds-font-weight-bold');
	});

	it('excludes all finesse overrides when the gate is off', async () => {
		failGate('platform-dst-tokens-finesse');
		failGate('platform_increased-contrast-themes');

		const results = await getThemeStyles({ contrastMode: 'no-preference' });
		const allResults = await getThemeStyles('all');

		const typography = results.find(({ id }) => id === 'typography');
		for (const size of ['xxlarge', 'xlarge', 'large', 'medium', 'small', 'xsmall', 'xxsmall']) {
			expect(typography?.css).toContain(`--ds-font-heading-${size}: normal 653`);
		}

		expect(getThemeData(results)).toEqual([
			{ id: 'light', attrs: { 'data-theme': 'light' } },
			{ id: 'dark', attrs: { 'data-theme': 'dark' } },
			{ id: 'shape', attrs: { 'data-theme': 'shape' } },
			{ id: 'spacing', attrs: { 'data-theme': 'spacing' } },
			{ id: 'typography', attrs: { 'data-theme': 'typography' } },
			{ id: 'motion', attrs: { 'data-theme': 'motion' } },
		]);
		expect(getThemeData(allResults)).toEqual([
			{ id: 'light', attrs: { 'data-theme': 'light' } },
			{ id: 'light-future', attrs: { 'data-theme': 'light-future' } },
			{ id: 'UNSAFE-dynamic', attrs: { 'data-theme': 'UNSAFE-dynamic' } },
			{ id: 'UNSAFE-dynamic-dark', attrs: { 'data-theme': 'UNSAFE-dynamic-dark' } },
			{ id: 'UNSAFE-test-light', attrs: { 'data-theme': 'UNSAFE-test-light' } },
			{ id: 'dark', attrs: { 'data-theme': 'dark' } },
			{ id: 'UNSAFE-test-dark', attrs: { 'data-theme': 'UNSAFE-test-dark' } },
			{ id: 'dark-future', attrs: { 'data-theme': 'dark-future' } },
			{ id: 'spacing', attrs: { 'data-theme': 'spacing' } },
			{ id: 'UNSAFE-spacing', attrs: { 'data-theme': 'UNSAFE-spacing' } },
			{ id: 'shape', attrs: { 'data-theme': 'shape' } },
			{ id: 'typography', attrs: { 'data-theme': 'typography' } },
			{ id: 'UNSAFE-typography', attrs: { 'data-theme': 'UNSAFE-typography' } },
			{ id: 'motion', attrs: { 'data-theme': 'motion' } },
		]);
	});
});
