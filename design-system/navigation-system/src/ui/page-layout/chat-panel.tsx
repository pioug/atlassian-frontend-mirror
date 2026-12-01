/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import {
	type CSSProperties,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useRef,
	useState,
} from 'react';

import { cssMap, jsx, keyframes } from '@compiled/react';
import { bind } from 'bind-event-listener';

import type { StrictXCSSProp } from '@atlaskit/css';
import mergeRefs from '@atlaskit/ds-lib/merge-refs';
import { useLayoutEffect } from '@atlaskit/ds-lib/use-layout-effect';
import { useMotion } from '@atlaskit/motion/entering/use-motion';
import MotionPresenceBoundary from '@atlaskit/motion/motion-presence-boundary';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { token } from '@atlaskit/tokens';

import { useSkipLinkInternal } from '../../context/skip-links/use-skip-link-internal';
import { type ChatPanelLayout, ChatPanelLayoutContext } from './chat-panel-layout-context';
import { ChatPanelResponsiveStyles } from './chat-panel-responsive-styles';
import type { localSlotLayers } from './constants';
import { chatPanelVar, defaultMainMinWidth, mainMinimumWidthVar } from './constants';
import { DangerouslyHoistSlotSizes } from './hoist-slot-sizes-context';
import { chatPanelPanelSplitterId } from './panel-splitter/chat-panel-panel-splitter-id';
import { convertResizeBoundToPixels } from './panel-splitter/convert-resize-bound-to-pixels';
import { PanelSplitterProvider } from './panel-splitter/provider';
import type { ResizeBound, ResizeBounds } from './panel-splitter/types';
import { resolveLayoutWidth } from './resolve-layout-width';
import { gridRootFitId, gridRootId } from './root';
import type { CommonSlotProps } from './types';
import { useChatPanelSize } from './use-chat-panel-size';
import { useLayoutAreaSizing } from './use-layout-area-sizing';
import { useLayoutId } from './use-layout-id';
import { usePanelContentEnter } from './use-panel-content-enter';
import { useResizingWidthCssVarOnRootElement } from './use-resizing-width-css-var-on-root-element';
import { useSafeDefaultWidth } from './use-safe-default-width';

const panelSplitterResizingVar = '--n_cPnlRsz';
const chatPanelOverlayWidthVar = '--n_cPnlOverlayW';
const fallbackDefaultWidth = 400;
const fallbackCompactDefaultWidth = 320;
const inlineMediaQuery = '(min-width: 40rem)';
// Compiled needs a static value, so name the local copy and check it against the shared scale.
const chatPanelOverlayLayer = 5 satisfies typeof localSlotLayers.chatPanelOverlay;

function getPixelCustomProperty(
	element: HTMLElement,
	propertyName: string,
	fallback: number,
): number {
	const raw = getComputedStyle(element).getPropertyValue(propertyName).trim();
	const value = Number.parseFloat(raw);
	return Number.isFinite(value)
		? resolveLayoutWidth(raw.endsWith('vw') ? `${value}vw` : value, window.innerWidth)
		: fallback;
}

// Inline chat and TopNav both change layout on each frame. A composited transform
// can advance while the header is still painting its preceding width.
const inlineEnter = keyframes({
	from: { marginInlineEnd: 'calc(-1 * var(--n_chatTrack))' },
	to: { marginInlineEnd: 0 },
});
const inlineExit = keyframes({
	from: { marginInlineEnd: 0 },
	to: { marginInlineEnd: 'calc(-1 * var(--n_chatMotionW))' },
});

