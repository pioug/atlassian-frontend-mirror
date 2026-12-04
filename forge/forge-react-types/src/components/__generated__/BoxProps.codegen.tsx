/**
 * THIS FILE WAS CREATED VIA CODEGEN DO NOT MODIFY {@see http://go/af-codegen}
 *
 * Extract component prop types from UIKit 2 components - BoxProps
 *
 * @codegen <<SignedSource::8403c8ba0a7182b637d16a80ab0f52ce>>
 * @codegenCommand afm workspace @atlaskit/forge-react-types codegen
 * @codegenDependency ../../../../forge-ui/src/components/UIKit/box/index.tsx <<SignedSource::4019c9c818b55f7fd5c37ed5abfcb48c>>
 */
/* eslint @repo/internal/codegen/signed-source-integrity: "warn" */
/* eslint-disable @atlaskit/design-system/ensure-design-token-usage/preview */
import React from "react";
import { type ColorValue, type CustomSize, type Space, type ThemeHexColor, type MediaQuery, type XcssColorProp, type BorderRadius, tokensMap } from "./tokens.codegen";
import { type SerializedStyles, type CSSObject } from "@emotion/serialize";
import type * as CSS from "csstype";

/**
 * xcss margin and padding. A custom value is one length, the same grammar Box and Pressable padding
 * use: `16px`, `1.5em`, or `2rem`.
 */
declare const XCSS_SPACE_PROPS: readonly ["margin", "marginBlock", "marginBlockEnd", "marginBlockStart", "marginBottom", "marginInline", "marginInlineEnd", "marginInlineStart", "marginLeft", "marginRight", "marginTop", "padding", "paddingBlock", "paddingBlockEnd", "paddingBlockStart", "paddingBottom", "paddingInline", "paddingInlineEnd", "paddingInlineStart", "paddingLeft", "paddingRight", "paddingTop"];
type XcssSpaceProp = (typeof XCSS_SPACE_PROPS)[number];
/**
 * xcss border radius. A custom value is one length, the same grammar as margin and padding:
 * `16px`, `1.5em`, or `2rem`.
 */
declare const XCSS_RADIUS_PROPS: readonly ["borderBottomLeftRadius", "borderBottomRightRadius", "borderEndEndRadius", "borderEndStartRadius", "borderRadius", "borderStartEndRadius", "borderStartStartRadius", "borderTopLeftRadius", "borderTopRightRadius"];
type XcssRadiusProp = (typeof XCSS_RADIUS_PROPS)[number];
/**
 * xcss border width. A custom value is one length, the same grammar as margin and padding:
 * `3px`, `0.25em`, or `0.5rem`.
 */
