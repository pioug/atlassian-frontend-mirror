/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { type CSSProperties, Fragment, useEffect, useRef, useState } from 'react';

import { cssMap, jsx } from '@compiled/react';

import IconButton from '@atlaskit/button/icon/button';
import { useLayoutEffect } from '@atlaskit/ds-lib/use-layout-effect';
import ChangesIcon from '@atlaskit/icon/core/changes';
import CommentIcon from '@atlaskit/icon/core/comment';
import HeadphonesIcon from '@atlaskit/icon/core/headphones';
import RedoIcon from '@atlaskit/icon/core/redo';
import UndoIcon from '@atlaskit/icon/core/undo';
import VideoIcon from '@atlaskit/icon/core/video';
import { RovoIcon } from '@atlaskit/logo/rovo/icon';
import { fg } from '@atlaskit/platform-feature-flags/fg';
import { token } from '@atlaskit/tokens';

// Public example only: Confluence owns the production toolbar and its vertical choreography.
const styles = cssMap({
	position: {
		'--mock-inline-direction': '-1',
		'--mock-inline-offset':
			'min(calc(24px + var(--mock-panel-offset)), max(24px, calc(100vw - 72px)))',
		position: 'fixed',
		insetInlineEnd: 0,
		transform: 'translateX(calc(var(--mock-inline-direction) * var(--mock-inline-offset)))',
		// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors
		"[dir='rtl'] &": { '--mock-inline-direction': '1' },
		insetBlockEnd: token('space.300'),
		// Float above page content, but let panel surfaces cover controls fading in place.
		zIndex: 0,
	},
	followEnter: {
		'@media (prefers-reduced-motion: no-preference)': {
			transition: token('motion.floating.controls.follow.panel.enter'),
		},
	},
	followExit: {
		'@media (prefers-reduced-motion: no-preference)': {
			transition: token('motion.floating.controls.follow.panel.exit'),
		},
	},
	bar: {
		display: 'flex',
		flexDirection: 'column',
		alignItems: 'center',
		gap: token('space.100'),
		paddingBlock: token('space.100'),
		paddingInline: token('space.100'),
		borderRadius: token('radius.large'),
		border: `${token('border.width')} solid ${token('color.border')}`,
		backgroundColor: token('elevation.surface.overlay'),
		transform: `translateY(calc(-1 * (${token('space.600')} + ${token('space.100')})))`,
	},
	barMotion: {
		'@media (prefers-reduced-motion: no-preference)': {
			// Fill the launcher's space at the pace of chat's exit, and of its entry below.
			transition: `opacity ${token('motion.duration.short')} ${token('motion.easing.out.practical')}, transform ${token('motion.duration.medium')} ${token('motion.easing.out.quart')}`,
		},
	},
	barChatOpenMotion: {
		'@media (prefers-reduced-motion: no-preference)': {
			transition: `opacity ${token('motion.duration.short')} ${token('motion.easing.out.practical')}, transform ${token('motion.duration.medium')} ${token('motion.easing.out.expo')}`,
		},
	},
	fillLauncherSpace: { transform: 'translateY(0)' },
	launcher: {
		paddingBlock: token('space.100'),
		paddingInline: token('space.100'),
		borderRadius: token('radius.large'),
		backgroundColor: token('elevation.surface.overlay'),
		boxShadow: token('elevation.shadow.overlay'),
	},
	hidden: { opacity: 0, pointerEvents: 'none' },
	barHiddenMotion: {
		'@media (prefers-reduced-motion: no-preference)': {
			transition: `opacity ${token('motion.duration.xxshort')} ${token('motion.easing.in.practical')}`,
		},
	},
	launcherMotion: {
		'@media (prefers-reduced-motion: no-preference)': {
			transition: `opacity ${token('motion.duration.short')} ${token('motion.easing.in.practical')} ${token('motion.duration.xxshort')}`,
		},
	},
	launcherHiddenMotion: {
		'@media (prefers-reduced-motion: no-preference)': {
			transition: `opacity ${token('motion.duration.medium')} ${token('motion.easing.out.expo')}`,
		},
	},
});

