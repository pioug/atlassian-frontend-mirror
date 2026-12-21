/**
 * Placement rules for the editor and renderer wrappers around a native embed. Those wrappers belong
 * to the host, so the rules are global. `NativeEmbedAncestorStyles` injects them; the CSS strings
 * are also exported for tests and consumers that inject styles elsewhere.
 */
// eslint-disable-next-line @atlaskit/ui-styling-standard/use-compiled -- Extension container override requires :has and !important
import { css, type SerializedStyles } from '@emotion/react';

import { fg } from '@atlaskit/platform-feature-flags/fg';
import { token } from '@atlaskit/tokens';

/**
 * Whether a center-aligned embed in the renderer's wide/full-width flex wrapper should be centred
 * by that wrapper alone. Every element that carries `data-native-embed-alignment` must set
 * `data-native-embed-wide-layout-centering="true"` when this is on, so the placeholder and the
 * loaded embed resolve to the same position.
 */
export const isNativeEmbedWideLayoutCenteringEnabled = (): boolean =>
	!fg('native_embeds_wide_layout_centering_killswitch');

/**
 * A flat map of selector to declarations. Values are strings so the CSS text matches what Emotion
 * serializes from the same rules.
 */
type NativeEmbedAncestorRules = Readonly<Record<string, Readonly<Record<string, string>>>>;

const wrapGap = token('space.150', '12px');
const noWrapGap = token('space.300', '24px');