declare const XCSS_BORDER_WIDTH_PROPS: readonly ["borderBlockEndWidth", "borderBlockStartWidth", "borderBlockWidth", "borderBottomWidth", "borderInlineEndWidth", "borderInlineStartWidth", "borderInlineWidth", "borderLeftWidth", "borderRightWidth", "borderTopWidth", "borderWidth"];
type XcssBorderWidthProp = (typeof XCSS_BORDER_WIDTH_PROPS)[number];
type CSSProperties = CSS.PropertiesFallback<number | string>;
type TokensMap = typeof tokensMap;
type TokensMapPropKey = keyof TokensMap;
type TokenizedProps = {
    [K in TokensMapPropKey]?: K extends XcssColorProp ? string | ThemeHexColor : K extends XcssSpaceProp | XcssBorderWidthProp ? keyof TokensMap[K] | (string & {}) : K extends 'opacity' ? keyof TokensMap[K] | number : keyof TokensMap[K];
};
type RawCSSValue = string & Record<string, never>;
type RelaxedTokenizedProps = {
    [K in TokensMapPropKey]?: K extends XcssColorProp ? string | ThemeHexColor : K extends XcssSpaceProp | XcssBorderWidthProp | XcssRadiusProp ? keyof TokensMap[K] | (string & {}) : K extends 'opacity' ? keyof TokensMap[K] | number | RawCSSValue : keyof TokensMap[K] | RawCSSValue;
};
type AllMedia = MediaQuery | '@media screen and (forced-colors: active), screen and (-ms-high-contrast: active)' | '@media (prefers-color-scheme: dark)' | '@media (prefers-color-scheme: light)' | '@media (prefers-reduced-motion: reduce)';
type StandardCSSProps = Omit<CSSProperties, TokensMapPropKey>;
type RestrictedPropsSpec = RelaxedTokenizedProps & StandardCSSProps;
type SafeCSSObject<SupportedPropKeys extends keyof CSSProperties = keyof CSSProperties, RawCSSPropKeys extends SupportedPropKeys = SupportedPropKeys, RestrictedProps extends RestrictedPropsSpec = RestrictedPropsSpec> = {
    [MQ in AllMedia]?: Omit<SafeCSSObject<SupportedPropKeys, RawCSSPropKeys, RestrictedPropsSpec>, AllMedia>;
} & {
    [Pseudo in CSS.Pseudos]?: Omit<SafeCSSObject<SupportedPropKeys, RawCSSPropKeys, RestrictedPropsSpec>, CSS.Pseudos | AllMedia>;
} & Pick<TokenizedProps, Exclude<Extract<SupportedPropKeys, TokensMapPropKey>, RawCSSPropKeys | keyof RestrictedProps>> & Pick<StandardCSSProps, Exclude<Extract<SupportedPropKeys, keyof StandardCSSProps>, RawCSSPropKeys | keyof RestrictedProps>> & // force standard css prop values for allowCSS: true
Pick<CSSProperties, Extract<RawCSSPropKeys, keyof CSSProperties>> & RestrictedProps;
type XCSSValidatorParam = {
    [key in keyof CSSProperties]: true | {
        supportedValues: Array<RestrictedPropsSpec[key]>;
    } | {
        allowCSS: true;
    };
};
type SupportedPropKeys<U extends XCSSValidatorParam> = Extract<keyof U, keyof CSSProperties>;
type RawCSSPropKeys<U extends XCSSValidatorParam> = Extract<{
    [K in SupportedPropKeys<U>]: U[K] extends {
        allowCSS: true;
    } ? K : never;
}[SupportedPropKeys<U>], SupportedPropKeys<U>>;
type RestrictedPropKeys<U extends XCSSValidatorParam> = Extract<{
    [K in SupportedPropKeys<U>]: U[K] extends {
        supportedValues: Array<RestrictedPropsSpec[K]>;
    } ? K : never;
}[SupportedPropKeys<U>], SupportedPropKeys<U>>;
type RestrictedProps<U extends XCSSValidatorParam> = {
    [K in RestrictedPropKeys<U>]?: U[K] extends {
        supportedValues: infer V;
    } ? V extends ReadonlyArray<infer E> ? K extends XcssRadiusProp ? E | (string & {}) : E : Exclude<V[keyof V], number | ((...args: any[]) => any)> : never;
};
type XCSSPropsValidator<U extends XCSSValidatorParam> = (styleObj: SafeCSSObject<keyof CSSProperties, keyof CSSProperties, RestrictedPropsSpec> | SafeCSSObject<SupportedPropKeys<U>, RawCSSPropKeys<U>, RestrictedProps<U>>) => SafeCSSObject<SupportedPropKeys<U>, RawCSSPropKeys<U>, RestrictedProps<U>>;
/**
 *
 * @param supportedXCSSProps - the list of css props to be supported for the intended component.
 *    If not provided, all the props will be supported. The props could be either standard css props
 *    or design token based props. If the prop is a design token based prop, the value of the prop
 *    will be validated against the design tokens map to ensure the value is a valid design token string.
 * @returns a function that takes a style object and returns a style object with only the supported props
 *    as specified in the supportedXCSSProps list. The props that are not supported will be removed from the
 *    returned style object and a warning will be logged in the console.
 */