const styles = cssMap({
	responsiveOverlay: {
		// eslint-disable-next-line @atlaskit/ui-styling-standard/no-unsafe-selectors, @atlaskit/ui-styling-standard/no-nested-selectors
		'&&': {
			gridArea: '2 / 1 / -1 / -1',
			zIndex: chatPanelOverlayLayer,
			backgroundColor: token('elevation.surface.overlay'),
			width: 'var(--n_chatResponsiveOverlayW)',
		},
	},
	root: {
		gridArea: '2 / 1 / -1 / -1',
		justifySelf: 'end',
		boxSizing: 'border-box',
		// Root can constrain the initial inline track before the sizing effects run.
		maxWidth: '100%',
		// eslint-disable-next-line @atlaskit/ui-styling-standard/no-imported-style-values, @atlaskit/ui-styling-standard/no-unsafe-values
		zIndex: chatPanelOverlayLayer,
		height: 'calc(100vh - var(--n_bnrM, 0px))',
		position: 'sticky',
		insetBlockStart: 'var(--n_bnrM, 0px)',
		backgroundColor: token('elevation.surface.overlay'),
		width: `var(${panelSplitterResizingVar}, var(${chatPanelOverlayWidthVar}))`,
		'@media (min-width: 40rem)': {
			gridArea: 'chat-panel',
			zIndex: 'auto',
			backgroundColor: token('elevation.surface'),
			// eslint-disable-next-line @atlaskit/ui-styling-standard/no-imported-style-values, @atlaskit/ui-styling-standard/no-unsafe-values
			width: `var(${panelSplitterResizingVar}, var(${'--n_cPnlW' satisfies typeof chatPanelVar}))`,
		},
	},
	refinedOverlay: {
		maxWidth: 'none',
	},
	managedInline: {
		// Increased specificity ensures calculated modes override the responsive fallback.
		// eslint-disable-next-line @atlaskit/ui-styling-standard/no-unsafe-selectors, @atlaskit/ui-styling-standard/no-nested-selectors
		'&&': {
			gridArea: 'chat-panel',
			zIndex: 'auto',
			backgroundColor: token('elevation.surface'),
			// eslint-disable-next-line @atlaskit/ui-styling-standard/no-imported-style-values, @atlaskit/ui-styling-standard/no-unsafe-values
			width: `var(${panelSplitterResizingVar}, var(${'--n_cPnlW' satisfies typeof chatPanelVar}))`,
		},
	},
	managedOverlay: {
		// eslint-disable-next-line @atlaskit/ui-styling-standard/no-unsafe-selectors, @atlaskit/ui-styling-standard/no-nested-selectors
		'&&': {
			gridArea: '2 / 1 / -1 / -1',
			// eslint-disable-next-line @atlaskit/ui-styling-standard/no-imported-style-values, @atlaskit/ui-styling-standard/no-unsafe-values
			zIndex: chatPanelOverlayLayer,
			backgroundColor: token('elevation.surface.overlay'),
			width: `var(${panelSplitterResizingVar}, var(${chatPanelOverlayWidthVar}))`,
		},
	},
	entering: {
		'--n-chat-inline-keyframe': `${inlineEnter}`,
		'@media (prefers-reduced-motion: no-preference)': {
			animation: token('motion.panel.enter.right'),
			// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors
			"[dir='rtl'] &": { animation: token('motion.panel.enter.left') },
		},
	},
	exiting: {
		'--n-chat-inline-keyframe': `${inlineExit}`,
		// Keep the measured surface over the expanded layout after releasing its track.
		// eslint-disable-next-line @atlaskit/ui-styling-standard/no-unsafe-selectors, @atlaskit/ui-styling-standard/no-nested-selectors
		'&&': {
			gridArea: '2 / 1 / -1 / -1',
			width: 'var(--n_chatMotionW)',
			maxWidth: 'none',
			zIndex: chatPanelOverlayLayer,
		},
		'@media (prefers-reduced-motion: no-preference)': {
			animation: token('motion.panel.exit.right'),
			// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors
			"[dir='rtl'] &": { animation: token('motion.panel.exit.left') },
		},
	},
	inlineMotion: {
		'@media (prefers-reduced-motion: no-preference)': {
			// Keep the panel token's timing and fill, including in RTL.
			// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors
			'&&[data-layout-chat-motion]': { animationName: 'var(--n-chat-inline-keyframe)' },
		},
	},
	contentEntering: {
		'@media (prefers-reduced-motion: no-preference)': {
			animation: token('motion.panel.content.open'),
		},
	},
	scrollContainer: {
		overflow: 'auto',
		height: '100%',
	},
	border: {
		boxShadow: token('elevation.shadow.overlay'),
		borderInlineStart: 'none',
		'@media (min-width: 40rem)': {
			boxShadow: 'initial',
			borderInlineStart: `${token('border.width')} solid ${token('color.border')}`,
		},
	},
	managedInlineBorder: {
		// eslint-disable-next-line @atlaskit/ui-styling-standard/no-unsafe-selectors, @atlaskit/ui-styling-standard/no-nested-selectors
		'&&': {
			boxShadow: 'initial',
			borderInlineStart: `${token('border.width')} solid ${token('color.border')}`,
		},
	},
	managedOverlayBorder: {
		// eslint-disable-next-line @atlaskit/ui-styling-standard/no-unsafe-selectors, @atlaskit/ui-styling-standard/no-nested-selectors
		'&&': {
			boxShadow: token('elevation.shadow.overlay'),
			borderInlineStart: 'none',
		},
	},
});