// Native Tabs emits this boundary marker under its existing experiment. An embed may
// live inside a tab, but its alignment/chrome must never restyle the enclosing Tabs macro.
const alignmentRules = {
	// Remove margin on extension-overflow-wrapper when it contains a native embed to prevent width overflow.
	'.extension-overflow-wrapper:not(:has([data-native-tabs])):has([data-native-embed-alignment])': {
		margin: '0 !important',
	},
	// The renderer sets overflow-x:auto on .ak-renderer-extension-overflow-container, which clips a
	// pixel-resized native embed that is wider than the text column and prevents centering from
	// working (the scroll container also becomes the reference for the 50% offset). Override to
	// visible so the embed can break out symmetrically on both sides, exactly as images do.
	'.ak-renderer-extension-overflow-container:not(:has([data-native-tabs])):has([data-native-embed-alignment])':
		{
			overflowX: 'visible !important' as 'visible',
		},
	// For a center-aligned embed with an explicit pixel width, the outer .ak-renderer-extension
	// wrapper's width is set directly as an inline style by the native embed useEffect (to override
	// the renderer's own inline style="width:100%"). These CSS rules apply the centering transforms
	// on that same wrapper — now that it has the exact pixel width, margin-left:50% +
	// translateX(-50%) breaks it out symmetrically, exactly as MediaSingle does for images.
	// max-width:100cqw prevents overflow beyond the container while still allowing
	// the embed to break out of the narrow layout column (unlike 100% which would
	// clamp to the ~760px parent).
	'.ak-renderer-extension:not(:has([data-native-tabs])):has([data-native-embed-alignment="center"]):has([data-native-embed-width])':
		{
			position: 'relative',
			marginLeft: '50%',
			transform: 'translateX(-50%)',
			maxWidth: '100cqw',
		},
	// Before the async native embed UI mounts, no effect is available to size the renderer's outer
	// extension wrapper. Shrink-wrap it to the placeholder's persisted width so alignment and text
	// wrapping are correct on first paint. Top-level embeds may break out to the renderer container;
	// nested embeds clamp to their immediate layout/table/extension parent.
	// The renderer's inner wrapper is normally an inline-size query container. Inline-size containment
	// contributes zero intrinsic width, which collapses a fit-content extension wrapper to 0px. Turn
	// that containment off only while an explicit-width placeholder is mounted; the native embed UI
	// restores the normal renderer path once it loads and imperatively sizes the outer wrapper.
	'.ak-renderer-extension-inner-wrapper:not(:has([data-native-tabs])):has([data-native-embed-initial-placeholder="true"][data-native-embed-width])':
		{
			containerType: 'normal',
		},
	'.ak-renderer-extension:not(:has([data-native-tabs])):has([data-native-embed-initial-placeholder="true"][data-native-embed-width])':
		{
			width: 'fit-content !important',
			maxWidth: '100cqw',
		},
	// The editor loading path intentionally keeps its outer extension container at 100% width.
	// Align the already-sized placeholder frame within that container until the native embed UI
	// mounts and takes ownership of the outer wrapper's persisted width.
	'[data-native-embed-initial-placeholder="true"][data-native-embed-alignment="center"] > [data-testid="native-embed-initial-placeholder"]':
		{
			marginLeft: 'auto',
			marginRight: 'auto',
		},
	'[data-native-embed-initial-placeholder="true"][data-native-embed-alignment="right"] > [data-testid="native-embed-initial-placeholder"]':
		{
			marginLeft: 'auto',
		},
	// Some renderer variants omit data-top-level even for top-level extensions. Mirror the native
	// embed runtime's DOM nesting detection instead: table cells/headers, expands, layouts, enclosing
	// extensions, sync blocks, and panels clamp the placeholder to the immediate containing node.
	'td .ak-renderer-extension:not(:has([data-native-tabs])):has([data-native-embed-initial-placeholder="true"][data-native-embed-width]), th .ak-renderer-extension:not(:has([data-native-tabs])):has([data-native-embed-initial-placeholder="true"][data-native-embed-width]), [data-node-type="expand"] .ak-renderer-extension:not(:has([data-native-tabs])):has([data-native-embed-initial-placeholder="true"][data-native-embed-width]), [data-layout-section] .ak-renderer-extension:not(:has([data-native-tabs])):has([data-native-embed-initial-placeholder="true"][data-native-embed-width]), .ak-renderer-extension .ak-renderer-extension:not(:has([data-native-tabs])):has([data-native-embed-initial-placeholder="true"][data-native-embed-width]), [data-bodied-sync-block] .ak-renderer-extension:not(:has([data-native-tabs])):has([data-native-embed-initial-placeholder="true"][data-native-embed-width]), .ak-editor-panel .ak-renderer-extension:not(:has([data-native-tabs])):has([data-native-embed-initial-placeholder="true"][data-native-embed-width])':
		{
			maxWidth: '100%',
		},
	// Width: 100% when no explicit width set; fit-content when data-native-embed-width is set.
	// Combined selectors cover both .extension-container (editor) and .ak-renderer-extension (renderer)
	// which use different wrapper class names for the same structural element.
	'.extension-container:not(:has([data-native-tabs])):has([data-native-embed-alignment]):not(:has([data-native-embed-width])), .ak-renderer-extension:not(:has([data-native-tabs])):has([data-native-embed-alignment]):not(:has([data-native-embed-width]))':
		{
			width: '100% !important',
			marginLeft: '0 !important',
			marginRight: '0 !important',
			paddingLeft: '0 !important',
			paddingRight: '0 !important',
		},
	// Match editor/renderer wrapper clipping and selected-node ring to the native embed frame radius.
	// Borderless experiences keep the smaller core wrapper radius so their iframe content is not clipped
	// to a framed shape they do not visually own.
	'.extension-container:not(:has([data-native-tabs])):has([data-native-embed-show-border="true"]), .ak-renderer-extension:not(:has([data-native-tabs])):has([data-native-embed-show-border="true"])':
		{
			borderRadius: token('radius.xlarge'),
		},
	// In the editor, the --native-embed-width CSS variable is set on .extension-container by the
	// resize plugin. When the embed is nested inside another node (e.g. a table cell or expand),
	// data-native-embed-nested is present and we use maxWidth so the embed shrinks with the parent.
	// When the embed is top-level (not nested), we use width so it takes the exact pixel size.
	// In the renderer, width is set directly as an inline style on .ak-renderer-extension (overriding
	// the renderer's own inline style="width:100%"), so no CSS variable rule is needed for the renderer.
	'.extension-container:not(:has([data-native-tabs]))[data-native-embed-nested]:has([data-native-embed-alignment]):has([data-native-embed-width])':
		{
			maxWidth: 'var(--native-embed-width) !important',
			paddingLeft: '0 !important',
			paddingRight: '0 !important',
		},
	// The second selector adds an ID-level specificity bump so this rule also wins in full-width mode
	// (Confluence "wide" page width), where the editor applies `width: 100% !important` to
	// `.extension-container.block` via a rule scoped under
	// `.fabric-editor--full-width-mode:not(:has(#chromeless-editor))` with specificity (1, 3, 0).
	// Without the second selector, the native embed's (0, 3, 0) rule loses the cascade battle.
	'.extension-container:not(:has([data-native-tabs])):not([data-native-embed-nested]):has([data-native-embed-alignment]):has([data-native-embed-width]), .fabric-editor--full-width-mode:not(:has(#chromeless-editor)) .extension-container:not(:has([data-native-tabs])).block:not([data-native-embed-nested]):has([data-native-embed-alignment]):has([data-native-embed-width])':
		{
			width: 'var(--native-embed-width) !important',
			paddingLeft: '0 !important',
			paddingRight: '0 !important',
		},
	// Layout column resizing can temporarily rebuild column content before the
	// native embed plugin re-syncs data-native-embed-nested. Fall back to the
	// actual layout-column DOM ancestry so an embed in a column still shrinks to
	// the column instead of taking its stored pixel width.
	'.ProseMirror [data-layout-column] .extension-container:not(:has([data-native-tabs])):has([data-native-embed-alignment]):has([data-native-embed-width]), .fabric-editor--full-width-mode:not(:has(#chromeless-editor)) [data-layout-column] .extension-container:not(:has([data-native-tabs])).block:has([data-native-embed-alignment]):has([data-native-embed-width])':
		{
			width: 'auto !important',
			maxWidth: 'var(--native-embed-width) !important',
			paddingLeft: '0 !important',
			paddingRight: '0 !important',
		},
	// Panel divider resizing can temporarily rebuild panel content before the
	// native embed plugin re-syncs data-native-embed-nested. Support both the
	// panel wrapper used by the old style and the content wrapper introduced by
	// the new style, but only while the native embed containment kill switch is off.
	'.ProseMirror .ak-editor-panel .extension-container:not(:has([data-native-tabs])):has([data-native-embed-panel-resize-containment="true"]):has([data-native-embed-alignment]):has([data-native-embed-width]), .ProseMirror .ak-editor-panel__content .extension-container:not(:has([data-native-tabs])):has([data-native-embed-panel-resize-containment="true"]):has([data-native-embed-alignment]):has([data-native-embed-width]), .fabric-editor--full-width-mode:not(:has(#chromeless-editor)) .ak-editor-panel .extension-container:not(:has([data-native-tabs])).block:has([data-native-embed-panel-resize-containment="true"]):has([data-native-embed-alignment]):has([data-native-embed-width]), .fabric-editor--full-width-mode:not(:has(#chromeless-editor)) .ak-editor-panel__content .extension-container:not(:has([data-native-tabs])).block:has([data-native-embed-panel-resize-containment="true"]):has([data-native-embed-alignment]):has([data-native-embed-width])':
		{
			width: 'auto !important',
			maxWidth: 'var(--native-embed-width) !important',
			paddingLeft: '0 !important',
			paddingRight: '0 !important',
		},
	// Override the extension wrapper's width so alignment margins take effect.
	'.extension-container:not(:has([data-native-tabs])):has([data-native-embed-alignment="left"]), .ak-renderer-extension:not(:has([data-native-tabs])):has([data-native-embed-alignment="left"])':
		{
			margin: `${noWrapGap} auto ${noWrapGap} 0 !important`,
			overflow: 'auto',
		},
	'.extension-container:not(:has([data-native-tabs])):has([data-native-embed-alignment="center"]), .ak-renderer-extension:not(:has([data-native-tabs])):has([data-native-embed-alignment="center"])':
		{
			margin: `${noWrapGap} 0 !important`,
			position: 'relative',
			left: '50%',
			transform: 'translateX(-50%)',
			marginLeft: '0 !important',
			marginRight: '0 !important',
		},
	// The renderer wraps a top-level extension with a wide or full-width layout in a flex wrapper
	// that already centres it on the text column, including when it is wider than the column. The
	// left:50% + translateX(-50%) above would centre it a second time, which puts the embed's right
	// edge on the column's right edge whatever its width. Let the flex wrapper own the centring.
	'.ak-renderer-flex-center-wrapper > .ak-renderer-extension:not(:has([data-native-tabs])):has([data-native-embed-alignment="center"][data-native-embed-wide-layout-centering="true"])':
		{
			left: 'auto',
			transform: 'none',
		},
	'.extension-container:not(:has([data-native-tabs])):has([data-native-embed-alignment="right"]), .ak-renderer-extension:not(:has([data-native-tabs])):has([data-native-embed-alignment="right"])':
		{
			margin: `${noWrapGap} 0 ${noWrapGap} auto !important`,
			overflow: 'auto',
		},
	// wrap-left / wrap-right: float + margin like MediaSingle so text wraps around the embed.
	'.extension-container:not(:has([data-native-tabs])):has([data-native-embed-alignment="wrap-left"])':
		{
			float: 'left',
			margin: `${wrapGap} ${wrapGap} ${wrapGap} auto !important`,
			maxWidth: `calc((var(--ak-editor-max-container-width, 100%) / 2) - ${wrapGap})`,
		},
	'.ak-renderer-extension:not(:has([data-native-tabs])):has([data-native-embed-alignment="wrap-left"])':
		{
			float: 'left',
			margin: `${wrapGap} ${wrapGap} ${wrapGap} auto !important`,
		},
	'.extension-container:not(:has([data-native-tabs])):has([data-native-embed-alignment="wrap-right"])':
		{
			float: 'right',
			margin: `${wrapGap} auto ${wrapGap} ${wrapGap} !important`,
			maxWidth: `calc((var(--ak-editor-max-container-width, 100%) / 2) - ${wrapGap})`,
		},
	'.ak-renderer-extension:not(:has([data-native-tabs])):has([data-native-embed-alignment="wrap-right"])':
		{
			float: 'right',
			margin: `${wrapGap} auto ${wrapGap} ${wrapGap} !important`,
		},
	// Raised frames own their shadow and content clipping. The editor overflow wrapper and
	// left/right alignment containers must let that shadow paint outside the frame bounds.
	'.extension-overflow-wrapper:not(:has([data-native-tabs])):not(.with-body):has([data-native-embed-frame-elevation="raised"]), .extension-container:not(:has([data-native-tabs])):has([data-native-embed-frame-elevation="raised"]), .ak-renderer-extension:not(:has([data-native-tabs])):has([data-native-embed-frame-elevation="raised"])':
		{
			overflow: 'visible !important' as 'visible',
			borderRadius: token('radius.large'),
		},
	// Suppress the hover box-shadow on the extension container for all native embeds.
	// Native embeds provide their own chrome so the generic extension hover ring is not appropriate.
	// The selection ring (from .ak-editor-selected-node) is also applied as a box-shadow,
	// and would be incorrectly hidden on hover without the :not() guard.
	// Using :not(.ak-editor-selected-node *) avoids coupling to the intermediate DOM structure.
	// In the renderer there is no selection ring so the :not() guard is not needed.
	'.extension-container:not(:has([data-native-tabs])):has([data-native-embed-alignment]):not(.ak-editor-selected-node *):hover':
		{
			boxShadow: 'none !important',
		},
	'.ak-renderer-extension:not(:has([data-native-tabs])):has([data-native-embed-alignment]):hover': {
		boxShadow: 'none !important',
	},
	// Suppress the selection ring (box-shadow from .ak-editor-selected-node) for database embeds.
	// Database embeds use appearance="minimal" with no content border, so the selection ring
	// creates a jarring visual effect around a borderless embed.
	// The box-shadow is applied by editor-core to `.extension-container` via the selector:
	//   `.extensionView-content-wrap.ak-editor-selected-node > span > .extension-container`
	// We target `.extension-container` directly using :has() to check for the experience attribute
	// on the inner div, matching regardless of the intermediate DOM structure.
	'.extension-container:not(:has([data-native-tabs])):has([data-native-embed-experience="database"])':
		{
			boxShadow: 'none !important',
		},
} as const satisfies NativeEmbedAncestorRules;

