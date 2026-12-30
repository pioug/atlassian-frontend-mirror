/**
 * @jsxRuntime classic
 * @jsx jsx
 * @jsxFrag
 */
import { type CSSProperties, type ReactNode, useContext } from 'react';

import { cssMap as unboundCssMap } from '@compiled/react';

import { cssMap, jsx } from '@atlaskit/css';
import { expVal } from '@atlaskit/platform-feature-experiments/exp-val';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { token } from '@atlaskit/tokens';

import { AvatarContentContext } from './internal/content-context';

const boxShadowCssVar = '--avatar-box-shadow';
const bgColorCssVar = '--avatar-bg-color';

const styles = cssMap({
	positionRelative: {
		position: 'relative',
	},
	isolation: {
		position: 'relative',
		isolation: 'isolate',
	},
	legacyLayerPromotion: {
		transform: 'translateZ(0)',
		transition: 'transform 200ms, opacity 200ms',
	},
	disabled: {
		cursor: 'not-allowed',
		'&::after': {
			backgroundColor: token('elevation.surface'),
			opacity: token('opacity.disabled'),
		},
	},
});

const surfaceStyles = unboundCssMap({
	root: {
		boxSizing: 'content-box',
		// NOTE: The `background` shorthand (rather than `background-color`) is intentional so that
		// `borderColor` can be any background value, including gradients, patterns, and images.
		background: `var(${bgColorCssVar})`,
		boxShadow: `var(${boxShadowCssVar})`,
		display: 'flex',
		position: 'static',
		alignItems: 'stretch',
		justifyContent: 'center',
		flexDirection: 'column',
		border: 'none',
		cursor: 'inherit',
		marginBlockEnd: token('space.025'),
		marginBlockStart: token('space.025'),
		marginInlineEnd: token('space.025'),
		marginInlineStart: token('space.025'),
		outline: 'none',
		overflow: 'hidden',
		paddingBlockEnd: token('space.0'),
		paddingBlockStart: token('space.0'),
		paddingInlineEnd: token('space.0'),
		paddingInlineStart: token('space.0'),
		'&::after': {
			width: '100%',
			position: 'absolute',
			inset: token('space.0'),
			backgroundColor: 'transparent',
			content: "' '",
			opacity: 0,
			pointerEvents: 'none',
			transition: 'opacity 200ms',
		},
		'&:focus-visible': {
			boxShadow: 'initial',
			outlineColor: token('color.border.focused'),
			outlineOffset: token('space.025'),
			outlineStyle: 'solid',
			outlineWidth: token('border.width.focused'),
		},
		'@media screen and (forced-colors: active), screen and (-ms-high-contrast: active)': {
			'&:focus-visible': {
				outlineWidth: token('border.width'),
			},
		},
	},
	interactive: {
		cursor: 'pointer',
		'&:hover::after': {
			backgroundColor: token('color.interaction.hovered'),
			opacity: '1',
		},
		'&:active::after': {
			backgroundColor: token('color.interaction.pressed'),
			opacity: '1',
		},
		'@media screen and (forced-colors: active)': {
			'&:focus-visible': {
				outlineWidth: 1,
			},
		},
	},
	interactiveMotion: {
		transition: token('motion.avatar.hovered'),
		willChange: 'transform',
		'&:hover': {
			transform: 'scale(1.12)',
		},
	},
});

const appearanceStyles = unboundCssMap({
	circle: {
		borderRadius: token('radius.full', '50%'),
		'&::after': {
			borderRadius: token('radius.full', '50%'),
		},
	},
	square: {
		borderRadius: token('radius.tile'),
	},
	hexagon: {
		clipPath: 'inherit',
		// Drop some styles that don't work with `clip-path`…
		// Eg. we have to set outline and box shadows via wrappers due to `clip-path` complexities…
		boxShadow: 'unset',
		borderRadius: 0,
		'&::after': { borderRadius: 0 },
		'&:focus-visible': {
			boxShadow: 'unset',
			outlineWidth: 0,
		},
		'@media screen and (forced-colors: active), screen and (-ms-high-contrast: active)': {
			'&:focus-visible': {
				outlineWidth: 0,
			},
		},
	},
});

