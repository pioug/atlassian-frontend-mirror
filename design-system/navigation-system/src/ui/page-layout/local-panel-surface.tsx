/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import {
	type CSSProperties,
	type Key,
	type MutableRefObject,
	type ReactNode,
	useCallback,
	useContext,
	useMemo,
	useRef,
} from 'react';

import { cssMap, jsx, keyframes } from '@compiled/react';

import mergeRefs from '@atlaskit/ds-lib/merge-refs';
import { useLayoutEffect } from '@atlaskit/ds-lib/use-layout-effect';
import useStableRef from '@atlaskit/ds-lib/use-stable-ref';
import { useMotion } from '@atlaskit/motion/entering/use-motion';
import ExitingPersistence from '@atlaskit/motion/exiting-persistence';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { token } from '@atlaskit/tokens';

import { type contentHeightWhenFixed, localPanelWidthVar } from './constants';
import { DangerouslyHoistSlotSizes } from './hoist-slot-sizes-context';
import type { LayoutAreaMode, LayoutAreaState } from './layout-area-sizing-context';
import { LayoutOverlayClearance } from './layout-overlay-clearance';
import { MainMinWidthContext } from './main-min-width-context';
import type { PanelResizeEnd } from './panel-layout';
import { PanelSplitter } from './panel-splitter/panel-splitter';
import { PanelSplitterProvider } from './panel-splitter/provider';
import type { ResizeBounds } from './panel-splitter/types';
import { usePanelContentEnter } from './use-panel-content-enter';

const localPanelVar = '--p_lclPnlW';
const panelSplitterResizingVar = '--p_lclPnlRsz';
const localPanelSplitterId = Symbol('LocalPanel PanelSplitter');

// Compiled preserves the existing container-relative widths and discrete motion styles.
// Follow chat with a composited transform, measured from the panel's place before chat opened.
const followChatEnter = keyframes({
	from: { transform: 'translateX(0)' },
	to: { transform: 'translateX(calc(-1 * var(--n_chatTrack, 0px)))' },
});
const followChatEnterRtl = keyframes({
	from: { transform: 'translateX(0)' },
	to: { transform: 'translateX(var(--n_chatTrack, 0px))' },
});
// Main's content snaps to its new width at 30%. Keep the panel's layout box in its old place from
// then on, in the same layout pass as the snap, so the transform never has to jump.
const holdPlaceAfterSnap = keyframes({
	from: { marginInlineEnd: 'calc(-1 * var(--n_chatTrack, 0px))' },
	to: { marginInlineEnd: 'calc(-1 * var(--n_chatTrack, 0px))' },
});
const followChatExit = keyframes({
	from: { transform: 'translateX(calc(-1 * var(--n_chatExitW, 0px)))' },
	to: { transform: 'translateX(0)' },
});
const followChatExitRtl = keyframes({
	from: { transform: 'translateX(var(--n_chatExitW, 0px))' },
	to: { transform: 'translateX(0)' },
});