declare const makeXCSSValidator: <U extends XCSSValidatorParam>(supportedXCSSProps: U) => XCSSPropsValidator<U>;
export { makeXCSSValidator };
export type { SafeCSSObject };
/**
 * Generates SerializedStyles from xcss style object.
 *
 * Previously we used `&&` specificity hack to ensure Emotion xcss styles could
 * override Compiled styles when wrapping @atlaskit/primitives/compiled components.
 *
 * Now that components like Box and Pressable are reimplemented entirely in Emotion,
 * we no longer need the specificity increase - Emotion merges styles in array order (last wins).
 */
export declare function generateXcss(styleObj: CSSObject): SerializedStyles;
const borderRadiusTokens: BorderRadius[] = [
	'radius.xsmall',
	'radius.small',
	'radius.medium',
	'radius.large',
	'radius.xlarge',
	'radius.full',
	'radius.tile',
];
const borderRadiusSupportedValues = [
	...borderRadiusTokens,
	'border.radius',
] as unknown as Array<BorderRadius>;
type XCSSValidatorArg = {
	// text related props
	textAlign: {
		allowCSS: true,
	},

	// color related props
	color: true,
	boxShadow: true,
	opacity: true,
	backgroundColor: true,
	borderColor: true,
	borderBlockColor: true,
	borderBlockEndColor: true,
	borderBlockStartColor: true,
	borderBottomColor: true,
	borderInlineColor: true,
	borderInlineEndColor: true,
	borderInlineStartColor: true,
	borderLeftColor: true,
	borderRightColor: true,
	borderTopColor: true,

	overflow: {
		supportedValues: ['hidden', 'visible', 'scroll', 'auto'],
	},

	overflowX: {
		supportedValues: ['hidden', 'visible', 'scroll', 'auto'],
	},
	overflowY: {
		supportedValues: ['hidden', 'visible', 'scroll', 'auto'],
	},

	// layout and space related props
	display: {
		supportedValues: ['block', 'inline-block', 'inline', 'none'],
	},
	flexGrow: {
		allowCSS: true,
	},
	width: {
		allowCSS: true,
	},
	height: {
		allowCSS: true,
	},
	minWidth: {
		allowCSS: true,
	},
	maxWidth: {
		allowCSS: true,
	},
	minHeight: {
		allowCSS: true,
	},
	maxHeight: {
		allowCSS: true,
	},
	margin: true,
	marginBlock: true,
	marginBlockEnd: true,
	marginBlockStart: true,
	marginBottom: true,
	marginInline: true,
	marginInlineEnd: true,
	marginInlineStart: true,
	marginLeft: true,
	marginRight: true,
	marginTop: true,
	padding: true,
	paddingBlock: true,
	paddingBlockEnd: true,
	paddingBlockStart: true,
	paddingBottom: true,
	paddingInline: true,
	paddingInlineEnd: true,
	paddingInlineStart: true,
	paddingLeft: true,
	paddingRight: true,
	paddingTop: true,

	// other box related props
	borderRadius: { supportedValues: typeof borderRadiusSupportedValues },
	borderBottomLeftRadius: { supportedValues: typeof borderRadiusSupportedValues },
	borderBottomRightRadius: { supportedValues: typeof borderRadiusSupportedValues },
	borderTopLeftRadius: { supportedValues: typeof borderRadiusSupportedValues },
	borderTopRightRadius: { supportedValues: typeof borderRadiusSupportedValues },
	borderEndEndRadius: { supportedValues: typeof borderRadiusSupportedValues },
	borderEndStartRadius: { supportedValues: typeof borderRadiusSupportedValues },
	borderStartEndRadius: { supportedValues: typeof borderRadiusSupportedValues },
	borderStartStartRadius: { supportedValues: typeof borderRadiusSupportedValues },
	borderWidth: true,
	borderBlockWidth: true,
	borderBlockEndWidth: true,
	borderBlockStartWidth: true,
	borderBottomWidth: true,
	borderInlineWidth: true,
	borderInlineEndWidth: true,
	borderInlineStartWidth: true,
	borderLeftWidth: true,
	borderRightWidth: true,
	borderTopWidth: true,

	// other props not in tokens based props
	borderTopStyle: {
		supportedValues: ['dotted', 'dashed', 'solid', 'none', 'hidden'],
	},
	borderBottomStyle: {
		supportedValues: ['dotted', 'dashed', 'solid', 'none', 'hidden'],
	},
	borderRightStyle: {
		supportedValues: ['dotted', 'dashed', 'solid', 'none', 'hidden'],
	},
	borderLeftStyle: {
		supportedValues: ['dotted', 'dashed', 'solid', 'none', 'hidden'],
	},
	borderStyle: {
		supportedValues: ['dotted', 'dashed', 'solid', 'none', 'hidden'],
	},
	position: {
		supportedValues: ['relative', 'static'],
	},
};
type XCSSProp = ReturnType<XCSSPropsValidator<XCSSValidatorArg>>;