// Gated behind `platform-dst-avatar-updated-geometry`.
// Hexagon avatars are shaped with `clip-path`, so a real `border` or inset `box-shadow` can't follow
// the hexagon edges. Instead, a `::before` overlay is painted above the avatar image and clipped to a
// ring: an `evenodd` polygon made of the full box with an inner hexagon cut out. The inner hexagon is
// the avatar hexagon scaled inward by the border width, where each point `p%` becomes
// `p% + (1 - 2p) * width` (equivalent to `width + (100% - 2 * width) * p`).
// The surrounding hexagon `clip-path` on the avatar then clips the outer edge of the ring.
const hexagonInnerBorderStyles = unboundCssMap({
	root: {
		'--avatar-inner-border-width': token('border.width'),
		// Option 3a: https://hello.atlassian.net/wiki/spaces/DST/pages/8105858255
		// The dark-mode palette override below has no semantic token yet.
		'--avatar-inner-border-color': token('color.border'),
		// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors -- swaps the color by color mode without re-rendering
		'html[data-color-mode="dark"] &': {
			'--avatar-inner-border-color': '#E8EDFD2E', // DarkNeutral350A
		},
		'&::before': {
			position: 'absolute',
			inset: token('space.0'),
			zIndex: 1,
			backgroundColor: 'var(--avatar-inner-border-color)',
			content: "''",
			pointerEvents: 'none',
		},
	},
	legacy: {
		'&::before': {
			clipPath:
				'polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, calc(45% + 0.1 * var(--avatar-inner-border-width)) calc(1.33975% + 0.9732 * var(--avatar-inner-border-width)), calc(46.5798% + 0.0684 * var(--avatar-inner-border-width)) calc(0.60307% + 0.98794 * var(--avatar-inner-border-width)), calc(48.26352% + 0.03473 * var(--avatar-inner-border-width)) calc(0.15192% + 0.99696 * var(--avatar-inner-border-width)), calc(50% + 0 * var(--avatar-inner-border-width)) calc(0% + 1 * var(--avatar-inner-border-width)), calc(51.73648% + -0.03473 * var(--avatar-inner-border-width)) calc(0.15192% + 0.99696 * var(--avatar-inner-border-width)), calc(53.4202% + -0.0684 * var(--avatar-inner-border-width)) calc(0.60307% + 0.98794 * var(--avatar-inner-border-width)), calc(55% + -0.1 * var(--avatar-inner-border-width)) calc(1.33975% + 0.9732 * var(--avatar-inner-border-width)), calc(89.64102% + -0.79282 * var(--avatar-inner-border-width)) calc(21.33975% + 0.5732 * var(--avatar-inner-border-width)), calc(91.06889% + -0.82138 * var(--avatar-inner-border-width)) calc(22.33956% + 0.55321 * var(--avatar-inner-border-width)), calc(92.30146% + -0.84603 * var(--avatar-inner-border-width)) calc(23.57212% + 0.52856 * var(--avatar-inner-border-width)), calc(93.30127% + -0.86603 * var(--avatar-inner-border-width)) calc(25% + 0.5 * var(--avatar-inner-border-width)), calc(94.03794% + -0.88076 * var(--avatar-inner-border-width)) calc(26.5798% + 0.4684 * var(--avatar-inner-border-width)), calc(94.48909% + -0.88978 * var(--avatar-inner-border-width)) calc(28.26352% + 0.43473 * var(--avatar-inner-border-width)), calc(94.64102% + -0.89282 * var(--avatar-inner-border-width)) calc(30% + 0.4 * var(--avatar-inner-border-width)), calc(94.64102% + -0.89282 * var(--avatar-inner-border-width)) calc(70% + -0.4 * var(--avatar-inner-border-width)), calc(94.48909% + -0.88978 * var(--avatar-inner-border-width)) calc(71.73648% + -0.43473 * var(--avatar-inner-border-width)), calc(94.03794% + -0.88076 * var(--avatar-inner-border-width)) calc(73.4202% + -0.4684 * var(--avatar-inner-border-width)), calc(93.30127% + -0.86603 * var(--avatar-inner-border-width)) calc(75% + -0.5 * var(--avatar-inner-border-width)), calc(92.30146% + -0.84603 * var(--avatar-inner-border-width)) calc(76.42788% + -0.52856 * var(--avatar-inner-border-width)), calc(91.06889% + -0.82138 * var(--avatar-inner-border-width)) calc(77.66044% + -0.55321 * var(--avatar-inner-border-width)), calc(89.64102% + -0.79282 * var(--avatar-inner-border-width)) calc(78.66025% + -0.57321 * var(--avatar-inner-border-width)), calc(55% + -0.1 * var(--avatar-inner-border-width)) calc(98.66025% + -0.97321 * var(--avatar-inner-border-width)), calc(53.4202% + -0.0684 * var(--avatar-inner-border-width)) calc(99.39693% + -0.98794 * var(--avatar-inner-border-width)), calc(51.73648% + -0.03473 * var(--avatar-inner-border-width)) calc(99.84808% + -0.99696 * var(--avatar-inner-border-width)), calc(50% + 0 * var(--avatar-inner-border-width)) calc(100% + -1 * var(--avatar-inner-border-width)), calc(48.26352% + 0.03473 * var(--avatar-inner-border-width)) calc(99.84808% + -0.99696 * var(--avatar-inner-border-width)), calc(46.5798% + 0.0684 * var(--avatar-inner-border-width)) calc(99.39693% + -0.98794 * var(--avatar-inner-border-width)), calc(45% + 0.1 * var(--avatar-inner-border-width)) calc(98.66025% + -0.97321 * var(--avatar-inner-border-width)), calc(10.35898% + 0.79282 * var(--avatar-inner-border-width)) calc(78.66025% + -0.57321 * var(--avatar-inner-border-width)), calc(8.93111% + 0.82138 * var(--avatar-inner-border-width)) calc(77.66044% + -0.55321 * var(--avatar-inner-border-width)), calc(7.69854% + 0.84603 * var(--avatar-inner-border-width)) calc(76.42788% + -0.52856 * var(--avatar-inner-border-width)), calc(6.69873% + 0.86603 * var(--avatar-inner-border-width)) calc(75% + -0.5 * var(--avatar-inner-border-width)), calc(5.96206% + 0.88076 * var(--avatar-inner-border-width)) calc(73.4202% + -0.4684 * var(--avatar-inner-border-width)), calc(5.51091% + 0.88978 * var(--avatar-inner-border-width)) calc(71.73648% + -0.43473 * var(--avatar-inner-border-width)), calc(5.35898% + 0.89282 * var(--avatar-inner-border-width)) calc(70% + -0.4 * var(--avatar-inner-border-width)), calc(5.35898% + 0.89282 * var(--avatar-inner-border-width)) calc(30% + 0.4 * var(--avatar-inner-border-width)), calc(5.51091% + 0.88978 * var(--avatar-inner-border-width)) calc(28.26352% + 0.43473 * var(--avatar-inner-border-width)), calc(5.96206% + 0.88076 * var(--avatar-inner-border-width)) calc(26.5798% + 0.4684 * var(--avatar-inner-border-width)), calc(6.69873% + 0.86603 * var(--avatar-inner-border-width)) calc(25% + 0.5 * var(--avatar-inner-border-width)), calc(7.69854% + 0.84603 * var(--avatar-inner-border-width)) calc(23.57212% + 0.52856 * var(--avatar-inner-border-width)), calc(8.93111% + 0.82138 * var(--avatar-inner-border-width)) calc(22.33956% + 0.55321 * var(--avatar-inner-border-width)), calc(10.35898% + 0.79282 * var(--avatar-inner-border-width)) calc(21.33975% + 0.5732 * var(--avatar-inner-border-width)), calc(45% + 0.1 * var(--avatar-inner-border-width)) calc(1.33975% + 0.9732 * var(--avatar-inner-border-width)))',
		},
	},
	updated: {
		'&::before': {
			clipPath:
				'polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, calc(43.61555% + 0.12769 * var(--avatar-inner-border-width)) calc(1.47441% + 0.97051 * var(--avatar-inner-border-width)), calc(46.08136% + 0.07837 * var(--avatar-inner-border-width)) calc(0.49147% + 0.99017 * var(--avatar-inner-border-width)), calc(48.6791% + 0.02642 * var(--avatar-inner-border-width)) calc(0% + 1 * var(--avatar-inner-border-width)), calc(51.3208% + -0.02642 * var(--avatar-inner-border-width)) calc(0% + 1 * var(--avatar-inner-border-width)), calc(53.91847% + -0.07837 * var(--avatar-inner-border-width)) calc(0.49147% + 0.99017 * var(--avatar-inner-border-width)), calc(56.38412% + -0.12768 * var(--avatar-inner-border-width)) calc(1.47441% + 0.97051 * var(--avatar-inner-border-width)), calc(93.61555% + -0.87231 * var(--avatar-inner-border-width)) calc(20.77327% + 0.58453 * var(--avatar-inner-border-width)), calc(95.79666% + -0.91593 * var(--avatar-inner-border-width)) calc(22.19894% + 0.55602 * var(--avatar-inner-border-width)), calc(97.56964% + -0.95139 * var(--avatar-inner-border-width)) calc(23.97299% + 0.52054 * var(--avatar-inner-border-width)), calc(98.89052% + -0.97781 * var(--avatar-inner-border-width)) calc(26.02699% + 0.47946 * var(--avatar-inner-border-width)), calc(99.7153% + -0.99431 * var(--avatar-inner-border-width)) calc(28.29251% + 0.43415 * var(--avatar-inner-border-width)), calc(100% + -1 * var(--avatar-inner-border-width)) calc(30.70112% + 0.38598 * var(--avatar-inner-border-width)), calc(100% + -1 * var(--avatar-inner-border-width)) calc(69.29883% + -0.38598 * var(--avatar-inner-border-width)), calc(99.7153% + -0.99431 * var(--avatar-inner-border-width)) calc(71.70746% + -0.43415 * var(--avatar-inner-border-width)), calc(98.89052% + -0.97781 * var(--avatar-inner-border-width)) calc(73.973% + -0.47946 * var(--avatar-inner-border-width)), calc(97.56964% + -0.95139 * var(--avatar-inner-border-width)) calc(76.027% + -0.52054 * var(--avatar-inner-border-width)), calc(95.79666% + -0.91593 * var(--avatar-inner-border-width)) calc(77.801% + -0.55602 * var(--avatar-inner-border-width)), calc(93.61555% + -0.87231 * var(--avatar-inner-border-width)) calc(79.22654% + -0.58453 * var(--avatar-inner-border-width)), calc(56.38412% + -0.12768 * var(--avatar-inner-border-width)) calc(98.5254% + -0.97051 * var(--avatar-inner-border-width)), calc(53.91847% + -0.07837 * var(--avatar-inner-border-width)) calc(99.50837% + -0.99017 * var(--avatar-inner-border-width)), calc(51.3208% + -0.02642 * var(--avatar-inner-border-width)) calc(99.99991% + -1 * var(--avatar-inner-border-width)), calc(48.6791% + 0.02642 * var(--avatar-inner-border-width)) calc(100% + -1 * var(--avatar-inner-border-width)), calc(46.08136% + 0.07837 * var(--avatar-inner-border-width)) calc(99.5086% + -0.99017 * var(--avatar-inner-border-width)), calc(43.61555% + 0.12769 * var(--avatar-inner-border-width)) calc(98.52569% + -0.97051 * var(--avatar-inner-border-width)), calc(6.38428% + 0.87231 * var(--avatar-inner-border-width)) calc(79.22654% + -0.58453 * var(--avatar-inner-border-width)), calc(4.20328% + 0.91593 * var(--avatar-inner-border-width)) calc(77.801% + -0.55602 * var(--avatar-inner-border-width)), calc(2.43035% + 0.95139 * var(--avatar-inner-border-width)) calc(76.027% + -0.52054 * var(--avatar-inner-border-width)), calc(1.10949% + 0.97781 * var(--avatar-inner-border-width)) calc(73.973% + -0.47946 * var(--avatar-inner-border-width)), calc(0.28471% + 0.99431 * var(--avatar-inner-border-width)) calc(71.70746% + -0.43415 * var(--avatar-inner-border-width)), calc(0% + 1 * var(--avatar-inner-border-width)) calc(69.29883% + -0.38598 * var(--avatar-inner-border-width)), calc(0% + 1 * var(--avatar-inner-border-width)) calc(30.70112% + 0.38598 * var(--avatar-inner-border-width)), calc(0.28471% + 0.99431 * var(--avatar-inner-border-width)) calc(28.29251% + 0.43415 * var(--avatar-inner-border-width)), calc(1.10949% + 0.97781 * var(--avatar-inner-border-width)) calc(26.02699% + 0.47946 * var(--avatar-inner-border-width)), calc(2.43035% + 0.95139 * var(--avatar-inner-border-width)) calc(23.97299% + 0.52054 * var(--avatar-inner-border-width)), calc(4.20328% + 0.91593 * var(--avatar-inner-border-width)) calc(22.19894% + 0.55602 * var(--avatar-inner-border-width)), calc(6.38428% + 0.87231 * var(--avatar-inner-border-width)) calc(20.77327% + 0.58453 * var(--avatar-inner-border-width)), calc(43.61555% + 0.12769 * var(--avatar-inner-border-width)) calc(1.47441% + 0.97051 * var(--avatar-inner-border-width)))',
		},
	},
});