const styles = cssMap({
	panelWrapper: {
		position: 'sticky',
		backgroundColor: token('elevation.surface.overlay'),
		boxSizing: 'border-box',
		height:
			'calc(100vh - var(--n_bnrM, 0px) - var(--n_tNvM, 0px))' satisfies typeof contentHeightWhenFixed,
		// Main already accounts for the banner and TopNav. Keep this sticky origin
		// unchanged when the sizing coordinator activates.
		insetBlockStart: '0px',

		justifySelf: 'end',
		gridArea: 'main',
		/**
		 * For mobile viewports, the panel will try to take the minimum width, but no larger than 90% of the screen width.
		 *
		 * The minimum width is derived from the default width of the panel.
		 *
		 * This ensures the panel:
		 *
		 * - only shrinks below its minimum width if the viewport is too small
		 * - is not forced to grow if it is smaller than `400px`
		 */
		width: `min(90%, var(${panelSplitterResizingVar}, var(${localPanelVar})))`,
	},
	chatMotion: {
		// Panel surfaces cover floating page controls as chat pushes them across Main.
		zIndex: 1,
	},
	followChat: {
		// Compiled drops keyframes that are only used inside the feature query below, so name them here.
		// Compiled kebab-cases these names, so write them that way for `var()` to match.
		'--n_follow-chat-enter': followChatEnter,
		'--n_follow-chat-enter-rtl': followChatEnterRtl,
		'--n_hold-place-after-snap': holdPlaceAfterSnap,
		'--n_follow-chat-exit': followChatExit,
		'--n_follow-chat-exit-rtl': followChatExitRtl,
		// Follow inline chat with the chat panel's own timing.
		// Nothing moves with chat in Firefox, where the chat panel opens and closes without motion.
		'@supports not (-moz-appearance: none)': {
			'@media (prefers-reduced-motion: no-preference)': {
				// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors
				'[data-layout-chat-phase="entering"] &': {
					animation: `var(--n_follow-chat-enter) ${token('motion.duration.medium')} ${token('motion.easing.out.expo')}, var(--n_hold-place-after-snap) calc(${token('motion.duration.medium')} * 0.7) linear calc(${token('motion.duration.medium')} * 0.3)`,
				},
				// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors
				"[dir='rtl'] [data-layout-chat-phase='entering'] &": {
					animationName: `var(--n_follow-chat-enter-rtl), var(--n_hold-place-after-snap)`,
				},
				// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors
				"[dir='rtl'] [data-layout-chat-phase='exiting'] &": {
					animationName: 'var(--n_follow-chat-exit-rtl)',
				},
				// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors
				'[data-layout-chat-phase="exiting"] &': {
					animation: `var(--n_follow-chat-exit) ${token('motion.duration.medium')} ${token('motion.easing.out.quart')}`,
				},
			},
		},
	},
	managedInline: {
		gridArea: 'var(--p_lclPnlEnterArea, panel)',
		backgroundColor: token('elevation.surface'),
		insetBlockStart: '0px',
		width: `var(${panelSplitterResizingVar}, var(${localPanelVar}))`,
	},
	refinedUnmeasured: {
		width:
			'var(--p_lclPnlSsrWidth, max(var(--p_lclPnlMinW), min(var(--p_lclPnlSsrPreferredW), 100%, var(--n_localPanelOverlayMax, 100%), max(var(--p_lclPnlSsrDefaultW), 90%))))',
	},
	unmeasured: {
		// The shell's local container query keeps the surface and reserved track in sync during SSR.
		gridArea: 'var(--p_lclPnlEnterArea, var(--p_lclPnlSsrArea, main))',
		width: 'var(--p_lclPnlSsrWidth, min(90%, var(--p_lclPnlSsrPreferredW)))',
		backgroundColor: `var(--p_lclPnlSsrBackground, ${token('elevation.surface.overlay')})`,
		boxShadow: `var(--p_lclPnlSsrShadow, ${token('elevation.shadow.overlay')})`,
		borderInlineStart: 'var(--p_lclPnlSsrBorder, none)',
	},
	managedOverlay: {
		gridArea: 'main',
		backgroundColor: token('elevation.surface.overlay'),
		width: `var(${panelSplitterResizingVar}, var(${localPanelVar}))`,
	},
	panelScrollContainer: {
		overflow: 'auto',
		height: '100%',
	},
	border: {
		// We use a shadow when the panel is an overlay
		boxShadow: token('elevation.shadow.overlay'),
		// Not required, but declaring explicitly because we really don't want a border at small sizes
		// Previously we had a transparent border to maintain width, but this unintentionally acted as padding
		borderInlineStart: 'none',
	},
	managedInlineBorder: {
		boxShadow: 'initial',
		borderInlineStart: `${token('border.width')} solid ${token('color.border')}`,
	},
	entering: {
		// Firefox opens and closes the panel without motion; it can skip the entrance while busy.
		'@supports not (-moz-appearance: none)': {
			'@media (prefers-reduced-motion: no-preference)': {
				animation: token('motion.panel.enter.right'),
				// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors
				"[dir='rtl'] &": {
					animation: token('motion.panel.enter.left'),
				},
				// Percentage widths (used before the first measurement) resolve against the grid area, which is
				// the full-width `main` area. Pin the width so the panel keeps its own width while overlaying.
				width: 'var(--p_lclPnlRsz, var(--p_lclPnlW))',
			},
		},
	},
	motionUnmeasured: {
		// Firefox opens and closes the panel without motion; it can skip the entrance while busy.
		'@supports not (-moz-appearance: none)': {
			'@media (prefers-reduced-motion: no-preference)': {
				// Use the shell's responsive default during entry and exit. Container units keep the width
				// stable as the surface moves between the full-width Main area and its reserved panel track.
				width: 'min(90cqw, var(--p_lclPnlSsrPreferredW))',
			},
		},
	},
	refinedMotionUnmeasured: {
		// Firefox opens and closes the panel without motion; it can skip the entrance while busy.
		'@supports not (-moz-appearance: none)': {
			'@media (prefers-reduced-motion: no-preference)': {
				// Match the settled inline allocation, or the refined overlay's minimum/default/clearance cap.
				width:
					'max(var(--p_lclPnlMinW), min(var(--p_lclPnlSsrPreferredW), var(--p_lclPnlMotionMaxW, min(100cqw, var(--n_localPanelOverlayMax, 100cqw), max(var(--p_lclPnlSsrDefaultW), 90cqw)))))',
			},
		},
	},
	exiting: {
		// Firefox opens and closes the panel without motion; it can skip the entrance while busy.
		'@supports not (-moz-appearance: none)': {
			'@media (prefers-reduced-motion: no-preference)': {
				animation: token('motion.panel.exit.right'),
				// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors
				"[dir='rtl'] &": {
					animation: token('motion.panel.exit.left'),
				},
				// The shell has already collapsed its panel track, so overlay `main` while exiting.
				gridArea: 'main',
				// Percentage widths (used before the first measurement) resolve against the grid area, which is
				// the full-width `main` area. Pin the width so the panel keeps its own width while exiting.
				width: 'var(--p_lclPnlRsz, var(--p_lclPnlW))',
			},
		},
	},
	contentEntering: {
		animation: token('motion.panel.content.enter'),
	},
	contentEnteringOnOpen: {
		// Firefox opens and closes the panel without motion; it can skip the entrance while busy.
		'@supports not (-moz-appearance: none)': {
			'@media (prefers-reduced-motion: no-preference)': {
				animation: token('motion.panel.content.open'),
			},
		},
	},
	contentExiting: {
		animation: token('motion.panel.content.exit'),
	},
	contentExitingOnClose: {
		// Firefox closes the panel without motion, so its content does not fade out either.
		'@supports not (-moz-appearance: none)': {
			animation: token('motion.panel.content.exit'),
		},
	},
	contentChangeContainer: { height: '100%' },
});