export function MockConfluenceFloatingControls({
	panelWidth,
	isPanelOpen,
	isChatOpen,
	isCommentsOpen,
	onComments,
	onRovo,
}: {
	panelWidth: number;
	isPanelOpen: boolean;
	isChatOpen: boolean;
	isCommentsOpen: boolean;
	onComments: () => void;
	onRovo: () => void;
}): JSX.Element {
	const enabled = fg('platform-dst-motion-uplift-panel');
	const toolbar = useRef<HTMLDivElement>(null);
	const launcher = useRef<HTMLDivElement>(null);
	const [renderedWidths, setRenderedWidths] = useState({
		panel: panelWidth,
		chat: 400,
		launcherPanel: panelWidth,
	});
	useLayoutEffect(() => {
		const document = toolbar.current?.ownerDocument;
		const panel = document?.querySelector('[data-testid="confluence-mock-panel--panel-slot"]');
		const chat = document?.querySelector('[data-testid="confluence-mock-chat"]');
		// The saved request can differ from the allocated width, and only changes on drag end.
		// Measure this example's real surfaces without feeding geometry back into their preferences.
		const measure = () => {
			const panelWidth = panel?.getBoundingClientRect().width;
			const chatWidth = chat?.getBoundingClientRect().width;
			setRenderedWidths((previous) => {
				const next = {
					panel: panelWidth ?? previous.panel,
					chat: chatWidth ?? previous.chat,
					// The launcher fades in place even if opening chat reallocates the local panel.
					launcherPanel: isChatOpen ? previous.launcherPanel : (panelWidth ?? previous.panel),
				};
				return next.panel === previous.panel &&
					next.chat === previous.chat &&
					next.launcherPanel === previous.launcherPanel
					? previous
					: next;
			});
		};
		measure();
		const observer = new ResizeObserver(measure);
		if (panel) {
			observer.observe(panel, { box: 'border-box' });
		}
		if (chat) {
			observer.observe(chat, { box: 'border-box' });
		}
		return () => observer.disconnect();
	}, [isPanelOpen, isChatOpen]);
	const [movement, setMovement] = useState({
		panel: isPanelOpen,
		chat: isChatOpen,
		active: false,
		exiting: false,
	});
	if (movement.panel !== isPanelOpen || movement.chat !== isChatOpen) {
		setMovement({
			panel: isPanelOpen,
			chat: isChatOpen,
			active: true,
			exiting: (!isPanelOpen && movement.panel) || (!isChatOpen && movement.chat),
		});
	}
	useEffect(() => {
		if (!movement.active) {
			return;
		}
		let cancelled = false;
		// Measurement can synchronously rerender this example before the browser creates
		// its transitions. Inspect after that commit, not in the flushed passive effect.
		const frame = requestAnimationFrame(() => {
			const transitions = [toolbar.current, launcher.current].flatMap((element) =>
				(element?.getAnimations() ?? []).filter(
					(animation) =>
						'transitionProperty' in animation && animation.transitionProperty === 'transform',
				),
			);
			void Promise.allSettled(transitions.map((animation) => animation.finished)).then(() => {
				if (!cancelled) {
					setMovement((previous) => ({ ...previous, active: false }));
				}
			});
		});
		return () => {
			cancelled = true;
			cancelAnimationFrame(frame);
		};
	}, [movement]);
	const panelOffset = isPanelOpen ? renderedWidths.panel : 0;
	// Use the layout's actual track, including its responsive inline/overlay decision.
	// Overlay chat shares the local panel's edge; only inline chat adds another track.
	const chatTravel = `max(var(--n_chatTrack, 0px), ${Math.max(0, renderedWidths.chat - panelOffset)}px)`;
	const offset = isChatOpen ? `calc(${panelOffset}px + ${chatTravel})` : `${panelOffset}px`;

	return (
		<Fragment>
			<div
				ref={toolbar}
				css={[
					styles.position,
					enabled && movement.active && movement.exiting && styles.followExit,
					enabled && movement.active && !movement.exiting && styles.followEnter,
				]}
				style={
					{
						// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Offset combines measured surface widths with the current layout track.
						'--mock-panel-offset': offset,
					} as CSSProperties
				}
				data-testid="mock-floating-toolbar"
				aria-hidden={isCommentsOpen || undefined}
				{...(isCommentsOpen ? { inert: '' } : {})}
			>
				<div
					css={[
						styles.bar,
						isChatOpen && styles.fillLauncherSpace,
						enabled && styles.barMotion,
						enabled && isChatOpen && styles.barChatOpenMotion,
						isCommentsOpen && styles.hidden,
						enabled && isCommentsOpen && styles.barHiddenMotion,
					]}
				>
					<IconButton appearance="subtle" icon={UndoIcon} label="Undo" />
					<IconButton appearance="subtle" icon={RedoIcon} label="Redo" />
					<IconButton appearance="subtle" icon={ChangesIcon} label="View changes" />
					<IconButton
						appearance="subtle"
						icon={CommentIcon}
						label="Open comments"
						onClick={onComments}
					/>
					<IconButton appearance="subtle" icon={VideoIcon} label="Record video" />
					<IconButton
						appearance="subtle"
						icon={HeadphonesIcon}
						label="Start an audio conversation"
					/>
				</div>
			</div>
			<div
				ref={launcher}
				css={[
					styles.position,
					enabled && movement.active && movement.exiting && styles.followExit,
					enabled && movement.active && !movement.exiting && styles.followEnter,
				]}
				style={
					{
						'--mock-panel-offset': `${isPanelOpen ? renderedWidths.launcherPanel : 0}px`,
					} as CSSProperties
				}
				data-testid="mock-floating-rovo"
				aria-hidden={isChatOpen || undefined}
				{...(isChatOpen ? { inert: '' } : {})}
			>
				<div
					css={[
						styles.launcher,
						enabled && styles.launcherMotion,
						isChatOpen && styles.hidden,
						enabled && isChatOpen && styles.launcherHiddenMotion,
					]}
				>
					<IconButton
						appearance="subtle"
						icon={() => <RovoIcon label="" size="small" />}
						label="Ask Rovo"
						onClick={onRovo}
					/>
				</div>
			</div>
		</Fragment>
	);
}
