/**
 * @jsxRuntime classic
 * @jsx jsx
 * @jsxFrag
 */
import { Fragment } from 'react';

import { cssMap, jsx, keyframes } from '@compiled/react';

import type { StrictXCSSProp } from '@atlaskit/css';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { token } from '@atlaskit/tokens';

import { useSkipLink } from '../../../context/skip-links/use-skip-link';
import type {
	contentInsetBlockStart as ContentInsetBlockStartType,
	contentHeightWhenFixed as ContentHeightWhenFixedType,
} from '../constants';
import { defaultMainMinWidth, mainMinimumWidthVar } from '../constants';
import { MainMinWidthContext } from '../main-min-width-context';
import { gridRootFitId, gridRootId } from '../root';
import type { CommonSlotProps } from '../types';
import { useLayoutId } from '../use-layout-id';
import { useLayoutMainSizing } from '../use-layout-main-sizing';

const contentInsetBlockStartStatic =
	`calc(var(--n_bnrM, 0px) + var(--n_tNvM, 0px))` satisfies typeof ContentInsetBlockStartType;

const contentHeightWhenFixedStatic =
	`calc(100vh - var(--n_bnrM, 0px) - var(--n_tNvM, 0px))` satisfies typeof ContentHeightWhenFixedType;

// Main's box stays over the chat track while chat enters, so a local panel sliding across that
// track is not clipped. The value is fixed: nothing here needs layout on each frame.
const holdBoxOverChatTrack = keyframes({
	from: { paddingInlineEnd: 'var(--n_chatTrack, 0px)' },
	to: { paddingInlineEnd: 'var(--n_chatTrack, 0px)' },
});
const holdContentWidth = keyframes({
	from: { width: 'calc(100% + var(--n_chatTrack, 0px))', paddingInlineEnd: '0px' },
	to: { width: 'calc(100% + var(--n_chatTrack, 0px))', paddingInlineEnd: '0px' },
});

const mainElementStyles = cssMap({
	chatMotion: {
		// Compiled drops keyframes that are only used inside the feature query below, so name them here.
		// Compiled kebab-cases these names, so write them that way for `var()` to match.
		'--n_hold-box-over-chat-track': holdBoxOverChatTrack,
		'--n_hold-content-width': holdContentWidth,
		width: '100%',
		// Let the local panel paint up to chat's moving edge without resizing the content
		// box or making Main lose its vertical scroll position at the content snap.
		boxSizing: 'content-box',
		// Nothing moves with chat in Firefox, where the chat panel opens and closes without motion.
		'@supports not (-moz-appearance: none)': {
			'@media (prefers-reduced-motion: no-preference)': {
				// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors
				'[data-layout-chat-phase="entering"] &': {
					// The later animation wins while it runs: content keeps its old width, then snaps once.
					animation: `var(--n_hold-box-over-chat-track) ${token('motion.duration.medium')}, var(--n_hold-content-width) calc(${token('motion.duration.medium')} * 0.3)`,
				},
			},
		},
	},
	root: {
		gridArea: 'main',
		overflow: 'auto',
		isolation: 'isolate',
		// This sets the sticky point to be just below top bar + banner. It's needed to ensure the stick
		// point is exactly where this element is rendered to with no wiggle room. Unfortunately the CSS
		// spec for sticky doesn't support "stick to where I'm initially rendered" so we need to tell it.
		// eslint-disable-next-line @atlaskit/ui-styling-standard/no-unsafe-values
		insetBlockStart: contentInsetBlockStartStatic,
		// Height is set so it takes up all of the available viewport space minus top bar + banner.
		// Set for all sizes of viewports to allow for in-app panels (panels that live inside Main).
		// eslint-disable-next-line @atlaskit/ui-styling-standard/no-unsafe-values
		height: contentHeightWhenFixedStatic,
		'@media (min-width: 64rem)': {
			isolation: 'auto',
			position: 'sticky',
		},
		'@media print': {
			height: 'auto',
		},
	},
});

/**
 * Use the Main area for the main page content. It has a fluid width and will expand to fill available space.
 */
export function Main({
	children,
	xcss,
	skipLinkLabel = fg('platform_dst_nav4_skip_link_a11y_1') ? 'Main content' : 'Main Content',
	testId,
	id: providedId,
	minWidth = defaultMainMinWidth,
}: CommonSlotProps & {
	/**
	 * The content of the layout area.
	 * This is where you should put the main content of your page.
	 */
	children: React.ReactNode;
	/**
	 * Bounded style overrides.
	 */
	xcss?: StrictXCSSProp<'backgroundColor', never>;
	/**
	 * Minimum width used by the layout allocation system.
	 */
	minWidth?: number;
}): JSX.Element {
	const id = useLayoutId({ providedId });
	useLayoutMainSizing(minWidth);

	useSkipLink(id, skipLinkLabel);

	return (
		<Fragment>
			{fg('platform-dst-chat-panel-layout') && (
				// eslint-disable-next-line @atlaskit/ui-styling-standard/no-global-styles
				<style>{`#${gridRootId}, #${gridRootFitId} { ${mainMinimumWidthVar}: ${minWidth}px; }`}</style>
			)}
			<div
				id={id}
				data-layout-slot
				className={xcss}
				role="main"
				css={[
					mainElementStyles.root,
					fg('platform-dst-motion-uplift-panel') && mainElementStyles.chatMotion,
				]}
				data-testid={testId}
			>
				<MainMinWidthContext.Provider
					value={fg('platform-dst-chat-panel-layout') ? minWidth : defaultMainMinWidth}
				>
					{children}
				</MainMinWidthContext.Provider>
			</div>
		</Fragment>
	);
}
