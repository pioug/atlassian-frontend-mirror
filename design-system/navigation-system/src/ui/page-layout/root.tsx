/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import React, { type CSSProperties, useEffect, useMemo, useRef, useState } from 'react';

import { cssMap, jsx, keyframes } from '@compiled/react';

import type { StrictXCSSProp } from '@atlaskit/css';
import { OpenLayerObserver } from '@atlaskit/layering/open-layer-observer';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { token } from '@atlaskit/tokens';

import { SkipLinksProvider } from '../../context/skip-links/skip-links-provider';
import { TopNavStartProvider } from '../../context/top-nav-start/top-nav-start-context-provider';
import { type ChatPanelLayout, ChatPanelLayoutContext } from './chat-panel-layout-context';
import type { chatPanelLiveWidthVar, mainMinimumWidthVar } from './constants';
import { DangerouslyHoistSlotSizes } from './hoist-slot-sizes-context';
import { LayoutAreaSizingProvider } from './layout-area-sizing-provider';
import { IsSideNavShortcutEnabledProvider } from './side-nav/is-side-nav-shortcut-enabled-provider';
import { SideNavElementProvider } from './side-nav/side-nav-element-provider';
import { SideNavToggleButtonProvider } from './side-nav/toggle-button-provider';
import { SideNavVisibilityProvider } from './side-nav/visibility-provider';

// ID of the root element that the banner and top bar slots hoist their sizes to. Only internally exported.
export const gridRootId = 'unsafe-design-system-page-layout-root';
export const gridRootFitId: string = `${gridRootId}-fit`;
export const gridRootChatFitId: string = `${gridRootId}-chat-fit`;

// The hidden action rides with TopNavEnd, which stops at the navigation's end padding. Carry it
// across that padding during the slide so it finishes wholly behind the chat panel.
const tuckHiddenAction = keyframes({
	from: { transform: 'translateX(0)' },
	to: { transform: `translateX(${token('space.150')})` },
});
const tuckHiddenActionRtl = keyframes({
	from: { transform: 'translateX(0)' },
	to: { transform: `translateX(calc(-1 * ${token('space.150')}))` },
});
const untuckHiddenAction = keyframes({
	from: { transform: `translateX(${token('space.150')})` },
	to: { transform: 'translateX(0)' },
});
const untuckHiddenActionRtl = keyframes({
	from: { transform: `translateX(calc(-1 * ${token('space.150')}))` },
	to: { transform: 'translateX(0)' },
});

