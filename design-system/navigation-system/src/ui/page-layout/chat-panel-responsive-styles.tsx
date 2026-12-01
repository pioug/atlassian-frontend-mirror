import React from 'react';

import { token } from '@atlaskit/tokens';

import type { ResizeBound } from './panel-splitter/types';

/**
 * Size queries cannot use a CSS variable for their threshold in supported browsers.
 * Keep this exception limited to the configured breakpoint and SSR layout inputs;
 * Root and ChatPanel own the static layout, appearance and motion styles.
 */
export function ChatPanelResponsiveStyles({
	gridRootId,
	gridRootFitId,
	compactDefaultWidth,
	defaultWidth,
	compactPreferredWidth,
	preferredWidth,
	minWidth,
	hasBorder,
}: {
	gridRootId: string;
	gridRootFitId: string;
	compactDefaultWidth: number;
	defaultWidth: number;
	compactPreferredWidth: string;
	preferredWidth: string;
	minWidth: ResizeBound;
	hasBorder: boolean;
}): JSX.Element {
	return (
		// eslint-disable-next-line @atlaskit/ui-styling-standard/no-global-styles -- Runtime size-query threshold and SSR inputs cannot be expressed in static Compiled styles.
		<style>{`
#${gridRootFitId} { --n_chatDefaultW: ${compactDefaultWidth}px; --n_chatPreferredW: ${compactPreferredWidth}; --n_clearanceChatMin: ${minWidth}; --n_clearanceChatTarget: var(--n_chatPreferredW); }
@media (min-width: 64rem) {
  #${gridRootFitId} { --n_chatDefaultW: ${defaultWidth}px; --n_chatPreferredW: ${preferredWidth}; }
}
@media (min-width: 40rem) {
  @container navigation-chat-space (min-width: ${minWidth}) {
    #${gridRootId} { --n_chatResponsiveTrack: min(100cqw, var(--n_cPnlRsz, var(--n_chatPreferredW))); }
    #${gridRootId} [data-layout-chat-panel] {
      grid-area: chat-panel;
      width: min(100cqw, var(--n_cPnlRsz, var(--n_chatPreferredW)));
      max-width: 100%;
      z-index: auto;
      background-color: ${token('elevation.surface')};
      ${hasBorder ? `box-shadow: initial; border-inline-start: ${token('border.width')} solid ${token('color.border')};` : ''}
    }
    @media (prefers-reduced-motion: no-preference) {
      #${gridRootId} [data-layout-chat-motion="entering"] { animation-name: var(--n-chat-inline-keyframe); }
    }
  }
}
`}</style>
	);
}