const widthHeightMap = cssMap({
	xxsmall: { width: '16px', height: '16px' },
	xsmall: { width: '16px', height: '16px' },
	UNSAFE_xsmall: { width: '20px', height: '20px' },
	small: { width: '24px', height: '24px' },
	medium: { width: '32px', height: '32px' },
	large: { width: '40px', height: '40px' },
	xlarge: { width: '96px', height: '96px' },
	xxlarge: { width: '128px', height: '128px' },
});

// The sole source of truth for the updated hexagon width/height geometry (per size).
const updatedHexagonDimensionMap = cssMap({
	xxsmall: { width: '15.4px', height: '17.17px' },
	xsmall: { width: '15.4px', height: '17.17px' },
	small: { width: '23.11px', height: '25.76px' },
	medium: { width: '30.81px', height: '34.34px' },
	large: { width: '38.51px', height: '42.93px' },
	xlarge: { width: '92.44px', height: '103.04px' },
	xxlarge: { width: '123.25px', height: '137.39px' },
});

type AvatarSurfaceProps = {
	children?: ReactNode;
	surfaceRef: React.Ref<HTMLElement>;
	isInteractive: boolean;
};

/**
 * Renders the avatar image or custom children inside the shaped surface.
 * Circles and squares scale this element on hover. Hexagons scale the surrounding frame.
 */