const styles = cssMap({
	chatLayout: {
		'--n_chatTrack': 'var(--n_chatResponsiveTrack, 0px)',
		['--n_cPnlLw' satisfies typeof chatPanelLiveWidthVar]: 'var(--n_chatTrack)',
		// ChatPanel publishes the allocator's mode; responsive sizing continues to use CSS.
		// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors
		'&[data-layout-chat-mode="inline"]': { '--n_chatTrack': 'var(--n_chatManagedWidth, 0px)' },
		// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors
		'&[data-layout-chat-mode="overlay"], &[data-layout-chat-mode="exiting"]': {
			'--n_chatTrack': '0px',
		},
	},
	widthContainer: {
		containerType: 'inline-size',
		containerName: 'navigation-layout-width',
		width: '100%',
	},
	mainSpace: {
		'--n_layoutW': '100cqw',
		// eslint-disable-next-line @atlaskit/ui-styling-standard/no-unsafe-values, @atlaskit/ui-styling-standard/no-imported-style-values -- Shared layout CSS variable name.
		['--n_mainMinW' satisfies typeof mainMinimumWidthVar]: '20rem',
		containerType: 'inline-size',
		containerName: 'navigation-main-space',
		boxSizing: 'content-box',
		// eslint-disable-next-line @atlaskit/ui-styling-standard/no-unsafe-values, @atlaskit/ui-styling-standard/no-imported-style-values -- Shared layout CSS variable name.
		width: `max(0px, calc(var(--n_layoutW) - var(${'--n_mainMinW' satisfies typeof mainMinimumWidthVar}) - var(--n_fitAside, 0px) - var(--n_fitRibbon, 0px) - var(--n_fitPanel, 0px)))`,
	},
	panelNavSpace: {
		containerType: 'inline-size',
		containerName: 'navigation-panel-nav-space',
		// One extra pixel distinguishes an exact fit from negative capacity clamped to zero.
		width:
			'max(0px, calc(var(--n_layoutW) - var(--n_mainMinW) - var(--n_fitAside, 0px) - var(--n_fitRibbon, 0px) - var(--n_fitPanel, 0px) - var(--n_clearanceNavMin, 0px) + 1px))',
	},
	panelChatSpace: {
		containerType: 'inline-size',
		containerName: 'navigation-panel-chat-space',
		width:
			'max(0px, calc(var(--n_layoutW) - var(--n_mainMinW) - var(--n_fitAside, 0px) - var(--n_fitRibbon, 0px) - var(--n_fitPanel, 0px) - var(--n_clearanceNavMin, 0px) - var(--n_clearanceChatMin, 0px) + 1px))',
	},
	chatSpace: {
		'--n_fitNav': '0px',
		containerType: 'inline-size',
		containerName: 'navigation-chat-space',
		// An overlay local panel reserves what its minimum needs beyond Main's. An inline side nav's
		// reservation already includes that, so the larger of the two applies.
		width:
			'max(0px, calc(var(--n_layoutW) - var(--n_mainMinW) - var(--n_fitAside, 0px) - var(--n_fitRibbon, 0px) - var(--n_fitPanel, 0px) - max(var(--n_fitNav), var(--n_fitOverlayPanel, 0px))))',
	},
	legacyRoot: {
		display: 'grid',
		minHeight: '100vh',
		gridTemplateAreas: `"banner" "top-bar" "main" "aside"`,
		gridTemplateColumns: 'minmax(0, 1fr)',
		gridTemplateRows: 'auto auto 1fr auto',
		'@media (min-width: 64rem)': {
			gridTemplateAreas: `"banner banner banner banner" "ribbon top-bar top-bar top-bar" "ribbon side-nav main aside"`,
			gridTemplateRows: 'auto auto 3fr',
			gridTemplateColumns: 'auto auto minmax(0,1fr) auto',
		},
		'@media (min-width: 90rem)': {
			gridTemplateAreas: `"banner banner banner banner banner" "ribbon top-bar top-bar top-bar top-bar" "ribbon side-nav main aside panel"`,
			gridTemplateRows: 'auto auto 3fr',
			gridTemplateColumns: 'auto auto minmax(0,1fr) auto auto',
		},
	},
	root: {
		// eslint-disable-next-line @atlaskit/ui-styling-standard/no-unsafe-values, @atlaskit/ui-styling-standard/no-imported-style-values -- Shared layout CSS variable name.
		['--n_mainMinW' satisfies typeof mainMinimumWidthVar]: '20rem',
		display: 'grid',
		minHeight: '100vh',
		width: 'var(--n_layoutW)',
		gridTemplateAreas: `
            "banner"
            "top-bar"
            "main"
            "aside"
       `,
		gridTemplateColumns: 'minmax(0, 1fr)',
		gridTemplateRows: 'auto auto 1fr auto',
		// ChatPanel is inline once it and Main can both fit at their minimum widths.
		'@media (min-width: 40rem)': {
			gridTemplateAreas: `
                "banner banner"
                "top-bar chat-panel"
                "main chat-panel"
                "aside chat-panel"
           `,
			// eslint-disable-next-line @atlaskit/ui-styling-standard/no-unsafe-values, @atlaskit/ui-styling-standard/no-imported-style-values -- Shared layout CSS variable name.
			gridTemplateColumns: `minmax(var(${'--n_mainMinW' satisfies typeof mainMinimumWidthVar}), 1fr) var(--n_chatTrack, 0px)`,
		},
		// There is no ribbon grid area below 64rem. SideNav is inline from this breakpoint.
		'@media (min-width: 64rem)': {
			gridTemplateAreas: `
                "banner banner banner banner banner"
                "ribbon top-bar top-bar top-bar chat-panel"
                "ribbon side-nav main aside chat-panel"
           `,
			gridTemplateRows: 'auto auto 3fr',
			// eslint-disable-next-line @atlaskit/ui-styling-standard/no-unsafe-values, @atlaskit/ui-styling-standard/no-imported-style-values -- Shared layout CSS variable name.
			gridTemplateColumns: `auto auto minmax(var(${'--n_mainMinW' satisfies typeof mainMinimumWidthVar}), 1fr) auto var(--n_chatTrack, 0px)`,
		},
		// The legacy navigation-system Panel keeps its existing large-viewport grid area.
		'@media (min-width: 90rem)': {
			gridTemplateAreas: `
                "banner banner banner banner banner banner"
                "ribbon top-bar top-bar top-bar top-bar chat-panel"
                "ribbon side-nav main aside panel chat-panel"
           `,
			// eslint-disable-next-line @atlaskit/ui-styling-standard/no-unsafe-values, @atlaskit/ui-styling-standard/no-imported-style-values -- Shared layout CSS variable name.
			gridTemplateColumns: `auto auto minmax(var(${'--n_mainMinW' satisfies typeof mainMinimumWidthVar}), 1fr) auto auto var(--n_chatTrack, 0px)`,
		},
	},
	// Hides any non-layout components that would otherwise be added to an implicit grid track and
	// break the page layout grid in unexpected and hilarious ways. Adding anything as a child to
	// page layout that is not a layout component is not supported.
	safetyRail: {
		// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors
		'> :not([data-layout-slot])': {
			// eslint-disable-next-line @atlaskit/ui-styling-standard/no-important-styles
			display: 'none !important',
		},
	},
	// Used when the `platform-dst-top-layer` feature gate is on. Widens the safety-rail guard to
	// allow `dialog` and `[popover]` as direct children of Root. They do not impact the CSS grid
	// of Root because they are rendered in the top layer when open, and are `display: none` per
	// the UA stylesheet when closed.
	safetyRailWithTopLayer: {
		// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors
		'> :not([data-layout-slot]):not(dialog):not([popover])': {
			// eslint-disable-next-line @atlaskit/ui-styling-standard/no-important-styles
			display: 'none !important',
		},
	},
	// used when the `platform-dst-motion-uplift-panel` feature gate is on. Ensures the panel does not cause
	// scroll bars to appear when panel transforms off screen.
	// `overflow: clip` is used instead of `overflow: hidden` because `overflow: hidden` creates a new scroll
	// container, which breaks `position: sticky` on descendants such as the Aside slot's inner element.
	// `overflow: clip` clips content without creating a scroll container, preserving sticky positioning.
	panelUplift: {
		overflow: 'clip',
		// A chat panel beside the top nav covers the hidden action as it slides in. The action's slot
		// closes at once, so nothing shifts later, while the action itself stays painted just past
		// the navigation's end and rides along with TopNavEnd while the panel is entering. On
		// exit the slot reopens at once beneath the panel. ChatPanel reports its mode before the
		// first frame, and the mode stays through its exit. Match the mode here, not the panel with
		// `:has()`: that made every insertion under Root restyle the whole layout.
		// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors
		'&[data-layout-chat-mode] > header': {
			'--n_topNavActionShow': 'none',
			'--n_topNavActionHide': 'none',
		},
		// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors
		'&[data-layout-chat-mode]:not([data-layout-chat-mode="exiting"]) > header [data-layout-top-nav-action="hidden"] > span':
			{
				// The closed slot normally clips the action. Let it show past the slot instead; it stays
				// in flow, so the slot keeps its height and the action does not move vertically.
				overflow: 'visible',
			},
		'@media (prefers-reduced-motion: no-preference)': {
			// Keep the hidden action painted for exactly as long as the panel is entering. The
			// navigation returns above the panel when that phase ends, so the action must be gone in
			// the same style update, not on a timer of its own. With reduced motion nothing slides
			// and the navigation stays above the panel, so the action is removed at once.
			// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors
			'&[data-layout-chat-phase="entering"] > header [data-layout-top-nav-action="hidden"]': {
				opacity: 1,
				visibility: 'visible',
			},
			// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors
			'&[data-layout-chat-phase="entering"] > header [data-layout-top-nav-action="hidden"] > span':
				{
					animation: `${tuckHiddenAction} ${token('motion.duration.medium')} ${token('motion.easing.out.expo')} forwards`,
				},
			// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors
			'[dir="rtl"] &[data-layout-chat-phase="entering"] > header [data-layout-top-nav-action="hidden"] > span':
				{
					animationName: tuckHiddenActionRtl,
				},
			// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors
			'&[data-layout-chat-phase="exiting"] > header [data-layout-top-nav-action="shown"] > span': {
				animation: `${untuckHiddenAction} ${token('motion.duration.medium')} ${token('motion.easing.out.quart')}`,
			},
			// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors
			'[dir="rtl"] &[data-layout-chat-phase="exiting"] > header [data-layout-top-nav-action="shown"] > span':
				{
					animationName: untuckHiddenActionRtl,
				},
		},
		// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors
		'&[data-layout-chat-mode]:not([data-layout-chat-mode="exiting"]) > header [data-layout-top-nav-action="hidden"] > span > *':
			{
				// Inside a closed slot the button would shrink to its padding. Hold the width it had;
				// a minimum is needed because the button limits its own width to its container.
				minWidth: 'var(--n_tnHiddenW, 0px)',
			},
	},
});

