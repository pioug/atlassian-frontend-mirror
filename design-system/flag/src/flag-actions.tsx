/**
 * @jsxRuntime classic
 * @jsx jsx
 */

import { type ComponentType, type FC } from 'react';

// Compiled supports the custom property declarations used by the appearance variants.
import { css, cssMap, jsx } from '@compiled/react';

import type { CustomThemeButtonProps } from '@atlaskit/button/custom-theme-button-types';
import Button from '@atlaskit/button/custom-theme-button/custom-theme-button';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { Inline } from '@atlaskit/primitives/compiled/inline';
import { token } from '@atlaskit/tokens';

import { DEFAULT_APPEARANCE } from './constants';
import type { ActionsType, AppearanceTypes } from './types';

type FlagActionsProps = {
	appearance: AppearanceTypes;
	actions: ActionsType;
	linkComponent?: ComponentType<CustomThemeButtonProps>;
	testId?: string;
};

const actionColorStyles = cssMap({
	success: {
		'--color': token('color.text.inverse'),
		'--bg-color': token('color.background.inverse.subtle'),
		'--bg-color-hover': token('color.background.inverse.subtle.hovered'),
		'--bg-color-active': token('color.background.inverse.subtle.pressed'),
	},
	info: {
		'--color': token('color.text.inverse'),
		'--bg-color': token('color.background.inverse.subtle'),
		'--bg-color-hover': token('color.background.inverse.subtle.hovered'),
		'--bg-color-active': token('color.background.inverse.subtle.pressed'),
	},
	error: {
		'--color': token('color.text.inverse'),
		'--bg-color': token('color.background.inverse.subtle'),
		'--bg-color-hover': token('color.background.inverse.subtle.hovered'),
		'--bg-color-active': token('color.background.inverse.subtle.pressed'),
	},
	warning: {
		'--color': token('color.text.warning.inverse'),
		'--bg-color': token('color.background.inverse.subtle'),
		'--bg-color-hover': token('color.background.inverse.subtle.hovered'),
		'--bg-color-active': token('color.background.inverse.subtle.pressed'),
	},
	normal: {
		'--color': token('color.link'),
		'--bg-color': 'none',
		'--bg-color-hover': 'none',
		'--bg-color-active': 'none',
	},
});

const buttonStylesOld = css({
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors -- Ignored via go/DSP-18766
	'&&, a&&': {
		background: 'var(--bg-color)',
		// eslint-disable-next-line @atlaskit/ui-styling-standard/no-important-styles
		color: 'var(--color) !important',
		fontWeight: token('font.weight.medium'),
		// eslint-disable-next-line @atlaskit/ui-styling-standard/no-important-styles
		paddingBlockEnd: '0 !important',
		// eslint-disable-next-line @atlaskit/ui-styling-standard/no-important-styles
		paddingBlockStart: '0 !important',
		// eslint-disable-next-line @atlaskit/ui-styling-standard/no-important-styles
		paddingInlineEnd: `${token('space.100')} !important`,
		// eslint-disable-next-line @atlaskit/ui-styling-standard/no-important-styles
		paddingInlineStart: `${token('space.100')} !important`,
	},
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors -- Ignored via go/DSP-18766
	'&&:hover, &&:active, a&&:hover, a&&:active': {
		textDecoration: 'underline',
	},
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors -- Ignored via go/DSP-18766
	'&&:hover': {
		backgroundColor: 'var(--bg-color-hover)',
	},
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors -- Ignored via go/DSP-18766
	'&&:active': {
		backgroundColor: 'var(--bg-color-active)',
	},
});

const buttonStyles = css({
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors -- Ignored via go/DSP-18766
	'&&, a&&': {
		background: 'var(--bg-color)',
		// eslint-disable-next-line @atlaskit/ui-styling-standard/no-important-styles
		color: 'var(--color) !important',
		fontWeight: token('font.weight.medium'),
	},
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors -- Ignored via go/DSP-18766
	'&&:hover, &&:active, a&&:hover, a&&:active': {
		textDecoration: 'underline',
	},
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors -- Ignored via go/DSP-18766
	'&&:hover': {
		backgroundColor: 'var(--bg-color-hover)',
	},
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors -- Ignored via go/DSP-18766
	'&&:active': {
		backgroundColor: 'var(--bg-color-active)',
	},
});

const fontStyles = css({
	font: token('font.body'),
});

const appearanceNormalButtonStyles = css({
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors -- Ignored via go/DSP-18766
	'&&, a&&': {
		// eslint-disable-next-line @atlaskit/ui-styling-standard/no-important-styles -- Ignored via go/DSP-18766
		padding: '0 !important',
	},
});

