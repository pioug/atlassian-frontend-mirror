import React, { forwardRef } from 'react';

import AkButton from '@atlaskit/button/default/button';
import { cssMap, cx } from '@atlaskit/css';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { Box } from '@atlaskit/primitives/compiled/box';
import { token } from '@atlaskit/tokens';

import { useHasCustomTheme } from './has-custom-theme-context';
import { ThemedButton, type ThemedButtonProps } from './themed-button';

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

const styles = cssMap({
	visibility: { display: 'inline-grid', gridTemplateColumns: '1fr', opacity: 1 },
	content: {
		// The track sets the button's width. Clip the last few pixels of padding as it closes.
		display: 'grid',
		gridTemplateColumns: 'minmax(0, 1fr)',
		minWidth: 0,
		whiteSpace: 'nowrap',
		overflow: 'clip',
		overflowClipMargin: token('space.050'),
	},
	label: { display: 'block', overflow: 'hidden', textOverflow: 'clip', whiteSpace: 'nowrap' },
	motion: {
		transition: `grid-template-columns ${token('motion.duration.medium')} ${token('motion.easing.out.quart')}, opacity ${token('motion.duration.medium')} ${token('motion.easing.out.quart')}, visibility 0s`,
		'@media (prefers-reduced-motion: reduce)': { transition: 'none' },
	},
	hidden: { gridTemplateColumns: '0fr', opacity: 0, visibility: 'hidden' },
	hiddenMotion: {
		transition: `grid-template-columns ${token('motion.duration.medium')} ${token('motion.easing.out.expo')}, opacity ${token('motion.duration.medium')} ${token('motion.easing.out.expo')}, visibility 0s ${token('motion.duration.medium')}`,
		'@media (prefers-reduced-motion: reduce)': { transition: 'none' },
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
		const Component = hasCustomTheme ? ThemedButton : AkButton;
		if (isHidden === undefined) {
			return <Component ref={ref} {...props} />;
		}
		const motionEnabled = fg('platform-dst-motion-uplift-panel');

		return (
			<Box
				as="span"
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
					<Component ref={ref} {...props}>
						<Box as="span" xcss={styles.label}>
							{props.children}
						</Box>
					</Component>
				</Box>
			</Box>
		);
	},
);