function LayoutFitContainers({ children }: { children: React.ReactNode }) {
	// CSS cannot use custom properties in a size-query condition. Query the
	// remaining capacity instead: these wrappers subtract configured minimums
	// and occupied tracks, while the actual grid keeps its original host width.
	return (
		<div css={styles.widthContainer} data-layout-width-container="">
			{/* Resolve query units before the nested capacity containers change their meaning. */}
			{/* A fixed literal only: React 18 otherwise HTML-escapes the CSS syntax during SSR. */}
			{/* eslint-disable-next-line @atlaskit/ui-styling-standard/no-global-styles, react/no-danger */}
			<style
				dangerouslySetInnerHTML={{
					__html: `@property --n_layoutW { syntax: '<length>'; inherits: true; initial-value: 0px; }`,
				}}
			/>
			<div css={styles.mainSpace} id={gridRootFitId}>
				<div css={styles.panelNavSpace}>
					<div css={styles.panelChatSpace}>
						<div css={styles.chatSpace} id={gridRootChatFitId}>
							{children}
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}

/**
 * The root component of the navigation system. It wraps the underlying components with the necessary contexts allowing to use certain data and hooks
 * @param skipLinksLabel - The very first element of the layout is a skip links container that can be accessed by pressing Tab button and holds the links to the other sections of the layout thus improving accessibility. This parameter defines the header text for this container
 */
export function Root({
	children,
	xcss,
	UNSAFE_dangerouslyHoistSlotSizes = false,
	skipLinksLabel = fg('platform_dst_nav4_skip_link_a11y_1') ? 'Skip to' : 'Skip to:',
	skipLinksTriggerLabel = 'Skip to',
	testId,
	defaultSideNavCollapsed,
	isSideNavShortcutEnabled = false,
}: {
	/**
	 * For rendering the layout areas, e.g. TopNav, SideNav, Main.
	 * They should be rendered as immediate children.
	 */
	children: React.ReactNode;
	/**
	 * Bounded style overrides.
	 */
	xcss?: StrictXCSSProp<'backgroundColor', never>;
	/**
	 * **Note: This prop is only supported for legacy purposes in Jira and Confluence,
	 * and is subject to be removed without notice in the future.**
	 *
	 * Whether to dangerously hoist the layout slot sizes to the document root element,
	 * to support some legacy use cases. Do not use this prop for new code.
	 */
	UNSAFE_dangerouslyHoistSlotSizes?: boolean;
	/**
	 * The header text for the skip links container element.
	 */
	skipLinksLabel?: string;
	/**
	 * The label for the skip links button that opens the skip links popup.
	 */
	skipLinksTriggerLabel?: string;
	/**
	 * A unique string that appears as data attribute `data-testid` in the rendered code, serving as a hook for automated tests.
	 */
	testId?: string;
	/**
	 * Whether the side nav should be collapsed by default __on desktop screens__.
	 *
	 * It is always collapsed by default for mobile screens.
	 *
	 * This value is used when the side nav is first mounted, but you should continuously update your
	 * persisted state using the `onCollapse` and `onExpand` callbacks, to ensure it is up to date
	 * when the app is reloaded.
	 *
	 * __Note:__ When provided, the `defaultCollapsed` props on `SideNav` and `SideNavToggleButton` will be ignored.
	 */
	defaultSideNavCollapsed?: boolean;

	/**
	 * Controls whether the side nav toggle shortcut is enabled. This will be used to bind the keyboard event listener,
	 * and to display the keyboard shortcuts in the appropriate tooltips (`SideNavToggleButton`, `SideNavPanelSplitter`).
	 *
	 * The shortcut key is `Ctrl` + `[`.
	 *
	 * The shortcut is not enabled by default.
	 *
	 * The shortcut will also be ignored if there are any open ADS modal dialogs (`@atlaskit/modal-dialog`).
	 *
	 * `SideNav` has another prop `canToggleWithShortcut()` that can be used to run additional checks after the shortcut
	 * is pressed, before the SideNav is toggled. You can use this to conditionally disable the shortcut based on your
	 * your own custom checks, e.g. if there is a legacy dialog open.
	 *
	 * The built-in keyboard shortcut is available whenever this prop is enabled.
	 */
	isSideNavShortcutEnabled?: boolean;
}): JSX.Element {
	const ref = useRef<HTMLDivElement>(null);
	const [chatLayout, setChatLayout] = useState<ChatPanelLayout | null>(null);
	const chatPanelContext = useMemo(
		() => ({
			rootRef: ref,
			setLayout: setChatLayout,
			clearLayout: (layout: ChatPanelLayout) =>
				setChatLayout((current) => (current === layout ? null : current)),
		}),
		[],
	);
	const isChatPanelLayoutEnabled = fg('platform-dst-chat-panel-layout');
	const LayoutProvider = isChatPanelLayoutEnabled ? LayoutAreaSizingProvider : React.Fragment;
	const WidthContainer = isChatPanelLayoutEnabled ? LayoutFitContainers : React.Fragment;
	// Top-layer surfaces are found through the DOM, so the observer is only needed when the gate is off.
	const LayerObserverProvider = fg('platform-dst-top-layer') ? React.Fragment : OpenLayerObserver;

	useEffect(() => {
		if (process.env.NODE_ENV !== 'production') {
			const IGNORED_ELEMENTS = ['SCRIPT', 'STYLE'];

			const topLayerGateOn = fg('platform-dst-top-layer');

			if (ref.current) {
				Array.from(ref.current.children).forEach((child) => {
					// Top-layer elements are allowed as direct children when the gate is on.
					const isTopLayerElement =
						topLayerGateOn &&
						(child.tagName.toLowerCase() === 'dialog' || child.hasAttribute('popover'));

					if (
						!IGNORED_ELEMENTS.includes(child.tagName) &&
						!child.hasAttribute('data-layout-slot') &&
						!isTopLayerElement
					) {
						// eslint-disable-next-line no-console
						console.error(
							`Page Layout Error

This element has been forcibly hidden:

`,
							child,
							`

An element was rendered as a child of the page layout root that isn't a page layout component! Resolve this error by moving it into a page layout component.

This message will not be displayed in production.
`,
						);
					}
				});
			}
		}
	}, []);

	return (
		<SideNavVisibilityProvider defaultCollapsed={defaultSideNavCollapsed}>
			<SideNavToggleButtonProvider>
				<SideNavElementProvider>
					<IsSideNavShortcutEnabledProvider isSideNavShortcutEnabled={isSideNavShortcutEnabled}>
						<TopNavStartProvider>
							<LayoutProvider
								{...(isChatPanelLayoutEnabled
									? { layoutRef: ref, hoistSlotSizes: UNSAFE_dangerouslyHoistSlotSizes }
									: {})}
							>
								<LayerObserverProvider>
									<DangerouslyHoistSlotSizes.Provider value={UNSAFE_dangerouslyHoistSlotSizes}>
										<SkipLinksProvider
											label={skipLinksLabel}
											triggerLabel={skipLinksTriggerLabel}
											testId={testId}
										>
											<WidthContainer>
												<div
													ref={ref}
													css={[
														isChatPanelLayoutEnabled ? styles.root : styles.legacyRoot,
														styles.chatLayout,
														fg('platform-dst-motion-uplift-panel') && styles.panelUplift,
														fg('platform-dst-top-layer')
															? styles.safetyRailWithTopLayer
															: styles.safetyRail,
													]}
													className={xcss}
													id={gridRootId}
													data-layout-chat-mode={chatLayout?.mode}
													data-layout-chat-phase={chatLayout?.phase}
													// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Runtime panel geometry.
													style={
														{
															'--n_chatManagedWidth':
																chatLayout?.managedWidth === undefined
																	? undefined
																	: `${chatLayout.managedWidth}px`,
															'--n_chatExitW': chatLayout?.exitWidth,
														} as CSSProperties
													}
													data-testid={testId}
												>
													<ChatPanelLayoutContext.Provider value={chatPanelContext}>
														{children}
													</ChatPanelLayoutContext.Provider>
												</div>
											</WidthContainer>
										</SkipLinksProvider>
									</DangerouslyHoistSlotSizes.Provider>
								</LayerObserverProvider>
							</LayoutProvider>
						</TopNavStartProvider>
					</IsSideNavShortcutEnabledProvider>
				</SideNavElementProvider>
			</SideNavToggleButtonProvider>
		</SideNavVisibilityProvider>
	);
}
