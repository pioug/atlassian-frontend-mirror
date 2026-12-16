import { getValueFromShorthand } from './get-value-from-shorthand';
import { type ProcessedCSSLines } from './types';

export function getFontSizeValueInScope(cssProperties: ProcessedCSSLines): number | undefined {
	const fontSizeNode = cssProperties.find(([style]) => {
		const [rawProperty, value] = style.split(':');
		// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
		return /font-size/.test(rawProperty) ? value : null;
	});
	if (!fontSizeNode) {
		return undefined;
	}
	const [_, fontSizeValue] = fontSizeNode[0].split(':');
	if (!fontSizeValue) {
		return undefined;
	}
	return getValueFromShorthand(fontSizeValue)[0] as number;
}
