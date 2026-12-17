import type { MouseEvent } from 'react';

import type { CardProps } from '@atlaskit/smart-card/card/types';

import type { Providers } from '../provider-factory';

export type OnClickCallback = ({
	event,
	url,
}: {
	event: MouseEvent<HTMLAnchorElement>;
	url?: string;
}) => void;

export interface CardOptions {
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
	 * A flag to display alignment options in the link toolbar on Smart Link with embed appearance.
	 * Default is true.
	 *
	 * Component: embed
	 */
	allowAlignment?: boolean;
	/**
	 * A flag to determine whether editor can display Smart Link with block (Card) appearance.
	 * Default is true.
	 *
	 * Component: block (card)
	 */
	allowBlockCards?: boolean;
	/**
	 * A flag to determine whether editor can display link datasource (Jira issues and Confluence links).
	 * Default is false.
	 *
	 * Component: link datasource (Jira issues, Confluence list)
	 */
	allowDatasource?: boolean;
	/**
	 * A flag to display a Smart Link with embed appearance as a block (Card) while the editor is
	 * 600px wide or narrower. The link keeps its embed appearance in the document.
	 * Default is false.
	 *
	 * Takes effect only while the `platform_editor_add_allow_embed_display_as_block` experiment is on.
	 * While it is off, the `platform_editor_preview_panel_responsiveness` experiment decides instead.
	 *
	 * Component: embed
	 */
	allowEmbedDisplayAsBlock?: boolean;
	/**
	 * A flag to determine whether editor can display Smart Link with embed appearance.
	 * Default is false.
	 *
	 * Component: embed
	 */
	allowEmbeds?: boolean;
	/**
	 * A flag to determine whether Smart Link with embed appearance can be resized.
	 * Default is true.
	 *
	 * Component: embed
	 */
	allowResizing?: boolean;
	/**
	 * A flag to display wrapping options in the link toolbar on Smart Link with embed appearance.
	 * Default is true.
	 *
	 * Component: embed
	 */
	allowWrapping?: boolean;
	/**
	 * Boolean configuration options for experimental Smart Link features.
	 * Omitted keys preserve each feature's default behavior.
	 */
	experimentalConfigurationOptions?: Record<string, boolean>;
	/**
	 * A flag to determine whether page is SSRed. Directly render card if page is SSRed
	 * with resolved data and skip lazy load process.
	 * Default is false.
	 *
	 * Component: inline
	 */
	isPageSSRed?: boolean;
	/**
	 * A callback to determine the link click behaviour.
	 *
	 * Component: inline, block (card), embed
	 */
	onClickCallback?: OnClickCallback;
	/**
	 * Restrict the card plugin to inline cards only. When `true`, the plugin
	 * contributes only the `inlineCard` node to the schema (no `blockCard`,
	 * no `embedCard`) and forces `allowBlockCards` / `allowEmbeds` to `false`
	 * at runtime regardless of their explicit values.
	 * Default is false (back-compat).
	 *
	 * Component: inline
	 */
	onlyInlineCards?: boolean;
	/**
	 * A promise returning the instance of EditorCardProvider
	 *
	 * Example: Promise.resolve(new EditorCardProvider())
	 */
	provider?: Providers['cardProvider'];
	/**
	 * When the URL pattern is in conflict with Smart Links and macros, macros will take priority over Smart Links.
	 * Specify the names of macros to allow card plugin to override the macros behaviour and converts the URL to Smart Link.
	 */
	resolveBeforeMacros?: string[];
	/**
	 * A flag to display Smart Link upgrade discovery.
	 * Default is true.
	 *
	 * Component: link toolbar
	 */
	showUpgradeDiscoverability?: boolean;
	/**
	 * By default, Smart Link with inline appearance resolving states show a frame with a spinner on the left.
	 * An alternative is to remove the frame and place the spinner on the right by setting this value to `on-right-without-skeleton`.
	 * This property is specific to inline links in the editor.
	 * Default is true.
	 *
	 * Component: inline
	 */
	useAlternativePreloader?: boolean;
	/**
	 * Customises the outbound link to configure user preferences
	 *
	 * Component: link toolbar
	 */
	userPreferencesLink?: string;
}
