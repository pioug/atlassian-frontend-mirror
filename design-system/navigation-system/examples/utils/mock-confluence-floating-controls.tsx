/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { Fragment, useEffect, useRef, useState } from 'react';

import { cssMap, jsx, keyframes } from '@compiled/react';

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
const followChatEnter = keyframes({
	from: { insetInlineEnd: 0, marginBlockEnd: 'var(--mock-launcher-space)' },
	to: { insetInlineEnd: 'var(--mock-chat-travel)', marginBlockEnd: 0 },
});
const followChatExit = keyframes({
	from: { insetInlineEnd: 'var(--mock-chat-travel)', marginBlockEnd: 0 },
	to: { insetInlineEnd: 0, marginBlockEnd: 'var(--mock-launcher-space)' },
});

const styles = cssMap({
	position: {
		'--mock-panel-offset': '0px',
		'--mock-inline-direction': '-1',
		'--mock-max-offset': 'max(24px, calc(100vw - 72px))',
		'--mock-inline-offset': 'min(calc(24px + var(--mock-panel-offset)), var(--mock-max-offset))',
		position: 'fixed',
		insetInlineEnd: 0,
		transform: 'translateX(calc(var(--mock-inline-direction) * var(--mock-inline-offset)))',
		// eslint-disable-next-line @atlaskit/ui-styling-standard/no-nested-selectors, @atlaskit/ui-styling-standard/no-unsafe-selectors
		"[dir='rtl'] &": { '--mock-inline-direction': '1' },
		insetBlockEnd: token('space.300'),
		// Float above page content, but let panel surfaces cover controls fading in place.
		zIndex: 0,
	},
	withLocalPanel: { '--mock-panel-offset': 'var(--mock-panel-width, 0px)' },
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
	toolbarPosition: {
		'--mock-launcher-space': `calc(${token('space.600')} + ${token('space.100')})`,
		marginBlockEnd: 'var(--mock-launcher-space)',
		// Inline panels sit side by side. Overlay panels share the same viewport edge.
		'--mock-chat-travel':
			'min(calc(var(--mock-max-offset) - var(--mock-inline-offset)), max(var(--n_chatExitW, var(--n_chatTrack, 0px)), calc(var(--mock-chat-width, 400px) - var(--mock-panel-offset))))',
	},
	toolbarChatOpen: { insetInlineEnd: 'var(--mock-chat-travel)', marginBlockEnd: 0 },
	followChat: {
		'@media (prefers-reduced-motion: no-preference)': {
			// Follow the same layout phase as inline chat, including when Main reallocates the local panel.
			// eslint-disable-next-line @atlaskit/ui-styling-standard/no-unsafe-selectors, @atlaskit/ui-styling-standard/no-nested-selectors
			'[data-layout-chat-phase="entering"] &': {
				animation: `${followChatEnter} ${token('motion.duration.medium')} ${token('motion.easing.out.expo')}`,
			},
			// eslint-disable-next-line @atlaskit/ui-styling-standard/no-unsafe-selectors, @atlaskit/ui-styling-standard/no-nested-selectors
			'[data-layout-chat-phase="exiting"] &': {
				animation: `${followChatExit} ${token('motion.duration.medium')} ${token('motion.easing.out.quart')}`,
			},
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
	},
	barMotion: {
		'@media (prefers-reduced-motion: no-preference)': {
			transition: `opacity ${token('motion.duration.short')} ${token('motion.easing.out.practical')}`,
		},
	},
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
	isPanelOpen,
	isChatOpen,
	isCommentsOpen,
	onComments,
	onRovo,
}: {
	isPanelOpen: boolean;
	isChatOpen: boolean;
	isCommentsOpen: boolean;
	onComments: () => void;
	onRovo: () => void;
}): JSX.Element {
	const enabled = fg('platform-dst-motion-uplift-panel');
	const toolbar = useRef<HTMLDivElement>(null);
	const launcher = useRef<HTMLDivElement>(null);
	useLayoutEffect(() => {
		const bar = toolbar.current;
		const button = launcher.current;
		if (!bar || !button) {
			return;
		}
		const panel = bar.ownerDocument.querySelector(
			'[data-testid="confluence-mock-panel--panel-slot"]',
		);
		const chat = bar.ownerDocument.querySelector('[data-testid="confluence-mock-chat"]');
		// ResizeObserver runs after layout and before paint, including the frame Main snaps.
		const measure = () => {
			if (panel) {
				const width = `${panel.getBoundingClientRect().width}px`;
				bar.style.setProperty('--mock-panel-width', width);
				if (!isChatOpen) {
					button.style.setProperty('--mock-panel-width', width);
				}
			}
			if (chat) {
				bar.style.setProperty('--mock-chat-width', `${chat.getBoundingClientRect().width}px`);
			}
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
		active: false,
	});
	if (movement.panel !== isPanelOpen) {
		setMovement({
			panel: isPanelOpen,
			active: true,
		});
	}
	useEffect(() => {
		if (!movement.active) {
			return;
		}
		let cancelled = false;
		// Keep local-panel drags immediate once the open or close transition finishes.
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

	return (
		<Fragment>
			<div
				ref={toolbar}
				css={[
					styles.position,
					isPanelOpen && styles.withLocalPanel,
					styles.toolbarPosition,
					isChatOpen && styles.toolbarChatOpen,
					enabled && styles.followChat,
					enabled && movement.active && isPanelOpen && styles.followEnter,
					enabled && movement.active && !isPanelOpen && styles.followExit,
				]}
				data-testid="mock-floating-toolbar"
				aria-hidden={isCommentsOpen || undefined}
				{...(isCommentsOpen ? { inert: '' } : {})}
			>
				<div
					css={[
						styles.bar,
						enabled && styles.barMotion,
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
					isPanelOpen && styles.withLocalPanel,
					enabled && movement.active && isPanelOpen && styles.followEnter,
					enabled && movement.active && !isPanelOpen && styles.followExit,
				]}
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