/**
 * The ChatPanel layout area is rendered below the banner and to the right (inline end) of the app.
 *
 * Below 40rem it overlays the app. At 40rem and above it is rendered as the final
 * full-height column in the page layout grid.
 *
 * You can optionally render a `PanelSplitter` as a child to make the chat panel resizable.
 * With chat layout enabled, Root retains separate inline and overlay resize preferences
 * when ChatPanel is closed and remounted during the same layout session.
 * Wrap conditional ChatPanel rendering in ExitingPersistence to retain it through the exit slide.
 * Entrance, exit and opening content motion use the panel motion gate and respect reduced motion.
 */
export function ChatPanel({
	children,
	defaultWidth: defaultWidthProp,
	compactDefaultWidth: compactDefaultWidthProp,
	minWidth = '320px',
	maxWidth,
	label = 'Chat panel',
	skipLinkLabel = label,
	testId,
	id: providedId,
	xcss,
	hasBorder = true,
	onClose,
}: CommonSlotProps & {
	/**
	 * The content of the layout area.
	 */
	children: React.ReactNode;
	/**
	 * The accessible name of the slot, announced by screen readers.
	 */
	label?: string;
	/**
	 * The default width of the layout area in pixels. Defaults to 400.
	 * Also used at compact viewport sizes unless compactDefaultWidth is supplied.
	 */
	defaultWidth?: number;
	/**
	 * Default width in pixels at compact viewport sizes, before user resizing.
	 * Falls back to an explicitly supplied defaultWidth, then 320.
	 * Requires platform-dst-chat-panel-layout. Available space and resize bounds still apply.
	 */
	compactDefaultWidth?: number;
	/**
	 * The minimum width the chat panel can be resized to. Defaults to 320px.
	 *
	 * @default '320px'
	 */
	minWidth?: ResizeBound;
	/**
	 * The maximum width the chat panel can be resized to.
	 */
	maxWidth?: ResizeBound;
	/**
	 * Bounded style overrides.
	 */
	xcss?: StrictXCSSProp<'backgroundColor', never>;
	/**
	 * Whether the slot has a border when inline, or a shadow when overlaying the app.
	 *
	 * @default true
	 */
	hasBorder?: boolean;
	/**
	 * Required for controlled dismissal. Unmount ChatPanel when called, including
	 * when opening SideNav replaces the chat overlay. Remount it to open it again.
	 */
	onClose: () => void;
}): JSX.Element {
	const isMotionEnabled = fg('platform-dst-motion-uplift-panel');
	const { state: motionState, ref: motionRef } = useMotion<HTMLElement>();
	const isExiting = isMotionEnabled && motionState === 'exiting';
	const shouldAnimateContentEnter = usePanelContentEnter(motionState);
	const id = useLayoutId({ providedId });
	const defaultWidth = useSafeDefaultWidth({
		defaultWidthProp: defaultWidthProp ?? fallbackDefaultWidth,
		fallbackDefaultWidth,
		slotName: 'ChatPanel',
	});
	const compactFallbackWidth =
		defaultWidthProp === undefined ? fallbackCompactDefaultWidth : defaultWidth;
	const compactDefaultWidth = useSafeDefaultWidth({
		defaultWidthProp: fg('platform-dst-chat-panel-layout')
			? (compactDefaultWidthProp ?? compactFallbackWidth)
			: compactFallbackWidth,
		fallbackDefaultWidth: compactFallbackWidth,
		slotName: 'ChatPanel compactDefaultWidth',
	});

	useSkipLinkInternal({
		id,
		label: skipLinkLabel,
		isHidden: isExiting || defaultWidth === 0 || fg('platform_dst_nav4_skip_link_a11y_1'),
	});

	const ref = useRef<HTMLDivElement | null>(null);
	const dangerouslyHoistSlotSizes = useContext(DangerouslyHoistSlotSizes);
	const layoutContext = useContext(ChatPanelLayoutContext);
	const hoistWidth = dangerouslyHoistSlotSizes && fg('platform-dst-chat-panel-layout');

	const mergedRef = useMemo(
		() => (isMotionEnabled ? mergeRefs([ref, motionRef]) : ref),
		[isMotionEnabled, motionRef],
	);

	const [inlineWidth, setInlineWidth] = useState(defaultWidth);
	const [hasInlinePreference, setHasInlinePreference] = useState(false);
	const [hasOverlayPreference, setHasOverlayPreference] = useState(false);
	const [overlayWidth, setOverlayWidth] = useState(compactDefaultWidth);
	const [isInline, setIsInline] = useState(false);
	const {
		isManaged,
		prepareResize,
		state: managedSizing,
		getResizeBounds: getManagedResizeBounds,
		startResize,
		resize,
		completeResize,
	} = useLayoutAreaSizing({
		area: 'chat-panel',
		config: {
			defaultWidth,
			compactDefaultWidth,
			minWidth,
			maxWidth,
			isOpen: !isExiting,
			onRequestClose: onClose,
		},
	});

	useEffect(() => {
		const mediaQuery = window.matchMedia(inlineMediaQuery);
		setIsInline(mediaQuery.matches);

		const onChange = (event: MediaQueryListEvent) => {
			setIsInline(event.matches);
		};

		return bind(mediaQuery, { type: 'change', listener: onChange });
	}, []);

	const mode = managedSizing?.mode ?? (isInline ? 'inline' : 'overlay');
	const renderedWidth = managedSizing?.width ?? (mode === 'inline' ? inlineWidth : overlayWidth);

	useResizingWidthCssVarOnRootElement({
		isEnabled: !managedSizing,
		cssVar: panelSplitterResizingVar,
		panelId: chatPanelPanelSplitterId,
	});

	const getResizeBounds = useCallback((): ResizeBounds => {
		const managedBounds = getManagedResizeBounds();
		if (managedBounds) {
			return managedBounds;
		}
		const chatPanel = ref.current;
		const layoutRoot = layoutContext?.rootRef.current;
		const main = layoutRoot?.querySelector<HTMLElement>(':scope > [data-layout-slot][role="main"]');

		if (!chatPanel || !main || getComputedStyle(chatPanel).gridArea !== 'chat-panel') {
			return { min: minWidth, max: maxWidth ?? '90vw' };
		}

		const chatPanelWidth = chatPanel.getBoundingClientRect().width;
		const mainWidth = main.getBoundingClientRect().width;
		if (chatPanelWidth === 0 || mainWidth === 0) {
			return { min: minWidth, max: maxWidth ?? '90vw' };
		}

		const localPanel = main.querySelector<HTMLElement>('[data-layout-with-panel-slot]');
		const isLocalPanelInline = localPanel && getComputedStyle(localPanel).gridArea === 'panel';
		const localPanelWidth = isLocalPanelInline ? localPanel.getBoundingClientRect().width : 0;
		const mainMinimumWidth = getPixelCustomProperty(main, mainMinimumWidthVar, defaultMainMinWidth);
		const mainContentWidth = mainWidth - localPanelWidth;
		const availableWidth = Math.max(0, mainContentWidth - mainMinimumWidth);
		const availableInlineWidth = Math.floor(chatPanelWidth + availableWidth);
		const constrainedMaxWidth = maxWidth
			? Math.min(convertResizeBoundToPixels(maxWidth), availableInlineWidth)
			: availableInlineWidth;

		return {
			min: minWidth,
			max: `${Math.max(convertResizeBoundToPixels(minWidth), constrainedMaxWidth)}px`,
		};
	}, [getManagedResizeBounds, layoutContext, maxWidth, minWidth]);
	const configuredMaxWidth = maxWidth ?? '100vw';
	const chatPanelVariableWidth = managedSizing
		? `${renderedWidth}px`
		: `clamp(${minWidth}, ${inlineWidth}px, ${configuredMaxWidth})`;
	const overlayDefault = `var(--n_chatDefaultW, ${compactDefaultWidth}px)`;
	const overlayMaximum = `max(${minWidth}, min(${configuredMaxWidth}, var(--n_layoutW, 100vw), max(${overlayDefault}, calc(var(--n_layoutW, 100vw) * 0.9))))`;
	const chatPanelOverlayVariableWidth = managedSizing
		? `${renderedWidth}px`
		: fg('platform-dst-chat-panel-layout')
			? `clamp(${minWidth}, ${
					hasOverlayPreference ? `${overlayWidth}px` : overlayDefault
				}, ${overlayMaximum})`
			: `clamp(${minWidth}, ${overlayWidth}px, min(90vw, ${configuredMaxWidth}))`;
	const onCompleteResize = useCallback(
		(finalWidth: number) => {
			if (mode === 'inline') {
				setInlineWidth(finalWidth);
				setHasInlinePreference(true);
			} else {
				setOverlayWidth(finalWidth);
				setHasOverlayPreference(true);
			}
			completeResize(mode, finalWidth);
		},
		[completeResize, mode],
	);
	const onResizeStartInternal = useCallback(() => {
		startResize(mode);
	}, [mode, startResize]);
	const onResizeInternal = useCallback((width: number) => resize(mode, width), [mode, resize]);
	const layout = managedSizing?.mode ?? 'responsive';
	const lastSize = useChatPanelSize({
		panelRef: ref,
		layout,
		hoistWidth,
		rememberSize: isMotionEnabled && !isExiting,
	});

	const motionPhase =
		isMotionEnabled && (motionState === 'entering' || isExiting) ? motionState : undefined;
	const exitSize = isExiting ? lastSize.current : undefined;
	const layoutMode = isExiting ? 'exiting' : layout;
	const exitWidth = exitSize?.inlineWidth;
	const managedWidth = managedSizing?.width;
	useLayoutEffect(() => {
		if (!layoutContext) {
			return;
		}
		const reported: ChatPanelLayout = {
			mode: layoutMode,
			phase: motionPhase,
			managedWidth,
			exitWidth,
		};
		layoutContext.setLayout(reported);
		return () => layoutContext.clearLayout(reported);
	}, [layoutContext, layoutMode, motionPhase, managedWidth, exitWidth]);

	return (
		<section
			id={id}
			data-layout-slot
			aria-label={label}
			// `inert` already removes the exiting panel from the accessibility tree. Adding
			// `aria-hidden` on top triggers "blocked aria-hidden" warnings when focus is inside.
			{...(isExiting ? { inert: '' } : {})}
			css={[
				styles.root,
				!managedSizing && !isExiting && styles.responsiveOverlay,
				hasBorder && styles.border,
				managedSizing?.mode === 'inline' && styles.managedInline,
				managedSizing?.mode === 'overlay' && styles.managedOverlay,
				fg('platform-dst-chat-panel-layout') && layout !== 'inline' && styles.refinedOverlay,
				hasBorder && managedSizing?.mode === 'inline' && styles.managedInlineBorder,
				hasBorder &&
					(layout === 'overlay' || layout === 'responsive') &&
					styles.managedOverlayBorder,
				isMotionEnabled && motionState === 'entering' && styles.entering,
				isExiting && styles.exiting,
				(isExiting ? exitWidth !== '0px' : layout === 'inline') && styles.inlineMotion,
			]}
			className={xcss}
			style={
				{
					// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop, @atlaskit/ui-styling-standard/no-unsafe-values, @atlaskit/ui-styling-standard/no-imported-style-values -- Shared layout CSS variable name.
					[chatPanelVar]: chatPanelVariableWidth,
					'--n_chatMotionW': exitSize?.width,
					// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop, @atlaskit/ui-styling-standard/no-unsafe-values
					[chatPanelOverlayWidthVar]: chatPanelOverlayVariableWidth,
					'--n_chatResponsiveOverlayW': fg('platform-dst-chat-panel-layout')
						? chatPanelOverlayVariableWidth
						: `min(calc(var(--n_layoutW) * 0.9), ${chatPanelOverlayVariableWidth})`,
				} as CSSProperties
			}
			data-testid={testId}
			data-layout-chat-motion={motionPhase}
			data-layout-chat-panel={isExiting ? undefined : ''}
			ref={mergedRef}
		>
			{!managedSizing && !isExiting && (
				<ChatPanelResponsiveStyles
					gridRootId={gridRootId}
					gridRootFitId={gridRootFitId}
					compactDefaultWidth={compactDefaultWidth}
					defaultWidth={defaultWidth}
					compactPreferredWidth={
						fg('platform-dst-chat-panel-layout') && !hasInlinePreference
							? `clamp(${minWidth}, ${compactDefaultWidth}px, ${configuredMaxWidth})`
							: chatPanelVariableWidth
					}
					preferredWidth={chatPanelVariableWidth}
					minWidth={minWidth}
					hasBorder={hasBorder}
				/>
			)}
			<PanelSplitterProvider
				panelId={chatPanelPanelSplitterId}
				panelRef={ref}
				panelWidth={renderedWidth}
				onCompleteResize={onCompleteResize}
				prepareResize={prepareResize}
				onResizeStartInternal={isManaged ? onResizeStartInternal : undefined}
				onResizeInternal={isManaged ? onResizeInternal : undefined}
				getResizeBounds={getResizeBounds}
				resizingCssVar={panelSplitterResizingVar}
				position="start"
			>
				<div
					css={[
						styles.scrollContainer,
						isMotionEnabled && shouldAnimateContentEnter && styles.contentEntering,
					]}
				>
					{isMotionEnabled ? <MotionPresenceBoundary>{children}</MotionPresenceBoundary> : children}
				</div>
			</PanelSplitterProvider>
		</section>
	);
}
