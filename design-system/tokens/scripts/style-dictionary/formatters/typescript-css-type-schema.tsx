import type { Format, TransformedToken } from 'style-dictionary';

import format from '@af/formatting/sync';
import { createSignedArtifact } from '@atlassian/codegen/signed-artifact';

import { getCSSCustomProperty } from '../../../src/utils/get-css-custom-property';

function mapToCssVar(tokens: TransformedToken[]) {
	return tokens.map((token) => `'var(${getCSSCustomProperty(token.path)})'`).join(' | ');
}

const fontShorthandTokenMatcher = /^font\.(heading|body|metric|code)(\.([a-z_]+|\[default\]))?$/i;

const formatter: Format['formatter'] = ({ dictionary }) => {
	const tokens = dictionary.allTokens.filter((token) => {
		const attributes = token.attributes || {};
		const isToken = attributes.group !== 'palette';
		const isPublicToken = attributes.state !== 'deleted';

		return isToken && isPublicToken;
	});

	const backgroundColor: TransformedToken[] = [];
	const backgroundColorHovered: TransformedToken[] = [];
	const backgroundColorPressed: TransformedToken[] = [];
	const borderColor: TransformedToken[] = [];
	const borderWidth: TransformedToken[] = [];
	const borderRadius: TransformedToken[] = [];
	const space: TransformedToken[] = [];
	const gapSpace: TransformedToken[] = [];
	const insetSpace: TransformedToken[] = [];
	const shadow: TransformedToken[] = [];
	const textColor: TransformedToken[] = [];
	const textColorPressed: TransformedToken[] = [];
	const iconColor: TransformedToken[] = [];
	const iconColorPressed: TransformedToken[] = [];
	const opacity: TransformedToken[] = [];
	const fontShorthand: TransformedToken[] = [];
	const fontWeight: TransformedToken[] = [];
	const fontFamily: TransformedToken[] = [];
	const motion: TransformedToken[] = [];
	const motionDuration: TransformedToken[] = [];
	const motionEasing: TransformedToken[] = [];
	const motionKeyframes: TransformedToken[] = [];
	const motionIconography: TransformedToken[] = [];

	for (let i = 0; i < tokens.length; i++) {
		const token = tokens[i];

		// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
		if (token.attributes?.group === 'palette' || token.attributes?.state === 'deleted') {
			// Skip palette / experimental / deleted tokens.
			continue;
		}

		if (
			// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
			token.path.includes('background') ||
			// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
			token.path.includes('surface') ||
			// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
			token.path.includes('skeleton')
		) {
			// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
			if (token.path.includes('hovered')) {
				// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
				backgroundColorHovered.push(token);
				// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
			} else if (token.path.includes('pressed')) {
				// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
				backgroundColorPressed.push(token);
			} else {
				// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
				backgroundColor.push(token);
			}
		}

		if (
			// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
			token.path.includes('color') &&
			// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
			(token.path.includes('icon') || token.path.includes('link'))
		) {
			// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
			if (token.path.includes('pressed')) {
				// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
				iconColorPressed.push(token);
			} else {
				// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
				iconColor.push(token);
			}
		}

		// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
		if (token.path.includes('color') && token.path.includes('border')) {
			// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
			borderColor.push(token);
		}

		if (
			// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
			token.path.includes('border') &&
			// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
			token.path.includes('width') &&
			// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
			token.attributes?.state !== 'deprecated'
		) {
			// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
			borderWidth.push(token);
		}

		// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
		if (token.path.includes('radius') && token.attributes?.state !== 'deprecated') {
			// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
			borderRadius.push(token);
		}

		// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
		if (token.path.includes('space')) {
			// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
			if (token.path[1] === 'gap') {
				// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
				gapSpace.push(token);
				// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
			} else if (token.path[1] === 'inset') {
				// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
				insetSpace.push(token);
			} else {
				// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
				space.push(token);
			}
		}

		// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
		if (token.path.includes('shadow')) {
			// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
			shadow.push(token);
		}

		// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
		if (token.path.includes('text') || token.path.includes('link')) {
			// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
			if (token.path.includes('pressed')) {
				// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
				textColorPressed.push(token);
			} else {
				// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
				textColor.push(token);
			}
		}

		// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
		if (token.path.includes('opacity')) {
			// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
			opacity.push(token);
		}

		// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
		if (token.path.includes('weight')) {
			// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
			fontWeight.push(token);
		}

		// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
		if (token.path.includes('family')) {
			// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
			fontFamily.push(token);
		}

		// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
		if (token.path.includes('motion')) {
			// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
			if (token.path.includes('duration')) {
				// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
				motionDuration.push(token);
				// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
			} else if (token.path.includes('easing')) {
				// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
				motionEasing.push(token);
				// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
			} else if (token.path.includes('keyframe')) {
				// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
				motionKeyframes.push(token);
			} else if (
				// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
				token.path.includes('iconography') &&
				// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
				(token.path.includes('enter') || token.path.includes('exit'))
			) {
				// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
				motionIconography.push(token);
			} else {
				// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
				motion.push(token);
			}
		}

		// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
		if (fontShorthandTokenMatcher.test(token.name)) {
			// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
			fontShorthand.push(token);
		}
	}

	const source = format(
		`
export type BackgroundColorHovered = ${mapToCssVar(backgroundColorHovered)};
export type BackgroundColorPressed = ${mapToCssVar(backgroundColorPressed)};
export type BackgroundColor = 'transparent' | 'currentcolor' | BackgroundColorHovered | BackgroundColorPressed | ${mapToCssVar(backgroundColor)};
export type FontShorthand = ${mapToCssVar(fontShorthand)};
export type IconColorPressed = ${mapToCssVar(iconColorPressed)};
export type IconColor = IconColorPressed | ${mapToCssVar(iconColor)};
export type BorderColor = 'transparent' | ${mapToCssVar(borderColor)};
export type BorderRadius = ${mapToCssVar(borderRadius)} | 0 | '0'| 'inherit';
export type BorderWidth = ${mapToCssVar(borderWidth)} | 0 | '0';
export type BorderShorthand = 'none' | \`\${BorderWidth} solid \${BorderColor}\`;
type NumericSize = \`\${number}px\` | \`\${number}rem\` | \`\${number}vh\` | \`\${number}vw\` | \`\${number}%\`;
export type SizeIntrinsic = 'min-content' | 'max-content' | 'fit-content' | 'auto' | NumericSize | \`min(\${NumericSize}, \${NumericSize})\` | \`max(\${NumericSize}, \${NumericSize})\` | 0 | '0';
export type Space = ${mapToCssVar(space)} | 0 | '0';
export type SpaceGap = Space | ${mapToCssVar(gapSpace)};
export type SpacePadding = Space | ${mapToCssVar(insetSpace)};
export type SpaceMargin = SpaceGap | 'auto' | '0 auto';
export type SpaceInset = Space | '50%';
export type Shadow = ${mapToCssVar(shadow)} | 'initial';
export type TextColorPressed = ${mapToCssVar(textColorPressed)};
export type TextColor = 'transparent' | TextColorPressed | ${mapToCssVar(textColor)}
export type Opacity = ${mapToCssVar(opacity)} | 0 | 1 | '0' | '1';
export type FontWeight = ${mapToCssVar(fontWeight)} | 'inherit' | 'initial' | 'unset';
export type FontFamily = ${mapToCssVar(fontFamily)};
export type MotionDuration = ${mapToCssVar(motionDuration)};
export type MotionEasing = ${mapToCssVar(motionEasing)};
export type MotionKeyframes = ${mapToCssVar(motionKeyframes)};
export type Motion = ${mapToCssVar(motion)};
export type MotionIconography = ${mapToCssVar(motionIconography)};

export interface CSSPropertiesHovered {
	backgroundColor: BackgroundColorHovered;
}

export interface CSSPropertiesActive {
	backgroundColor: BackgroundColorPressed;
	color: TextColorPressed;
}

export interface DesignTokenStyles {
	'&:active': CSSPropertiesActive;
	'&:hover': CSSPropertiesHovered;
	border: BorderShorthand;
	borderBlock: BorderShorthand;
	borderBlockEnd: BorderShorthand;
	borderBlockStart: BorderShorthand;
	borderBottom: BorderShorthand;
	borderInline: BorderShorthand;
	borderInlineEnd: BorderShorthand;
	borderInlineStart: BorderShorthand;
	borderLeft: BorderShorthand;
	borderRight: BorderShorthand;
	borderTop: BorderShorthand;
	appearance: 'none' | 'auto';
	background: never;
	backgroundColor: BackgroundColor;
	blockSize: SizeIntrinsic;
	borderBlockColor: BorderColor;
	borderBlockEndColor: BorderColor;
	borderBlockEndWidth: BorderWidth;
	borderBlockStartColor: BorderColor;
	borderBlockStartWidth: BorderWidth;
	borderBlockWidth: BorderWidth;
	borderBottomColor: BorderColor;
	borderBottomLeftRadius: BorderRadius;
	borderBottomRightRadius: BorderRadius;
	borderBottomWidth: BorderWidth;
	borderColor: BorderColor;
	borderEndEndRadius: BorderRadius;
	borderEndStartRadius: BorderRadius;
	borderInlineColor: BorderColor;
	borderInlineEndColor: BorderColor;
	borderInlineEndWidth: BorderWidth;
	borderInlineStartColor: BorderColor;
	borderInlineStartWidth: BorderWidth;
	borderInlineWidth: BorderWidth;
	borderLeftColor: BorderColor;
	borderLeftWidth: BorderWidth;
	borderRadius: BorderRadius;
	borderRightColor: BorderColor;
	borderRightWidth: BorderWidth;
	borderStartEndRadius: BorderRadius;
	borderStartStartRadius: BorderRadius;
	borderTopColor: BorderColor;
	borderTopLeftRadius: BorderRadius;
	borderTopRightRadius: BorderRadius;
	borderTopWidth: BorderWidth;
	borderWidth: BorderWidth;
	bottom: SpaceInset;
	boxShadow: Shadow;
	boxSizing: 'border-box';
	clear: never;
	clip: never;
	color: TextColor;
	columnGap: SpaceGap;
	container: never;
	containerName: never;
	containerType: never;
	float: never;
	font: FontShorthand;
	fontFamily: FontFamily;
	fontSize: never;
	fontSizeAdjust: never;
	fontStyle: 'normal' | 'italic';
	fontWeight: FontWeight;
	gap: SpaceGap;
	height: SizeIntrinsic;
	inlineSize: SizeIntrinsic;
	inset: SpaceInset;
	insetBlock: SpaceInset;
	insetBlockEnd: SpaceInset;
	insetBlockStart: SpaceInset;
	insetInline: SpaceInset;
	insetInlineEnd: SpaceInset;
	insetInlineStart: SpaceInset;
	left: SpaceInset;
	letterSpacing: never;
	lineHeight: never;
	lineHeightStep: never;
	margin: SpaceMargin;
	marginBlock: SpaceMargin;
	marginBlockEnd: SpaceMargin;
	marginBlockStart: SpaceMargin;
	marginBottom: SpaceMargin;
	marginInline: SpaceMargin;
	marginInlineEnd: SpaceMargin;
	marginInlineStart: SpaceMargin;
	marginLeft: SpaceMargin;
	marginRight: SpaceMargin;
	marginTop: SpaceMargin;
	maxBlockSize: SizeIntrinsic;
	maxHeight: SizeIntrinsic;
	maxInlineSize: SizeIntrinsic;
	maxWidth: SizeIntrinsic;
	minBlockSize: SizeIntrinsic;
	minHeight: SizeIntrinsic;
	minInlineSize: SizeIntrinsic;
	minWidth: SizeIntrinsic;
	opacity: Opacity;
	outlineColor: BorderColor;
	outlineOffset: Space;
	outlineWidth: BorderWidth;
	overflowWrap: 'normal' | 'break-word' | 'anywhere';
	overlay: never;
	padding: SpacePadding;
	paddingBlock: SpacePadding;
	paddingBlockEnd: SpacePadding;
	paddingBlockStart: SpacePadding;
	paddingBottom: SpacePadding;
	paddingInline: SpacePadding;
	paddingInlineEnd: SpacePadding;
	paddingInlineStart: SpacePadding;
	paddingLeft: SpacePadding;
	paddingRight: SpacePadding;
	paddingTop: SpacePadding;
	right: SpaceInset;
	rowGap: SpaceGap;
	textDecorationLine: 'line-through' | 'underline';
	top: SpaceInset;
	userModify: never;
	width: SizeIntrinsic;
	zIndex: -1 | 0 | 1 | 100 | 200 | 300 | 400 | 500 | 510 | 600 | 700 | 800;
}
`,
		'typescript',
	);

	return createSignedArtifact(
		source,
		`yarn build tokens`,
		`Strict design token based typedef representing a subset of safe CSS properties.`,
	);
};

export default formatter;
