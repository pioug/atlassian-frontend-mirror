import type { DocNode } from '@atlaskit/adf-schema/doc';
import type { CreateUIAnalyticsEvent } from '@atlaskit/analytics-next/types';
import type { EventHandlers } from '@atlaskit/editor-common/EventHandlers';
import type { GetPMNodeHeight } from '@atlaskit/editor-common/extensibility/types';
import type {
	ExtensionHandlers,
	ExtensionParams,
} from '@atlaskit/editor-common/extensions/extension-handler';
import type { Parameters } from '@atlaskit/editor-common/extensions/extension-parameters';
import type { MentionNodeDataProvider } from '@atlaskit/editor-common/mention';
import type ProviderFactory from '@atlaskit/editor-common/provider-factory/provider-factory';
import type { AnnotationProviders } from '@atlaskit/editor-common/types/annotation';
import type { UnsupportedContentLevelsTracking } from '@atlaskit/editor-common/utils/get-unsupported-content-level-data';
import type { ADFStage } from '@atlaskit/editor-common/utils/validator';
import type { Node, Schema } from '@atlaskit/editor-prosemirror/model';
import type { EmojiResourceConfig } from '@atlaskit/emoji/emoji-resource';
import type { EmojiProviderLookupOrder } from '@atlaskit/emoji/types';

import type { ReactSerializerInit, RendererContext, Serializer } from '../';
import type { ScheduleExtensionHeightRemoval } from '../react/nodes/useNodeHeight';
import type { TextHighlighter, ExtensionViewportSize } from '../react/types';
import type { RenderOutputStat } from '../render-document';
import type { MediaOptions } from '../types/mediaOptions';
import type { SmartLinksOptions } from '../types/smartLinksOptions';
import type {
	HeadingAnchorLinksProps,
	NodeComponentsProps,
	RendererAppearance,
	RendererContentMode,
	StickyHeaderProps,
} from './Renderer/types';

interface RawObjectFeatureFlags {
	['renderer-render-tracking']: string;
}

/**
 * Information about a completed renderer render pass, provided to the `onRendered` callback.
 */
export type RendererRenderedInfo = {
	/** Whether the render duration measurement may be distorted (e.g. tab not visible). */
	distortedDuration: boolean;
	/** Time taken for the render pass, in milliseconds (as measured by the renderer). */
	duration: number;
	/** Count of rendered nodes, keyed by node type. */
	nodes: Record<string, number>;
	/** Time to first byte for the document response, when available. */
	ttfb?: number;
};

export interface RendererProps {
	/**
	 * When enabled a trailing telepointer will be added to the rendered document
	 * following content updates.
	 *
	 * Content is updated by passing a new value prop to the renderer.
	 *
	 * The trailing pointer is updated by dom injection to the last text node which
	 * is updated as a result of a content update.
	 */
	addTelepointer?: boolean;
	adfStage?: ADFStage;
	allowAltTextOnImages?: boolean;
	allowAnnotations?: boolean;
	/**
	 * **WARNING** this attribute is not supported outside of Confluence Full Page editors
	 * Until `platform_editor_collapsible_headings` is cleaned up.
	 *
	 * Enables collapsing top-level heading sections in a full-page, full-width, max renderer only.
	 */
	allowCollapsibleHeadings?: boolean;
	allowColumnSorting?: boolean;
	allowCopyToClipboard?: boolean;
	allowCustomPanels?: boolean;
	allowDownloadCodeBlock?: boolean;
	allowFixedColumnWidthOption?: boolean;
	allowHeadingAnchorLinks?: HeadingAnchorLinksProps;
	allowPlaceholderText?: boolean;
	allowRendererContainerStyles?: boolean;
	allowSelectAllTrap?: boolean;
	/**
	 * Renders plain text nodes through the text fast path. Defaults to false.
	 */
	allowTextFastPath?: boolean;
	allowUgcScrubber?: boolean;
	allowWrapCodeBlock?: boolean;
	/**
	 * Allows multi-bodied extension handlers to override rendering; defaults to false.
	 * When enabled, MBE macros can render bodies through extension handlers.
	 */
	allowMultiBodiedExtensionHandlers?: boolean;
	analyticsEventSeverityTracking?: {
		enabled: boolean;
		severityDegradedThreshold: number;
		severityNormalThreshold: number;
	};
	annotationProvider?: AnnotationProviders | null;
	// Note: this comment is replicated in packages/editor/editor-core/src/types/editor-props.ts
	// any changes should be made in both locations
	/*
	Configure the display mode of the editor. Different modes may have different feature sets supported.

	- `comment` - should be used for things like comments where you have a field input but require a toolbar & save/cancel buttons
	- `full-page` - should be used for a full page editor where it is the user focus of the page
	- `chromeless` - is essentially the `comment` editor but without the editor chrome, like toolbar & save/cancel buttons
	*/
	appearance?: RendererAppearance;
	// Note: this comment is replicated in packages/editor/editor-core/src/types/editor-props.ts
	// any changes should be made in both locations
	/**
	 * **WARNING** this attribute is not supported outside of Confluence Full Page editors
	 *
	 * Configures the content mode of the editor.
	 *
	 * - `"standard"` | `undefined` - normal content mode <- Default
	 * - `"compact"` - content in editor has reduced size
	 *
	 * @private
	 * @deprecated this attribute is not supported outside of Confluence Full Page editors
	 */
	contentMode?: RendererContentMode;

