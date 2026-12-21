/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React from 'react';

import { cssMap, jsx, keyframes } from '@compiled/react';

import { OpenLayerObserverNamespaceProvider } from '@atlaskit/layering/open-layer-observer-namespace-provider';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { token } from '@atlaskit/tokens';

import { openLayerObserverTopNavMiddleNamespace } from '../constants';

// The middle group sits centred between the navigation's two sides, so it moves by half the chat
// track when chat opens or closes. This is exact while the group has room to spare; once the
// search has to shrink it is an approximation.
const followChatEnter = keyframes({
	from: { transform: 'translateX(calc(var(--n_chatTrack, 0px) / 2))' },
	to: { transform: 'translateX(0)' },
});
const followChatEnterRtl = keyframes({
	from: { transform: 'translateX(calc(var(--n_chatTrack, 0px) / -2))' },
	to: { transform: 'translateX(0)' },
});
const followChatExit = keyframes({
	from: { transform: 'translateX(calc(var(--n_chatExitW, 0px) / -2))' },
	to: { transform: 'translateX(0)' },
});
const followChatExitRtl = keyframes({
	from: { transform: 'translateX(calc(var(--n_chatExitW, 0px) / 2))' },
	to: { transform: 'translateX(0)' },
});

const styles = cssMap({
	followChat: {
		// Compiled drops keyframes that are only used inside the feature query below, so name them here.
		// Compiled kebab-cases these names, so write them that way for `var()` to match.
		'--n_follow-chat-enter': followChatEnter,
		'--n_follow-chat-enter-rtl': followChatEnterRtl,
		'--n_follow-chat-exit': followChatExit,
		'--n_follow-chat-exit-rtl': followChatExitRtl,
		// Nothing moves with chat in Firefox, where the chat panel opens and closes without motion.
		'@supports not (-moz-appearance: none)': {
			'@media (prefers-reduced-motion: no-preference)': {
				// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors
				'[data-layout-chat-phase="entering"] &': {
					animation: `var(--n_follow-chat-enter) ${token('motion.duration.medium')} ${token('motion.easing.out.expo')}`,
				},
				// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors
				'[data-layout-chat-phase="exiting"] &': {
					animation: `var(--n_follow-chat-exit) ${token('motion.duration.medium')} ${token('motion.easing.out.quart')}`,
				},
				// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors
				"[dir='rtl'] [data-layout-chat-phase='entering'] &": {
					animationName: 'var(--n_follow-chat-enter-rtl)',
				},
				// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors
				"[dir='rtl'] [data-layout-chat-phase='exiting'] &": {
					animationName: 'var(--n_follow-chat-exit-rtl)',
				},
			},
		},
	},
	root: {
		gap: token('space.100'),
		width: '100%',
		gridColumn: 2,
		alignItems: 'center',
		/**
		 * On small viewports the search is an icon button.
		 *
		 * We want the icon button (and Create button) to hug the right / end.
		 */
		display: 'flex',
		justifyContent: 'end',
		/**
		 * On large viewports the search is a text field.
		 *
		 * We want our search bar to adapt to available space (up to a maximum of `780px`)
		 * but we need to set that constraint in the grid.
		 *
		 * The parent grid on TopNav gives `TopNavMiddle` an `auto` width,
		 * so `TopNavMiddle` must set up further layout constraints.
		 *
		 * Setting it just on the search directly does not seem possible,
		 * because without the column `minmax` the search collapses to its `min-content` width.
		 *
		 * Because we need to set it on the column, we need to make an assumption / requirement
		 * that the search is always the first item.
		 */
	},
	container: {
		display: 'var(--n_tnMiddleDisplay, flex)',
		gridTemplateColumns: 'minmax(min-content, 780px)',
		gridAutoFlow: 'column',
		gridAutoColumns: 'max-content',
		justifyItems: 'end',
		'@media (min-width: 48rem)': {
			display: 'var(--n_tnMiddleDisplay, grid)',
		},
	},
	viewport: {
		'@media (min-width: 48rem)': {
			display: 'grid',
			// This column constraint is only relevant for the search bar
			// It only applies to the first column
			// We know we can safely shrink the search to `min-content` because its text content can't wrap
			gridTemplateColumns: 'minmax(min-content, 780px)',
			// Additional items will be inserted into implicitly-created columns
			gridAutoFlow: 'column',
			// Determines the width of any implicitly-created columns
			// Using `max-content` because we don't want text to wrap
			gridAutoColumns: 'max-content',
			/**
			 * The Search Platform component uses a `780px` breakpoint which is not aligned
			 * with our `48rem` / `768px` breakpoint.
			 *
			 * This means there is a small range where the search is an icon button and we
			 * are still on the grid layout. So there is a `32px` wide icon button inside
			 * of a potentially `780px` column.
			 *
			 * We need to apply `justifyItems: 'end'` to ensure that icon button hugs the end of its column.
			 *
			 * We can remove this once the Search Platform component is aligned with our breakpoints.
			 */
			justifyItems: 'end',
		},
	},
});

/**
 * __TopNavMiddle__
 *
 * Wrapper for the actions in the middle of the top navigation.
 *
 * Expects that the search bar is the first child.
 * If it is not, you might see unexpected layout behavior.
 */
export function TopNavMiddle({
	children,
}: {
	/**
	 * The content of the layout area.
	 *
	 * The first child should be the search bar.
	 * If it is not, you might see unexpected layout behavior.
	 *
	 * Should also contain the Create button.
	 */
	children: React.ReactNode;
}): JSX.Element {
	return (
		<div
			css={[
				styles.root,
				fg('platform-dst-chat-panel-layout') ? styles.container : styles.viewport,
				fg('platform-dst-motion-uplift-panel') && styles.followChat,
			]}
		>
			{/* Nothing reads this namespace. The observer is not used when the top-layer gate is on. */}
			{fg('platform-dst-top-layer') ? (
				children
			) : (
				<OpenLayerObserverNamespaceProvider namespace={openLayerObserverTopNavMiddleNamespace}>
					{children}
				</OpenLayerObserverNamespaceProvider>
			)}
		</div>
	);
}
