/**
 * THIS FILE WAS CREATED VIA CODEGEN DO NOT MODIFY {@see http://go/af-codegen}
 * @codegen <<SignedSource::21fe45270ff62cdc2f3e6c6c26bc6a66>>
 * @codegenCommand afm workspace @atlaskit/eslint-plugin-design-system codegen
 */
import type { Rule } from 'eslint';

import consistentCssPropUsage from './consistent-css-prop-usage';
import enforceInlineStylesInSelect from './enforce-inline-styles-in-select';
import ensureAvatarTagAvatarProps from './ensure-avatar-tag-avatar-props';
import ensureDesignTokenUsage from './ensure-design-token-usage';
import ensureDesignTokenUsagePreview from './ensure-design-token-usage-preview';
import ensureIconColor from './ensure-icon-color';
import ensureProperXcssUsage from './ensure-proper-xcss-usage';
import expandMotionShorthand from './expand-motion-shorthand';
import iconLabel from './icon-label';
import lozengeBadgeTagLabellingSystemMigration from './lozenge-badge-tag-labelling-system-migration';
import noBannedImports from './no-banned-imports';
import noConditionalMotion from './no-conditional-motion';
import noConditionalPopoverOrDialog from './no-conditional-popover-or-dialog';
import noCssMapScoped from './no-css-map-scoped';
import noCssTaggedTemplateExpression from './no-css-tagged-template-expression';
import noDarkThemeVrTests from './no-dark-theme-vr-tests';
import noDeprecatedApis from './no-deprecated-apis';
import noDeprecatedDesignTokenUsage from './no-deprecated-design-token-usage';
import noDeprecatedImports from './no-deprecated-imports';
import noDirectUseOfWebPlatformDragAndDrop from './no-direct-use-of-web-platform-drag-and-drop';
import noEmotionPrimitives from './no-emotion-primitives';
import noEmptyIconButtonLabel from './no-empty-icon-button-label';
import noEmptyStyledExpression from './no-empty-styled-expression';
import noExitingPersistence from './no-exiting-persistence';
import noExportedCss from './no-exported-css';
import noExportedKeyframes from './no-exported-keyframes';
import noGlobalZIndex from './no-global-z-index';
import noHtmlAnchor from './no-html-anchor';
import noHtmlButton from './no-html-button';
import noHtmlCheckbox from './no-html-checkbox';
import noHtmlCode from './no-html-code';
import noHtmlHeading from './no-html-heading';
import noHtmlImage from './no-html-image';
import noHtmlRadio from './no-html-radio';
import noHtmlRange from './no-html-range';
import noHtmlSelect from './no-html-select';
import noHtmlTextInput from './no-html-text-input';
import noHtmlTextarea from './no-html-textarea';
import noIconSpacingProp from './no-icon-spacing-prop';
import noInvalidCssMap from './no-invalid-css-map';
import noKeyframesTaggedTemplateExpression from './no-keyframes-tagged-template-expression';
import noLayoutPropertyAnimation from './no-layout-property-animation';
import noLegacyMotionComponents from './no-legacy-motion-components';
import noMargin from './no-margin';
import noModalLabel from './no-modal-label';
import noNativePopoverOrDialog from './no-native-popover-or-dialog';
import noNestedStyles from './no-nested-styles';
import noPhysicalProperties from './no-physical-properties';
import noPlaceholder from './no-placeholder';
import noReadonlyOrDisabledInputs from './no-readonly-or-disabled-inputs';
import noSeparatorWithListElements from './no-separator-with-list-elements';
import noSpotlightTransition from './no-spotlight-transition';
import noStyledTaggedTemplateExpression from './no-styled-tagged-template-expression';
import noThirdPartyFocusTraps from './no-third-party-focus-traps';
import noThirdPartyLayering from './no-third-party-layering';
import noThirdPartyMotion from './no-third-party-motion';
import noToMatchSnapshot from './no-to-match-snapshot';
import noUnsafeDesignTokenUsage from './no-unsafe-design-token-usage';
import noUnsafeInlineSnapshot from './no-unsafe-inline-snapshot';
import noUnsafeStyleOverrides from './no-unsafe-style-overrides';
import noUnsupportedDragAndDropLibraries from './no-unsupported-drag-and-drop-libraries';
import noUnusedCssMap from './no-unused-css-map';
import preferPrimitives from './prefer-primitives';
import requireFieldErrorMessage from './require-field-error-message';
import requireReducedMotion from './require-reduced-motion';
import staggeredEntranceChildren from './staggered-entrance-children';
import useButtonGroupLabel from './use-button-group-label';
import useCharacterCounterField from './use-character-counter-field';
import useCorrectField from './use-correct-field';
import useCxFunctionInXcss from './use-cx-function-in-xcss';
import useDatetimePickerCalendarButton from './use-datetime-picker-calendar-button';
import useDrawerLabel from './use-drawer-label';
import useFieldMessageWrapper from './use-field-message-wrapper';
import useHeading from './use-heading';
import useHeadingLevelInSectionMessage from './use-heading-level-in-section-message';
import useHeadingLevelInSpotlightCard from './use-heading-level-in-spotlight-card';
import useHrefInLinkItem from './use-href-in-link-item';
import useLatestXcssSyntax from './use-latest-xcss-syntax';
import useLatestXcssSyntaxTypography from './use-latest-xcss-syntax-typography';
import useMenuSectionTitle from './use-menu-section-title';
import useModalDialogCloseButton from './use-modal-dialog-close-button';
import useModalTitle from './use-modal-title';
import useOnboardingSpotlightLabel from './use-onboarding-spotlight-label';
import usePopupLabel from './use-popup-label';
import usePressableMotion from './use-pressable-motion';
import usePrimitivesText from './use-primitives-text';
import useShouldRenderToParent from './use-should-render-to-parent';
import useSimpleField from './use-simple-field';
import useSimpleForm from './use-simple-form';
import useSpotlightPackage from './use-spotlight-package';
import useTagGroupLabel from './use-tag-group-label';
import useTextfieldAutocomplete from './use-textfield-autocomplete';
import useTokensMotion from './use-tokens-motion';
import useTokensShape from './use-tokens-shape';
import useTokensSpace from './use-tokens-space';
import useTokensTypography from './use-tokens-typography';
import useVisuallyHidden from './use-visually-hidden';