export function AvatarSurface({
	children,
	surfaceRef,
	isInteractive,
}: AvatarSurfaceProps): React.JSX.Element {
	const {
		as: Container,
		appearance,
		UNSAFE_isUpdatedGeometry,
		avatarImage,
		borderColor = token('elevation.surface'),
		hasInnerBorder,
		href,
		isDisabled,
		label,
		onClick,
		tabIndex,
		target,
		testId,
		size,
		stackIndex,
		'aria-controls': ariaControls,
		'aria-expanded': ariaExpanded,
		'aria-haspopup': ariaHasPopup,
	} = useContext(AvatarContentContext);

	const canInteract = isInteractive && !isDisabled;
	const isHexagon = appearance === 'hexagon';
	const geometry = UNSAFE_isUpdatedGeometry ? 'updated' : 'legacy';
	const hasHexagonInnerBorder =
		isHexagon && hasInnerBorder === true && fg('platform-dst-avatar-updated-geometry');

	return (
		<Container
			css={[
				surfaceStyles.root,
				// Preserve the stacking context and overlay containing block without forcing layer promotion.
				expVal('platform_avatar_layer_promotion', 'isEnabled', false)
					? styles.isolation
					: styles.legacyLayerPromotion,
				appearanceStyles[appearance],
				hasHexagonInnerBorder && hexagonInnerBorderStyles.root,
				hasHexagonInnerBorder && hexagonInnerBorderStyles[geometry],
				widthHeightMap[size],
				UNSAFE_isUpdatedGeometry && size !== 'UNSAFE_xsmall' && updatedHexagonDimensionMap[size],
				(hasHexagonInnerBorder || stackIndex !== undefined) && styles.positionRelative,
				canInteract && surfaceStyles.interactive,
				canInteract && !isHexagon && surfaceStyles.interactiveMotion,
				isDisabled && styles.disabled,
			]}
			style={
				{
					[bgColorCssVar]: borderColor,
					[boxShadowCssVar]: `0 0 0 2px ${borderColor}`,
				} as CSSProperties
			}
			ref={surfaceRef as React.Ref<HTMLAnchorElement & HTMLButtonElement & HTMLSpanElement>}
			aria-label={isInteractive ? label : undefined}
			aria-controls={ariaControls}
			aria-expanded={ariaExpanded}
			aria-haspopup={ariaHasPopup}
			onClick={onClick}
			tabIndex={tabIndex}
			data-testid={testId}
			disabled={isDisabled}
			type={Container === 'button' ? 'button' : undefined}
			{...(href && {
				href,
				target,
				rel: target === '_blank' ? 'noopener noreferrer' : undefined,
			})}
		>
			{children || avatarImage}
		</Container>
	);
}
