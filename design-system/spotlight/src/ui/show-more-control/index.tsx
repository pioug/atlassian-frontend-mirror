/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { forwardRef } from 'react';

import { cssMap, cx, jsx } from '@atlaskit/css';
import ShowMoreHorizontalIcon from '@atlaskit/icon/core/show-more-horizontal';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { Pressable, type PressableProps } from '@atlaskit/primitives/compiled/pressable';
import { token } from '@atlaskit/tokens';

const styles = cssMap({
	rootMotion: {
		paddingBlock: token('space.075'),
		color: token('color.text.inverse'),
		borderRadius: token('radius.small'),
		backgroundColor: token('color.background.neutral.bold'),
		transition: token('motion.button.hovered'),
		'&:hover': {
			backgroundColor: token('color.background.neutral.bold.hovered'),
		},
		'&:active': {
			backgroundColor: token('color.background.neutral.bold.pressed'),
			transition: token('motion.button.pressed'),
		},
	},
	focusRingInverse: {
		'&:focus-visible': {
			outlineColor: token('color.border.focused.inverse'),
		},
	},
});

export interface SpotlightShowMoreControlProps {
	/**
	 * A `testId` prop is provided for specified elements, which is a unique
	 * string that appears as a data attribute `data-testid` in the rendered code,
	 * serving as a hook for automated tests
	 */
	testId?: string;

	/**
	 * The action to take when the button is clicked.
	 */
	onClick?: PressableProps['onClick'];
}

/**
 * __SpotlightShowMoreControl__
 *
 * `SpotlightShowMoreControl` provides follow-up actions and customizations for the spotlight.
 *
 */
export const SpotlightShowMoreControl: React.ForwardRefExoticComponent<
	React.PropsWithoutRef<SpotlightShowMoreControlProps> & React.RefAttributes<HTMLButtonElement>
> = forwardRef<HTMLButtonElement, SpotlightShowMoreControlProps>(
	({ onClick, testId }: SpotlightShowMoreControlProps, ref) => {
		return (
			<Pressable
				xcss={cx(
					styles.rootMotion,
					fg('platform-dst-focus-ring-inverse-on-bold') && styles.focusRingInverse,
				)}
				onClick={onClick}
				ref={ref}
				testId={testId}
			>
				<ShowMoreHorizontalIcon label="Show more" />
			</Pressable>
		);
	},
);