// Kept separate so baseline and unidentified placeholders never install treatment-only CSS.
const inlineMauiWidthRules = {
	// Inline MAUI embeds otherwise shrink-wrap the iframe's intrinsic 300px width. Match only the
	// owning wrapper, and leave persisted or manifest-derived widths and other experiences alone.
	'.inline-extension-renderer:has(> [data-native-embed-experience="maui"][data-native-embed-inline-width="true"]:not([data-native-embed-width]))':
		{
			width: '100%',
			marginLeft: '0',
			marginRight: '0',
		},
	// The editor has an extra inline-flex container. Both its outer span and native flex child
	// must fill the paragraph; expanding only the span leaves the iframe at its intrinsic width.
	'.inline-extension:has(> .extension-container.inline > [data-native-embed-experience="maui"][data-native-embed-inline-width="true"]:not([data-native-embed-width]))':
		{
			width: '100%',
		},
	// SSR HTML parsing can separate the outer span from this container, so match its own child.
	'.extension-container.inline > [data-native-embed-experience="maui"][data-native-embed-inline-width="true"]:not([data-native-embed-width])':
		{
			width: '100%',
		},
} as const satisfies NativeEmbedAncestorRules;

const toKebabCase = (property: string): string =>
	property.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

const toCssText = (rules: NativeEmbedAncestorRules): string =>
	Object.entries(rules)
		.map(
			([selector, declarations]) =>
				`${selector}{${Object.entries(declarations)
					.map(([property, value]) => `${toKebabCase(property)}:${value};`)
					.join('')}}`,
		)
		.join('');

/** CSS text of the alignment, sizing and chrome rules for every native embed host wrapper. */
export const nativeEmbedAlignmentCss: string = toCssText(alignmentRules);

/** CSS text of the inline MAUI fill-width rules, installed only while an eligible embed is mounted. */
export const nativeEmbedInlineMauiWidthCss: string = toCssText(inlineMauiWidthRules);

/* eslint-disable @atlaskit/ui-styling-standard/no-exported-styles, @atlaskit/ui-styling-standard/no-unsafe-values -- Emotion path for NativeEmbedAncestorStyles; the shared rule objects are the single source for both gate paths */
// Emotion serializations of the same rules, used while `native_embeds_static_ancestor_styles` is
// off. Delete them, and the `@emotion/react` dependency, when that gate is cleaned up.
export const nativeEmbedAlignmentStyles: SerializedStyles = css(alignmentRules);
export const nativeEmbedInlineMauiWidthStyles: SerializedStyles = css(inlineMauiWidthRules);
/* eslint-enable @atlaskit/ui-styling-standard/no-exported-styles, @atlaskit/ui-styling-standard/no-unsafe-values */