const PanelContentMotion = ({ children }: { children: React.ReactNode }): JSX.Element => {
	const { state, ref } = useMotion<HTMLDivElement>();

	return (
		<div
			css={[
				styles.contentChangeContainer,
				state === 'entering' && styles.contentEntering,
				state === 'exiting' && styles.contentExiting,
			]}
			ref={ref}
		>
			{children}
		</div>
	);
};

type LocalPanelSurfaceProps = {
	children: ReactNode;
	contentKey?: Key;
	label: string;
	resizeLabel: string;
	defaultWidth: number;
	minWidth: number;
	maxWidth?: number;
	testId?: string;
	layoutRef: MutableRefObject<HTMLDivElement | null>;
	managedSizing?: LayoutAreaState;
	getManagedResizeBounds: () => ResizeBounds | undefined;
	prepareResize?: () => Promise<boolean>;
	onManagedResizeStart: (mode: LayoutAreaMode) => void;
	onManagedResize: (mode: LayoutAreaMode, width: number) => void;
	onManagedResizeEnd: (mode: LayoutAreaMode, width: number) => void;
	onWidthChange: (width: number) => void;
	onResizeEnd: (event: PanelResizeEnd) => void;
};

/**
 * Internal surface for PanelLayout. The host supplies content; navigation owns its geometry.
 */
