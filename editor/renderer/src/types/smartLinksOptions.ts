import type React from 'react';

import type { CardProps } from '@atlaskit/smart-card/card/types';

export interface SmartLinksOptions {
	/**
	 * Configure visibility of actions available.
	 * By default, smart links show all actions available on the views.
	 * Set `hide` to true to disable all actions.
	 * Set `hide` to false and set `exclude` to enable only specific actions.
	 *
	 * Component: inline (hover preview), block (card)
	 */
	actionOptions?: CardProps['actionOptions'];
	/**
	 * A flag to display a Smart Link with embed appearance as a block (Card) while the renderer is
	 * 600px wide or narrower.
	 * Default is false.
	 *
	 * Takes effect only while the `platform_editor_add_allow_embed_display_as_block` experiment is on.
	 * While it is off, the `platform_editor_preview_panel_responsiveness` experiment decides instead.
	 *
	 * Component: embed
	 */
	allowEmbedDisplayAsBlock?: boolean;
	/**
	 * Competitor Prompt Component for Competitor link
	 */
	CompetitorPrompt?: React.ComponentType<{ linkType?: string; sourceUrl: string }>;
	/**
	 * A prop that determines the style of a frame:
	 * whether to show it, hide it or only show it when a user hovers over embed.
	 * Default is `show`
	 *
	 * Component: embed
	 */
	frameStyle?: CardProps['frameStyle'];
	/**
	 * Returns a placeholder string for an inline smart link while it is in a resolving state.
	 * Used to show a preloaded title instead of the raw URL.
	 *
	 * Component: inline
	 */
	getResolvingPlaceholder?: (url: string) => string | undefined;
	/**
	 * A flag to disable hover preview on inline Smart Link.
	 * Default is false.
	 *
	 * Component: inline
	 */
	hideHoverPreview?: boolean;
	/**
	 * A flag to enable inline Smart Link to render without lazy loading.
	 * Default is false.
	 *
	 * Component: inline
	 */
	ssr?: boolean;
	/**
	 * A Suspense boundary wrapper to enable inline SmartLinks to wait until data fetchers have completed before rendering
	 * Default is undefined.
	 *
	 * Component: inline
	 */
	SuspenseWrapperForUrl?: React.ComponentType<{ children: React.ReactNode; url?: string }>;
}
