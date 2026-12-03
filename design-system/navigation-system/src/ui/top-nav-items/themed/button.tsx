import React, { forwardRef, useRef } from 'react';

import AkButton from '@atlaskit/button/default/button';
import { cssMap, cx } from '@atlaskit/css';
import { useLayoutEffect } from '@atlaskit/ds-lib/use-layout-effect';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { Box } from '@atlaskit/primitives/compiled/box';
import { token } from '@atlaskit/tokens';

import IconRenderer from '../icon-renderer';
import { useHasCustomTheme } from './has-custom-theme-context';
import { ThemedButton, type ThemedButtonProps } from './themed-button';
import { ThemedPressable } from './themed-pressable';

// Match the default ADS button's icon render prop when rendering the icon in the clipped group.
const defaultButtonIconOvershoot = `calc(${token('space.100')} - ${token('border.width')})`;

type AdditionalButtonProps = {
	// These props are present for compatibility with the normal icon button API,
	// but they do nothing in the themed icon button
	isTooltipDisabled?: boolean;
	/**
	 * Collapse the action while keeping its button mounted, for example while its panel is open.
	 * Pass a boolean throughout the button’s lifetime to preserve its focus and ref across toggles.
	 */
	isHidden?: boolean;
};

// Width of the action that hides while a chat panel is open, published on the top navigation.
const hiddenActionWidthVar = '--n_tnHiddenW';

const styles = cssMap({
	visibility: { display: 'inline-grid', gridTemplateColumns: '1fr auto', opacity: 1 },
	content: {
		// The fractional track sizes the slot. Span the remaining space too so the button
		// fills the slot at intermediate widths and stays aligned with adjacent actions.
		gridColumn: '1 / -1',
		display: 'grid',
		gridTemplateColumns: 'minmax(0, 1fr)',
		minWidth: 0,
		whiteSpace: 'nowrap',
		overflow: 'clip',
		overflowClipMargin: token('space.050'),
	},
	buttonContent: {
		// Clip the icon and label together so the icon keeps its leading inset as the slot closes.
		display: 'flex',
		alignItems: 'center',
		columnGap: token('space.075'),
		fontWeight: token('font.weight.medium'),
		overflow: 'hidden',
		whiteSpace: 'nowrap',
	},
	motion: {
		// Chat below the top nav leaves the nav alone. The slot reopens at once, while the page
		// is already reflowing around the closing chat, and the action then fades in at full size.
		// Root overrides this for a chat panel beside the top nav, which takes the slot as it slides.
		transition: `var(--n_topNavActionShow, opacity ${token('motion.duration.short')} ${token('motion.easing.out.practical')})`,
		'@media (prefers-reduced-motion: reduce)': { transitionProperty: 'none' },
	},
	hidden: { gridTemplateColumns: '0fr auto', opacity: 0, visibility: 'hidden' },
	hiddenMotion: {
		// Fade first, then close the slot.
		transition: `var(--n_topNavActionHide, opacity ${token('motion.duration.short')} ${token('motion.easing.in.practical')}, grid-template-columns ${token('motion.duration.medium')} ${token('motion.easing.out.quart')} ${token('motion.duration.short')}, visibility 0s calc(${token('motion.duration.short')} + ${token('motion.duration.medium')}))`,
		'@media (prefers-reduced-motion: reduce)': { transitionProperty: 'none' },
	},
});

// Explicitly typed to use only the themed button API,
// which is a subset of the normal button API
export const Button: React.ForwardRefExoticComponent<
	React.PropsWithoutRef<ThemedButtonProps & AdditionalButtonProps> &
		React.RefAttributes<HTMLButtonElement>
> = forwardRef<HTMLButtonElement, ThemedButtonProps & AdditionalButtonProps>(
	({ isHidden, ...props }, ref) => {
		const hasCustomTheme = useHasCustomTheme();
		const slotRef = useRef<HTMLSpanElement>(null);
		// TopNavEnd slides with a chat panel that opens beside the navigation, and stops short by this
		// action's width so the action finishes behind the panel. CSS cannot read that width.
		useLayoutEffect(() => {
			const slot = slotRef.current;
			const topNav = slot?.closest<HTMLElement>('[data-layout-slot]');
			if (!slot || !topNav || isHidden === undefined || !fg('platform-dst-motion-uplift-panel')) {
				return;
			}
			// A hidden slot has no width of its own; its content keeps the action's size.
			const measured = isHidden ? slot.firstElementChild : slot;
			const width = measured instanceof HTMLElement ? measured.offsetWidth : 0;
			if (width > 0) {
				topNav.style.setProperty(hiddenActionWidthVar, `${width}px`);
			}
		}, [isHidden]);
		const isHideable = isHidden !== undefined;
		// The width outlives a change of `isHidden`, because a hidden action is sized from it.
		// Clear it once there is no hideable action left to measure.
		useLayoutEffect(() => {
			const topNav = slotRef.current?.closest<HTMLElement>('[data-layout-slot]');
			return () => {
				topNav?.style.removeProperty(hiddenActionWidthVar);
			};
		}, [isHideable]);
		if (isHidden === undefined) {
			const Component = hasCustomTheme ? ThemedButton : AkButton;
			return <Component ref={ref} {...props} />;
		}
		const motionEnabled = fg('platform-dst-motion-uplift-panel');
		const { children, iconBefore, ...buttonProps } = props;
		const Surface = hasCustomTheme ? ThemedPressable : AkButton;

		return (
			<Box
				as="span"
				ref={slotRef}
				data-layout-top-nav-action={isHidden ? 'hidden' : 'shown'}
				xcss={cx(
					styles.visibility,
					motionEnabled && styles.motion,
					isHidden && styles.hidden,
					motionEnabled && isHidden && styles.hiddenMotion,
				)}
				// `inert` already hides the collapsed button from assistive tech. Avoid `aria-hidden`
				// here: it logs "blocked aria-hidden" errors when the button still holds focus.
				{...(isHidden ? { inert: '' } : {})}
			>
				<Box as="span" xcss={styles.content}>
					<Surface ref={ref} {...buttonProps}>
						<Box as="span" xcss={styles.buttonContent}>
							{iconBefore && (
								<IconRenderer
									icon={iconBefore}
									motionOvershoot={hasCustomTheme ? undefined : defaultButtonIconOvershoot}
								/>
							)}
							{children}
						</Box>
					</Surface>
				</Box>
			</Box>
		);
	},
);