	createAnalyticsEvent?: CreateUIAnalyticsEvent;
	/**
	 * Creates a new `Serializer` to transform the ADF `document` into `JSX.Element`.
	 * Allows Confluence to implement {@link https://hello.atlassian.net/wiki/spaces/~lmarinov/pages/5177285037/COMPLEXIT+Progressive+rendering+of+ADF progressive rendering}.
	 */
	// eslint-disable-next-line @typescript-eslint/method-signature-style -- ignored via go/ees013 (to be fixed)
	createSerializer?(init: ReactSerializerInit): Serializer<JSX.Element> | null;
	dataProviders?: ProviderFactory;
	disableActions?: boolean;
	disableHeadingIDs?: boolean;
	/**
	 * When true, disables the overflow shadow (visual indication) on the edges
	 * of tables.
	 */
	disableTableOverflowShadow?: boolean;
	document: DocNode;
	/**
	 * Preferred emoji provider type order when resolving shortName-only emoji.
	 * The first matching type wins.
	 */
	emojiProviderLookupOrder?: EmojiProviderLookupOrder;
	emojiResourceConfig?: EmojiResourceConfig;
	// Enables inline scripts to add support for breakout nodes,
	// before main JavaScript bundle is available.
	enableSsrInlineScripts?: boolean;
	eventHandlers?: EventHandlers;
	extensionHandlers?: ExtensionHandlers;
	extensionViewportSizes?: ExtensionViewportSize[];
	fadeOutHeight?: number;
	/**
	 * @default undefined
	 * @description
	 * Short lived feature flags for experiments and gradual rollouts
	 * Flags are expected to follow these rules or they are filtered out
	 *
	 * 1. cased in kebab-case (match [a-z-])
	 * 2. have boolean values or object {} values
	 *
	 * @example
	 * ```tsx
	 * (<Renderer featureFlags={{ 'my-feature': true }} />);
	 * getFeatureFlags()?.myFeature === true;
	 * ```
	 *
	 * @example
	 * ```tsx
	 * (<Renderer featureFlags={{ 'my-feature': 'thing' }} />);
	 * getFeatureFlags()?.myFeature === undefined;
	 * ```
	 *
	 * @example
	 * ```tsx
	 * (<Renderer featureFlags={{ 'product.my-feature': false }} />);
	 * getFeatureFlags()?.myFeature === undefined;
	 * getFeatureFlags()?.productMyFeature === undefined;
	 * ```
	 */
	featureFlags?: { [featureFlag: string]: boolean } | Partial<RawObjectFeatureFlags>;
	getExtensionHeight?: GetPMNodeHeight;
	/** Optional fixed CSS height in pixels, used when scheduleExtensionHeightRemoval is supplied. */
	getExtensionPresetHeight?: (node: Node) => number | undefined;
	/**
	 * Optional prefix to prepend to all generated heading IDs.
	 * Used by nested renderers to namespace heading IDs and avoid collisions with the host page.
	 */
	headingIdPrefix?: string;
	/**
	 * @default undefined
	 * @description
	 * Extension keys whose default placeholder content should be hidden (render
	 * nothing) while their extension provider promise is still pending. Products
	 * opt specific extensions in by passing their keys; when omitted, behaviour is
	 * unchanged.
	 */
	hideExtensionKeysWhilePending?: string[];
	includeNodesCountInStats?: boolean;
	innerRef?: React.RefObject<HTMLDivElement>;
	isInsideOfInlineExtension?: boolean;
	/** Document activation decided by the host product. Defaults to false. */
	isPerformanceModeActive?: boolean;
	isTopLevelRenderer?: boolean;
	maxHeight?: number;
	media?: MediaOptions;
	mentionNodeDataProvider?: MentionNodeDataProvider;
	nodeComponents?: NodeComponentsProps;
	// Enables inline scripts from above on client for first render for hydration to prevent mismatch.
	noOpSSRInlineScript?: boolean;
	/**
	 * Called synchronously during the render phase (before paint) each time the document is
	 * successfully rendered, with statistics about the rendered output. Not called when the
	 * render throws (see `onError`).
	 *
	 * Because it fires during render rather than after paint, prefer `onRendered` for
	 * post-paint lifecycle signals (e.g. releasing a UFO load hold).
	 *
	 * @param stat - Statistics about the rendered output (e.g. node counts).
	 */
	onComplete?: (stat: RenderOutputStat) => void;
	// Ignored via go/ees005
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	onError?: (error: any) => void;
	/**
	 * Called when the renderer completes a render pass — on the animation frame following
	 * mount (i.e. after paint), exposing basic information about the render.
	 *
	 * Unlike the `renderer` `rendered` analytics event, which is sampled and therefore only
	 * fires for a fraction of renders, this callback ALWAYS fires on every render pass
	 * regardless of analytics sampling. Use it for reliable lifecycle signals — for example
	 * releasing a UFO load hold — rather than depending on the sampled analytics event.
	 *
	 * @param info - Basic information about the completed render.
	 */
	onRendered?: (info: RendererRenderedInfo) => void;
	/**
	 * Optional callback to programatically determine the link target for rendered links. Controls whether a link should render as external or not.
	 * Return _blank if the url should render as an external link.
	 * Return undefined to use the links default behavior and target.
	 *
	 * @param url - The URL of the link being rendered
	 * @returns '_blank' to render as an external link or undefined to not change the link
	 */
	onSetLinkTarget?: (url: string) => '_blank' | undefined;
	portal?: HTMLElement;
	rendererContext?: RendererContext;
	/** Activates temporary extension sizing and schedules each height/min-height expiry independently after hydration; return cleanup when scheduled. */
	scheduleExtensionHeightRemoval?: ScheduleExtensionHeightRemoval;
	schema?: Schema;
	/**
	 * Optional callback to scroll an element into view when using block links (#block-xxx).
	 * When provided, this is used instead of the default scrollIntoView for accurate positioning
	 * in product-specific scroll containers (e.g. Confluence view page).
	 */
	scrollToBlock?: (element: HTMLElement) => void;
	/**
	 * Determines if the extension should be displayed as inline based on the extension parameters.
	 * @param extensionParams - The extension parameters.
	 * @returns True if the extension should be displayed as inline, false otherwise.
	 */
	shouldDisplayExtensionAsInline?: (extensionParams: ExtensionParams<Parameters>) => boolean;
	shouldOpenMediaViewer?: boolean;
	// Removes the empty space, lines, hard breaks above and below the comment content
	shouldRemoveEmptySpaceAroundContent?: boolean;
	/**
	 * Displays decimal outline numbers on headings when platform_editor_numbered_headings is enabled.
	 * Defaults to false. Numbering is local to this renderer and does not change the document.
	 */
	showHeadingNumbers?: boolean;
	smartLinks?: SmartLinksOptions;
	stickyHeaders?: StickyHeaderProps;
	textHighlighter?: TextHighlighter;
	timeZone?: string;
	truncated?: boolean;
	UNSTABLE_allowTableAlignment?: boolean;

	UNSTABLE_allowTableResizing?: boolean;

	/**
	 * When true, elements may render without their default semantic roles
	 * (e.g., using role="presentation"), indicating that they are used solely for layout or styling purposes.
	 * Elements currently affected: Tables.
	 */
	UNSTABLE_isPresentational?: boolean;
	/** @deprecated {@link https://hello.atlassian.net/browse/ENGHEALTH-26490 Internal documentation for deprecation (no external access)}  This prop has been marked stable and therefore replaced by the `textHighlighter` prop. Please use `textHighlighter` prop instead. */
	UNSTABLE_textHighlighter?: TextHighlighter;
	unsupportedContentLevelsTracking?: UnsupportedContentLevelsTracking;
}
