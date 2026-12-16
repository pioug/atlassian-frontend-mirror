// TODO: Fix imports
// import { generateTheme, GenerateThemeArgs } from '../../../';

import { generateTheme } from '../../../theme/theme-generator';
import { type GenerateThemeArgs } from '../../../theme/types';
import { expectedThemes } from './_expected-themes';
import { colorSchemes } from './_theme-data';

type Component = 'search' | 'skeleton' | 'primaryButton' | 'navigation' | 'iconButton' | 'create';

describe('generateTheme', () => {
	colorSchemes.forEach((colorScheme: GenerateThemeArgs, i) => {
		describe(`${colorScheme.name} theme`, () => {
			const theme = generateTheme(colorScheme).mode;

			Object.keys(theme).forEach((component) => {
				it(`should match theme object for "${component}"`, () => {
					const componentTheme = theme[component as Component];
					// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
					const expectedComponent = expectedThemes[i].mode[component as Component];
					expect(Object.keys(componentTheme).sort()).toEqual(Object.keys(expectedComponent).sort());
					expect(componentTheme).toEqual(expectedComponent);
				});
			});
		});
	});
});