export type BoxProps = {
	/**
	 * A color token, or a light and dark hex pair.
	 *
	 * Any color token is accepted. See [Design tokens](https://atlassian.design/components/tokens/all-tokens)
	 * for a list of available colors.
	 *
	 * A hex pair follows the product color mode:
	 * `{ light: '#FFCBD1', dark: '#8B0000' }`.
	 *
	 * When the background color is set to a surface token, the current surface CSS variable
	 * will also be set to this value in the `Box` styles.
	 */
	backgroundColor?: ColorValue;

	/**
	 * @type ForgeComponent
	 */
	children?: React.ReactNode;

	/**
	 * A space token, or a CSS length such as `16px`.
	 *
	 * A length is used as entered.
	 * Shorthand for `paddingBlock` and `paddingInline` together.
	 */
	padding?: Space | CustomSize;

	/**
	 * A space token, or a CSS length such as `16px`.
	 *
	 * A length is used as entered.
	 * The logical block start and end padding of an element.
	 */
	paddingBlock?: Space | CustomSize;

	/**
	 * A space token, or a CSS length such as `16px`.
	 *
	 * A length is used as entered.
	 * The logical block end padding of an element.
	 */
	paddingBlockEnd?: Space | CustomSize;

	/**
	 * A space token, or a CSS length such as `16px`.
	 *
	 * A length is used as entered.
	 * The logical block start padding of an element.
	 */
	paddingBlockStart?: Space | CustomSize;

	/**
	 * A space token, or a CSS length such as `16px`.
	 *
	 * A length is used as entered.
	 * The logical inline start and end padding of an element.
	 */
	paddingInline?: Space | CustomSize;

	/**
	 * A space token, or a CSS length such as `16px`.
	 *
	 * A length is used as entered.
	 * The logical inline end padding of an element.
	 */
	paddingInlineEnd?: Space | CustomSize;

	/**
	 * A space token, or a CSS length such as `16px`.
	 *
	 * A length is used as entered.
	 * The logical inline start padding of an element.
	 */
	paddingInlineStart?: Space | CustomSize;

	/**
	 * Accessible role.
	 *
	 * @type string
	 */
	role?: string;

	/**
	 * Test ID for the box.
	 *
	 * @type string
	 */
	testId?: string;

	/**
	 * Apply a subset of permitted styles, powered by Atlassian Design System tokens.
	 * For a list of supported style properties on this component, see [here](https://developer.atlassian.com/platform/forge/ui-kit/components/xcss).
	 *
	 * @type XCSSProp
	 */
	xcss?: XCSSProp;
};

/**
 * A box is a generic container that provides managed access to design tokens.
 *
 * @see [Box](https://developer.atlassian.com/platform/forge/ui-kit/components/box/) in UI Kit documentation for more information
 */
export type TBox<T> = (props: BoxProps) => T;