export const rules: Record<string, Rule.RuleModule> = {
	'consistent-css-prop-usage': consistentCssPropUsage,
	'enforce-inline-styles-in-select': enforceInlineStylesInSelect,
	'ensure-avatar-tag-avatar-props': ensureAvatarTagAvatarProps,
	'ensure-design-token-usage': ensureDesignTokenUsage,
	'ensure-design-token-usage/preview': ensureDesignTokenUsagePreview,
	'ensure-icon-color': ensureIconColor,
	'ensure-proper-xcss-usage': ensureProperXcssUsage,
	'expand-motion-shorthand': expandMotionShorthand,
	'icon-label': iconLabel,
	'lozenge-badge-tag-labelling-system-migration': lozengeBadgeTagLabellingSystemMigration,
	'no-banned-imports': noBannedImports,
	'no-conditional-motion': noConditionalMotion,
	'no-conditional-popover-or-dialog': noConditionalPopoverOrDialog,
	'no-css-map-scoped': noCssMapScoped,
	'no-css-tagged-template-expression': noCssTaggedTemplateExpression,
	'no-dark-theme-vr-tests': noDarkThemeVrTests,
	'no-deprecated-apis': noDeprecatedApis,
	'no-deprecated-design-token-usage': noDeprecatedDesignTokenUsage,
	'no-deprecated-imports': noDeprecatedImports,
	'no-direct-use-of-web-platform-drag-and-drop': noDirectUseOfWebPlatformDragAndDrop,
	'no-emotion-primitives': noEmotionPrimitives,
	'no-empty-icon-button-label': noEmptyIconButtonLabel,
	'no-empty-styled-expression': noEmptyStyledExpression,
	'no-exiting-persistence': noExitingPersistence,
	'no-exported-css': noExportedCss,
	'no-exported-keyframes': noExportedKeyframes,
	'no-global-z-index': noGlobalZIndex,
	'no-html-anchor': noHtmlAnchor,
	'no-html-button': noHtmlButton,
	'no-html-checkbox': noHtmlCheckbox,
	'no-html-code': noHtmlCode,
	'no-html-heading': noHtmlHeading,
	'no-html-image': noHtmlImage,
	'no-html-radio': noHtmlRadio,
	'no-html-range': noHtmlRange,
	'no-html-select': noHtmlSelect,
	'no-html-text-input': noHtmlTextInput,
	'no-html-textarea': noHtmlTextarea,
	'no-icon-spacing-prop': noIconSpacingProp,
	'no-invalid-css-map': noInvalidCssMap,
	'no-keyframes-tagged-template-expression': noKeyframesTaggedTemplateExpression,
	'no-layout-property-animation': noLayoutPropertyAnimation,
	'no-legacy-motion-components': noLegacyMotionComponents,
	'no-margin': noMargin,
	'no-modal-label': noModalLabel,
	'no-native-popover-or-dialog': noNativePopoverOrDialog,
	'no-nested-styles': noNestedStyles,
	'no-physical-properties': noPhysicalProperties,
	'no-placeholder': noPlaceholder,
	'no-readonly-or-disabled-inputs': noReadonlyOrDisabledInputs,
	'no-separator-with-list-elements': noSeparatorWithListElements,
	'no-spotlight-transition': noSpotlightTransition,
	'no-styled-tagged-template-expression': noStyledTaggedTemplateExpression,
	'no-third-party-focus-traps': noThirdPartyFocusTraps,
	'no-third-party-layering': noThirdPartyLayering,
	'no-third-party-motion': noThirdPartyMotion,
	'no-to-match-snapshot': noToMatchSnapshot,
	'no-unsafe-design-token-usage': noUnsafeDesignTokenUsage,
	'no-unsafe-inline-snapshot': noUnsafeInlineSnapshot,
	'no-unsafe-style-overrides': noUnsafeStyleOverrides,
	'no-unsupported-drag-and-drop-libraries': noUnsupportedDragAndDropLibraries,
	'no-unused-css-map': noUnusedCssMap,
	'prefer-primitives': preferPrimitives,
	'require-field-error-message': requireFieldErrorMessage,
	'require-reduced-motion': requireReducedMotion,
	'staggered-entrance-children': staggeredEntranceChildren,
	'use-button-group-label': useButtonGroupLabel,
	'use-character-counter-field': useCharacterCounterField,
	'use-correct-field': useCorrectField,
	'use-cx-function-in-xcss': useCxFunctionInXcss,
	'use-datetime-picker-calendar-button': useDatetimePickerCalendarButton,
	'use-drawer-label': useDrawerLabel,
	'use-field-message-wrapper': useFieldMessageWrapper,
	'use-heading': useHeading,
	'use-heading-level-in-section-message': useHeadingLevelInSectionMessage,
	'use-heading-level-in-spotlight-card': useHeadingLevelInSpotlightCard,
	'use-href-in-link-item': useHrefInLinkItem,
	'use-latest-xcss-syntax': useLatestXcssSyntax,
	'use-latest-xcss-syntax-typography': useLatestXcssSyntaxTypography,
	'use-menu-section-title': useMenuSectionTitle,
	'use-modal-dialog-close-button': useModalDialogCloseButton,
	'use-modal-title': useModalTitle,
	'use-onboarding-spotlight-label': useOnboardingSpotlightLabel,
	'use-popup-label': usePopupLabel,
	'use-pressable-motion': usePressableMotion,
	'use-primitives-text': usePrimitivesText,
	'use-should-render-to-parent': useShouldRenderToParent,
	'use-simple-field': useSimpleField,
	'use-simple-form': useSimpleForm,
	'use-spotlight-package': useSpotlightPackage,
	'use-tag-group-label': useTagGroupLabel,
	'use-textfield-autocomplete': useTextfieldAutocomplete,
	'use-tokens-motion': useTokensMotion,
	'use-tokens-shape': useTokensShape,
	'use-tokens-space': useTokensSpace,
	'use-tokens-typography': useTokensTypography,
	'use-visually-hidden': useVisuallyHidden,
};