const appearanceBoldButtonStyles = css({
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors -- Ignored via go/DSP-18766
	'&&, a&&': {
		// eslint-disable-next-line @atlaskit/design-system/no-physical-properties, @atlaskit/ui-styling-standard/no-important-styles -- Physical properties avoid collisions with Button's physical padding declarations.
		paddingTop: '0 !important',
		// eslint-disable-next-line @atlaskit/design-system/no-physical-properties, @atlaskit/ui-styling-standard/no-important-styles -- Physical properties avoid collisions with Button's physical padding declarations.
		paddingRight: `${token('space.100')} !important`,
		// eslint-disable-next-line @atlaskit/design-system/no-physical-properties, @atlaskit/ui-styling-standard/no-important-styles -- Physical properties avoid collisions with Button's physical padding declarations.
		paddingBottom: '0 !important',
		// eslint-disable-next-line @atlaskit/design-system/no-physical-properties, @atlaskit/ui-styling-standard/no-important-styles -- Physical properties avoid collisions with Button's physical padding declarations.
		paddingLeft: `${token('space.100')} !important`,
	},
});

// Bold flags sit on bold backgrounds, where the default focus ring is too low contrast.
const appearanceBoldFocusRingStyles = css({
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors -- Doubled class beats the custom theme button's focus ring styles.
	'&&:focus-visible': {
		outlineColor: token('color.border.focused.inverse'),
	},
});

// warning.bold is the same yellow in both themes, so it needs a dark ring in both. Following the
// design guidance, use the bold ring in light mode and the inverse ring in dark mode.
const appearanceWarningFocusRingStyles = css({
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors -- Doubled class beats the custom theme button's focus ring styles.
	'&&:focus-visible': {
		outlineColor: token('color.border.focused.bold'),
	},
	// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors -- No single focus ring token is dark in both themes, so swap the token by color mode.
	'html[data-color-mode="dark"] &&:focus-visible': {
		outlineColor: token('color.border.focused.inverse'),
	},
});

const appearanceNormalActionsContainerStyles = css({
	transform: 'translateX(-2px)',
});

const FlagActions: FC<FlagActionsProps> = (props) => {
	const { appearance = DEFAULT_APPEARANCE, actions = [], linkComponent, testId } = props;
	if (!actions.length) {
		return null;
	}

	const isBold = appearance !== DEFAULT_APPEARANCE;
	const hasBoldFocusRing = isBold && fg('platform-dst-focus-ring-inverse-on-bold');
	const isWarning = appearance === 'warning';

	return (
		<span
			css={[
				!isBold &&
					!fg('platform_dst_flag_action_padding_fix') &&
					appearanceNormalActionsContainerStyles,
				/**
				 * We are setting the font styles here for the custom theme button to inherit.
				 * Custom theme sets its font to "inherit", so picks up these font styles.
				 *
				 * The alternative is to add styles for each pseudo state, however this ended up being a lot more
				 * complex and ended up with subtle differences across different pseudo states that would need to be handled.
				 *
				 * This approach is as close to the current behaviour as possible - where the button simply inherits the
				 * font from its parent.
				 */
				fontStyles,
			]}
		>
			<Inline
				space="space.100"
				shouldWrap
				alignBlock="center"
				separator={isBold ? undefined : '·'}
				testId={testId && `${testId}-actions`}
			>
				{actions.map((action, index) =>
					fg('platform_dst_flag_action_padding_fix') ? (
						<Button
							onClick={action.onClick}
							href={action.href}
							target={action.target}
							appearance={isBold ? 'default' : 'link'}
							component={linkComponent}
							spacing={isBold ? 'compact' : 'none'}
							testId={action.testId}
							key={index}
							css={[
								actionColorStyles[appearance],
								buttonStyles,
								isBold ? appearanceBoldButtonStyles : appearanceNormalButtonStyles,
								hasBoldFocusRing && !isWarning && appearanceBoldFocusRingStyles,
								hasBoldFocusRing && isWarning && appearanceWarningFocusRingStyles,
							]}
						>
							{action.content}
						</Button>
					) : (
						<Button
							onClick={action.onClick}
							href={action.href}
							target={action.target}
							appearance={isBold ? 'default' : 'link'}
							component={linkComponent}
							spacing="compact"
							testId={action.testId}
							key={index}
							css={[
								actionColorStyles[appearance],
								buttonStylesOld,
								!isBold && appearanceNormalButtonStyles,
								hasBoldFocusRing && !isWarning && appearanceBoldFocusRingStyles,
								hasBoldFocusRing && isWarning && appearanceWarningFocusRingStyles,
							]}
						>
							{action.content}
						</Button>
					),
				)}
			</Inline>
		</span>
	);
};

export default FlagActions;