export function LocalPanelSurface({
	children,
	contentKey,
	label,
	resizeLabel,
	defaultWidth,
	minWidth,
	maxWidth,
	testId,
	layoutRef,
	managedSizing,
	getManagedResizeBounds,
	prepareResize,
	onManagedResizeStart,
	onManagedResize,
	onManagedResizeEnd,
	onWidthChange,
	onResizeEnd,
}: LocalPanelSurfaceProps): JSX.Element {
	const mainMinWidth = useContext(MainMinWidthContext);
	const ref = useRef<HTMLDivElement | null>(null);
	const dangerouslyHoistSlotSizes = useContext(DangerouslyHoistSlotSizes);
	useLayoutEffect(() => {
		const panel = ref.current;
		if (!dangerouslyHoistSlotSizes || !panel) {
			return;
		}
		// Container-relative CSS owns the initial width, before the sizing runtime loads.
		// Publish geometry directly for external controls; never feed it into saved preferences.
		let previousWidth: number | undefined;
		const publishWidth = (width: number) => {
			if (width !== previousWidth) {
				previousWidth = width;
				panel.ownerDocument.documentElement.style.setProperty(localPanelWidthVar, `${width}px`);
			}
		};
		publishWidth(panel.getBoundingClientRect().width);
		const observer = new ResizeObserver(([entry]) => {
			// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
			publishWidth(entry.borderBoxSize?.[0]?.inlineSize ?? panel.getBoundingClientRect().width);
		});
		observer.observe(panel, { box: 'border-box' });
		return () => {
			observer.disconnect();
			panel.ownerDocument.documentElement.style.removeProperty(localPanelWidthVar);
		};
	}, [dangerouslyHoistSlotSizes]);
	const scrollRef = useRef<HTMLDivElement | null>(null);
	useLayoutEffect(() => {
		if (scrollRef.current) {
			scrollRef.current.scrollTop = 0;
		}
	}, [contentKey]);
	const { state, ref: motionRef } = useMotion<HTMLElement>();
	const shouldAnimateContentEnter = usePanelContentEnter(state);
	const isMotionUpliftEnabled = fg('platform-dst-motion-uplift-panel');
	const isContentMotionEnabled = fg('platform-dst-motion-uplift-panel-content');
	const mergedRef = useMemo(
		() => (isMotionUpliftEnabled ? mergeRefs([ref, motionRef]) : ref),
		[isMotionUpliftEnabled, motionRef],
	);
	const mode = managedSizing?.mode ?? 'overlay';
	const managedMode = useStableRef(managedSizing?.mode);
	// Resize preparation can load the coordinator after the interaction starts.
	// Read its latest mode instead of the pre-load callback's captured fallback.
	const getMode = useCallback((): LayoutAreaMode => {
		if (managedMode.current) {
			return managedMode.current;
		}
		// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
		return ref.current && getComputedStyle(ref.current).gridArea.split('/')[0].trim() === 'panel'
			? 'inline'
			: 'overlay';
	}, [managedMode]);
	const dragMode = useRef<LayoutAreaMode>('overlay');
	const completedResizeModeRef = useRef(mode);
	const renderedWidth =
		managedSizing?.width ?? Math.max(minWidth, Math.min(defaultWidth, maxWidth ?? Infinity));
	// Before the first measurement, CSS caps the surface to its containing region.
	// Resize preparation waits for the coordinator to resolve the same bounds for both inputs.
	const getResizeBounds = useCallback(
		(): ResizeBounds => getManagedResizeBounds() ?? { min: '0px', max: '0px' },
		[getManagedResizeBounds],
	);
	const onCompleteResize = useCallback(
		(width: number) => {
			// Keyboard analytics are debounced; retain the mode that produced this width,
			// rather than the layout mode when the delayed callback eventually runs.
			const mode = getMode();
			completedResizeModeRef.current = mode;
			onManagedResizeEnd(mode, width);
			onWidthChange(width);
		},
		[getMode, onManagedResizeEnd, onWidthChange],
	);
	const onResizeStartInternal = useCallback(() => {
		dragMode.current = getMode();
		onManagedResizeStart(dragMode.current);
	}, [getMode, onManagedResizeStart]);
	const onResizeInternal = useCallback(
		(width: number) => onManagedResize(dragMode.current, width),
		[onManagedResize],
	);
	const handleResizeEnd = useCallback(
		(event: { initialWidth: number; finalWidth: number }) =>
			onResizeEnd({ ...event, mode: completedResizeModeRef.current }),
		[onResizeEnd],
	);
	return (
		<section
			aria-label={label}
			css={[
				styles.panelWrapper,
				isMotionUpliftEnabled && styles.chatMotion,
				// The panel's own entry and exit own `animation`; follow chat only while it is at rest.
				isMotionUpliftEnabled && state === 'visible' && styles.followChat,
				styles.border,
				!managedSizing && styles.unmeasured,
				!managedSizing && fg('platform-dst-chat-panel-layout') && styles.refinedUnmeasured,
				managedSizing?.mode === 'inline' && styles.managedInline,
				managedSizing?.mode === 'overlay' && styles.managedOverlay,
				managedSizing?.mode === 'inline' && styles.managedInlineBorder,
				isMotionUpliftEnabled && state === 'entering' && styles.entering,
				isMotionUpliftEnabled && state === 'exiting' && styles.exiting,
				isMotionUpliftEnabled &&
					(state === 'entering' || state === 'exiting') &&
					!managedSizing &&
					styles.motionUnmeasured,
				isMotionUpliftEnabled &&
					(state === 'entering' || state === 'exiting') &&
					!managedSizing &&
					fg('platform-dst-chat-panel-layout') &&
					styles.refinedMotionUnmeasured,
			]}
			data-testid={testId}
			data-layout-with-panel-slot=""
			style={
				{
					[localPanelVar]: `${renderedWidth}px`,
				} as CSSProperties
			}
			ref={mergedRef}
		>
			{!managedSizing && fg('platform-dst-chat-panel-layout') && (
				// Keep sibling allocation stable until the exiting surface actually unmounts.
				<LayoutOverlayClearance panelMinWidth={minWidth} mainMinWidth={mainMinWidth} />
			)}
			<PanelSplitterProvider
				panelId={localPanelSplitterId}
				panelRef={ref}
				resizingElementRef={layoutRef}
				panelWidth={renderedWidth}
				onCompleteResize={onCompleteResize}
				prepareResize={prepareResize}
				onResizeStartInternal={onResizeStartInternal}
				onResizeInternal={onResizeInternal}
				getResizeBounds={getResizeBounds}
				isEnabled={managedSizing !== undefined || prepareResize !== undefined}
				resizingCssVar={panelSplitterResizingVar}
				position="start"
			>
				{/**
				 * Overflow scroll styles are added here rather than on the `section` container element, so that the panel splitter
				 * component can overflow out of the `Panel` container, to increase the interactive grab area
				 */}
				<div
					ref={scrollRef}
					data-testid={testId && `${testId}--scroll-container`}
					css={[
						styles.panelScrollContainer,
						!isMotionUpliftEnabled && state === 'entering' && styles.contentEntering,
						isMotionUpliftEnabled && shouldAnimateContentEnter && styles.contentEnteringOnOpen,
						state === 'exiting' && !isMotionUpliftEnabled && styles.contentExiting,
						state === 'exiting' && isMotionUpliftEnabled && styles.contentExitingOnClose,
					]}
				>
					{isContentMotionEnabled && contentKey !== undefined ? (
						<ExitingPersistence exitThenEnter>
							<PanelContentMotion key={contentKey}>{children}</PanelContentMotion>
						</ExitingPersistence>
					) : (
						children
					)}
					<PanelSplitter
						label={resizeLabel}
						testId={testId && `${testId}--splitter`}
						onResizeEnd={handleResizeEnd}
					/>
				</div>
			</PanelSplitterProvider>
		</section>
	);
}
