import React from 'react';

import { cssMap, cx, type StrictXCSSProp } from '@atlaskit/css';

type ColorHoverXCSS = StrictXCSSProp<'color', '&:hover'>;
type RequiredColorXCSS = StrictXCSSProp<
	'color' | 'backgroundColor',
	never,
	{ requiredProperties: 'color'; requiredPseudos: never }
>;

const mapStyles = cssMap({
	text: {
		color: 'var(--ds-link)',
		'&:hover': { color: 'var(--ds-link)' },
	},
	surface: {
		backgroundColor: 'var(--ds-surface)',
	},
});

const StrictTarget = (_props: { xcss?: ColorHoverXCSS }) => null;

describe('StrictXCSSProp type contract', () => {
	it('enforces allowed properties, pseudos, canonical media queries, design tokens, required properties, and strict mode', () => {
		const validStrictXcss: ColorHoverXCSS = {
			color: 'var(--ds-link)',
			'&:hover': { color: 'var(--ds-link)' },
			'@media all': { color: 'var(--ds-link)' },
		};
		const disallowedPropertyXcss: ColorHoverXCSS = {
			// @ts-expect-error Disallowed property outside TAllowedProperties.
			backgroundColor: 'var(--ds-surface)',
		};
		const rawTokenValueXcss: ColorHoverXCSS = {
			// @ts-expect-error Raw untokenized values remain rejected by DesignTokenStyles.
			color: 'red',
		};
		const disallowedPseudoXcss: ColorHoverXCSS = {
			// @ts-expect-error Disallowed pseudo outside TAllowedPseudos.
			'&:active': { color: 'var(--ds-link)' },
		};
		const disallowedMediaXcss: ColorHoverXCSS = {
			// @ts-expect-error Non-canonical media query rejected by MediaQuery.
			'@media (min-width: 1px)': { color: 'var(--ds-link)' },
		};
		const looseOnlyMediaXcss: ColorHoverXCSS = {
			// @ts-expect-error Loose-only `@media [loose]` rule is blocked in `'strict'` mode.
			'@media [loose]': { color: 'var(--ds-link)' },
		};
		const validRequiredXcss: RequiredColorXCSS = {
			color: 'var(--ds-link)',
		};
		// @ts-expect-error Missing required `color` property declared in TRequiredProperties.
		const missingRequiredXcss: RequiredColorXCSS = {
			backgroundColor: 'var(--ds-surface)',
		};

		const validFromCssMap = <StrictTarget xcss={mapStyles.text} />;
		const validFromCx = <StrictTarget xcss={cx(mapStyles.text, false, undefined)} />;
		// @ts-expect-error Disallowed `backgroundColor` from cssMap entry rejected by StrictXCSSProp.
		const disallowedFromCssMap: ColorHoverXCSS = mapStyles.surface;
		type CxMixedResult = ReturnType<typeof cx<[typeof mapStyles.text, typeof mapStyles.surface]>>;
		// @ts-expect-error Disallowed `backgroundColor` propagated through cx() rejected by StrictXCSSProp.
		const disallowedFromCx: ColorHoverXCSS = {} as CxMixedResult;

		expect(validStrictXcss).toBeDefined();
		expect(disallowedPropertyXcss).toBeDefined();
		expect(rawTokenValueXcss).toBeDefined();
		expect(disallowedPseudoXcss).toBeDefined();
		expect(disallowedMediaXcss).toBeDefined();
		expect(looseOnlyMediaXcss).toBeDefined();
		expect(validRequiredXcss).toBeDefined();
		expect(missingRequiredXcss).toBeDefined();
		expect(validFromCssMap).toBeDefined();
		expect(validFromCx).toBeDefined();
		expect(disallowedFromCssMap).toBeDefined();
		expect(disallowedFromCx).toBeDefined();
	});
});
