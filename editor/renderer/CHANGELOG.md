# @atlaskit/renderer

## 166.0.0

### Patch Changes

- Updated dependencies

## 165.0.3

### Patch Changes

- Updated dependencies

## 165.0.2

### Patch Changes

- [`023368d2fd344`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/023368d2fd344) -
  Remove exports that nothing imports from internal modules, and delete the declarations that are
  left with no use. No public entry point, package export or runtime behaviour changes.
- Updated dependencies

## 165.0.1

### Patch Changes

- Updated dependencies

## 165.0.0

### Patch Changes

- [`a27cbbf2fd569`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a27cbbf2fd569) -
  Remove `editor_inline_comments_on_inline_nodes` and keep inline comments enabled for emojis,
  statuses, dates, mentions and inline Smart Links.

  `@atlaskit/editor-common` removes `annotationMessages.createCommentInvalid`. Replace it with
  `annotationMessages.createCommentDisabled`. If you use `@atlaskit/editor-plugin-annotation`,
  upgrade it together with `@atlaskit/editor-common`.

- Updated dependencies

## 164.1.0

### Minor Changes

- [`baf51f921e546`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/baf51f921e546) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

### Patch Changes

- Updated dependencies

## 164.0.3

### Patch Changes

- [`b14ee72f2eedf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b14ee72f2eedf) -
  Cleanup `experiment` `platform_editor_optional_chunk_recovery`, retaining the shipped `Test`
  variant (`isEnabled: true`). Optional UI that fails to load is now always contained locally:
  inline images, datasource fallbacks, agent avatars, mention profile cards and AI definition popups
  recover instead of failing the surrounding document.
- Updated dependencies

## 164.0.2

### Patch Changes

- [`731cb977ebf71`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/731cb977ebf71) -
  Behind the experiment `platform_editor_defer_layout_reads`, two reads no longer make the browser
  recalculate style and layout while React renders or commits a page. `WidthProvider` takes its
  starting width from `window.innerWidth` instead of `document.body.offsetWidth`; `WidthObserver`
  still replaces it with the width of the container. A renderer table with sticky headers looks for
  the element it scrolls in at the first scroll event instead of when it mounts, and its header
  still sticks on that first scroll.
- Updated dependencies

## 164.0.1

### Patch Changes

- [`4c54a83dafb6b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4c54a83dafb6b) -
  `ExtensionProvider` gets an optional `hydrationSafeInlineExtension` property. A provider
  registered with `ProviderFactory.setResolvedProvider` sets it to promise that its inline
  extensions hydrate from server HTML inside their paragraph. The renderer then asks that provider
  about inline extension nodes too, and renders the ones it answers for in the first pass, in a
  `span` wrapper that stays inside its paragraph when server HTML is parsed. Opt-in, with no
  platform gate: with the property unset an inline extension renders as before, also for a product
  that registered a resolved provider, and `InlineNodeRendererWrapper` does not change. The first
  adopter, Confluence, sets the property only for a page in its experiment
  `confluence_unified_ext_phase_3`.
- Updated dependencies

## 164.0.0

### Minor Changes

- [`9b99ce465ee6a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9b99ce465ee6a) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

### Patch Changes

- Updated dependencies

## 163.0.7

### Patch Changes

- Updated dependencies

## 163.0.6

### Patch Changes

- [`57659a25fb76e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/57659a25fb76e) -
  Import list, table and analytics helpers from their specific editor-common entrypoints to avoid
  loading unrelated editor utilities when rendering content.
- Updated dependencies

## 163.0.5

### Patch Changes

- [`6469781b07d0c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6469781b07d0c) -
  Make the renderer's table scroll wrapper a labelled, keyboard-focusable region outside Performance
  Mode, behind the `platform_renderer_table_scroll_region_a11y` experiment.
- Updated dependencies

## 163.0.4

### Patch Changes

- [`718873ad9ce82`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/718873ad9ce82) -
  Enable the comment option after a triple click on a heading that has a table or another block
  below it, behind the `platform_renderer_triple_click_heading_comment` gate.
- Updated dependencies

## 163.0.3

### Patch Changes

- [`7c721407aa6cd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7c721407aa6cd) -
  Add the optional per-image `imageLoadMode: 'rendition' | 'binary'` loading preference to file
  identifiers. Media Viewer and its preloader consume this option without inspecting Remix metadata.
  Uploaded, browser-supported images requesting binary load original bytes and skip unused rendition
  warm-ups. Omitted or rendition mode retains existing preview, capped rendition, and preload
  behavior. Uploading images and formats requiring conversion retain their existing paths.

  Derive the option in the editor and renderer integration from saved `remix:image:<subtype>` marks,
  behind `platform_media_viewer_use_binary`, including after reload and during gallery navigation.
  Preserve the generated type when writing marks independently of the Remix editing experiment,
  including missing subtypes and image styles. Retain eligibility across duplicate file IDs,
  including opening or preloading an unmarked duplicate of a marked file in the same document and
  collection. Refresh gallery loading modes from the current document so navigation reflects added
  or removed eligibility. Cache loading modes per document with weak references so interleaved
  renderers reuse their own metadata lookup. Ordinary uploads, unrelated unmarked images,
  infographics, and gate-off traffic retain their existing behavior. With the gate off, renderer
  gallery registration matches file IDs alone and uses the card's collection, including when the ADF
  node omits collection metadata. Regular and inline media cards share the gallery reader so cached
  binary loading preferences are omitted from viewer items when the gate is off, without building
  gallery lookup keys. Inline cards resolve gallery modes from their own document so another
  renderer's cached mode cannot override its image metadata.

  Discard stale loads and errors after loading-mode changes, and release unused object URLs so an
  older rendition cannot replace the requested binary image.

  Keep MIME normalization and image-loading tests compatible with strict indexed-access checks.

  Normalize MIME types for routing and validation, with a declared-type fallback for generic binary
  responses. C2PA preservation depends on the server's binary response retaining the original
  metadata; User ID watermark processing can still transform it. Neither the source mark nor the
  loading option verifies a C2PA signature.

- Updated dependencies

## 163.0.2

### Patch Changes

- [`4574ee7e88483`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4574ee7e88483) -
  Enable noUncheckedIndexedAccess in 72 Editor workspaces.
- Updated dependencies

## 163.0.1

### Patch Changes

- [`2781b1e5139c9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2781b1e5139c9) -
  Keep the shipped Forge named viewport height correction enabled in the editor and renderer.
- Updated dependencies

## 163.0.0

### Patch Changes

- Updated dependencies

## 162.8.2

### Patch Changes

- [`304ac7b4e41ea`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/304ac7b4e41ea) -
  Clean up the `platform_editor_empty_section_toggle` experiment. Empty heading sections are now
  always collapsible in the Editor and Renderer, and the collapse toggle always uses the animated
  chevron.
- Updated dependencies

## 162.8.1

### Patch Changes

- Updated dependencies

## 162.8.0

### Minor Changes

- [`1d68d4bdd0fd4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1d68d4bdd0fd4) -
  Add the `allowEmbedDisplayAsBlock` card plugin option and `smartLinks.allowEmbedDisplayAsBlock`
  renderer option. When set, a Smart Link with embed appearance displays as a block card while the
  editor or renderer is 600px wide or narrower. When the
  `platform_editor_add_allow_embed_display_as_block` experiment is on, the option alone decides
  whether narrow embeds display as block cards, independently of
  `platform_editor_preview_panel_responsiveness`. While the new experiment is off,
  `platform_editor_preview_panel_responsiveness` alone decides, as before.

### Patch Changes

- [`6112c290eff5a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6112c290eff5a) -
  Clean up experiment `advanced_layouts` (`platform_editor_advanced_layouts`) in renderer
- Updated dependencies

## 162.7.1

### Patch Changes

- Updated dependencies

## 162.7.0

### Minor Changes

- [`559d203838eb3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/559d203838eb3) -
  Add an optional `extensionRef` to `BodiedExtension`, matching `Extension`, so hosts can observe
  the rendered wrapper of a bodied macro. Forge body handoffs do not attach it.
- [`e9acaccc8c980`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e9acaccc8c980) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

### Patch Changes

- Updated dependencies

## 162.6.1

### Patch Changes

- [`0ce257e1a1f30`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0ce257e1a1f30) -
  Repair malformed table cell `colwidth` values when documents load, when Rovo sets them, and when
  cells render, behind the `platform_editor_fix_invalid_colwidth` experiment. Adds
  `@atlaskit/adf-schema/normalize-colwidth` and `@atlaskit/adf-schema/has-invalid-colwidth`.
- Updated dependencies

## 162.6.0

### Minor Changes

- [`3e3bcc6e1bbd0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3e3bcc6e1bbd0) -
  Add `MermaidCodeBlock` to `@atlaskit/renderer/mermaid`. Consumers can opt in to display Mermaid
  code blocks as diagrams and let readers switch between the diagram and its source. The block
  preserves the caller's `className` and reports render failures by category without sending diagram
  text or error messages. Changing the theme does not repeat a failure report for unchanged source.

### Patch Changes

- [`c4a47133e2953`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c4a47133e2953) -
  [ux] Size full-width datasource cards to their printable parent during PDF export. This change is
  behind the `platform_lp_fit_datasource_pdf_columns` feature gate.
- [`611571ae82f6a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/611571ae82f6a) -
  Add the platform_editor_table_q4_inp_fix feature gate. With the gate on, the active-cell highlight
  is rendered as a decoupled floating sibling overlay outside `<table>` instead of mutating
  `<td>`/`<th>` pseudo-elements, the rounded-corner edge attributes are no longer refreshed across
  the whole table on every keystroke in a border cell, and the renderer computes table cell edge
  attributes during serialization instead of walking and cloning every row on every render.
- Updated dependencies

## 162.5.2

### Patch Changes

- [`f0f4fdbc05e0a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f0f4fdbc05e0a) -
  [EDITOR-9631] Clean up the rolled-out breakout resizing gate
  `platform_editor_lovability_resize_exts_gracefully`
- Updated dependencies

## 162.5.1

### Patch Changes

- [`d331bbf607d9d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d331bbf607d9d) -
  Expose the renderer's active frame index as an optional read-only field on the multibodied
  extension actions. Native Tabs uses it to keep the selected tab and visible content in sync behind
  `confluence_native_tabs_feedback_fixes`.
- Updated dependencies

## 162.5.0

### Minor Changes

- [`247b7e97c9602`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/247b7e97c9602) -
  Clean up the `platform_renderer_text_paragraph_fast_path` experiment. The text fast path is now
  controlled by the new opt-in `allowTextFastPath` option on the `Renderer` props and
  `ReactSerializerInit`, which defaults to `false`.

## 162.4.1

### Patch Changes

- Updated dependencies

## 162.4.0

### Minor Changes

- [`f1f9771abffc9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f1f9771abffc9) -
  getPositionFromPoint also returns textAfter, the document text after the character at the point
  (empty in an inline node's rendered text)

### Patch Changes

- Updated dependencies

## 162.3.3

### Patch Changes

- [`278a94e38445e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/278a94e38445e) -
  Allow extension frames marked hidden="until-found" to participate in native browser Find without
  taking up vertical space. Mark the renderer's frame container consistently with the editor so
  Native Tabs can locate it under the confluence_native_tabs_browser_find experiment.
- Updated dependencies

## 162.3.2

### Patch Changes

- [`e5d12747964b6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e5d12747964b6) -
  Remember nested attribute selection per Assets macro under
  `platform_lp_sllv_assets_reference_attribute_headers` and `astral_assets_macro_table_ui_uplift`.
  New tables start with nesting off. Existing tables with nested columns keep them enabled.
- Updated dependencies

## 162.3.1

### Patch Changes

- [`a1ccff2abc6e6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a1ccff2abc6e6) -
  Behind the `platform_editor_collapsible_headings_css_hover` feature gate, reveal the collapsible
  heading toggle on hover with CSS only, so hovering a heading no longer changes the DOM or aborts
  TTVC.
- [`91dc11d3f6b8e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/91dc11d3f6b8e) -
  Render annotations on a media single as anchors beside the media card instead of wrappers around
  it, behind the `cc_comments_media_viewer_sidebar` experiment, so adding or removing an annotation
  doesn't remount the card or a Media Viewer it has open.
- Updated dependencies

## 162.3.0

### Minor Changes

- [`c68b78ae29b9b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c68b78ae29b9b) -
  Revert the `allowEmbedDisplayAsBlock` card plugin option and `smartLinks.allowEmbedDisplayAsBlock`
  renderer option. Embed cards display as block cards in narrow editors and renderers behind the
  `platform_editor_preview_panel_responsiveness` experiment again. The experiment is read with
  `@atlaskit/platform-feature-experiments`, not `@atlaskit/tmp-editor-statsig`.

### Patch Changes

- [`7276d01ee6144`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7276d01ee6144) -
  Remove the fully rolled-out `platform_native_embeds_rollout_non_maui_experience` and
  `platform_native_embeds_rollout_all_products` feature gates. The renderer's native embeds fallback
  transform, which could only run with both gates off, is removed along with its
  `platform_editor_native_embeds_fallback_transform` gate read.
- Updated dependencies

## 162.2.4

### Patch Changes

- [`ae2c39db0bc6d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ae2c39db0bc6d) -
  Clean up experiment platform_editor_table_border_overflow_fix, keeping the rounded table border
  overflow fix permanently enabled.
- Updated dependencies

## 162.2.3

### Patch Changes

- Updated dependencies

## 162.2.2

### Patch Changes

- [`439ced87d02e2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/439ced87d02e2) -
  Remove the fully rolled out table performance patch experiment, retaining the enabled behaviour.
- Updated dependencies

## 162.2.1

### Patch Changes

- [`31b45f918a74c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/31b45f918a74c) -
  Clean up feature gate `platform_editor_queryselector_fix_table_renderer`, retaining the enabled
  sticky scrollbar behaviour for tables with nested tables.
- Updated dependencies

## 162.2.0

### Minor Changes

- [`56ada983101a3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/56ada983101a3) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

### Patch Changes

- Updated dependencies

## 162.1.2

### Patch Changes

- Updated dependencies

## 162.1.1

### Patch Changes

- [`ba63f6cef8405`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ba63f6cef8405) -
  Migrate `confluence_ttvc_inline_extensions` to
  `@atlaskit/platform-feature-experiments/is-experiment-enabled`. The renderer still uses the same
  Statsig experiment and treats an unset `isEnabled` parameter as off. Consumers of this key through
  `@atlaskit/tmp-editor-statsig` should use
  `isExperimentEnabled('confluence_ttvc_inline_extensions')`.
- Updated dependencies

## 162.1.0

### Minor Changes

- [`3fa53ca09171a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3fa53ca09171a) -
  Tell copies of the same media apart by their document position. `@atlaskit/media-viewer` adds the
  `GetMediaViewerItemPosition` type, and `getMediaViewerSelectedItem` and `onSelectedItemChange`
  receive an optional function returning the item's node position. `@atlaskit/media-card` adds the
  `getMediaViewerPosition` prop, passes it to those extensions, and includes it in
  `MediaViewerOpener` as `getPosition`. In `@atlaskit/renderer`, media cards pass their position and
  `RendererActions.getMediaNodeContext` accepts `position` to pick one copy; a given `occurrenceKey`
  or `position` must now match, so an `occurrenceKey` that no copy has returns `missing` instead of
  falling back to every copy. In `@atlaskit/editor-plugin-media`, `MediaPluginState` gains
  `mediaViewerSelectedMediaPos`, the opened media's position mapped through edits, and the editor
  reports it to `onSelectedItemChange`. Card and editor extension callbacks only receive positions
  behind the `cc_comments_media_viewer_sidebar` experiment.

### Patch Changes

- Updated dependencies

## 162.0.0

### Patch Changes

- Updated dependencies

## 161.1.0

### Minor Changes

- [`af1da11302b42`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/af1da11302b42) -
  Add the `allowEmbedDisplayAsBlock` card plugin option and `smartLinks.allowEmbedDisplayAsBlock`
  renderer option. When set, a Smart Link with embed appearance displays as a block card while the
  editor or renderer is 600px wide or narrower. It replaces the embed card part of the
  `platform_editor_preview_panel_responsiveness` experiment, so only products that set the option
  get this behaviour.

### Patch Changes

- Updated dependencies

## 161.0.5

### Patch Changes

- [`1eb952b55a6bf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1eb952b55a6bf) -
  Restore an explicit 100% width fallback for block extensions behind
  platform_editor_extension_container_width_fix, and retain the centering wrapper for top-level wide
  and full-width extensions. Preserve existing breakout width calculations and inline sizing.
- Updated dependencies

## 161.0.4

### Patch Changes

- Updated dependencies

## 161.0.3

### Patch Changes

- Updated dependencies

## 161.0.2

### Patch Changes

- [`4c014360fcb04`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4c014360fcb04) -
  Clean up the reduced editor and renderer gutter changes of
  `platform_editor_preview_panel_responsiveness` as enabled. Containers up to 600px wide now always
  use the 24px gutter, and widths that depend on the gutter always match it.
- Updated dependencies

## 161.0.1

### Patch Changes

- Updated dependencies

## 161.0.0

### Patch Changes

- [`85ebef3f42d1c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/85ebef3f42d1c) -
  Fix collapsible headings VC90 regression on View Page, behind
  `platform_editor_collapsible_headings_vc_fix`.
- Updated dependencies

## 160.2.0

### Minor Changes

- [`2e5564f6bbf2f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2e5564f6bbf2f) -
  Let external images take comments like images in a media single.
  `RendererActions.getMediaNodeContext` accepts `{ url }` to find external media by URL;
  `MediaNodeContext` gains `url`, and `fileId` is now unset for external media. Behind the
  `cc_comments_media_viewer_sidebar` experiment, external image cards reopen an open Media Viewer
  after a remount, as file cards already do.

### Patch Changes

- Updated dependencies

## 160.1.3

### Patch Changes

- [`16a088fcd27a3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/16a088fcd27a3) -
  ExtensionRenderer asks an opt-in resolved extension provider for the manifest of block and bodied
  extension nodes before falling back to the asynchronous provider, so a product that already holds
  its manifests can render an extension in the first pass, including on the server. Rendering is
  unchanged unless a product registers a resolved provider whose getPreloadedExtension returns a
  manifest for the extension; a provider or resolved node that throws falls back to the asynchronous
  provider. The first adopter is Confluence, behind its experiment confluence_unified_ext_phase_1.
- Updated dependencies

## 160.1.2

### Patch Changes

- Updated dependencies

## 160.1.1

### Patch Changes

- [`11b75bcd91bc0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/11b75bcd91bc0) -
  Hide the decorative copy icon in the code block "Copy code text" button from assistive technology,
  as the button's `aria-label` already names it. Behind `platform_renderer_copy_icon_a11y`.
- Updated dependencies

## 160.1.0

### Minor Changes

- [`aa7436adce703`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/aa7436adce703) -
  Add a protected `ReactSerializer.serializeChildren` hook, a no-op in Platform, so a subclass can
  serialize the later top-level children of a long document after the first render. Confluence uses
  it behind the `cc_light_mode_incremental_serialization` experiment.

## 160.0.1

### Patch Changes

- Updated dependencies

## 160.0.0

### Patch Changes

- Updated dependencies

## 159.2.2

### Patch Changes

- Updated dependencies

## 159.2.1

### Patch Changes

- Updated dependencies

## 159.2.0

### Minor Changes

- [`92feef012c968`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/92feef012c968) -
  Replace retired Native Tabs experiment with per-editor and renderer capabilities, preserving
  Confluence behavior and legacy host contracts. Configure `blockControls.nativeTabs` and
  `selection.nativeTabs` for a Confluence preset; the universal preset exposes the same setting via
  `initialPluginConfiguration.blockControlsPlugin.nativeTabs` when block controls are enabled. In
  the universal preset, that block-controls setting also controls selection; absent or disabled
  block controls keeps both on legacy behavior. The renderer host opts in with
  `allowMultiBodiedExtensionHandlers`. Other hosts retain false defaults.

### Patch Changes

- [`249ff326c6ed8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/249ff326c6ed8) -
  Size tables in Confluence View Page Performance Mode (`confluence_view_page_performance_mode`)
  with the same CSS-driven sizing as outside the mode, so they fit their container again instead of
  rendering at a fixed saved width (1800px or 4000px for tables created on wide and max-width
  pages). Sticky headers and overflow shadow tracking stay disabled in Performance Mode.
- Updated dependencies

## 159.1.1

### Patch Changes

- [`f5affe005d912`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f5affe005d912) -
  Remove redundant Emotion JSX helpers in files that use React for JSX.
- Updated dependencies

## 159.1.0

### Minor Changes

- [`a5920e5e7fc61`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a5920e5e7fc61) -
  Add getPositionFromPoint (@atlaskit/renderer/position-from-point) to map a viewport point to a
  document position; code blocks expose their position behind platform_renderer_code_block_start_pos

### Patch Changes

- [`f874974a563f6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f874974a563f6) -
  Remove stale experiment confluence_compact_text_format (FFCLEANUP-159878) from VR test feature
  flag overrides.
- Updated dependencies

## 159.0.0

### Patch Changes

- [`a7cb582080e67`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a7cb582080e67) -
  Use the current selection when saving inline comments across shared renderer consumers, including
  Confluence and Jira. Clear stale draft positions before creating a new draft.
- Updated dependencies

## 158.3.0

### Minor Changes

- [`da183d34466cf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/da183d34466cf) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

### Patch Changes

- Updated dependencies

## 158.2.13

### Patch Changes

- Updated dependencies

## 158.2.12

### Patch Changes

- [`b29f76ddc3f5c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b29f76ddc3f5c) -
  Fire a `heading toggled` track event when users collapse or expand a heading section in the editor
  (collapse button, or Enter on a collapsed heading). Behind the
  `platform_editor_collapsible_headings_analytics` experiment. The editor and renderer events now
  include `mode` and `platform` attributes, matching expand toggle analytics.
- Updated dependencies

## 158.2.11

### Patch Changes

- Updated dependencies

## 158.2.10

### Patch Changes

- [`8ef8419bc2970`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8ef8419bc2970) -
  Extend first-in-session analytics to Editor and Renderer events used by reliability detectors and
  SLOs behind `platform_editor_first_in_activity_session`.

  Remove the exported `AnalyticsEnrichmentBoundary` component's `enabled` prop. Remove that prop
  from call sites. The boundary now checks for a browser and reads the experiment itself.

- [`9c97550b231cf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9c97550b231cf) -
  Clean up platform_editor_table_heading_cell_alignment feature gate
- [`01434c167b17e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/01434c167b17e) -
  Remove the retired content mode button feature gate while preserving explicit compact content
  mode.
- Updated dependencies

## 158.2.9

### Patch Changes

- Updated dependencies

## 158.2.8

### Patch Changes

- [`415a8be6d367c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/415a8be6d367c) -
  Keep the surrounding document usable when datasource tables, definition popups, mention profiles,
  or inline images fail to load. Definition failures show a dialog with a Close button, and inline
  image failures show an attachment warning. Editor avatars use ADS Avatar for existing image URLs
  and show a default agent icon when no image is available. Recovery is controlled by the
  `platform_editor_optional_chunk_recovery` experiment.
- Updated dependencies

## 158.2.7

### Patch Changes

- Updated dependencies

## 158.2.6

### Patch Changes

- Updated dependencies

## 158.2.5

### Patch Changes

- Updated dependencies

## 158.2.4

### Patch Changes

- [`2abd518a25153`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2abd518a25153) -
  Clean up experiment platform_editor_media_reliability_enhancements, keeping the enhanced media
  client behaviour in EditorMediaClientProvider.
- [`7413f134758c7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7413f134758c7) -
  Keep the shipped emoji scaling behavior in the editor and renderer and remove its experiment.
- Updated dependencies

## 158.2.3

### Patch Changes

- Updated dependencies

## 158.2.2

### Patch Changes

- [`c12c7eb9201e5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c12c7eb9201e5) -
  Add optional content-free diagnostics to draft annotation failure results and callbacks. No
  feature gate is required for this telemetry-only change.
- [`6911753b0a90e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6911753b0a90e) -
  [NO-ISSUE] clean up `platform_editor_lovability_resize_exts_patch_1` experiment
- [`3ef967b610ac1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3ef967b610ac1) -
  Clean up experiment `platform_editor_copy_link_a11y_inconsistency_fix`
- Updated dependencies

## 158.2.1

### Patch Changes

- [`28dad4e17330e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/28dad4e17330e) -
  Clear the original native selection before inline-comment draft rendering to prevent selection
  flashes, without scheduling cleanup that could clear a newer selection or caret, behind
  platform_editor_annotation_selection_ownership experiment (isEnabled: false).
- Updated dependencies

## 158.2.0

### Minor Changes

- [`28133c88a6c83`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/28133c88a6c83) -
  Add protected ReactSerializer.wrapNode, called for every node except text after its marks are
  applied, with parentInfo undefined for top-level blocks. It returns the node unchanged by default,
  so existing renderers are unaffected; subclasses can override it to control whole nodes, including
  their mark wrappers. Confluence uses it behind cc_light_mode_gate_outside_block_marks.

### Patch Changes

- Updated dependencies

## 158.1.0

### Minor Changes

- [`63508af3e9b36`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/63508af3e9b36) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

### Patch Changes

- Updated dependencies

## 158.0.0

### Patch Changes

- Updated dependencies

## 157.5.4

### Patch Changes

- [`70847ac79484f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/70847ac79484f) -
  Clean up `platform_editor_remove_default_renderer_nodes` and keep the enabled behavior. The core
  renderer uses supplied node components without merging the default node registry.

  Enable the paragraph props fast path for the built-in Paragraph component behind
  `platform_editor_renderer_paragraph_props_fast_path`, while preserving full props for custom
  paragraph components.

- Updated dependencies

## 157.5.3

### Patch Changes

- [`eded3a6a0b6d9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/eded3a6a0b6d9) -
  Clean up the `confluence_comment_nudgebar_improvement` experiment, keeping the enabled behaviour.
- [`6c8b2d9c1d995`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6c8b2d9c1d995) -
  Keep sticky table scrollbars enabled for full-page and full-width renderer appearances.
- Updated dependencies

## 157.5.2

### Patch Changes

- [`28f7835c8e64d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/28f7835c8e64d) -
  Use the migrated user profile card by default across Platform consumers, including editor
  mentions, notifications, search, and contributor avatars.
- Updated dependencies

## 157.5.1

### Patch Changes

- [`0a8af7c142e51`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0a8af7c142e51) -
  Use the confluence_forge_named_viewport_reservation experiment for Forge named viewport sizing.
- Updated dependencies

## 157.5.0

### Minor Changes

- [`3997c7f684b32`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3997c7f684b32) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

### Patch Changes

- Updated dependencies

## 157.4.2

### Patch Changes

- Updated dependencies

## 157.4.1

### Patch Changes

- Updated dependencies

## 157.4.0

### Minor Changes

- [`ee4fd4d5f5cbb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ee4fd4d5f5cbb) -
  Add an optional `registerMediaViewerOpener` prop to the media card, honored by file cards only,
  and a matching `media.registerMediaViewerOpener` option on the renderer, which passes it to file
  cards only. A file card that can open the Media Viewer calls it with a handle that opens the
  viewer, so a host can open it from outside the card, and the handle is unregistered when the card
  unmounts or can no longer open the viewer. Also exports the `MediaViewerOpener` type from
  `@atlaskit/media-card/types`.

### Patch Changes

- Updated dependencies

## 157.3.0

### Minor Changes

- [`805e14e739a57`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/805e14e739a57) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

### Patch Changes

- [`b6abf2dfc35c3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b6abf2dfc35c3) -
  Make the shipped Aura Table Filter handoff permanent so the native body is retained until the
  Forge bridge is ready.
- Updated dependencies

## 157.2.1

### Patch Changes

- Updated dependencies

## 157.2.0

### Minor Changes

- [`9852d1ef6a654`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9852d1ef6a654) -
  Forward an optional extensionRef to the extension host so Confluence can observe iframe readiness
  and release a temporary height reservation.

### Patch Changes

- Updated dependencies

## 157.1.0

### Minor Changes

- [`a28e0358f6728`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a28e0358f6728) -
  Add individual default node entry points under @atlaskit/renderer/nodes so consumers can import
  only the nodes they pass to nodeComponents.

## 157.0.0

### Major Changes

- [`1617a2f6e92cb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1617a2f6e92cb) -
  Clean up experiment platform_editor_fix_lcm_renderer_annotations. Renderer annotation discovery
  now always includes annotations nested in Confluence legacy content macros.

  Remove the `includeLegacyContentAnnotations` prop from `RendererActionsContext` and the fifth
  argument of `RendererActions._privateRegisterRenderer`. Stop passing these options. Legacy content
  annotations are always discovered after cleanup of `platform_editor_fix_lcm_renderer_annotations`.

### Patch Changes

- Updated dependencies

## 156.1.0

### Minor Changes

- [`87d75c3ee2f07`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/87d75c3ee2f07) -
  Expose an optional extension element ref, composed with overflow handling, for host lifecycle
  observation. Used by the confluence_macro_pixel_viewport_reservation experiment to release
  temporary sizing.

### Patch Changes

- Updated dependencies

## 156.0.1

### Patch Changes

- Updated dependencies

## 156.0.0

### Patch Changes

- Updated dependencies

## 155.0.0

### Patch Changes

- Updated dependencies

## 154.0.2

### Patch Changes

- [`a6640a1dcf207`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a6640a1dcf207) -
  Add inline-bodied Forge macro usage instrumentation behind
  `platform_inline_bodied_macro_usage_metrics`.

  The renderer sends `extension rendered` with `metric=inlineBodiedPresentation`, the stored
  extension key/type, declared layout, UI Kit or Custom UI render type, and actual inline/block
  presentation. It follows existing macro analytics with a per-mount guard: rerenders are
  suppressed, while remounts can emit again. These are render occurrences, not unique page visits or
  app-load successes. Legacy output-type-only macros retain their existing
  `extensionAsInline rendered` event. The gate must be registered and enabled before collection;
  validate ingestion before dashboard use.

  Existing `forge.ui.extension inserted` events gain declared layout, render type and editor surface
  for inline-bodied declarations. Bodies and configuration values are not included in the new
  attributes.

## 154.0.1

### Patch Changes

- [`4f2d98a87fdc0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4f2d98a87fdc0) -
  Keep Remix heading highlights out of the collapse-toggle gutter behind
  platform_editor_collapsible_headings.
- Updated dependencies

## 154.0.0

### Patch Changes

- [`c1ec527d3ad2f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c1ec527d3ad2f) -
  Require the fourth errorActionSubject argument in getNodeRenderer. Pass ACTION_SUBJECT.EDITOR for
  Editor callers or ACTION_SUBJECT.RENDERER for Renderer callers. Support Renderer attribution in
  the shared error boundary under platform_editor_loosely_lazy_migration.
- Updated dependencies

## 153.6.2

### Patch Changes

- Updated dependencies

## 153.6.1

### Patch Changes

- [`b2fdfdb1b3d0f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b2fdfdb1b3d0f) -
  Reset annotation selection deduplication after the active selection clears behind the
  `confluence_comments_nudge_selection_readiness` experiment (isEnabled: false), allowing the same
  text to be selected again for inline comment creation.

## 153.6.0

### Minor Changes

- [`f8377a1c386f2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f8377a1c386f2) -
  Add an optional suppressInitialFallback prop to BodiedExtension. Hosts can omit incorrect SSR body
  output through the initial app handoff while preserving app input, mounted app state, and later
  fallback behavior. Confluence opts in through confluence_forge_bodied_ssr_blocklist.

## 153.5.1

### Patch Changes

- [`2828e9853e1d1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2828e9853e1d1) -
  Disable table sticky headers, overflow shadow tracking, and automatic table scaling when
  Confluence View Page Performance Mode is active, controlled by
  `confluence_view_page_performance_mode`. Preserve authored widths, horizontal scrolling, and
  existing behavior outside Performance Mode. Share saved-width column normalization between full
  and light tables, including number-column space, and preserve fit-to-content sizing in light
  tables. Preserve inherited comment table sizing when no numeric table width is available.
- Updated dependencies

## 153.5.0

### Minor Changes

- [`2bf9b457b16ce`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2bf9b457b16ce) -
  Track the range a draft targets explicitly in `AnnotationRangeContext`, behind
  `platform_editor_comments_api_manager`. The selection and hover mounters can render at the same
  time and the ambient `range` flips between them, so a draft could be built against whichever
  surface updated last. The context now holds a `DraftTarget` per surface plus the surface the user
  engaged (`draftIntentSource`), and the selection mounter publishes its target while it is mounted
  and drops it when the selection is cleared. Nothing reads these yet, so behaviour is unchanged.

### Patch Changes

- Updated dependencies

## 153.4.7

### Patch Changes

- [`ef0e136c312f5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ef0e136c312f5) -
  Remove obsolete nested-table rollout documentation from renderer declarations.
- Updated dependencies

## 153.4.6

### Patch Changes

- [`b277bd792e5dc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b277bd792e5dc) -
  `@atlaskit/editor-common`: `MediaInlineImageCard` takes an optional `mediaViewerExtensions` prop.
  With the `cc_comments_media_viewer_sidebar` experiment on, it passes the extensions to the Media
  Viewer it opens and calls `onSelectedItemChange` when it opens and closes.

  `@atlaskit/renderer` passes `mediaViewerExtensions` to inline media and external images.

- Updated dependencies

## 153.4.5

### Patch Changes

- Updated dependencies

## 153.4.4

### Patch Changes

- [`bd7e009f368a8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bd7e009f368a8) -
  Clean up feature gate `platform_bitbucket_fix_shortname_and_ordering`. Emoji provider lookup order
  is now always forwarded, and the Bitbucket transformer always preserves emoji id and text when
  parsing and serializing.
- Updated dependencies

## 153.4.3

### Patch Changes

- Updated dependencies

## 153.4.2

### Patch Changes

- [`240a19a352d7f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/240a19a352d7f) -
  Make the nested renderer table width fix permanent after removing its feature gate.
- [`fdf171f4096cb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fdf171f4096cb) -
  EDITOR-10055: Enable empty-section chevrons to toggle and animate consistently in Editor and
  Renderer behind platform_editor_empty_section_toggle.
- [`c22895b56a761`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c22895b56a761) -
  Make the shipped paragraph props fast path permanent while preserving generic props for explicit
  paragraph overrides.
- Updated dependencies

## 153.4.1

### Patch Changes

- [`c1719eb17b3b9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c1719eb17b3b9) -
  Clean up feature gate platform_editor_a11y_codeblock_haspopup
- Updated dependencies

## 153.4.0

### Minor Changes

- [`3d2733c4e7948`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3d2733c4e7948) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)
- [`d993018bd2aac`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d993018bd2aac) -
  Add a host-selected SSR body handoff and UI Kit commit readiness behind
  confluence_forge_uikit_bodied_ssr_handoff, preserving existing Aura handoff behavior. Expose an
  optional generic UI Kit commit callback and connect it to the macro handoff in xen-editor-provider
  without coupling Forge UI renderers to ADF instance contexts. Keep Aura instances in their
  existing experiment, expose the new experiment only for qualifying instances, and release the
  preserved body immediately when a selected client render path cannot report readiness.

### Patch Changes

- Updated dependencies

## 153.3.1

### Patch Changes

- [`76a9e522fc180`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/76a9e522fc180) -
  Delete unreachable source files
- Updated dependencies

## 153.3.0

### Minor Changes

- [`77aeba2398de1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/77aeba2398de1) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

### Patch Changes

- Updated dependencies

## 153.2.19

### Patch Changes

- Updated dependencies

## 153.2.18

### Patch Changes

- Updated dependencies

## 153.2.17

### Patch Changes

- Updated dependencies

## 153.2.16

### Patch Changes

- [`1ce7034c443be`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1ce7034c443be) -
  Remove the `platform_ssr_smartlink_embeds` gate, preserving enabled behavior. Embed cards use
  server-side rendering when `smartLinks.ssr` is enabled and a URL is available.
- [`4e1cc6af54d56`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4e1cc6af54d56) -
  Make the renderer analytics callback depend only on `createAnalyticsEvent`, preserving the enabled
  behavior of `platform_renderer_fix_analytics_memo_callback`. Remove the experiment registration
  and test override. Consumers must stop referencing the removed experiment key; the renderer now
  always uses the memoization fix.
- Updated dependencies

## 153.2.15

### Patch Changes

- Updated dependencies

## 153.2.14

### Patch Changes

- Updated dependencies

## 153.2.13

### Patch Changes

- [`af6421f9b80ca`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/af6421f9b80ca) -
  [EDITOR-9924] When `platform_editor_lovability_resize_exts_gracefully` and
  `platform_editor_lovability_resize_exts_patch_1` are enabled, use the breakout mark for extension
  node width across both resizing cohorts and synchronize existing layouts with breakout widths for
  users in the resizing: false cohort.
- Updated dependencies

## 153.2.12

### Patch Changes

- Updated dependencies

## 153.2.11

### Patch Changes

- [`74eac4bfec485`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/74eac4bfec485) -
  Clean up experiment `cc_light_mode_table_virtualization`
- Updated dependencies

## 153.2.10

### Patch Changes

- Updated dependencies

## 153.2.9

### Patch Changes

- [`666e3e7baa6f6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/666e3e7baa6f6) -
  Rename the `platform_renderer_isPresentational` feature gate to
  `platform_renderer_ispresentational`.
- Updated dependencies

## 153.2.8

### Patch Changes

- Updated dependencies

## 153.2.7

### Patch Changes

- Updated dependencies

## 153.2.6

### Patch Changes

- [`254eba3581b39`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/254eba3581b39) -
  Behind platform_editor_table_heading_cell_alignment, line up H3-H6 headings that start a table
  cell with paragraph text in the same row
- Updated dependencies

## 153.2.5

### Patch Changes

- Updated dependencies

## 153.2.4

### Patch Changes

- Updated dependencies

## 153.2.3

### Patch Changes

- [`f7cf7e70c78b2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f7cf7e70c78b2) -
  Clean up `confluence_fe_renderer_inline_node_mark_color_fix`, retaining the enabled inline-node
  annotation styles.

  Remove the experiment from the statsig configuration contract. Consumers must stop evaluating this
  experiment and use its shipped enabled behaviour.

- Updated dependencies

## 153.2.2

### Patch Changes

- [`8c852c7ba9503`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8c852c7ba9503) -
  Remove a11y-fixes-week4-may-2026 and retain the enabled accessibility behavior for Unsplash
  headings, heading-link focus and tooltips, and reaction expansion state.

## 153.2.1

### Patch Changes

- [`e217b926e88f6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e217b926e88f6) -
  Enable standard node width and comment margin styles for the wiv_modernization_cohort gate, in
  addition to platform_editor_expand_standard_width_fix, platform_editor_comment_margin_cq and the
  work_item_modernization experiment
- Updated dependencies

## 153.2.0

### Minor Changes

- [`5af22a8293751`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5af22a8293751) -
  Add optional host callbacks for temporary extension sizing: getExtensionPresetHeight supplies CSS
  height in pixels alongside the existing getExtensionHeight min-height callback, and
  scheduleExtensionHeightRemoval schedules expiry. Standard extension and bodied extension nodes
  expire height and min-height independently, clean up timers, and prevent viewport fallback after
  expiry.

### Patch Changes

- Updated dependencies

## 153.1.0

### Minor Changes

- [`6dfebc2196fe9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6dfebc2196fe9) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

### Patch Changes

- [`b8ac7a24c7645`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b8ac7a24c7645) -
  Clean up experiment `platform_editor_a11y_codeblock_copy_name`
- [`7efec208f3bb4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7efec208f3bb4) -
  Remove unused runtime dependencies
- Updated dependencies

## 153.0.8

### Patch Changes

- [`0bb1cf8464099`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0bb1cf8464099) -
  Fix table border overlay overflow behind platform_editor_table_border_overflow_fix
- Updated dependencies

## 153.0.7

### Patch Changes

- [`55f011a1eafc7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/55f011a1eafc7) -
  Remove `platform_forge_inline_bodied_layout_switch` and retain support for inline-bodied macro
  layouts permanently.
- Updated dependencies

## 153.0.6

### Patch Changes

- [`f77206bee9f86`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f77206bee9f86) -
  Preserve the native Aura Table Filter body height until its Forge ready event, behind the
  independent cc_aura_table_filter_cls experiment.

## 153.0.5

### Patch Changes

- [`4cdaf1f75d6ad`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4cdaf1f75d6ad) -
  Use const for stable local bindings
- Updated dependencies

## 153.0.4

### Patch Changes

- Updated dependencies

## 153.0.3

### Patch Changes

- [`800e9d2b92528`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/800e9d2b92528) -
  Add viewport-aware rendered events for MAUI embeds and Remix media behind
  `platform_maui_retention_analytics`, deduplicated per result within each tracker.

  Native embeds opt in through `uiConfig.deferRenderedEventUntilVisible` and can provide
  `getRenderedResultId` for analytics attribution. Other embeds retain existing timing.

  Media tracking preserves preview readiness across replacements and observes only eligible Remix
  media. Analytics prefer the matching Remix source regardless of tracking eligibility.

- Updated dependencies

## 153.0.2

### Patch Changes

- [`8c836aa200b92`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8c836aa200b92) -
  Keep top-level expands inside the content width on comment surfaces (Jira description and
  comments) behind platform_editor_expand_standard_width_fix or the work_item_modernization
  experiment: the renderer drops the -12px gutter offset for comment appearance, and the editor
  applies the block menu useStandardNodeWidth config without the platform_editor_controls
  experiment, including chromeless.

## 153.0.1

### Patch Changes

- Updated dependencies

## 153.0.0

### Patch Changes

- Updated dependencies

## 152.2.6

### Patch Changes

- [`b3d3cec87b96b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b3d3cec87b96b) -
  Remove the `platform_forge_inline_bodied_macro` feature gate and keep its enabled behavior. The
  separate inline-bodied layout switch continues to control layout support.

## 152.2.5

### Patch Changes

- [`6108d3efed54f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6108d3efed54f) -
  [EDITOR-9812] align spacing for breakout-wrapped dividers between the editor and renderer when
  `platform_editor_breakout_spacing_in_renderer` is enabled.

## 152.2.4

### Patch Changes

- [`67557f74cffc4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/67557f74cffc4) -
  [EDITOR-9048] preserve divider color, style and weight attributes in the renderer behind
  platform_editor_lovability_dividers_attributes.
- Updated dependencies

## 152.2.3

### Patch Changes

- [`afd887e901de1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/afd887e901de1) -
  Discover annotations in legacy content macros and refresh their state when nested annotations are
  added while platform_editor_fix_lcm_editor_annotations is enabled. Editor-scoped renderers can
  load nested LCM annotations independently of the renderer experiment.

  Allow the ProseMirror test editor helper to be checked with unused declaration checks enabled.

## 152.2.2

### Patch Changes

- Updated dependencies

## 152.2.1

### Patch Changes

- [`0e4b0764b8618`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0e4b0764b8618) -
  Discover annotations in legacy content macros when platform_editor_fix_lcm_renderer_annotations is
  enabled

## 152.2.0

### Minor Changes

- [`5157e2c52cfcd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5157e2c52cfcd) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

### Patch Changes

- Updated dependencies

## 152.1.1

### Patch Changes

- [`deffb3655ce41`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/deffb3655ce41) -
  Add platform_native_embeds_rollout_all_products alongside the existing non-MAUI rollout gate so
  native embeds can roll out independently across host products.
- Updated dependencies

## 152.1.0

### Minor Changes

- [`29dedebbe1445`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/29dedebbe1445) -
  Expose host-derived performance mode activation through renderer context and custom serializer
  initialization. Confluence supplies activation behind confluence_view_page_performance_mode; no
  rendering optimizations are enabled by this API.

### Patch Changes

- [`ecf2ff276250a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ecf2ff276250a) -
  Include the annotation id in existing annotation viewed analytics so products can classify the
  comment target.

## 152.0.2

### Patch Changes

- Updated dependencies

## 152.0.1

### Patch Changes

- Updated dependencies

## 152.0.0

### Patch Changes

- [`4249049d8adeb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4249049d8adeb) -
  Remove platform_nested_table_style_override and retain nested renderer table style overrides while
  preserving table-cell safeguards.
- [`49d75093d8f1c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/49d75093d8f1c) -
  Clean up feature gate `platform_editor_custom_emoji_unicode_fallback`
- [`904166434c26b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/904166434c26b) -
  Remove abandoned draft annotation ancestor node logging. Delete the unused
  `getRangeAncestorNodeNames` export and `ancestorNodeTypes` annotation result fields. Renderer
  annotations no longer contain the unused ancestor node field.
- Updated dependencies

## 151.0.4

### Patch Changes

- Updated dependencies

## 151.0.3

### Patch Changes

- [`72696d778e3ae`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/72696d778e3ae) -
  Reduce renderer table cell cloning and map active cell highlights through document changes behind
  platform_editor_table_q4_perf_patch.

  Only evaluate the performance patch when platform_editor_table_q4_loveability is enabled.

- Updated dependencies

## 151.0.2

### Patch Changes

- [`bc79027197d91`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bc79027197d91) -
  Clean up the platform_ssr_smartlink_cards feature gate, retaining SSR cards when enabled by the
  consumer.
- Updated dependencies

## 151.0.1

### Patch Changes

- [`0dacb94545d03`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0dacb94545d03) -
  Behind cc_maui_annotations_on_extensions: fire the cc_maui_comments_on_charts_exp exposure only
  where the chart Comment button can show. Adds an optional viewModeEditorToolbarItems UiConfig
  hook, used by MAUI charts to show Comment in the view-mode toolbar (live pages), and a
  getAddCommentPermission annotation plugin action, used to disable the chart Comment button without
  comment permission. The full-page renderer checks extension comment creation on first hover or
  focus instead of while rendering.

## 151.0.0

### Minor Changes

- [`4bec56feedf8a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4bec56feedf8a) -
  Add showHeadingNumbers to display heading outline numbers using shared editor numbering under
  platform_editor_numbered_headings.

### Patch Changes

- [`4119d93011e41`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4119d93011e41) -
  Remove `platform_use_unicode_emojis` experiment checks and retain Twemoji images and sprites.
  Remove the experiment-only `denormaliseStandardRepresentation` export. Call
  `denormaliseServiceRepresentation` with the service representation instead. Remove the
  `emoji-id-to-emoji` entrypoint and its `emojiIdToEmoji` utility. Use the existing provider image
  or sprite representation for Twemoji rendering. Remove the Unicode representation type, renderer,
  canvas utility, and public `unicode-emoji-image` entrypoint. Remove `renderUnicodeEmojiAsImage`
  props and the Unicode type guard. Remove the editor Unicode node rendering and the `EMOJI_UNICODE`
  shared CSS class. Use provider image and sprite representations instead of Unicode
  representations. Remove the obsolete Unicode rendering props from consumers. Remove the
  feature-only `getCachedEmojiType` provider API. Use the existing provider lookup methods for cache
  or catalogue access.
- Updated dependencies

## 150.0.7

### Patch Changes

- [`ae36fe5fd60ff`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ae36fe5fd60ff) -
  Expose a lightweight emoji fallback helper and reuse it in editor and renderer emoji components.
  Preserve the behavior of platform_editor_custom_emoji_unicode_fallback without importing provider
  or rendering code into consumers of the helper. Also expose lightweight mention-avatar eligibility
  so consumers can preserve the existing hover-card and avatar experiment cohorts without importing
  mention components.
- Updated dependencies

## 150.0.6

### Patch Changes

- Updated dependencies

## 150.0.5

### Patch Changes

- Updated dependencies

## 150.0.4

### Patch Changes

- [`6df50c65425ef`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6df50c65425ef) -
  Clean up experiment `platform_editor_media_error_analytics`
- Updated dependencies

## 150.0.3

### Patch Changes

- Updated dependencies

## 150.0.2

### Patch Changes

- Updated dependencies

## 150.0.1

### Patch Changes

- [`d7ab3eac474b5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d7ab3eac474b5) -
  Revert cleanup of experiment `platform_editor_remove_important_in_render_ext` to restore previous
  extension width and centering behaviour for non full-page appearances. The experiment is now
  evaluated via `@atlaskit/platform-feature-experiments`.

## 150.0.0

### Patch Changes

- Updated dependencies

## 149.0.9

### Patch Changes

- Updated dependencies

## 149.0.8

### Patch Changes

- [`40a03b85a53bb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/40a03b85a53bb) -
  Clean up experiment `platform_editor_remove_important_in_render_ext`
- [`de7a00d09c978`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/de7a00d09c978) -
  Clean up experiment `platform_editor_blocktaskitem_node_tenantid`
- Updated dependencies

## 149.0.7

### Patch Changes

- [`2af9684026f37`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2af9684026f37) -
  Clean up experiment `platform_editor_render_bodied_extension_as_inline`
- Updated dependencies

## 149.0.6

### Patch Changes

- [`5f335f67f55d9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5f335f67f55d9) -
  [ux] Separate existing extension comment viewing from creation in the renderer behind
  `cc_maui_annotations_on_extensions`. Add an optional `canCreateCommentOnBlockNode` provider
  predicate that controls whether a supported extension can be targeted for new comments, so
  Confluence can keep existing chart threads accessible while `cc_maui_comments_on_charts_exp`
  disables new-thread creation.

  Avoid subscribing extension nodes to annotation contexts when `cc_maui_annotations_on_extensions`
  is disabled, preventing annotation hover updates from rerendering unrelated extensions.

- Updated dependencies

## 149.0.5

### Patch Changes

- [`9a74dd09e9032`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9a74dd09e9032) -
  Gate removal of the default renderer node registry behind
  platform_editor_remove_default_renderer_nodes.
- [`44c4a6b4ef4d3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/44c4a6b4ef4d3) -
  Clean up experiment `platform_editor_hide_extension_renderer_support`
- Updated dependencies

## 149.0.4

### Patch Changes

- Updated dependencies

## 149.0.3

### Patch Changes

- Updated dependencies

## 149.0.2

### Patch Changes

- [`8fe99b7e9d198`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8fe99b7e9d198) -
  Add `resolveAnnotatableTargetFromLocalId`, which resolves a `localId` to the node an annotation
  can be applied to — the node itself when it accepts the annotation mark or is a supported block
  node, otherwise its closest accepting ancestor. Mirrors the editor implementation so both sides
  resolve the same node. Internal helper, not yet used by any code path.
- [`06e85e54427d1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/06e85e54427d1) -
  Correct Forge named viewport height reservation in View and Editor behind
  confluence_forge_early_render_reserve_height while preserving numeric Connect heights.
- Updated dependencies

## 149.0.1

### Patch Changes

- [`87d0a38064f7e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/87d0a38064f7e) -
  Remove the rolled-out platform_renderer_ssr_block_margin_fix gate and preserve stable SSR block
  spacing.
- [`17d7056a9a663`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/17d7056a9a663) -
  Clean up feature gate `platform_editor_numbered_column_in_include`
- Updated dependencies

## 149.0.0

### Patch Changes

- [`6887d068f2246`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6887d068f2246) -
  [ux] Add hover and keyboard-focus comment targeting and unresolved comment badges for eligible
  extensions in the renderer behind cc_maui_annotations_on_extensions. Add the optional
  isBlockNodeSupported provider predicate in editor-common. Convert renderer positions to node
  positions so chart comments create node marks, and preserve the hover range when focus moves
  between controls within a chart. Memoize extension comment eligibility by node and provider
  predicate to avoid repeating manifest lookups on unrelated renders. Keep the hover-target callback
  stable as draft ranges change. Explicitly gate extension range-to-position conversion so disabling
  cc_maui_annotations_on_extensions preserves the previous text and media targeting behavior.

  Keep chart draft anchors and local comment creation on the selected extension, and render saved
  annotation anchors beside the chart contents so adding or removing comments does not remount the
  iframe. These fixes remain behind cc_maui_annotations_on_extensions.

  Use node-mark removal for eligible extension comments so deleting a chart comment removes its
  annotation from the returned document and sends the correct removal step for persistence, behind
  cc_maui_annotations_on_extensions.

- Updated dependencies

## 148.1.0

### Minor Changes

- [`f115a893c63dd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f115a893c63dd) -
  Exports `ExpandBodyProvider` (`@atlaskit/renderer/expand-body`), so a product can provide the
  outermost expand body itself. Expands under it share one `revealedByFind` set, so they come back
  as browser find left them when the product remounts them, such as when it replaces a lightly
  rendered subtree with its full render. Under `cc_light_mode_table_virtualization`, the set also
  records expands the reader opens and closes, so they come back as the reader left them too.

### Patch Changes

- Updated dependencies

## 148.0.4

### Patch Changes

- [`b50791096b149`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b50791096b149) -
  Reduce built-in paragraph serializer props allocation behind
  platform_renderer_paragraph_props_fast_path.
- Updated dependencies

## 148.0.3

### Patch Changes

- Updated dependencies

## 148.0.2

### Patch Changes

- [`481f10d4007ce`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/481f10d4007ce) -
  Renderer list and table styles no longer leak into popups rendered inside it.
- Updated dependencies

## 148.0.1

### Patch Changes

- Updated dependencies

## 148.0.0

### Patch Changes

- Updated dependencies

## 147.2.0

### Minor Changes

- [`bd330447f78f2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bd330447f78f2) -
  Add `@atlaskit/renderer/core`, `@atlaskit/renderer/serializer/core`,
  `@atlaskit/renderer/serializer/default`, and `@atlaskit/renderer/serializer/text` as entrypoints.
  Deprecate legacy renderer entrypoints - only `@atlaskit/renderer/core` and
  `@atlaskit/renderer/default` (and serializer equivalents) should be used going into the future.

### Patch Changes

- [`cb9c13def05eb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cb9c13def05eb) -
  Clean up jfp-magma-ssr-iv-editor-links to its false path, preserving the separate platform smart
  link SSR gates.
- Updated dependencies

## 147.1.5

### Patch Changes

- [`678cc32521fe1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/678cc32521fe1) -
  Remove the cc-maui-add-mark-for-remix-generated-images gate and keep Remix image source marks
  enabled.

## 147.1.4

### Patch Changes

- [`be603fee7766f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/be603fee7766f) -
  Remove unused internal performance analytics code (plugin performance report/observer and the
  renderedSampled payload type)
- Updated dependencies

## 147.1.3

### Patch Changes

- [`7690092b13a84`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7690092b13a84) -
  Clean up the fully rolled out nested MultiBodiedExtension frame styling feature gate.
- Updated dependencies

## 147.1.2

### Patch Changes

- Updated dependencies

## 147.1.1

### Patch Changes

- Updated dependencies

## 147.1.0

### Minor Changes

- [`ef6d325af58d6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ef6d325af58d6) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

### Patch Changes

- Updated dependencies

## 147.0.2

### Patch Changes

- [`cb80fed094a5f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cb80fed094a5f) -
  Use the platform_editor_collapsible_headings experiment for renderer collapsible headings.

## 147.0.1

### Patch Changes

- Updated dependencies

## 147.0.0

### Patch Changes

- Updated dependencies

## 146.0.2

### Patch Changes

- Updated dependencies

## 146.0.1

### Patch Changes

- [`457c77d8f6992`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/457c77d8f6992) -
  Behind `platform-dst-top-layer-tooltip`: tooltips whose content changes on press (for example
  "Copy" to "Copied!") stay open to show the new content. `@atlaskit/editor-common` floating toolbar
  buttons and `@atlaskit/smart-card` stack-item actions add an optional
  `hasNewContentOnTriggerClick` prop.
- Updated dependencies

## 146.0.0

### Patch Changes

- Updated dependencies

## 145.0.11

### Patch Changes

- [`dc878dede0903`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dc878dede0903) -
  Clean up feature gate `platform_editor_embed_height_only_fallback`
- Updated dependencies

## 145.0.10

### Patch Changes

- Updated dependencies

## 145.0.9

### Patch Changes

- Updated dependencies

## 145.0.8

### Patch Changes

- Updated dependencies

## 145.0.7

### Patch Changes

- [`e8cd437c94a43`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e8cd437c94a43) -
  Clean up the remaining reference to the shipped experiment
  `platform_editor_renderer_extension_width_fix`. Renderer extension width behaviour is unchanged —
  the CSS-driven width is already permanent.
- Updated dependencies

## 145.0.6

### Patch Changes

- Updated dependencies

## 145.0.5

### Patch Changes

- [`a4fe8636fa0ec`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a4fe8636fa0ec) -
  Clean up the fully rolled out `platform_editor_layout_column_menu` experiment and the
  `platform_editor_layout_column_menu_kill_switch_1` feature gate, retaining their shipped behavior.
  Consumers must remove any direct `@atlaskit/tmp-editor-statsig` experiment override for
  `platform_editor_layout_column_menu`.
- Updated dependencies

## 145.0.4

### Patch Changes

- Updated dependencies

## 145.0.3

### Patch Changes

- [`df04549a2c45c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/df04549a2c45c) -
  Update renderer annotation actions to produce `AddNodeMarkStep` results for eligible extension
  nodes behind the `cc_maui_annotations_on_extensions` feature gate, while preserving existing text
  and media annotation behavior.
- [`a13383c3c99b2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a13383c3c99b2) -
  [FFCLEANUP-192944] clean up code references to patch gates
  `platform_editor_lovability_text_bg_color_patch_1` and
  `platform_editor_lovability_text_bg_color_patch_2`.
- Updated dependencies

## 145.0.2

### Patch Changes

- [`d7bc3969f1c0d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d7bc3969f1c0d) -
  Clean up feature gate `platform_editor_nest_table_in_panel_patch_3`
- Updated dependencies

## 145.0.1

### Patch Changes

- Updated dependencies

## 145.0.0

### Patch Changes

- Updated dependencies

## 144.1.2

### Patch Changes

- Updated dependencies

## 144.1.1

### Patch Changes

- [`68ede3b9de2a6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/68ede3b9de2a6) -
  Clean up experiment `platform_editor_defer_collapsed_expand_body`. A collapsed expand defers its
  body and shows the body's text via `hidden="until-found"` for all readers now, and `nestedExpand`
  always serializes through the expand props builder.
- Updated dependencies

## 144.1.0

### Minor Changes

- [`778fd05c90b9a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/778fd05c90b9a) -
  Reduce per-text-node and per-paragraph allocations in the React serializer (plain-text fast path,
  non-allocating empty-paragraph check) behind the new `platform_renderer_text_paragraph_fast_path`
  experiment. No visual or DOM change.

## 144.0.3

### Patch Changes

- Updated dependencies

## 144.0.2

### Patch Changes

- [`e2193743a9a17`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e2193743a9a17) -
  Clean up experiment `platform_editor_renderer_extension_width_fix`
- Updated dependencies

## 144.0.1

### Patch Changes

- Updated dependencies

## 144.0.0

### Patch Changes

- Updated dependencies

## 143.0.0

### Patch Changes

- Updated dependencies

## 142.1.4

### Patch Changes

- [`8d2356cce3c68`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8d2356cce3c68) -
  Clean up feature gate `platform_renderer_table_row_functional`. The renderer table row is now
  always rendered by the functional component and the legacy class component has been removed.

## 142.1.3

### Patch Changes

- Updated dependencies

## 142.1.2

### Patch Changes

- [`e2f4dbc97cb24`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e2f4dbc97cb24) -
  Clean up experiment `platform_editor_table_fit_to_content_patch_2`
- Updated dependencies

## 142.1.1

### Patch Changes

- Updated dependencies

## 142.1.0

### Minor Changes

- [`1c57152f89627`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1c57152f89627) -
  Add `RendererActions.getMediaNodeContext`, which resolves a media file id and optional occurrence
  key to the matching file media node in the rendered document, returning its inline-comment
  annotation ids, document position, display text and occurrence key. Also threads the existing
  `mediaViewerExtensions` media option through the media node to the media card, and — behind the
  `cc_comments_media_viewer_sidebar` experiment — keeps the media identifier map in document order
  so the Media Viewer's previous/next list stays stable when a media card remounts.

### Patch Changes

- Updated dependencies

## 142.0.1

### Patch Changes

- [`da64bde78a78c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/da64bde78a78c) -
  Increase heading link targets to at least 24 by 24 pixels when
  platform_editor_heading_link_target_size is enabled.

## 142.0.0

### Major Changes

- [`01047cd51f538`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/01047cd51f538) -
  Clean up `platform_editor_renderer_rm_usespecbasedvalidator` and always use spec-based validation
  in the renderer.

  Remove the deprecated `useSpecBasedValidator` renderer prop and the fifth `renderDocument`
  argument. Remove this prop from renderer usages and remove the fifth argument from direct
  `renderDocument` calls, shifting any subsequent arguments one position to the left. The legacy
  validator is no longer available through the renderer.

  Update editor AI renderer consumers to use the permanent validation behavior.

### Patch Changes

- [`90cc9e3c7fc0c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/90cc9e3c7fc0c) -
  Support gated dark-background styling for the configured Rovo Chat agent mention in editors and
  the renderer.
- Updated dependencies

## 141.0.7

### Patch Changes

- [`3f8ea6c51b718`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3f8ea6c51b718) -
  Remove the rolled-out `editor_tinymce_full_width_mode` and
  `confluence_max_width_content_appearance` experiments and make max-width content behavior
  permanent.
- [`a181b8f5541eb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a181b8f5541eb) -
  Clean up feature gate `platform_editor_nest_table_in_panel_patch_2`
- Updated dependencies

## 141.0.6

### Patch Changes

- [`57bd1cb4e33f1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/57bd1cb4e33f1) -
  Clean up feature gate `confluence_frontend_table_scrollbar_ttvc_fix`
- Updated dependencies

## 141.0.5

### Patch Changes

- [`d8989347c0524`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d8989347c0524) -
  Clean up experiment `platform_renderer_on_complete_after_commit`
- [`8e4fd6774f6ec`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8e4fd6774f6ec) -
  Add Stage-0 ADF schema support for the `annotation` mark on `extension` nodes (ADF Change 111).
  Adds the `with_annotation` and `root_only_with_annotation` Stage-0 variants and wires them into
  the approved root and nested placements (doc root, panel, blockquote, expand, nestedExpand,
  listItem, blockTaskItem, table cells), registers the matching validator specs, and adds
  valid/invalid reference fixtures, with regenerated PM/JSON/validator artifacts. Scoped to
  `extension` only (not `bodiedExtension`/`multiBodiedExtension`); the full schema is unchanged.
  Editor/renderer acceptance of the mark is gated by `cc_maui_annotations_on_extensions`.

  Allowing the `annotation` mark on `extension` requires its container nodes (panel, table cells,
  list items, etc.) to permit the mark too, so they can hold an annotated extension child. This made
  the renderer's `getIndexMatch` double-count text inside those containers, corrupting inline
  text-comment anchoring. Fixed by skipping block containers during serialisation (they are still
  walked through so their inner text is counted once); leaf nodes and media are unaffected.

- Updated dependencies

## 141.0.4

### Patch Changes

- [`16d6aded8d25a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/16d6aded8d25a) -
  Prevent code block and media group top margins from changing when streaming SSR style elements
  move to the document head during hydration, behind platform_renderer_ssr_block_margin_fix.
  Preserve spacing after content and the top-level lightweight code block override.

  Keep the fully rolled-out Expand SSR margin fix enabled unconditionally.

- Updated dependencies

## 141.0.3

### Patch Changes

- [`22e02fb26ca02`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/22e02fb26ca02) -
  Make the shipped media border radius styling permanent and remove the obsolete feature gate.
- [`78074078c4d8e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/78074078c4d8e) -
  Increase heading link targets to at least 24 by 24 pixels when
  platform_editor_heading_link_target_size is enabled.
- Updated dependencies

## 141.0.2

### Patch Changes

- Updated dependencies

## 141.0.1

### Patch Changes

- [`43145fb3049ae`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/43145fb3049ae) -
  Increase heading link targets to at least 24 by 24 pixels when
  platform_editor_heading_link_target_size is enabled.
- [`a3fc5f163489f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a3fc5f163489f) -
  Remove unnecessary aria-haspopup from the code block wrap and copy buttons behind
  platform_editor_a11y_codeblock_haspopup
- [`8864ef7070f02`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8864ef7070f02) -
  Use the precise code-block copy accessible name behind platform_editor_a11y_codeblock_copy_name.
- Updated dependencies

## 141.0.0

### Patch Changes

- [`3b3e57040d2d0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3b3e57040d2d0) -
  Remove retired flexible-list feature controls and schema styles while preserving shipped list
  normalization, hidden-marker rendering for wrapper list items, task paste and task-list tab
  behavior, and toolbar indentation behavior.

  Remove unused legacy list utilities after the flexible-list rollout: `flattenList`,
  `normalizeListItemsSelection`, `hasValidListIndentationLevel`,
  `processNestedTaskListsInSameLevel`, and `wrapTaskListIntoListAbove`. The
  `@atlaskit/editor-common/lists/indentation` entrypoint is also removed.

  Consumers of the removed runtime helpers should use the editor list plugin's indent/outdent
  commands. The shared `FlattenedItem`, `FlattenListOptions`, and `FlattenListResult` types remain
  available for the active list implementations.

- Updated dependencies

## 140.2.8

### Patch Changes

- [`edc1eb0f84ed8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/edc1eb0f84ed8) -
  Clean up experiment `platform_editor_comment_on_bodied_extensions`
- Updated dependencies

## 140.2.7

### Patch Changes

- Updated dependencies

## 140.2.6

### Patch Changes

- [`5adb85a596691`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5adb85a596691) -
  [ux] Replace native Forge outputType: inline with layout: inline-bodied. Consumers must use the
  new layout declaration; stored nodes remain bodiedExtension with rich content. Preserve legacy
  Connect parameters, native markers, and every existing feature gate, including
  platform_forge_inline_bodied_macro. Align quick insertion, auto-conversion, configuration saves,
  and view rendering with the new contract.

  Persist Custom UI inline-bodied presentation in parameters.layout, separately from app
  configuration, and use it for outer page composition behind
  platform_forge_inline_bodied_layout_switch. Preserve Connect migration behaviour, keep unsupported
  nested macros as blocks, and cover gate-off rendering.

## 140.2.5

### Patch Changes

- [`4337ad329e99f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4337ad329e99f) -
  Convert TableRow to a functional component behind platform_renderer_table_row_functional.
- Updated dependencies

## 140.2.4

### Patch Changes

- [`2bbc1c84de468`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2bbc1c84de468) -
  Migrate Volt consumer imports to existing definitions and align affected test mocks without
  changing runtime behavior.
- Updated dependencies

## 140.2.3

### Patch Changes

- Updated dependencies

## 140.2.2

### Patch Changes

- Updated dependencies

## 140.2.1

### Patch Changes

- [`9e6211ceb4ceb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9e6211ceb4ceb) -
  Clean up the fully rolled-out `platform_editor_small_font_size` experiment and make its permanent
  `true` behavior unconditional across editor formatting, task and list handling, paste behavior,
  controls, and rendering.
- Updated dependencies

## 140.2.0

### Minor Changes

- [`f1c1a544bd1a9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f1c1a544bd1a9) -
  Add unicode fallback to emojis in custom panels and renderer

### Patch Changes

- Updated dependencies

## 140.1.3

### Patch Changes

- [`55b2a2034275e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/55b2a2034275e) -
  Clean up experiment `platform_editor_disable_lazy_load_media`
- Updated dependencies

## 140.1.2

### Patch Changes

- Updated dependencies

## 140.1.1

### Patch Changes

- Updated dependencies

## 140.1.0

### Minor Changes

- [`e909670f087d4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e909670f087d4) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

### Patch Changes

- Updated dependencies

## 140.0.1

### Patch Changes

- [`8c22b996302b5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8c22b996302b5) -
  Clean up the permanently enabled `platform_editor_table_fit_to_content_auto_convert` experiment
  and keep table fit-to-content conversion enabled across the editor and renderer.
- [`3c205719730cb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3c205719730cb) -
  Cleanup `platform_editor_table_nested_content_mode_fix` (`FFCLEANUP-152658`). Nested table renders
  now permanently disable content mode, preserving the fully rolled-out behavior. The experiment is
  removed from `@atlaskit/tmp-editor-statsig`; consumers that reference its typed
  `editorExperimentsConfig` entry must remove those references when upgrading.
- Updated dependencies

## 140.0.0

### Patch Changes

- Updated dependencies

## 139.1.1

### Patch Changes

- [`5917191a3107d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5917191a3107d) -
  Clean up feature gate `platform_fix_macro_renders_in_layouts`
- [`031f2b4eddd7b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/031f2b4eddd7b) -
  Fix code blocks remaining visible in collapsed heading sections under
  platform_editor_collapsible_headings by overriding CodeMirror display priority. Simplify collapse
  reconciliation by deriving section content from document positions instead of maintaining mutable
  content flags, and separate decoration creation from section traversal.

  Preserve collapsed heading state when unchanged content is rebuilt with a fresh schema instance
  under platform_renderer_collapsible_headings.

- Updated dependencies

## 139.1.0

### Minor Changes

- [`d3a7f9016da28`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d3a7f9016da28) -
  Add media render lifecycle callbacks for Remix-generated media behind
  cc-maui-add-mark-for-remix-generated-images.

### Patch Changes

- [`f07b2560158eb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f07b2560158eb) -
  Fix Expand top-margin shifts during streaming SSR hydration behind
  platform_renderer_expand_ssr_margin_fix.

## 139.0.0

### Major Changes

- [`8774ea3d3d0fb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8774ea3d3d0fb) -
  Cleanup experiment `platform_editor_renderer_defer_content`. This is a breaking change: the
  `content` prop is removed from `NodeMeta` and the `bodiedExtension`, `extensionFrame`,
  `layoutSection`, `multiBodiedExtension`, and `orderedList` props.

  To migrate, replace reads of `content` with `getContent?.()`. Consumers that construct node props
  and need to provide content should supply a `getContent` callback instead, for example
  `getContent: () => content`. The callback remains optional in the prop types. The
  serializer-provided getter serializes the node's subtree on first call and memoizes the result.
  `ExtensionParams.content` handed to extension handlers is unaffected.

### Patch Changes

- Updated dependencies

## 138.1.9

### Patch Changes

- Updated dependencies

## 138.1.8

### Patch Changes

- Updated dependencies

## 138.1.7

### Patch Changes

- [`d79d6327dfa5b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d79d6327dfa5b) -
  Clean up feature gate `platform_fix_nested_num_column_scaling`

## 138.1.6

### Patch Changes

- [`bbd1404101645`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bbd1404101645) -
  Clean up the `platform_editor_adf_validator_perf` experiment, keeping the enabled behaviour: the
  validator caches allowed content per node type, `renderDocument` compares `validationOverrides` by
  value and ProseMirror nodes with `Node.eq`, and `Renderer` passes a stable `validationOverrides`
  reference across re-renders.
- [`60a282ed26282`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/60a282ed26282) -
  Behind `platform_forge_inline_bodied_macro`, allow text adjacent to migrated inline-bodied macros
  to wrap naturally without applying native Forge nested-renderer styling.
- Updated dependencies

## 138.1.5

### Patch Changes

- [`9f200fd3beece`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9f200fd3beece) -
  Cleanup experiment `platform_editor_table_fit_to_content_patch_1`. Make extension containment
  styles permanent in editor tables and preserve renderer container styles outside tables.
- Updated dependencies

## 138.1.4

### Patch Changes

- Updated dependencies

## 138.1.3

### Patch Changes

- [`71689d3c584fe`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/71689d3c584fe) -
  Clean up the `platform_editor_table_q4_patch_7` experiment while retaining the permanently
  rolled-out rounded table corner behavior.
- Updated dependencies

## 138.1.2

### Patch Changes

- Updated dependencies

## 138.1.1

### Patch Changes

- Updated dependencies

## 138.1.0

### Minor Changes

- [`297ace14c7245`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/297ace14c7245) -
  Enable compatibility with React 19.2.0

### Patch Changes

- [`b94131fcee276`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b94131fcee276) -
  Removes the `platform_smartlink_xpc_url_wrapping` feature gate and makes cross-product URL
  wrapping for Smart Links permanent, on for all consumers.

  What this behavior does: when a resolved Smart Link points to a first-party Atlassian destination
  (e.g. a Jira issue, Confluence page), the URL used for navigation — via click, "Open link", or any
  other destination-URL usage — now has a short-lived interaction-session query parameter (`xpis`)
  appended automatically. This lets the destination product attribute the visit back to the product
  and surface the link was opened from, powering cross-product usage analytics. It has no effect on:
  - third-party (non-Atlassian) links,
  - links that are not yet resolved,
  - URLs that already contain the parameter.

  No API shape changes: this only affects the resolved value returned by existing Smart Link
  URL/navigation behavior (e.g. `Card`, `useSmartLinkDestinationUrl`, inline/block/embed card
  click-through, and datasource table link cells). No new props, exports, or configuration are
  introduced, and no action is required from consumers.

- Updated dependencies

## 138.0.2

### Patch Changes

- Updated dependencies

## 138.0.1

### Patch Changes

- [`8d65b130dff43`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8d65b130dff43) -
  Behind the `platform_renderer_on_complete_after_commit` experiment, `onComplete` is invoked from
  an effect after the rendered document is committed instead of synchronously during render. Calling
  it during render let consumers set state on other components mid-render, which React forbids and
  which could feed a render loop on pages that never reached commit. With the experiment off the
  callback fires exactly as before.
- Updated dependencies

## 138.0.0

### Patch Changes

- [`3422261e7a40e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3422261e7a40e) -
  Clean up experiment `platform_editor_smartlink_local_cache`.
- [`7c7646bee3e68`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7c7646bee3e68) -
  Clean up feature gate `platform_editor_table_height_analytics_event`
- Updated dependencies

## 137.4.6

### Patch Changes

- Updated dependencies

## 137.4.5

### Patch Changes

- [`e29faa16e0c66`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e29faa16e0c66) -
  Migrate selected editor experiment reads and tooling from tmp-editor-statsig to
  platform-feature-experiments, including static CSS, floating ToC, insert-menu AI, table overflow
  shadows, and collapsible headings.
- Updated dependencies

## 137.4.4

### Patch Changes

- Updated dependencies

## 137.4.3

### Patch Changes

- Updated dependencies

## 137.4.2

### Patch Changes

- Updated dependencies

## 137.4.1

### Patch Changes

- [`0927c3666c010`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0927c3666c010) -
  Upgrade `uuid` from `3.x` to `11.1.1` to remediate GHSA-w5hq-g745-h8pq / SNYK-JS-UUID-16133035.

  `uuid@11` removed the deep subpath exports (`uuid/v4`, `uuid/v1`, `uuid/v5`) and the default
  export, so all internal call sites were migrated to named imports:

  ```diff
  -import uuid from 'uuid/v4';
  +import { v4 as uuid } from 'uuid';

  -import uuid from 'uuid';
  +import { v4 as uuid } from 'uuid';
  ```

  With the exception of `@atlassian/integrations` (below), this is an internal implementation change
  only - no public API, export, or entrypoint changed. UUID generation behaviour is unchanged
  (`uuid@3`'s default export was already `v4`).

  `@atlassian/integrations` declares `uuid` as a peer dependency, so its declared range moved from
  `^3.1.0` to `^11.1.1`. That is a peer dependency declaration change, hence `minor` rather than
  `patch` for that package.

  The following `platform/packages/ai-mate` packages were also touched, but are all `private: true`
  and so are intentionally not listed in the frontmatter above:
  - `@atlassian/csm-assistance-service` - bumped its explicit `uuid` dependency from `npm:^9.0.0` to
    `npm:^11.1.1` (`9.0.1` is also within the advisory's affected range).
  - `@atlassian/csm-guidance-config` - example helper only, migrated to the named `uuid` import.
  - `@atlassian/csm-ui-components` - example helper only, migrated to the named `uuid` import.

- Updated dependencies

## 137.4.0

### Minor Changes

- [`be8a71519cbc2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/be8a71519cbc2) -
  Add support for seeding media card file state from SSR media node metadata, behind the
  `platform_media_ssr_data_seed` feature gate.

  `@atlaskit/media-client` gains a Relay-free `mapSsrMediaItemToFileState`. Malformed, partial, or
  non-array input yields `undefined` rather than throwing.

  `@atlaskit/media-card` accepts an optional `ssrMediaItem` prop. When `ssrFileState` is absent and
  the gate is on, the card converts `ssrMediaItem` to FileState via `mapSsrMediaItemToFileState` and
  seeds `useFileState`. `ssrFileState` still wins when both are provided (Relay / media-card-relay).

  `@atlaskit/renderer` extends `MediaSSR` with `ssrMediaItems` — the host's SSR media payload,
  passed through untouched. The renderer finds the matching item by id and forwards it as
  `ssrMediaItem` to Card. Hosts need no knowledge of `FileState` or of media internals. The field is
  optional and additive: hosts that do not supply it, and media ids without an entry, keep the
  current fetch behaviour.

  `@atlaskit/media-card-relay`'s `MediaCardRelay` / `MediaInlineCardRelay` now call the shared
  `mapSsrMediaItemToFileState` mapper directly (the Relay fragment data is structurally assignable
  to `SsrMediaItem`, so no cast or wrapper is needed). Its public API and behaviour are unchanged.

  `@atlaskit/media-file-preview` now forwards an SSR-seeded pre-signed `previewCdnUrl` to the new
  optional `MediaClient.getImageUrlSync(id, params, seededCdnUrl)` argument when
  `platform_media_ssr_data_seed` is enabled and CDN delivery is in use. `@atlaskit/media-client`
  preserves the signed CDN asset URL and inserts supported image parameters before the `wm-ari` /
  `wm-v` watermark anchor, avoiding query-string rebuilding or re-encoding that can invalidate
  CloudFront signatures. Path-based routing, isolated cloud, GCP, and callers without a seeded URL
  retain the existing URL-generation behaviour.

### Patch Changes

- Updated dependencies

## 137.3.0

### Minor Changes

- [`1f75590af7b4c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1f75590af7b4c) -
  Add `@atlaskit/renderer/default`, which includes the default synchronous node components, and
  `@atlaskit/renderer/nodes/default`, which exports those components as a node map. Editor is moving
  to synchronously load nodes in view mode and these entry points allow consumers to incrementally
  migrate. The legacy renderer and node entry points will be removed in December 2026.

  Before:

  ```ts
  import { ReactRenderer } from '@atlaskit/renderer';

  export function Page() {
  	return <ReactRenderer document={document} appearance="full-page" />;
  }
  ```

  After:

  ```ts
  import { Renderer } from '@atlaskit/renderer/default';

  export function Page() {
  	return <Renderer document={document} appearance="full-page" />;
  }
  ```

  Read more here:
  https://hello.atlassian.net/wiki/spaces/EDITOR/pages/7650942996/Moving+to+Synchronous+Rendering+in+Editor+Renderer

### Patch Changes

- Updated dependencies

## 137.2.8

### Patch Changes

- [`929a93a3d858c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/929a93a3d858c) -
  Fix nested renderer overflow in regular table cells behind the
  `platform_editor_table_fit_to_content_patch_2` experiment.
- Updated dependencies

## 137.2.7

### Patch Changes

- [`43740d342ffe7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/43740d342ffe7) -
  Clean up feature gate `platform_renderer_sample_high_volume_events`. This means the "started" and
  "rendered" analytics events will only be fired 10% of the time. This is designed to reduce running
  costs. If you need to hook into the rendered lifecycle then you should use the `onRendered` hook.
- [`a6c26b16402ca`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a6c26b16402ca) -
  Migrate nine dogfooding editor experiments from `@atlaskit/tmp-editor-statsig` to the Platform
  experiment API and move their tests to Platform experiment mocks.
- Updated dependencies

## 137.2.6

### Patch Changes

- Updated dependencies

## 137.2.5

### Patch Changes

- Updated dependencies

## 137.2.4

### Patch Changes

- [`38efae8b5d945`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/38efae8b5d945) -
  Scope MultiBodiedExtension active frame styles to the owning frames article to avoid showing
  nested inactive tab bodies.
- Updated dependencies

## 137.2.3

### Patch Changes

- [`9b0887c8cbac4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9b0887c8cbac4) -
  Clean up feature gate `platform_editor_fix_media_in_renderer`
- Updated dependencies

## 137.2.2

### Patch Changes

- Updated dependencies

## 137.2.1

### Patch Changes

- [`4db8fed8666c0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4db8fed8666c0) -
  Clean up experiment `platform_editor_close_expand_find` and permanently enable browser find in
  collapsed Expand content.
- [`5cacf96fc4102`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5cacf96fc4102) -
  A collapsed expand no longer wraps a body that is standing in for itself in `WidthProvider`, or
  renders the div that clears the following sibling's margin. Nothing in that body is laid out until
  the reader or browser find opens the expand, so neither is of any use yet, and `WidthProvider`
  costs two divs, a `ResizeObserver` and an `IntersectionObserver` for every expand on the page.

  Opening the expand puts both back. React cannot add a DOM ancestor without rebuilding what is
  under it, so the blocks that do render while collapsed are mounted a second time then: a nested
  expand, which comes back open through the set browser find records it in, and an extension holding
  stashed ADF, whose nested renderer is rebuilt.

  Behind the `platform_editor_defer_collapsed_expand_body` experiment, which controls whether a
  collapsed expand holds its body back at all.

- [`08bf773f7599a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/08bf773f7599a) -
  Migrate experiments to use the new platform experiment API. This major release removes the
  migrated experiment entries from `@atlaskit/tmp-editor-statsig`'s `editorExperimentsConfig` and
  test overrides. Consumers must replace legacy `expVal`/`expValEquals` calls with
  `@atlaskit/platform-feature-experiments` APIs, using `isExperimentEnabled` for boolean `isEnabled`
  experiments and `expVal` for parameterized experiments; use `mockExpEnabled`/`mockExpDisabled` in
  tests.
- Updated dependencies

## 137.2.0

### Minor Changes

- [`bd2c5b0112185`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bd2c5b0112185) -
  Remove stale API report artifacts from published Platform packages.

### Patch Changes

- Updated dependencies

## 137.1.11

### Patch Changes

- Updated dependencies

## 137.1.10

### Patch Changes

- [`2e56a5fbd0f35`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2e56a5fbd0f35) -
  Clean up feature gate `platform-ssr-table-resize`
- Updated dependencies

## 137.1.9

### Patch Changes

- [`c967639892512`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c967639892512) -
  Cleanup experiment `platform_editor_table_q4_patch_5` and permanently restrict sticky table
  headers to the first header row.
- [`5b8bba86d7b3d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5b8bba86d7b3d) -
  A table in the body of a collapsed expand no longer renders in full just because a nested expand
  sits in one of its rows. It shows the text of its rows instead, keeping only the rows that hold a
  nested expand — those still need an element of their own for browser find to reveal. Opening the
  expand renders the table, and a nested expand that find had opened stays open through it.

  Behind the `platform_editor_defer_collapsed_expand_body` experiment, which controls whether a
  collapsed expand holds its body back at all. The find-in-page behaviour described here also needs
  `platform_editor_close_expand_find`, which is what applies `hidden="until-found"` to the collapsed
  body.

- Updated dependencies

## 137.1.8

### Patch Changes

- Updated dependencies

## 137.1.7

### Patch Changes

- [`2a540b54c3b3d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2a540b54c3b3d) -
  Two fixes to the lazy loading of collapsed expand bodies, now behind the
  `platform_editor_defer_collapsed_expand_body` experiment rather than the
  `hot-121622_lazy_load_expand_content` feature gate.

  The body is now only held back where `hidden="until-found"` can reveal it again. Without it
  nothing can reveal the text standing in for the body, so browser find cannot reach the content and
  the body was missing for no gain — those browsers render the body as normal.

  `display: block` is now set on the collapsed wrapper alongside the attribute. Products ship a CSS
  reset with `[hidden] { display: none }`, and as an author rule it beats the UA stylesheet's
  `content-visibility` for `[hidden="until-found"]`, taking the content out of the page where
  browser find cannot reach it at all.

  `user-select: none` is no longer set on the collapsed wrapper while browser find is enabled.
  WebKit scrolls to a find-in-page match by selecting it, so unselectable text was matched but never
  revealed: Safari reported a hit, the attribute stayed in place, and the expand never opened.
  Chrome does not need a selection, which hid the problem. Nothing is lost by leaving it off,
  because `content-visibility: hidden` already makes a skipped subtree unselectable.

  A collapsed expand no longer replaces its whole body with text. Instead each block of the body
  shows its own text, and blocks holding something that can be opened on its own — a nested expand,
  or an extension whose stashed ADF a nested renderer mounts expands from — are rendered as they
  are. So a nested expand keeps a real element while its parent is collapsed, which is what lets
  browser find reveal it directly: one match now opens every expand on the path to it and none
  beside it, where before it opened only the outermost one and left the reader searching again at
  each level. Because blocks decide for themselves rather than being swapped out, opening an expand
  no longer rebuilds everything inside it.

- Updated dependencies

## 137.1.6

### Patch Changes

- Updated dependencies

## 137.1.5

### Patch Changes

- [`6f34a5002d9ed`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6f34a5002d9ed) -
  [ux] Fix nested multi-bodied extensions so a parent active tab does not force a nested extension's
  first frame to render behind the `platform_editor_nested_mbe_frames` feature gate.
- Updated dependencies

## 137.1.4

### Patch Changes

- [`53ad40b08a887`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/53ad40b08a887) -
  Clean up platform_editor_video_caption_commit
- [`ad40c91e7c746`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ad40c91e7c746) -
  Rework lazy loading of Expand body content behind the `hot-121622_lazy_load_expand_content`
  feature gate, fixing an SSR hydration failure. Bodies were previously wrapped in `Suspense` +
  `React.lazy`, which `renderToString` cannot resolve — it emitted an errored Suspense boundary and
  hydration failed with "The server did not finish this Suspense boundary". That wrapper provided no
  code splitting and has been removed.

  A collapsed expand now renders a plain-text mirror of its body, and mounts the real children on
  expand or on the browser's `beforematch` event. `Expand` takes the expand's ProseMirror `node` and
  derives that mirror itself, replacing the `loadBodyContent` and `searchText` props. Deriving it in
  the component means a nested expand — which is not mounted until its ancestor opens — never builds
  a mirror on initial load, and the result is cached per node.

  The mirror also now covers text the previous `node.textContent` call could not see: leaf nodes
  that carry their text in attrs (mentions, emoji, status), text separated across block boundaries,
  and ADF stashed in a coerced extension's `parameters.nestedContent` — which is how Confluence
  stores nesting the schema cannot represent, and which renders on the page via a nested renderer.

  Once an expand has been opened its children stay mounted, including after it is collapsed again
  (PGXT-9021). Remounting them would re-run every macro and Forge data fetch inside the body on each
  reopen; the saving this gate exists for is at initial load, where the body has never been opened.

- Updated dependencies

## 137.1.3

### Patch Changes

- [`28054f27e1549`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/28054f27e1549) -
  Support inline-bodied Forge macros in view mode, behind `platform_forge_inline_bodied_macro`.

  A macro with a rich body must declare `layout: bodied`, and `layout` is a single enum, so it
  cannot also express "inline". Such a macro now declares display intent separately with
  `outputType: inline`. The stored node remains a block `bodiedExtension` — only its presentation
  changes, and only in view mode; the editor still shows a block.

  `@atlassian/forge-ui-types`: adds `properties.outputType?: 'inline' | 'block'`.

  `@atlassian/xen-editor-provider`: when a macro declares `layout: bodied` + `outputType: inline`,
  the output type is seeded into `guestParams` at insert so the renderer's inline treatment applies
  from the first render with no config edit, and it is re-applied as a default when a config panel
  saves (config saves replace `guestParams` wholesale). The Forge app container is laid out inline
  for these macros in view mode, Custom UI excluded.

  `@atlaskit/renderer`: native Forge inline extensions are marked with `data-forge-inline` and their
  nested body renderer's top-level paragraphs are collapsed inline, so the app's own block spacing
  does not push the surrounding sentence away. Nested inline-bodied Forge macros are left as blocks,
  because the pass that marks the sibling textblocks around an inline extension only resolves
  positions correctly at the top level.

  With the gate disabled every code path above evaluates to today's behaviour.

- Updated dependencies

## 137.1.2

### Patch Changes

- [`fa8c160c2b9ec`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fa8c160c2b9ec) -
  Changes to support Atlaspack Incremental bundling
- Updated dependencies

## 137.1.1

### Patch Changes

- Updated dependencies

## 137.1.0

### Minor Changes

- [`6b67bdd5e6a75`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6b67bdd5e6a75) -
  Node components now receive a `getContent()` prop, which supersedes `content` and will replace it.
  `content` is a recursive `Fragment.toJSON()` of the node's subtree, attached to every node and
  serialized on every render whether or not anything reads it — so the document was re-serialized
  once per ancestor node, and a table paid it again for every row and every cell. `getContent()`
  returns the same data, computed on first call and memoized, and is present whether or not the
  experiment below is enabled.

  Behind experiment `platform_editor_renderer_defer_content`, `content` is no longer provided on any
  node that has children (a childless node keeps the `null` both arms produce). Custom
  `nodeComponents` that read `content` should read `content ?? getContent?.()`, which covers both
  arms without serializing twice while the experiment is off; `content` is removed outright when the
  experiment ships. Extension handlers are unaffected — `ExtensionParams.content` is still
  populated, now from a single `getContent()` call rather than one serialization per ancestor.

## 137.0.0

### Patch Changes

- Updated dependencies

## 136.2.7

### Patch Changes

- Updated dependencies

## 136.2.6

### Patch Changes

- [`656801b9e097c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/656801b9e097c) -
  VOLTC-331 - Migrate updated package usage in platform/editor: rewrite barrel imports of
  voltCompliant provider packages to deep/subpath imports (consumer-side debarrel). No public API
  changes.
- Updated dependencies

## 136.2.5

### Patch Changes

- [`4067622b56b33`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4067622b56b33) -
  Clean up experiment `platform_editor_flex_based_centering`
- Updated dependencies

## 136.2.4

### Patch Changes

- [`b6733d7c1b79e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b6733d7c1b79e) -
  [ux] Updated styles for collapsible headings to ensure any element with height set via inline
  style is not taking space when heading is collapsed.
- Updated dependencies

## 136.2.3

### Patch Changes

- [`9e4a665de419a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9e4a665de419a) -
  Clean up of expriment flag `platform_editor_preview_panel_linking_exp_conf` and
  `platform_editor_preview_panel_linking_exp_jira`.
- Updated dependencies

## 136.2.2

### Patch Changes

- [`e2be8a7b1a21b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e2be8a7b1a21b) -
  Under experiment `platform_editor_adf_validator_perf`, `validationOverrides` (including the
  `allowTableInPanel` override) is built in a single `useMemo` instead of a fresh object literal per
  render. The unstable reference made `renderDocument`'s validation memo miss, re-validating an
  unchanged document on every render. Added a test asserting the reference stays stable across
  re-renders.

  `RendererFunctionalComponent` now takes an `allowNestedTables` boolean in place of the
  `validationOverrides` object prop, and derives the overrides itself.

- Updated dependencies

## 136.2.1

### Patch Changes

- [`de41cde76539d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/de41cde76539d) -
  [ux] EDITOR-8647 fix sticky header mask for rounded table in panel

## 136.2.0

### Minor Changes

- [`67cb56528e699`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/67cb56528e699) -
  Add emojiProviderLookupOrder as an optional override for the shortName-only emoji lookup priority
- [`d82e6f76528ab`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d82e6f76528ab) -
  Add direct subpath package exports as part of the linking-platform, search, media, and
  design-system barrel-removal (de-barrel) migration.

  These packages now expose their individual modules via explicit `package.json` `exports` subpaths
  so that consumers can import directly from the leaf module (e.g. `@atlaskit/pkg/thing`) instead of
  the package barrel/index. This adds new public entry points without changing or removing any
  existing exports, so it is a backwards-compatible additive change.

  No runtime behaviour changes; this is an API-surface (entry-point) addition to support
  tree-shaking and to unblock removal of the barrel index files.

### Patch Changes

- Updated dependencies

## 136.1.7

### Patch Changes

- Updated dependencies

## 136.1.6

### Patch Changes

- Updated dependencies

## 136.1.5

### Patch Changes

- Updated dependencies

## 136.1.4

### Patch Changes

- Updated dependencies

## 136.1.3

### Patch Changes

- [`07c45974a615f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/07c45974a615f) -
  Reduce ADF validation cost on large documents, behind the new `platform_editor_adf_validator_perf`
  experiment. The validator resolves the `platform_editor_fix_adf-validator_mutation_bug` gate once
  per validator instead of once per node and per mark, and caches allowed-content lookups per node
  type. The renderer compares `validationOverrides` by value so its validation memo stops missing on
  every render, and compares ProseMirror documents with `Node.eq` rather than stringifying both. Its
  memo comparator now runs the cheap checks before the document comparison. Behaviour is unchanged
  in both cohorts.
- Updated dependencies

## 136.1.2

### Patch Changes

- Updated dependencies

## 136.1.1

### Patch Changes

- [`1eb42bae392d7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1eb42bae392d7) -
  Clean up experiment `platform_editor_remove_bidi_char_warning`. Bidirectional character warnings
  are no longer rendered in code blocks: `codeBidiWarningPlugin` is no longer registered by any
  preset, and the renderer passes `hasBidiWarnings={false}` to `@atlaskit/code` code blocks. Bidi
  warnings on inline `code` marks are unaffected.

  `codeBidiWarning` has been removed from the plugin lists and plugin options of the Confluence
  full-page, Confluence markdown, and Company Hub presets, so consumers no longer need to pass
  `pluginOptions.codeBidiWarning` or `enabledOptionalPlugins.codeBidiWarning`.

  `@atlaskit/editor-plugin-code-bidi-warning` is retained but now has no consumers; it is scheduled
  for removal in a follow-up.

- Updated dependencies

## 136.1.0

### Minor Changes

- [`94ab527fc5fbf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/94ab527fc5fbf) -
  Remove lazy-loaded nodes from the renderer. All nodes are now imported synchronously and will not
  be affected by preloading if your app uses it.

## 136.0.7

### Patch Changes

- Updated dependencies

## 136.0.6

### Patch Changes

- [`da678c24b2eb7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/da678c24b2eb7) -
  `validateADFEntity` takes an optional trailing `adfStage`, and full-ADF strictness is opt-in: only
  a caller that names `final` is validated against full ADF, while omitting the argument keeps
  stage-0 specs acceptable. Every existing caller behaves exactly as it did before.

  Strictness is opt-in rather than derived from a default because a document holding a stage-0-only
  construct, such as a `layoutSection` with a single column, otherwise has that content wrapped as
  unsupported. Editors carry such constructs by design, since the editor's own schema enables them,
  and renderers meet them in stored documents as well as in partially streamed ones. The legacy
  `getValidDocument` path never enforced these cardinality rules, so deriving strictness
  automatically would have made the two validation paths disagree on the same document.

  `renderDocument`'s `adfStage` argument is consequently optional and no longer defaults to `final`
  before reaching validation. It forwards whatever the caller supplied, and the legacy branch keeps
  its own `final` default because it reads the value as a schema selector rather than as a
  strictness request.

  All of this is a no-op while `platform_editor_adf_validator_stage0` is off, and with the flag on
  it changes nothing for callers that do not name a stage.

- Updated dependencies

## 136.0.5

### Patch Changes

- [`76e9f6152bf16`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/76e9f6152bf16) -
  Enable launched synced block integrations and remove obsolete experiment scaffolding.

  BREAKING: `@atlaskit/tmp-editor-statsig` no longer defines the `platform_synced_block` editor
  experiment. Consumers that use `editorExperiment('platform_synced_block', ...)` to conditionally
  enable synced-block integrations will no longer be able to look up that experiment; synced-block
  integrations are now enabled by default. Remove each lookup and its conditional branch:

  ```ts
  // Before
  if (editorExperiment('platform_synced_block', true)) {
  	enableSyncedBlocks();
  }

  // After
  enableSyncedBlocks();
  ```

- Updated dependencies

## 136.0.4

### Patch Changes

- Updated dependencies

## 136.0.3

### Patch Changes

- Updated dependencies

## 136.0.2

### Patch Changes

- Updated dependencies

## 136.0.1

### Patch Changes

- Updated dependencies

## 136.0.0

### Patch Changes

- Updated dependencies

## 135.1.0

### Minor Changes

- [`13e86ff9f1588`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/13e86ff9f1588) -
  [ux] Display avatars for mention nodes.

### Patch Changes

- Updated dependencies

## 135.0.11

### Patch Changes

- [`2f8a5739a1726`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2f8a5739a1726) -
  Clean up feature gate `platform_editor_table_nested_renderer_fix`
- Updated dependencies

## 135.0.10

### Patch Changes

- Updated dependencies

## 135.0.9

### Patch Changes

- [`b52df281b2214`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b52df281b2214) -
  Clean up feature gate `platform_editor_table_renderer_fix_2`
- Updated dependencies

## 135.0.8

### Patch Changes

- [`2a425de8b292b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2a425de8b292b) -
  EDITOR-8504 Fix nested info panel icon colour

## 135.0.7

### Patch Changes

- [`7eef7404cacac`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7eef7404cacac) -
  Clean up feature gate `platform_editor_table_q4_patch_1`
- Updated dependencies

## 135.0.6

### Patch Changes

- Updated dependencies

## 135.0.5

### Patch Changes

- [`5021c76db606a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5021c76db606a) -
  Clean up feature gate `jfp-magma-ssr-iv-editor-codeblock`
- Updated dependencies

## 135.0.4

### Patch Changes

- Updated dependencies

## 135.0.3

### Patch Changes

- Updated dependencies

## 135.0.2

### Patch Changes

- Updated dependencies

## 135.0.1

### Patch Changes

- Updated dependencies

## 135.0.0

### Patch Changes

- [`1db4a5f3ed39f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1db4a5f3ed39f) -
  Add analytics for collapsible heading toggles
- Updated dependencies

## 134.0.9

### Patch Changes

- Updated dependencies

## 134.0.8

### Patch Changes

- Updated dependencies

## 134.0.7

### Patch Changes

- [`b0682afb9fdf1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b0682afb9fdf1) -
  Add lime, orange and magenta colours to the table cell background colour palette.
- [`2b6d25f854593`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2b6d25f854593) -
  Remove legacy ReactDOM.render/hydrate/unmountComponentAtNode usage from non-production code
  (tests, demo entries, VR fixtures) as part of the React 19 migration
- Updated dependencies

## 134.0.6

### Patch Changes

- [`1f436e4732b98`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1f436e4732b98) -
  Clean up the shipped smart link drag-and-drop feature gate and make the drag-and-drop path
  permanent.
- Updated dependencies

## 134.0.5

### Patch Changes

- Updated dependencies

## 134.0.4

### Patch Changes

- [`620801a55eefe`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/620801a55eefe) -
  Prevent extensions inside fit-to-content tables from collapsing their intrinsic width in the
  editor and renderer
- Updated dependencies

## 134.0.3

### Patch Changes

- [`72f7cec91a1d4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/72f7cec91a1d4) -
  Remove the `platform_editor_block_menu_v2_patch_4` feature flag. Block menu local-id lookups now
  always scope the query to the provided container.
- Updated dependencies

## 134.0.2

### Patch Changes

- [`7a8d5e478d5d1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7a8d5e478d5d1) -
  Clean up feature gate `platform_editor_table_fixed_column_width_prop`
- Updated dependencies

## 134.0.1

### Patch Changes

- [`ae5ca1873aef4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ae5ca1873aef4) -
  Clean up feature gate `platform_editor_nested_dnd_styles_changes`
- Updated dependencies

## 134.0.0

### Patch Changes

- [`2681224a00763`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2681224a00763) -
  Allow rounded table cell descendants elements to not clip within cell when
  platform_editor_table_q4_loveability and platform_editor_table_q4_patch_7 are enabled.
- Updated dependencies

## 133.17.9

### Patch Changes

- Updated dependencies

## 133.17.8

### Patch Changes

- Updated dependencies

## 133.17.7

### Patch Changes

- Updated dependencies

## 133.17.6

### Patch Changes

- [`7cecf41634d18`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7cecf41634d18) -
  Revert the lime, orange, and magenta table cell background color options.
- Updated dependencies

## 133.17.5

### Patch Changes

- [`109c3998554f2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/109c3998554f2) -
  Add SSR-safe, experiment-gated CSS overflow shadows for editor tables and keep renderer shadows
  within table bounds when sticky scrollbars are present.
- Updated dependencies

## 133.17.4

### Patch Changes

- [`3b0816741523c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3b0816741523c) -
  Add lime, orange, and magenta colors to table cell background color palette
- Updated dependencies

## 133.17.3

### Patch Changes

- Updated dependencies

## 133.17.2

### Patch Changes

- [`90510b2e6e5af`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/90510b2e6e5af) -
  Prevent nested renderer tables from incorrectly using content-width mode
- Updated dependencies

## 133.17.1

### Patch Changes

- [`dbd6aad00148d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dbd6aad00148d) -
  Animate collapsible heading toggle icons
- Updated dependencies

## 133.17.0

### Minor Changes

- [`7d37c14edffa7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7d37c14edffa7) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

### Patch Changes

- Updated dependencies

## 133.16.7

### Patch Changes

- [`9291603af8830`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9291603af8830) -
  Upgrade types to be compatible with React 19.

  This was done with the official React codemod: https://github.com/eps1lon/types-react-codemod/

- Updated dependencies

## 133.16.6

### Patch Changes

- [`b91c14d4dbad7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b91c14d4dbad7) -
  Editor; Ensure only the first table row can become a sticky header when the rounded table patch is
  enabled

  Renderer; Patch table body elements to have rounded corners when overridden by consumers

- Updated dependencies

## 133.16.5

### Patch Changes

- [`2e067bdb34b2d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2e067bdb34b2d) -
  Fix a non-resized table inside an Excerpt macro shrinking to only its first columns when rendered
  on a wide or full-width page. Inside a nested renderer (a macro body) a non-resized table's width
  is a default layout cap (e.g. 760px/1800px, or a container-query length) taken from the outer
  renderer's width context, which does not match the macro's own box. Promoting that value to inline
  `!important` made the table ignore the available space and collapse. Under
  `platform_nested_table_style_override_2` the renderer now re-asserts the parent stylesheet's
  intent (`width: 100%`) for these non-resized tables. Explicitly resized tables (with a saved
  width) are excluded and keep their author-chosen width, preserving the PGXT-10226 Include Page
  fix; tables nested inside table cells (PGXT-10294) also remain untouched.

## 133.16.4

### Patch Changes

- Updated dependencies

## 133.16.3

### Patch Changes

- Updated dependencies

## 133.16.2

### Patch Changes

- [`8e4275326153d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8e4275326153d) -
  [ux] Fixes an issue where heading couldn't collapse when sync blocks is partially visible.
- Updated dependencies

## 133.16.1

### Patch Changes

- [`d7a60d4dc93f0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d7a60d4dc93f0) -
  Fix embed cards collapsing to 0 height in host renderers (e.g. Jira issue view). When an embed
  uses the aspect-ratio (padding-bottom) sizing and the resolved pixel width is 0/NaN - which
  happens when `lineLength`/`editorWidth` is unavailable in the host render context - the ratio
  becomes `NaN`, producing an invalid `calc(NaN% + 32px)` that the browser drops, collapsing the
  embed. `MediaSingle` now falls back to the embed's absolute height in that case. Guarded by
  `platform_editor_embed_height_only_fallback`.
- Updated dependencies

## 133.16.0

### Minor Changes

- [`5228612e884f4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5228612e884f4) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

### Patch Changes

- Updated dependencies

## 133.15.0

### Minor Changes

- [`d6d4b831bab67`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d6d4b831bab67) -
  [ux] Implements collapsible headings feature for the full-page renderer.

### Patch Changes

- Updated dependencies

## 133.14.2

### Patch Changes

- [`22bc749d89dc9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/22bc749d89dc9) -
  Clean up platform_change_emoji_button_label FG and avoid unsupported ARIA attributes on editor
  emoji nodes Stabilize renderer integration tests for smart cards, heading anchors, and table
  triple-click selection
- Updated dependencies

## 133.14.1

### Patch Changes

- Updated dependencies

## 133.14.0

### Minor Changes

- [`4537addf8cc7a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4537addf8cc7a) -
  Add an `onRendered` callback to the Renderer that fires on every render pass (after paint),
  exposing render info (duration, distortedDuration, node counts, ttfb). Unlike the
  `renderer rendered` analytics event — which may be sampled via the
  `platform_renderer_sample_high_volume_events` feature gate and therefore only fires for a fraction
  of renders — this callback always fires, so it can be used as a reliable render-complete signal
  (for example, releasing a UFO load hold).

### Patch Changes

- Updated dependencies

## 133.13.0

### Minor Changes

- [`30f196e640e18`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/30f196e640e18) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

### Patch Changes

- Updated dependencies

## 133.12.0

### Minor Changes

- [`7da4b354a3633`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7da4b354a3633) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

### Patch Changes

- [`583ad668c2961`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/583ad668c2961) -
  Expose the IFrame test utility entry point for renderer tests
- Updated dependencies

## 133.11.7

### Patch Changes

- Updated dependencies

## 133.11.6

### Patch Changes

- Updated dependencies

## 133.11.5

### Patch Changes

- Updated dependencies

## 133.11.4

### Patch Changes

- Updated dependencies

## 133.11.3

### Patch Changes

- [`9e5089f1618b3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9e5089f1618b3) -
  Add an option for products to hide extension fallback content while a provider is pending
- Updated dependencies

## 133.11.2

### Patch Changes

- Updated dependencies

## 133.11.1

### Patch Changes

- [`ba8c317b7b604`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ba8c317b7b604) -
  Add breakout mark width and root-only panel/rule typing
- Updated dependencies

## 133.11.0

### Minor Changes

- [`d3536d2e15575`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d3536d2e15575) -
  Fix inline comment anchoring to wrong text when a new selection is made while a draft is active.
  Clears stale hover/selection draft position before promoting new selection, and adds missing deps
  to useCallback arrays.

### Patch Changes

- Updated dependencies

## 133.10.6

### Patch Changes

- Updated dependencies

## 133.10.5

### Patch Changes

- [`a3bbfab896310`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a3bbfab896310) -
  Replace feature gate `confluence_frontend_native_tabs_extension` with experiment
  `confluence_native_tabs_experiment` using `expValEquals` from
  `@atlaskit/tmp-editor-statsig/exp-val-equals`. Usage:
  `expValEquals('confluence_native_tabs_experiment', 'isEnabled', true)`.
- Updated dependencies

## 133.10.4

### Patch Changes

- Updated dependencies

## 133.10.3

### Patch Changes

- Updated dependencies

## 133.10.2

### Patch Changes

- [`b77b9337a5323`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b77b9337a5323) -
  Clean up platform_editor_typography_ugc in renderer and update affected VR baselines.
- Updated dependencies

## 133.10.1

### Patch Changes

- Updated dependencies

## 133.10.0

### Minor Changes

- [`a3cf50efa20a6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a3cf50efa20a6) -
  Added 10% sampling rate to started and rendered events to reduce gasv3 costs

### Patch Changes

- [`70c2fc6f4a1b0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/70c2fc6f4a1b0) -
  Fix some complex nested table scenarios
- Updated dependencies

## 133.9.1

### Patch Changes

- Updated dependencies

## 133.9.0

### Minor Changes

- [`2f56c78f969b8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2f56c78f969b8) -
  Update i18n NPM package versions for teamwork-graph (Group 16)

### Patch Changes

- Updated dependencies

## 133.8.4

### Patch Changes

- [`f6f7aba52cfe3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f6f7aba52cfe3) -
  Register `confluence_comment_nudgebar_improvement` experiment and skip selection debounce during
  nudge button clicks to ensure first-click comment draft creation works correctly.
- Updated dependencies

## 133.8.3

### Patch Changes

- Updated dependencies

## 133.8.2

### Patch Changes

- [`c2986ab2c7a01`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c2986ab2c7a01) -
  Cleans up prefer static regex violations and enables e18e rule
- Updated dependencies

## 133.8.1

### Patch Changes

- [`df00c17a7cb79`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/df00c17a7cb79) -
  Improve nested table sizing inside fit-to-content tables and snapshot the rendered table layout
  during auto-conversion so the persisted parent table width matches the page-load view.
- Updated dependencies

## 133.8.0

### Minor Changes

- [`663afd59ab193`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/663afd59ab193) -
  Agent mentions in Rovo chat history now open the agent profile card on click (behind the
  rovo_chat_agent_selection gate). The renderer and editor-common Mention now thread the mention
  userType so an 'APP' (agent) mention renders an AgentProfileCardTrigger; AgentProfileCardTrigger
  now honors a passed trigger prop.

### Patch Changes

- Updated dependencies

## 133.7.10

### Patch Changes

- Updated dependencies

## 133.7.9

### Patch Changes

- [`155028f4665ee`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/155028f4665ee) -
  Clean up the `ally_30945_accessibility_outline_fix` feature gate.

## 133.7.8

### Patch Changes

- [`a72d5084ae782`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a72d5084ae782) -
  Add a rendered analytics event for remix generated images
- Updated dependencies

## 133.7.7

### Patch Changes

- Updated dependencies

## 133.7.6

### Patch Changes

- [`46ee61dd53e91`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/46ee61dd53e91) -
  Remove stale experiment confluence_compact_text_format (FFCLEANUP-85812): inline final values
  (flag enabled), simplify conditions, remove experiment config entries.
- Updated dependencies

## 133.7.5

### Patch Changes

- [`d4cb3caca585e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d4cb3caca585e) -
  De-enroll these packages from `isReactCompilerActivePlatform` to fix React Compiler runtime
  failures behind the `confluence_enable_react-compiler-runtime-platform` experiment (HOT-303951):
  the comment-add page freeze (renderer and its smart-card dependency) and smart answers / SAIN
  crashes (search-page).
- Updated dependencies

## 133.7.4

### Patch Changes

- Updated dependencies

## 133.7.3

### Patch Changes

- [`d4d3ad611bb7b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d4d3ad611bb7b) -
  Add multi-bodied extension action analytics for active child changes and parameter updates.
- Updated dependencies

## 133.7.2

### Patch Changes

- [`2df690b75a773`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2df690b75a773) -
  Cleanup experiment `confluence_toc_nav_a11y`. Renderer headings now always set `tabIndex={-1}` for
  table-of-contents keyboard focus accessibility, and the experiment definition has been removed
  from the editor statsig config.
- Updated dependencies

## 133.7.1

### Patch Changes

- [`5b844f57bfad8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5b844f57bfad8) -
  [ED-7731] Preserve the editor selection when inserting, deleting, or resizing layout columns with
  the cursor inside a column, instead of moving it out of the layout. Gated behind
  platform_editor_layout_column_menu_kill_switch_1.

## 133.7.0

### Minor Changes

- [`cd097a2111788`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cd097a2111788) -
  Republish packages depending on `@atlaskit/react-compiler-gating` so their published dependency
  reference is updated to the renamed `@atlaskit/react-compiler-gating` scope.

  The earlier rename of `@atlassian/react-compiler-gating` to `@atlaskit/react-compiler-gating` only
  bumped the renamed package itself, so dependent packages were never republished and their
  published versions still referenced the old `@atlassian/react-compiler-gating` name, which is not
  available in the public npm registry. This minor bump republishes all affected packages with the
  corrected dependency.

### Patch Changes

- Updated dependencies

## 133.6.1

### Patch Changes

- [`6563ceb049527`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6563ceb049527) -
  Add selected-state styling for unicode emoji in the editor.
- Updated dependencies

## 133.6.0

### Minor Changes

- [`6d48bbf99477b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6d48bbf99477b) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

### Patch Changes

- Updated dependencies

## 133.5.8

### Patch Changes

- Updated dependencies

## 133.5.7

### Patch Changes

- [`66d869b3fdc74`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/66d869b3fdc74) -
  [ux] Style changes to fix tables with rounded corners.
- Updated dependencies

## 133.5.6

### Patch Changes

- Updated dependencies

## 133.5.5

### Patch Changes

- Updated dependencies

## 133.5.4

### Patch Changes

- [`78424bc9d614f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/78424bc9d614f) -
  Improve rounded table selected-node and Remix block highlight styling behind a feature gate

## 133.5.3

### Patch Changes

- [`29f99c0627c46`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/29f99c0627c46) -
  Show text highlight on hyperlinks behind platform_editor_lovability_text_bg_color
- Updated dependencies

## 133.5.2

### Patch Changes

- Updated dependencies

## 133.5.1

### Patch Changes

- [`1c816e537f4d0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1c816e537f4d0) -
  [NO-ISSUE] remove platform-component-visual-refresh from status node
- [`ee28cf33718b0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ee28cf33718b0) -
  Add @atlaskit/react-compiler-gating as a runtime dependency to enable React Compiler platform
  gating.
- Updated dependencies

## 133.5.0

### Minor Changes

- [`404be770a2ccf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/404be770a2ccf) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

### Patch Changes

- Updated dependencies

## 133.4.4

### Patch Changes

- [`29e91091708d1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/29e91091708d1) -
  Add headingIdPrefix and custom heading-link copy support for nested renderers to namespace
  generated heading IDs and copy canonical page links.
- Updated dependencies

## 133.4.3

### Patch Changes

- [`db98e2e76d7f9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/db98e2e76d7f9) -
  Improve code block download filename suggestion. Filenames are now derived from comment lines
  (e.g. `# cats.py`), fence marker filenames (e.g. ` ```python cats.py `), or fall back to
  `rovo-snippet.<ext>`.

## 133.4.2

### Patch Changes

- [`fae3b71e868dd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fae3b71e868dd) -
  Add data-top-level attribute to top-level extension and multiBodiedExtension renderer nodes.
- Updated dependencies

## 133.4.1

### Patch Changes

- [`deb7c88f3baed`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/deb7c88f3baed) -
  Update unicode emoji sizing so renderer typography can control text emoji scale.
- Updated dependencies

## 133.4.0

### Minor Changes

- [`19773530cd51c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/19773530cd51c) -
  Add fallbackMediaNameFetcher support to MediaCard (FileCard) and MediaViewer (header display),
  gated behind the platform_editor_media_name_fallback_viewer_card experiment

### Patch Changes

- Updated dependencies

## 133.3.2

### Patch Changes

- Updated dependencies

## 133.3.1

### Patch Changes

- [`7af62a3047331`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7af62a3047331) -
  Make closed Expand macro content searchable by browser find (Ctrl+F) via
  platform_editor_close_expand_find experiment
- Updated dependencies

## 133.3.0

### Minor Changes

- [`5bf738fb98422`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5bf738fb98422) -
  Update i18n NPM package versions for editor,editor-extensions,activity-platform,media,elements
  (Group 3)

### Patch Changes

- [`b9d4a2139fad1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b9d4a2139fad1) -
  Clean up experiment `platform_editor_renderer_error_boundary_stable_key`
- [`186a5bca426ff`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/186a5bca426ff) -
  Clean up experiment `platform_editor_emojis_in_renderer_smart_links`
- [`1cc2ead27e17b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1cc2ead27e17b) -
  Clean up feature gate `platform_editor_render_inline_extension_analytics`
- Updated dependencies

## 133.2.1

### Patch Changes

- Updated dependencies

## 133.2.0

### Minor Changes

- [`1abdd6ae1f4aa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1abdd6ae1f4aa) -
  Add renderUnicodeEmojiAsImage prop to render unicode emojis as images via OffscreenCanvas, with
  override to text as alternative

### Patch Changes

- Updated dependencies

## 133.1.0

### Minor Changes

- [`19869b1832800`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/19869b1832800) -
  Add download button to code block toolbar in Rovo Chat. When enabled via the
  rovo_chat_code_block_download feature gate, users can download code snippets (HTML, Python,
  Markdown, etc.) directly as a file with the correct extension (e.g. rovo-snippet.html,
  rovo-snippet.py). Adds allowDownloadCodeBlock prop to ReactRenderer (opt-in, defaults to false).

### Patch Changes

- Updated dependencies

## 133.0.0

### Major Changes

- [`f2dc9097319f0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f2dc9097319f0) - ###
  Dropped support for _legacy_ Typescript 4 types. **Typescript 5 is now the new minimum**.

  Removes the `typesVersions` property and `dist/types-ts4.5` directory from the dist.

  Types are now exclusively via the `"types": "dist/types/index.d.ts"` property.

  ```diff
  - "typesVersions": {
  -    ">=4.5 <4.9": {
  -        "*": [
  -            "dist/types-ts4.5/*",
  -            "dist/types-ts4.5/index.d.ts"
  -        ]
  -    }
  - },
  ```

### Minor Changes

- [`458ee17c2c8ee`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/458ee17c2c8ee) -
  Register layout column vertical alignment rendering experiment and gate renderer layout column
  vertical alignment styles behind it

### Patch Changes

- [`eb0de97776ce5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/eb0de97776ce5) -
  cleanup to prefer static regex as part of ees019
- Updated dependencies

## 132.7.0

### Minor Changes

- [`a80e758660883`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a80e758660883) -
  add remixSource attribute to mediaCardRender events behind
  cc-maui-add-mark-for-remix-generated-images FF

## 132.6.1

### Patch Changes

- [`0f79b5238fada`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0f79b5238fada) -
  Cleaned up stale feature gate \_editor_a11y_aria_label_removal_popup (FFCLEANUP-90178). Removed
  gate checks and always use the enabled path: nullish coalescing for popup ariaLabel, localized
  labels for color picker and status picker popups. Replaced obsolete `[aria-label="Popup"]`
  selectors with `[data-testid="popup-wrapper"]` in dependent tests and page-models. Guarded the
  search-common ESLint test helper so it loads correctly outside Jest.
- Updated dependencies

## 132.6.0

### Minor Changes

- [`f0ba9072fb20c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f0ba9072fb20c) -
  [ux] Add feature gate `platform_editor_custom_emoji_unicode_fallback` to render the Unicode
  Replacement Character (U+FFFD) instead of the shortName text when a custom emoji image cannot be
  rendered. Applies to both the editor (EmojiNodeView fallback) and the renderer (plain-span
  fallback when no emoji provider is configured). Standard emojis continue to fall back to their
  Unicode text representation. When the gate is off, behavior is unchanged in both surfaces.

### Patch Changes

- Updated dependencies

## 132.5.3

### Patch Changes

- Updated dependencies

## 132.5.2

### Patch Changes

- Updated dependencies

## 132.5.1

### Patch Changes

- [`edeed2f3314cd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/edeed2f3314cd) -
  Fix rounded table edge interaction overlays
- Updated dependencies

## 132.5.0

### Minor Changes

- [`47803a1a50692`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/47803a1a50692) -
  [ux] Enable renderer media video captions behind feature gates

### Patch Changes

- Updated dependencies

## 132.4.1

### Patch Changes

- Updated dependencies

## 132.4.0

### Minor Changes

- [`1d7eb738bd45c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1d7eb738bd45c) -
  Cleaned up stale experiment platform_editor_table_sticky_header_patch_11

### Patch Changes

- Updated dependencies

## 132.3.0

### Minor Changes

- [`6e5305ed556df`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6e5305ed556df) -
  revert removal of FG platform_editor_remove_important_in_render_ext

### Patch Changes

- Updated dependencies

## 132.2.1

### Patch Changes

- Updated dependencies

## 132.2.0

### Minor Changes

- [`3a3311c8f547b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3a3311c8f547b) -
  Removed stale feature gate `platform_renderer_a11y_inline_comment_fix` (final value: true).
  Cleaned up flag-gated ternaries and removed dead `accessibilityStylesOld` constant.

### Patch Changes

- [`086ba910930e9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/086ba910930e9) -
  FFCLEANUP-96543 - cleanup fg platform_editor_remove_important_in_render_ext
- Updated dependencies

## 132.1.5

### Patch Changes

- [`8f894bdeea3a0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8f894bdeea3a0) -
  Add analytics event for panel_c1 transformation
- Updated dependencies

## 132.1.4

### Patch Changes

- [`8e9672992b873`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8e9672992b873) -
  Fixes A11Y violations and restores missing A11Y test coverage.
- Updated dependencies

## 132.1.3

### Patch Changes

- [`5dd8cc218e393`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5dd8cc218e393) -
  Release packages affected by an issue blocking you from installing <@compiled>/react due to a yarn
  patch.
- Updated dependencies

## 132.1.2

### Patch Changes

- Updated dependencies

## 132.1.1

### Patch Changes

- [`03ac1a9785ec4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/03ac1a9785ec4) -
  Use extension handler renderers for multi-bodied extensions.
- Updated dependencies

## 132.1.0

### Minor Changes

- [`3b2848cddfcb6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3b2848cddfcb6) -
  [ux] update heading link focus logic

### Patch Changes

- [`b108dbe3ff3fa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b108dbe3ff3fa) -
  Return destination url from smart link onClick callback.
- Updated dependencies

## 132.0.4

### Patch Changes

- [`d5787d7affb08`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d5787d7affb08) -
  Avoid applying nested renderer table style overrides to tables that are already constrained by a
  table context.

## 132.0.3

### Patch Changes

- Updated dependencies

## 132.0.2

### Patch Changes

- [`a66bb82913543`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a66bb82913543) -
  FF platform_editor_fix_missing_task_id cleanup
- Updated dependencies

## 132.0.1

### Patch Changes

- Updated dependencies

## 132.0.0

### Patch Changes

- Updated dependencies

## 131.2.4

### Patch Changes

- Updated dependencies

## 131.2.3

### Patch Changes

- Updated dependencies

## 131.2.2

### Patch Changes

- [`67ec466d25801`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/67ec466d25801) -
  Add support for panel_c1 in renderer so tables in panels are displayed in view mode
- Updated dependencies

## 131.2.1

### Patch Changes

- Updated dependencies

## 131.2.0

### Minor Changes

- [`1c86d46da6101`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1c86d46da6101) -
  Address layout column alignment follow-up review feedback

### Patch Changes

- Updated dependencies

## 131.1.9

### Patch Changes

- [`304fee6127fd5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/304fee6127fd5) -
  Add valign to table cell menu, support renderer.
- Updated dependencies

## 131.1.8

### Patch Changes

- Updated dependencies

## 131.1.7

### Patch Changes

- Updated dependencies

## 131.1.6

### Patch Changes

- [`ec27ee36acf63`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ec27ee36acf63) -
  [ux] Skip the `nativeEmbedsFallbackTransform` in the renderer when
  `platform_native_embeds_rollout_non_maui_experience` is enabled. After the decoupling commit
  (a997ef6d703d7) moved native-embed registration from `cc-maui-experiment` to
  `platform_native_embeds_rollout_non_maui_experience`, the fallback transform's guard only checked
  the old experiment — so users with the new gate on (but the old experiment off) had their
  `native-embed:database` / `native-embed:whiteboard` extension nodes incorrectly replaced with
  `inlineCard` paragraphs at render time, causing published pages to show inline links instead of
  embedded content. See CNS-29847.
- Updated dependencies

## 131.1.5

### Patch Changes

- Updated dependencies

## 131.1.4

### Patch Changes

- [`b40f46a41421d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b40f46a41421d) -
  Fix table indentation and forced 100% width when rendered inside the Include Page macro. Tables
  with custom widths now render at their original resized size without unexpected indentation in
  nested renderers.
- Updated dependencies

## 131.1.3

### Patch Changes

- Updated dependencies

## 131.1.2

### Patch Changes

- [`2ee094c6df7e1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2ee094c6df7e1) -
  `nativeEmbedsFallbackTransform` now renders an `embedCard` when the parent context allows it (per
  the supplied ProseMirror schema), and falls back to the existing `paragraph > inlineCard` shape
  only when `embedCard` would not be valid in that position. The function now requires a `Schema`
  argument, which the renderer passes from the schema being used for the current render.
- Updated dependencies

## 131.1.1

### Patch Changes

- Updated dependencies

## 131.1.0

### Minor Changes

- [`3e32ed83c03e3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3e32ed83c03e3) -
  DITOR-679 improve media provider

### Patch Changes

- Updated dependencies

## 131.0.0

### Major Changes

- [`479eca77367d5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/479eca77367d5) -
  Update imports of renderer to remove file barrelling

## 130.6.4

### Patch Changes

- [`0197bccd3d244`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0197bccd3d244) -
  Add vertical alignment options to layout column menus and rendering.
- Updated dependencies

## 130.6.3

### Patch Changes

- Updated dependencies

## 130.6.2

### Patch Changes

- [`4c459a2718b67`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4c459a2718b67) -
  Clean up synced block feature gates
- [`276587be50499`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/276587be50499) -
  Cleanup feature gate platform_editor\_\_renderer_indentation_text_margin. Apply renderer
  indentation text margin fix unconditionally.
- Updated dependencies

## 130.6.1

### Patch Changes

- [`7e8145e6a7ce6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7e8145e6a7ce6) -
  Add ADF-backed code block line number visibility
- Updated dependencies

## 130.6.0

### Minor Changes

- [`7b2ab46c79d94`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7b2ab46c79d94) -
  Autofix: add explicit package exports (barrel removal)

### Patch Changes

- Updated dependencies

## 130.5.1

### Patch Changes

- [`3a69722c61c6a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3a69722c61c6a) -
  Add rounded corners to table node in editor. This works by hiding the actual table border and
  adding a pseudo element with rounded corners.
- Updated dependencies

## 130.5.0

### Minor Changes

- [`2feedbf316e9d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2feedbf316e9d) -
  adding new STAR email body to email message templates

## 130.4.2

### Patch Changes

- Updated dependencies

## 130.4.1

### Patch Changes

- Updated dependencies

## 130.4.0

### Minor Changes

- [`14b617e1204ad`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/14b617e1204ad) -
  Cleanup confluence_frontend_fix_date_hydration_error experiment

### Patch Changes

- Updated dependencies

## 130.3.8

### Patch Changes

- Updated dependencies

## 130.3.7

### Patch Changes

- [`4969431d7e397`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4969431d7e397) -
  [ux] EDITOR-6726 Initialise renderer code block wrapping from the ADF wrap attribute

## 130.3.6

### Patch Changes

- [`967cff1c14097`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/967cff1c14097) -
  Add isolatedDeclarations: true to tsconfig.app.json and tsconfig.dev.json
- Updated dependencies

## 130.3.5

### Patch Changes

- Updated dependencies

## 130.3.4

### Patch Changes

- [`a8072810efd38`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a8072810efd38) -
  Cleanup platform_editor_ai_adf_prompts_in_all_products feature gate
- Updated dependencies

## 130.3.3

### Patch Changes

- Updated dependencies

## 130.3.2

### Patch Changes

- Updated dependencies

## 130.3.1

### Patch Changes

- Updated dependencies

## 130.3.0

### Minor Changes

- [`800992939bc88`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/800992939bc88) -
  EDITOR-6751 - Inline bodied extension: fire analytics event when rendering

### Patch Changes

- Updated dependencies

## 130.2.18

### Patch Changes

- [`1c1f0af056fcb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1c1f0af056fcb) -
  migrate react components from emotion to compiled for link, panel and layoutColumn
- Updated dependencies

## 130.2.17

### Patch Changes

- Updated dependencies

## 130.2.16

### Patch Changes

- [`d94df511393a9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d94df511393a9) -
  Removing FG platform_editor_a11y_eslint_fix
- Updated dependencies

## 130.2.15

### Patch Changes

- Updated dependencies

## 130.2.14

### Patch Changes

- [`436af8c4665e1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/436af8c4665e1) -
  Enforce max width on table

## 130.2.13

### Patch Changes

- Updated dependencies

## 130.2.12

### Patch Changes

- Updated dependencies

## 130.2.11

### Patch Changes

- [`721f0a967d1fe`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/721f0a967d1fe) -
  [ux] Updating smart card icon sizing and tiling behind FG platform_sl_icons_refactor
- Updated dependencies

## 130.2.10

### Patch Changes

- Updated dependencies

## 130.2.9

### Patch Changes

- [`245a43ebad095`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/245a43ebad095) -
  [EDITOR-4550] prevent inline emojis inside smart links from scaling with fontsize
- [`1a060960612e2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1a060960612e2) -
  [ux] [ED-16212] Render fake left/right table border divs (`pm-table-left-border`,
  `pm-table-right-border`) inside `pm-table-container` so the table's vertical edges remain visible
  regardless of horizontal scroll position. Mirrors the editor-plugin-table behavior. Fixes the
  missing right border on overflowing tables inside reference synced blocks. Gated by
  `platform_synced_block_patch_9`.
- Updated dependencies

## 130.2.8

### Patch Changes

- Updated dependencies

## 130.2.7

### Patch Changes

- Updated dependencies

## 130.2.6

### Patch Changes

- [`01bfb2823034b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/01bfb2823034b) -
  Expands automatic accessibility (a11y) Playwright test coverage for Platform
- Updated dependencies

## 130.2.5

### Patch Changes

- [`c896b4d6c83a3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c896b4d6c83a3) -
  Fix table column widths being scaled to viewport on first client render in synced blocks by keying
  off renderWidthProp alone instead of contextWidth
- Updated dependencies

## 130.2.4

### Patch Changes

- Updated dependencies

## 130.2.3

### Patch Changes

- [`bd7ade3d67585`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bd7ade3d67585) -
  revert changing inline node renderer wrapper element
- Updated dependencies

## 130.2.2

### Patch Changes

- [`9e45c7ac76c9a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9e45c7ac76c9a) -
  Enrol editor core packages into the React Compiler with platform gating via
  isReactCompilerActivePlatform
- Updated dependencies

## 130.2.1

### Patch Changes

- Updated dependencies

## 130.2.0

### Minor Changes

- [`3394e81c10e6e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3394e81c10e6e) -
  Fix table flicker on focus: defer data-initial-width-mode removal to after colgroup update.
  Consolidate isTableInContentMode and hasTableBeenResized into editor-common/table.

### Patch Changes

- Updated dependencies

## 130.1.0

### Minor Changes

- [`b6bb07e5d72ac`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b6bb07e5d72ac) -
  [ux] Fix for #hot-301450, add new media option for fallback media name fetcher to allow confluence
  to use the attachment service instead of the media service to get filenames. After DC -> Cloud
  migration filenames were not properly copied across to the media service causing inline media to
  show an error.

### Patch Changes

- Updated dependencies

## 130.0.1

### Patch Changes

- [`74fadc941d049`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/74fadc941d049) -
  change div to span for InlineNodeRendererWrapper
- Updated dependencies

## 130.0.0

### Major Changes

- [`901c87a57486e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/901c87a57486e) -
  Removed `react-intl-next` alias and replaced all usages with `react-intl` directly.

  What changed: The `react-intl-next` npm alias (which resolved to `react-intl@^5`) has been
  removed. All imports now reference `react-intl` directly, and `peerDependencies` have been updated
  to `"^5.25.1 || ^6.0.0 || ^7.0.0"`.

  How consumer should update their code: Ensure `react-intl` is installed at a version satisfying
  `^5.25.1 || ^6.0.0 || ^7.0.0`. If your application was using `react-intl-next` as an npm alias, it
  can be safely removed. Replace any remaining `react-intl-next` imports with `react-intl`.

### Patch Changes

- Updated dependencies

## 129.0.0

### Patch Changes

- Updated dependencies

## 128.11.1

### Patch Changes

- [`c4c9b75b91fe3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c4c9b75b91fe3) -
  Removed feature flag `platform_editor_fix_wide_media_in_renderer`. The fix for wide media in
  renderer (skipping width override for pixel-based resizing) is now the default behavior.
- Updated dependencies

## 128.11.0

### Minor Changes

- [`65f1d80415ae8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/65f1d80415ae8) -
  EDITOR-679 improve reliability of media provider

### Patch Changes

- Updated dependencies

## 128.10.6

### Patch Changes

- [`80a2b27ade0a5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/80a2b27ade0a5) -
  [ux] EDITOR-6391 remove margin top from hide macro
- Updated dependencies

## 128.10.5

### Patch Changes

- [`73b2fc243f544`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/73b2fc243f544) -
  Cleaning up getBrowserInfo which was behind experiment platform_editor_hydratable_ui and is now
  rolled out
- Updated dependencies

## 128.10.4

### Patch Changes

- Updated dependencies

## 128.10.3

### Patch Changes

- [`0ad738e8f896e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0ad738e8f896e) -
  Remove `support_table_in_comment` and `support_table_in_comment_jira` experiment references. Both
  experiments are fully rolled out — table resizing, alignment, scaling, and distribute columns are
  now enabled unconditionally in comment editors.
- Updated dependencies

## 128.10.2

### Patch Changes

- Updated dependencies

## 128.10.1

### Patch Changes

- Updated dependencies

## 128.10.0

### Minor Changes

- [`8c4b93f5779f8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8c4b93f5779f8) -
  [ux] This change removes the `rovo_chat_deep_linking_enabled` feature gate that was gating Rovo
  chat deep linking functionality.

### Patch Changes

- Updated dependencies

## 128.9.7

### Patch Changes

- Updated dependencies

## 128.9.6

### Patch Changes

- [`eb7b15df32e03`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/eb7b15df32e03) -
  [FFCLEANUP-96830] Removed `platform_editor_a11y_table_wrapper_fix` experiment. Table wrapper is
  now always rendered as a scrollable region when `tabIndex` is defined.
- Updated dependencies

## 128.9.5

### Patch Changes

- Updated dependencies

## 128.9.4

### Patch Changes

- Updated dependencies

## 128.9.3

### Patch Changes

- Updated dependencies

## 128.9.2

### Patch Changes

- Updated dependencies

## 128.9.1

### Patch Changes

- [`571ae3a14ac53`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/571ae3a14ac53) -
  Refresh cache for an inline smart card in renderer if it's not been fetched before
- [`eaf073b7563c8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/eaf073b7563c8) -
  Fix nested table column overflow in syncBlock by using saved table width as scaling target,
  aligning with bodiedSyncBlock behaviour
- Updated dependencies

## 128.9.0

### Minor Changes

- [`02d2faaaf5bb9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/02d2faaaf5bb9) -
  A11Y fixes

### Patch Changes

- [`3e18e5bea1aa1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3e18e5bea1aa1) -
  Fixed cursor placement when pressing Enter at the start of a nested task item. Fixed extra spacing
  on nested task lists when flexible list indentation is enabled.
- Updated dependencies

## 128.8.0

### Minor Changes

- [`98c7243b47671`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/98c7243b47671) -
  adding resolving placeholder opt to inline card

## 128.7.2

### Patch Changes

- Updated dependencies

## 128.7.1

### Patch Changes

- Updated dependencies

## 128.7.0

### Minor Changes

- [`8ba54e820b3bb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8ba54e820b3bb) -
  Remove smartLinkDraggableChangeboardConfig, no longer used, will send changeboard via Post Office

### Patch Changes

- Updated dependencies

## 128.6.4

### Patch Changes

- Updated dependencies

## 128.6.3

### Patch Changes

- Updated dependencies

## 128.6.2

### Patch Changes

- Updated dependencies

## 128.6.1

### Patch Changes

- Updated dependencies

## 128.6.0

### Minor Changes

- [`13ec7df78a017`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/13ec7df78a017) -
  Editor-5664: Fix scroll position for block links

### Patch Changes

- Updated dependencies

## 128.5.0

### Minor Changes

- [`d9e33431d0d37`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d9e33431d0d37) -
  [ux] EDITOR-5603 update editor status with team 26 lozenge styles

### Patch Changes

- Updated dependencies

## 128.4.1

### Patch Changes

- Updated dependencies

## 128.4.0

### Minor Changes

- [`f30780a78f02c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f30780a78f02c) -
  Fix list item markers not inheriting font-size when small text is applied. Propagate font-size to
  li and blockTaskItem elements via CSS :has() so the ::marker pseudo-element renders at the correct
  size, while resetting the inner block mark to prevent double-application.

### Patch Changes

- Updated dependencies

## 128.3.9

### Patch Changes

- [`a5d5b5c29ef5d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a5d5b5c29ef5d) -
  Move smallTextStyle CSS custom property from css prop to style prop for consistency with other UGC
  font tokens

  Fix extra top margin for small text in nested renderer blocks

- Updated dependencies

## 128.3.8

### Patch Changes

- [`85bf86ad39118`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/85bf86ad39118) -
  Replace deprecated @atlaskit/navigation-next with @atlaskit/navigation-system in renderer examples
- Updated dependencies

## 128.3.7

### Patch Changes

- [`ff6221892c2d0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ff6221892c2d0) -
  EDITOR-6158: Stop hiding list markers on list items containing nested task lists to fix
  inconsistent marker visibility
- Updated dependencies

## 128.3.6

### Patch Changes

- [`9245d3bb1916d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9245d3bb1916d) -
  Mechanical type-import autofix for renderer.
- Updated dependencies

## 128.3.5

### Patch Changes

- Updated dependencies

## 128.3.4

### Patch Changes

- [`ca2338799c141`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ca2338799c141) -
  [ux] Fix media cards and media singles to use the correct border radius in the editor, renderer
  and inline media player.
- Updated dependencies

## 128.3.3

### Patch Changes

- [`2ce5b11415296`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2ce5b11415296) -
  Add tabIndex to renderer headings for a11y and 'confluence_toc_nav_a11y' experiment config
- Updated dependencies

## 128.3.2

### Patch Changes

- [`aa4e1fcb89ca8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/aa4e1fcb89ca8) -
  Added new `platform_editor_flexible_list_schema` experiment that independently enables ADF schema
  and CSS rendering support for flexible lists, without creation behaviour. Updated schema node
  selection, CSS rendering, ADF validation, and task list schema to use the new gate. Indent/outdent
  behaviour remains on the existing `platform_editor_flexible_list_indentation` gate.
- Updated dependencies

## 128.3.1

### Patch Changes

- [`0f4a08b633f6e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0f4a08b633f6e) -
  Internal changes to remove unnecessary token fallbacks and imports from `@atlaskit/theme`
- Updated dependencies

## 128.3.0

### Minor Changes

- [`6e25e8bbb01c3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6e25e8bbb01c3) -
  [ux] Adds mediaViewerExtensions prop to media-viewer/src/header and threads it through parents.
  Allows callers to pass in additional buttons to the image / video preview'

### Patch Changes

- Updated dependencies

## 128.2.3

### Patch Changes

- Updated dependencies

## 128.2.2

### Patch Changes

- Updated dependencies

## 128.2.1

### Patch Changes

- Updated dependencies

## 128.2.0

### Minor Changes

- [`ae5fac6f9f299`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ae5fac6f9f299) -
  Added support for Smart Link draggable changeboarding in Confluence ADF renderer. This change adds
  an optional smartLinkDraggableChangeboardConfig prop and passes shouldShow/onClose into Smart
  Links, with no breaking API changes.

### Patch Changes

- [`7428d9bf3aa13`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7428d9bf3aa13) -
  Clean up platform_synced_block_patch_5 feature gate
- [`af385c410f9b1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/af385c410f9b1) -
  [ux] EDITOR-5909 Hide markers for wrapper task list items
- Updated dependencies

## 128.1.0

### Minor Changes

- [`8b781b3b3f9ca`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8b781b3b3f9ca) -
  Add setSmallText and setSmallTextWithAnalytics commands, modify setNormalText to remove fontSize
  mark, add FORMAT_SMALL_TEXT analytics enum.

  Add support to the renderer to render 'small text'.

  Add 'fontSize' to stage0 default schema.

### Patch Changes

- Updated dependencies

## 128.0.8

### Patch Changes

- Updated dependencies

## 128.0.7

### Patch Changes

- [`3d428e4d1167c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3d428e4d1167c) -
  [ux] All inline smart card branches are wrapped with draggable (from pragmatic-drag-and-drop). The
  draggable logic has been improved to have better native support.
- Updated dependencies

## 128.0.6

### Patch Changes

- Updated dependencies

## 128.0.5

### Patch Changes

- Updated dependencies

## 128.0.4

### Patch Changes

- Updated dependencies

## 128.0.3

### Patch Changes

- [`898d1ef39bc2a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/898d1ef39bc2a) -
  [ux] EDITOR-5419 Styles to hide markers for wrapper only list items
- Updated dependencies

## 128.0.2

### Patch Changes

- [`77e8559d882d3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/77e8559d882d3) -
  cleanup platform_editor_remove_reactserializer_fromschema removing ReactSerializer.fromSchema
- Updated dependencies

## 128.0.1

### Patch Changes

- Updated dependencies

## 128.0.0

### Minor Changes

- [`0fda7892b26bc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0fda7892b26bc) -
  [ux] Remove useSmartCardReloadAfterCache hook

### Patch Changes

- Updated dependencies

## 127.5.0

### Minor Changes

- [`dcc45a2290b59`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dcc45a2290b59) -
  Cleaned up enable_absolute_positioning_profile_card feature gate

### Patch Changes

- [`5c1f0e3fb0a3f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5c1f0e3fb0a3f) -
  EDITO-5622 Update errorboundary key to reduce rerenders from new key being generated
- Updated dependencies

## 127.4.0

### Minor Changes

- [`9f0d822dc201f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9f0d822dc201f) -
  [ux] Wraps block, embed, and inline card nodeviews in the renderer with SmartLinkDraggable. Enable
  dragging smart links from the editor to the content tree.

## 127.3.0

### Minor Changes

- [`848f2503b1c81`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/848f2503b1c81) -
  Add rovoChatAction to Smart Links actionOptions

### Patch Changes

- Updated dependencies

## 127.2.1

### Patch Changes

- [`31ee998a097db`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/31ee998a097db) -
  Replace expValEquals/expValEqualsNoExposure with editorExperiment for platform_synced_block
  experiment checks
- [`1d6c1d6ba61dc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1d6c1d6ba61dc) -
  FFCLEANUP-79953 clean up stale experiment platform_editor_editor_width_analytics
- Updated dependencies

## 127.2.0

### Minor Changes

- [`f444a0d3e2c0b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f444a0d3e2c0b) -
  [FFCLEANUP-79468] clean up platform_editor_dec_a11y_fixes feature gate

### Patch Changes

- Updated dependencies

## 127.1.0

### Minor Changes

- [`b5e671b3b051c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b5e671b3b051c) -
  [ux] Fix inline node annotation color in Renderer to match text annotation color

### Patch Changes

- Updated dependencies

## 127.0.0

### Major Changes

- [`451c2f1a9f5f0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/451c2f1a9f5f0) -
  Clean up confluence_insert_excerpt_inline_vertical_align experiment, which removes block nodes
  vertical margin from inline extension elements to fix the inline vertical positioning of inline
  extensions to match its surrounding text content.

### Patch Changes

- Updated dependencies

## 126.16.0

### Minor Changes

- [`10f36a235eedd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/10f36a235eedd) -
  Add getSelectionContext to RendererActions

### Patch Changes

- Updated dependencies

## 126.15.1

### Patch Changes

- [`4f700a8131d20`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4f700a8131d20) -
  [FFCLEANUP-79468] fix "landmark-unique" violation in TableWrapper component
- Updated dependencies

## 126.15.0

### Minor Changes

- [`a549780d70a91`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a549780d70a91) -
  Clean up confluence_inline_insert_excerpt_width_bugfix experiment
- [`da1a213c6f6aa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/da1a213c6f6aa) -
  Clean up flag to make links more accessible.

### Patch Changes

- Updated dependencies

## 126.14.3

### Patch Changes

- [`748d1c49e4a66`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/748d1c49e4a66) -
  [ux] Fix margin collapse with new flex centering for breakout nodes

## 126.14.2

### Patch Changes

- [`514037bd94288`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/514037bd94288) -
  [ux] EDITOR-5588 pass content mode setting to reference sync block
- Updated dependencies

## 126.14.1

### Patch Changes

- Updated dependencies

## 126.14.0

### Minor Changes

- [`27de3457c3a79`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/27de3457c3a79) -
  EDITOR-5532 add context to media error events

### Patch Changes

- [`8d4d473fe4cd8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8d4d473fe4cd8) -
  Only reload cached smartlinks when the url changes and we sucessfully got the data from cache
- Updated dependencies

## 126.13.6

### Patch Changes

- [`6d87d08be8526`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6d87d08be8526) -
  Add dependency for a11y testing.
- Updated dependencies

## 126.13.5

### Patch Changes

- Updated dependencies

## 126.13.4

### Patch Changes

- Updated dependencies

## 126.13.3

### Patch Changes

- [`a0df2f63c24ef`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a0df2f63c24ef) -
  [NO-ISSUE] Stop copy heading link button tooltip from being read by screenreaders
- Updated dependencies

## 126.13.2

### Patch Changes

- Updated dependencies

## 126.13.1

### Patch Changes

- Updated dependencies

## 126.13.0

### Minor Changes

- [`c67bc7d9fda55`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c67bc7d9fda55) -
  [ux] Cleanup fg: platform_editor_expand_on_scroll_to_block

## 126.12.4

### Patch Changes

- Updated dependencies

## 126.12.3

### Patch Changes

- Updated dependencies

## 126.12.2

### Patch Changes

- [`6c36c47f10a70`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6c36c47f10a70) -
  [ux] Fixed the inline comment screen reader text markers to use the ::before ::after css elements
  instead of inline spans. This is because spans will affect the text selection range for comments
  which try to be added directly after the inline comment causing the wrong part of the document to
  be highlighted when another comment is started
- [`6fe8b0bce516c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6fe8b0bce516c) -
  [ux] EDITOR-5604 - Inline Bodied Extension: Fix wrong style for nested block elements
- Updated dependencies

## 126.12.1

### Patch Changes

- [`85444e8a5672a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/85444e8a5672a) -
  EDITOR-5526 clean up platform_synced_block_patch_2
- Updated dependencies

## 126.12.0

### Minor Changes

- [`e1489e8d410d5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e1489e8d410d5) -
  Exposing optional URL-based Suspense boundaries through SmartCardProvider for renderer inline card
  nodes

### Patch Changes

- [`63173c2b1171a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/63173c2b1171a) -
  [ux] Enable sticky header for reference synced blocks in Editor
- Updated dependencies

## 126.11.1

### Patch Changes

- [`39034774c001f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/39034774c001f) -
  [ux] Fixed regression CONFCLOUD-83763 where inline comments screen reader would see css variables
  instead of start/end comment text markers
- [`d2f1426fe5b85`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d2f1426fe5b85) -
  [ux] ENGHEALTH-46817 Add feature gated a11y eslint fixes across editor packages
- Updated dependencies

## 126.11.0

### Minor Changes

- [`1a363f7706a2f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1a363f7706a2f) -
  EDITOR-4193 add anaytics for ssr errors

### Patch Changes

- Updated dependencies

## 126.10.2

### Patch Changes

- [`c085330e0dde8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c085330e0dde8) -
  Remove new icon button styling hack
- Updated dependencies

## 126.10.1

### Patch Changes

- Updated dependencies

## 126.10.0

### Minor Changes

- [`cf045c04cbad9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cf045c04cbad9) -
  [ux] Fix renderer nested table sticky header behaviour and reenable

## 126.9.5

### Patch Changes

- [`d26d9cd9d451a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d26d9cd9d451a) -
  NO-ISSUE Clean up feature gate `platform_editor_content_mode_render_context` and revert to it's
  "off" state as it was never launched due to being problematic
- Updated dependencies

## 126.9.4

### Patch Changes

- Updated dependencies

## 126.9.3

### Patch Changes

- Updated dependencies

## 126.9.2

### Patch Changes

- Updated dependencies

## 126.9.1

### Patch Changes

- [`f47d5ca6cd33f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f47d5ca6cd33f) -
  [EDITOR-5116] Fixes the unnecessary padding added when a heading is the first node in a panel

## 126.9.0

### Minor Changes

- [`aac76ca1cde5b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/aac76ca1cde5b) -
  Fix hydration error with dates in task lists

### Patch Changes

- Updated dependencies

## 126.8.11

### Patch Changes

- [`4ba962abdce44`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4ba962abdce44) -
  EDITOR-4667 - Inline Bodied Extension: Remove important from existing extension width style
- Updated dependencies

## 126.8.10

### Patch Changes

- [`5f18296b04721`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5f18296b04721) -
  [EDITOR-5051] Fix jsx-props-no-spreading violations in renderer expands
- Updated dependencies

## 126.8.9

### Patch Changes

- [`daa8f7030b32d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/daa8f7030b32d) -
  Remove unused ReactSerializer.fromSchema
- Updated dependencies

## 126.8.8

### Patch Changes

- [`fa62876ed1943`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fa62876ed1943) -
  EDITOR-5134 Clean up platform_synced_block_patch_1
- Updated dependencies

## 126.8.7

### Patch Changes

- Updated dependencies

## 126.8.6

### Patch Changes

- [`5e40ae78124a4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5e40ae78124a4) -
  [ux] Fix expand in reference synced blocks being cut off in renderer

## 126.8.5

### Patch Changes

- Updated dependencies

## 126.8.4

### Patch Changes

- Updated dependencies

## 126.8.3

### Patch Changes

- [`f6576ad3159f2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f6576ad3159f2) -
  EDITOR-4928 - Inline Bodied Extension: Use Statsig dynamic config instead of hardcoding checking

## 126.8.2

### Patch Changes

- [`7ba3979b92b42`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7ba3979b92b42) -
  Remove platform_synced_block_dogfooding feature gate
- Updated dependencies

## 126.8.1

### Patch Changes

- Updated dependencies

## 126.8.0

### Minor Changes

- [`41941e55fa9b1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/41941e55fa9b1) -
  [ux] Block link scroll behavior now expands collapsed parent expand/nestedExpand nodes before
  scrolling. New feature gate `platform_editor_expand_on_scroll_to_block` controls this behavior:
  - When enabled: Expands parent expand nodes before scrolling (new behavior with better UX)
  - When disabled: Simple scroll without expand handling (safe fallback to original behavior)

  This ensures the "Copy link to block" feature works correctly when the target block is inside a
  collapsed expand.

### Patch Changes

- [`b296c8dca4192`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b296c8dca4192) -
  EDITOR-4991 add new value to renderer context to track nested renderer type, used in analytics
  event to track what renderer we are in for synced blocks
- Updated dependencies

## 126.7.1

### Patch Changes

- Updated dependencies

## 126.7.0

### Minor Changes

- [`c6437bbb1f7c9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c6437bbb1f7c9) -
  Feature gate clean up

## 126.6.5

### Patch Changes

- [`9da7abaf781fa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9da7abaf781fa) -
  [ux] clean up platform_editor_text_highlight_padding
- Updated dependencies

## 126.6.4

### Patch Changes

- [`d20e0e448e8b7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d20e0e448e8b7) -
  Cleanup experiment for style changes to prevent the numbered column from growing too big
- Updated dependencies

## 126.6.3

### Patch Changes

- Updated dependencies

## 126.6.2

### Patch Changes

- Updated dependencies

## 126.6.1

### Patch Changes

- [`5ca694e67a86f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5ca694e67a86f) -
  Use React key properly and fix React warning
- Updated dependencies

## 126.6.0

### Minor Changes

- [`b807f548e1c99`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b807f548e1c99) -
  Update defult renderer line-height to fix hydration mismatch with inline extensions

### Patch Changes

- Updated dependencies

## 126.5.2

### Patch Changes

- Updated dependencies

## 126.5.1

### Patch Changes

- [`1c91357f0c2e8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1c91357f0c2e8) -
  Confcloud-83420: Fixed edge cases, unskipped tests

## 126.5.0

### Minor Changes

- [`d88e2cfa7371b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d88e2cfa7371b) -
  [ux] fix copy heading link button a11y behaviours by only having one button, that is outside the
  heading element

### Patch Changes

- Updated dependencies

## 126.4.0

### Minor Changes

- [`26a5ec6dab84e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/26a5ec6dab84e) -
  Adjust vertical spacing for inline extensions in the renderer

### Patch Changes

- Updated dependencies

## 126.3.0

### Minor Changes

- [`110cf61eebfdd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/110cf61eebfdd) -
  [ux] Cleanup prompt_whiteboard_competitor_link_gate

### Patch Changes

- Updated dependencies

## 126.2.5

### Patch Changes

- [`4547a732e1d15`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4547a732e1d15) -
  add comment for block card ssr gate logic

## 126.2.4

### Patch Changes

- [`16e318bcceb16`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/16e318bcceb16) -
  [ux] EDITOR-4603 - Inline Bodied Extension: Can not create inline comments on merged text nodes

## 126.2.3

### Patch Changes

- [`dac15aa628811`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dac15aa628811) -
  [ux] fix wrapped media/embed link is displayed out of border in synced block
- Updated dependencies

## 126.2.2

### Patch Changes

- [`a90e1c030d692`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a90e1c030d692) -
  Fix display of inline insert excerpt macro width in Confluence
- [`5c3f8d87c2290`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5c3f8d87c2290) -
  Cleanup general AIFC bug fix feature gate
- Updated dependencies

## 126.2.1

### Patch Changes

- [`a218bead9e6a7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a218bead9e6a7) -
  EDITOR-4542 Make isTableWithFixedColumnWidthsOptionEnabled an editor prop instead of using FG
  value
- Updated dependencies

## 126.2.0

### Minor Changes

- [`6e018ece82be1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6e018ece82be1) -
  Cleaned two ADF experiments but ADF prompt will still be enabled only when
  platform_editor_ai_adf_prompts_in_all_products is turned on.

### Patch Changes

- Updated dependencies

## 126.1.4

### Patch Changes

- [`64f80db3e663a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/64f80db3e663a) -
  Add @atlassian/a11y-jest-testing to devDependencies.
- Updated dependencies

## 126.1.3

### Patch Changes

- Updated dependencies

## 126.1.2

### Patch Changes

- [`7080196995b11`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7080196995b11) -
  Cleaning up FG platform_editor_ai_generic_prep_for_aifc
- Updated dependencies

## 126.1.1

### Patch Changes

- [`7f41011a1b0ff`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7f41011a1b0ff) -
  EDITOR-1665 update sync block experience events to use general experience ids, keep existing error
  events and add success events
- Updated dependencies

## 126.1.0

### Minor Changes

- [`7386aea2dbc51`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7386aea2dbc51) -
  [ux] EDITOR-4611 - Inline Bodied Extension: Implement inlined bodied extension style

## 126.0.1

### Patch Changes

- Updated dependencies

## 126.0.0

### Major Changes

- [`87c877957a81a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/87c877957a81a) -
  EDITOR-4544 - Inline Bodied Extension: merge inlined extensions with adjacent textblocks

### Patch Changes

- Updated dependencies

## 125.4.1

### Patch Changes

- [`3bc6a51231706`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3bc6a51231706) -
  [ux] Add 6px top margin to source and reference sync block

## 125.4.0

### Minor Changes

- [`5852113f7c414`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5852113f7c414) -
  Updates expand content rendering with inline comments to support lazy loading

### Patch Changes

- [`fff45a651440a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fff45a651440a) -
  EDITOR-1665 add experience tracking analytics for sync block save, fetch and delete
- Updated dependencies

## 125.3.2

### Patch Changes

- [`8a3fc4137f1b4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8a3fc4137f1b4) -
  [ux] [EDITOR-3850] disable sticky headers for tables in expands in the renderer
- Updated dependencies

## 125.3.1

### Patch Changes

- [`b5aad0477b7bb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b5aad0477b7bb) -
  EDITOR-3433: Fix missing task item id when using progressive renderer.
- Updated dependencies

## 125.3.0

### Minor Changes

- [`8702c4d80694c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8702c4d80694c) -
  [https://hello.jira.atlassian.cloud/browse/EDITOR-4103](EDITOR-4103) - clean up
  annotations_align_editor_and_renderer_styles

### Patch Changes

- Updated dependencies

## 125.2.0

### Minor Changes

- [`2cb77d624e5f5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2cb77d624e5f5) -
  Configure fallback links shown for errors from smartlinks to respect the optional renderer
  onSetLinkTarget callback used to show/hide external link icon

## 125.1.1

### Patch Changes

- [`e64156876a79c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e64156876a79c) -
  Update documentation from Stash to Bitbucket
- Updated dependencies

## 125.1.0

### Minor Changes

- [`e8f5c745198b6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e8f5c745198b6) -
  add sampled "renderer rendered" event

### Patch Changes

- Updated dependencies

## 125.0.2

### Patch Changes

- [`ba0e1d49e14cb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ba0e1d49e14cb) -
  ENGHEALTH-40073: Make tables and extensions focusable if they have overscroll so that they can be
  interacted with in an accessible way.
- Updated dependencies

## 125.0.1

### Patch Changes

- [`b429c01ce6af9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b429c01ce6af9) -
  icon migration entry point update
- Updated dependencies

## 125.0.0

### Patch Changes

- Updated dependencies

## 124.22.8

### Patch Changes

- [`3d028b9805550`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3d028b9805550) -
  [ux] [ENGHEALTH-47507] internationalise strings behind feature gate platform_editor_dec_a11y_fixes
- Updated dependencies

## 124.22.7

### Patch Changes

- [`2b78b030e4e42`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2b78b030e4e42) -
  EDITOR-3952 Update style for task in destination synced block
- Updated dependencies

## 124.22.6

### Patch Changes

- Updated dependencies

## 124.22.5

### Patch Changes

- [`a4ed9f55162ae`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a4ed9f55162ae) -
  EDITOR-3960 Refactor Synced Blocks initialization to remove multiple re-renders and duplicated
  fetches
- Updated dependencies

## 124.22.4

### Patch Changes

- [`253b2466695dc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/253b2466695dc) -
  Removing feature flag with changing internal use of custom icons.

## 124.22.3

### Patch Changes

- [`53aef9589ca55`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/53aef9589ca55) -
  [EDITOR-3786] Make sure that for any check of `cc_editor_ai_content_mode` &&
  `platform_editor_content_mode_button_mvp` in the code we are also checking
  `confluence_compact_text_format`
- Updated dependencies

## 124.22.2

### Patch Changes

- [`9f03725ffb7b8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9f03725ffb7b8) -
  Removing feature flag with changing internal use of custom icons.
- Updated dependencies

## 124.22.1

### Patch Changes

- [`4cb9e393d31fb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4cb9e393d31fb) -
  ENGHEALTH-40105: add missing a117 coverage
- Updated dependencies

## 124.22.0

### Minor Changes

- [`762b79e21f96a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/762b79e21f96a) -
  Migrated and cleaned up legacy iconography usage.

### Patch Changes

- Updated dependencies

## 124.21.2

### Patch Changes

- [`90abe9b926a6f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/90abe9b926a6f) -
  Icon entrypoint migration
- Updated dependencies

## 124.21.1

### Patch Changes

- [`50cf7cca6bb76`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/50cf7cca6bb76) -
  [ux] EDITOR-3896 update sync block border styles
- Updated dependencies

## 124.21.0

### Minor Changes

- [`810632761780a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/810632761780a) -
  EDITOR-3937 Cleanup usage of confluence_content_mode_replace_dense_with_compact from the frontend
  as this is now only needed in the Confluence backend

### Patch Changes

- Updated dependencies

## 124.20.0

### Minor Changes

- [`ffb6f2957dccf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ffb6f2957dccf) -
  fg clean up: platform_editor_multi_body_extension_extensibility

### Patch Changes

- Updated dependencies

## 124.19.0

### Minor Changes

- [`5f95a3d8edc0c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5f95a3d8edc0c) -
  EDITOR-3356 fix macro renderer syle inside layout

### Patch Changes

- Updated dependencies

## 124.18.0

### Minor Changes

- [`8677e7b660127`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8677e7b660127) -
  EDITOR-3792 Rollup max width changes previously gated with editor_tinymce_full_width_mode into
  combined frontend/backend flag confluence_max_width_content_appearance

### Patch Changes

- Updated dependencies

## 124.17.8

### Patch Changes

- [`a4ada9643d4b0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a4ada9643d4b0) -
  Cleanup FG platform_editor_fix_sllv_margin_renderer
- [`dcc6a3e73f414`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dcc6a3e73f414) -
  [ux] EDITOR-3304 add offline error state for sync blocks and update other error UI to match new
  designs
- Updated dependencies

## 124.17.7

### Patch Changes

- [`ef8a15fab8805`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ef8a15fab8805) -
  Remove platform_editor_renderer_breakout_fix experiment - apply the enabled behavior as default
- Updated dependencies

## 124.17.6

### Patch Changes

- Updated dependencies

## 124.17.5

### Patch Changes

- [`92f05802f66e6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/92f05802f66e6) -
  fix extension breakout ssr issue
- Updated dependencies

## 124.17.4

### Patch Changes

- [`840338033507a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/840338033507a) -
  Migrating custom icons behind feature flag.

## 124.17.3

### Patch Changes

- [`582b3b46480e1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/582b3b46480e1) -
  NO-ISSUE Flipped false evaluations of editor_tinymce_full_width_mode from false to !true to
  prevent them from evaluating as a null value
- Updated dependencies

## 124.17.2

### Patch Changes

- [`2e389ee54c1f1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2e389ee54c1f1) -
  Update gates to roll out minor updates faster
- Updated dependencies

## 124.17.1

### Patch Changes

- [`e3779b75fdeca`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e3779b75fdeca) -
  EDITOR-1643 Promote syncBlock and bodiedSyncBlock to full schema
- Updated dependencies

## 124.17.0

### Minor Changes

- [`9679f0410e434`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9679f0410e434) -
  [ux] Add support for onSetLinkTarget prop for Renderer, allowing consumers of Renderer like Rovo
  chat to instruct which links should render as external links.

## 124.16.9

### Patch Changes

- [`55920a92e882a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/55920a92e882a) -
  tsignores added for help-center local consumpton removed
- Updated dependencies

## 124.16.8

### Patch Changes

- [`89f064b9cae39`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/89f064b9cae39) -
  [ux] [EDITOR-2917] scale emoji placeholders in the renderer
- Updated dependencies

## 124.16.7

### Patch Changes

- [`0cc1855e9071d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0cc1855e9071d) -
  EDITOR-1921 add analytics for sync block provider failures
- Updated dependencies

## 124.16.6

### Patch Changes

- [`e1fb8551a5f6a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e1fb8551a5f6a) -
  ED-29571: Update renderer with support for hash link to block
- [`f910a750d2d52`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f910a750d2d52) -
  Moving all references to aifc_create_enabled FG over to a new seperately controlled
  platform_editor_ai_aifc_streaming gate
- Updated dependencies

## 124.16.5

### Patch Changes

- [`0eb9453d515b3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0eb9453d515b3) -
  Added the ability to override the codeBlock and windowedCodeBlock nodes.
- Updated dependencies

## 124.16.4

### Patch Changes

- [`4d676bbdb3ce6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4d676bbdb3ce6) -
  ts-ignore added temporarily to unblock local consumption for help-center, will be removed once
  project refs are setup
- Updated dependencies

## 124.16.3

### Patch Changes

- [`be08843fca604`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/be08843fca604) -
  [EDITOR-3389] Make sure that renderer falls back to 'full-width' if the appearance is 'max' and
  the experiment is off
- Updated dependencies

## 124.16.2

### Patch Changes

- [`d3461a5b84b81`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d3461a5b84b81) -
  Suppress i18n errors
- Updated dependencies

## 124.16.1

### Patch Changes

- [`516909774accc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/516909774accc) -
  Fixing type issues
- Updated dependencies

## 124.16.0

### Minor Changes

- [`d2da08dd6c682`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d2da08dd6c682) -
  use css driven width for extension styles in renderer

### Patch Changes

- Updated dependencies

## 124.15.1

### Patch Changes

- [`d155989f1f294`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d155989f1f294) -
  [ux] EDITOR-2885 Add max-width styles for "max" width appearance in renderer
- [`a05464ea42678`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a05464ea42678) -
  EDITOR-2791 bump adf-schema
- Updated dependencies

## 124.15.0

### Minor Changes

- [`81ac927e830b5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/81ac927e830b5) -
  [ux] EDITOR-2866: Add max-width support and guideline wiring for node custom resizers

### Patch Changes

- Updated dependencies

## 124.14.1

### Patch Changes

- [`dce46a29986fe`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dce46a29986fe) -
  Fix media with wide layout is not rendered with correct width
- Updated dependencies

## 124.14.0

### Minor Changes

- [`721d3790d48fe`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/721d3790d48fe) -
  EDITOR-2533 implement error-ui with retry

### Patch Changes

- Updated dependencies

## 124.13.3

### Patch Changes

- [`b1dc704a3fb83`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b1dc704a3fb83) -
  Cleans up platform_table_number_column
- Updated dependencies

## 124.13.2

### Patch Changes

- [`42bd907443147`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/42bd907443147) -
  NO-ISSUE Ensures INP metrics and other analytics account for max appearance
- Updated dependencies

## 124.13.1

### Patch Changes

- [`a8330c6227ed0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a8330c6227ed0) -
  [ux] [EDITOR-2459] css behind an experiment gate to scale emoji sizes with text styles
- Updated dependencies

## 124.13.0

### Minor Changes

- [`7ecc830bdd14e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7ecc830bdd14e) -
  Updated media group resizing mode from stretchy fit to crop to match editor and enabling removing
  of late mutation caused by dependancy of stretchy-fit on image rendered dimensions

### Patch Changes

- Updated dependencies

## 124.12.1

### Patch Changes

- Updated dependencies

## 124.12.0

### Minor Changes

- [`f79abec64be13`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f79abec64be13) -
  [EDITOR-2624] Add max width mode for ultra wide monitors to the Editor and Renderer

### Patch Changes

- Updated dependencies

## 124.11.0

### Minor Changes

- [`83b11ab9079a9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/83b11ab9079a9) -
  EDITOR-2480 Enabled ADF prompts for all products behind new fg.

### Patch Changes

- Updated dependencies

## 124.10.4

### Patch Changes

- Updated dependencies

## 124.10.3

### Patch Changes

- [`4660917b9e6b9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4660917b9e6b9) -
  Cleaned platform_editor_nested_table_extension_comment_fix FG.
- Updated dependencies

## 124.10.2

### Patch Changes

- [`ca454ed251e1e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ca454ed251e1e) -
  Add table height analytics
- Updated dependencies

## 124.10.1

### Patch Changes

- [`23f6c637ea176`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/23f6c637ea176) -
  [ux] EDITOR-2629 redirect to source edit page instead of view page on edit source url click in
  sync block

## 124.10.0

### Minor Changes

- [`e5c510a42227e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e5c510a42227e) -
  [ux] Disable preview modals within preview panels

### Patch Changes

- [`0f988dbb4b54b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0f988dbb4b54b) -
  Added an experiment and implemented changes to disable lazy loading of internal images found
  within Confluence PDF export pages
- Updated dependencies

## 124.9.11

### Patch Changes

- [`9630c61136f9b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9630c61136f9b) -
  Fixed bug where percentage based width attributes was being used as an aboslute pixel number
  instead of correctly calculating the width.

## 124.9.10

### Patch Changes

- [`b0103f4f35c6d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b0103f4f35c6d) -
  Removed fg platform_renderer_triple_click_selects_paragraph
- Updated dependencies

## 124.9.9

### Patch Changes

- [`7f5f1ce3e4c0d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7f5f1ce3e4c0d) -
  Add marginTop spacing to datasourceContainerStyle to match editor styling
- Updated dependencies

## 124.9.8

### Patch Changes

- [`6cb21d13010a3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6cb21d13010a3) -
  Exclude SLLV (and keep only block card) element when applying list (ul/ol) css override
- Updated dependencies

## 124.9.7

### Patch Changes

- [`f716cffe0a4ad`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f716cffe0a4ad) -
  Cleaned platform_editor_annotation_position_comment_nodes FG.

## 124.9.6

### Patch Changes

- [`903955a44b4e0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/903955a44b4e0) -
  FG cleanup smartcard_avatar_margin_fix
- Updated dependencies

## 124.9.5

### Patch Changes

- [`5643e8f693872`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5643e8f693872) -
  [ux] Add tests for smart links and smart link list view using new logo design, behind feature gate
  navx-1895-new-logo-design
- Updated dependencies

## 124.9.4

### Patch Changes

- [`6e739b8f7a7a7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6e739b8f7a7a7) -
  Only add compact mode styles to extensions if compact mode is turned on
- Updated dependencies

## 124.9.3

### Patch Changes

- [`58503bebcd904`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/58503bebcd904) -
  [ux] NO-ISSUE: Fix non-ADF macros not inheriting Compact size when nested inside ADF macros

## 124.9.2

### Patch Changes

- [`627578acbbf46`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/627578acbbf46) -
  [ux] EDITOR-2554: Fix oversized status lozenge in TOC macro in content mode
- Updated dependencies

## 124.9.1

### Patch Changes

- [`62d0954696c7e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/62d0954696c7e) -
  [ux] EDITOR-1648 handle permission denied, not found and any generic error for sync block
- Updated dependencies

## 124.9.0

### Minor Changes

- [`b6d8f527de69b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b6d8f527de69b) -
  [ux] EDITOR-2503 Pass contentMode through React context to nested renderers

### Patch Changes

- [`ce0b8f9e44b69`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ce0b8f9e44b69) -
  [ux] [ED-29581] Removes bidi character scanning from code blocks and code snippets
- Updated dependencies

## 124.8.6

### Patch Changes

- [`21fe79119fe74`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/21fe79119fe74) -
  EDITOR-2447 Bump adf-schema to 51.3.2
- Updated dependencies

## 124.8.5

### Patch Changes

- [`6800be8c35a5f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6800be8c35a5f) -
  [ux] Omit .aui-lozenge from contentMode scaling when inside extensions

## 124.8.4

### Patch Changes

- [`2261b8ade339b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2261b8ade339b) -
  [ux] EDITOR-2255 integrate data provider for renderer sync block node
- [`c28cd65d12c24`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c28cd65d12c24) -
  EDITOR-2447 Bump adf-schema to 51.3.1
- Updated dependencies

## 124.8.3

### Patch Changes

- [`3b3175c237886`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3b3175c237886) -
  upgrade use of browser util

## 124.8.2

### Patch Changes

- [`7eb66badf6a43`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7eb66badf6a43) -
  [ux] [EDITOR-2397] update extension styles to exclude nested renderers/ bodied extensions
- Updated dependencies

## 124.8.1

### Patch Changes

- [`68b3394583485`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/68b3394583485) -
  [ux] [EDITOR-2378] Add renderer support for bodied sync block
- Updated dependencies

## 124.8.0

### Minor Changes

- [`18aec70029328`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/18aec70029328) -
  EDITOR-2420 Rename parameter values of `dense` contentMode to `compact`

### Patch Changes

- Updated dependencies

## 124.7.1

### Patch Changes

- [`5771b6f88f16a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5771b6f88f16a) -
  Clean up platform_editor_fix_image_size_diff_during_ssr
- Updated dependencies

## 124.7.0

### Minor Changes

- [`5167552fe1a93`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5167552fe1a93) -
  [EDITOR-2339] Bump @atlaskit/adf-schema to 51.3.0

### Patch Changes

- [`685d27211d400`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/685d27211d400) -
  [ux] Adjust codeblock font size relative to parent
- [`c21648c080e0c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c21648c080e0c) -
  [ux] EDITOR-2291: Tighten list and task spacing in dense content mode
- [`2bdec5e9ec1c9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2bdec5e9ec1c9) -
  [EDITOR-442] Cleans up FG platform_editor_add_media_from_url_rollout
- Updated dependencies

## 124.6.0

### Minor Changes

- [`dde0a58b7f0e5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dde0a58b7f0e5) -
  Improve expand lazy loading children to render on initial open and remain in document

## 124.5.3

### Patch Changes

- [`e22968790f2b5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e22968790f2b5) -
  [ux] [EDITOR-2374] prevent style overrides on codemarks in excerpts
- Updated dependencies

## 124.5.2

### Patch Changes

- [`eec573b4a7a6a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/eec573b4a7a6a) -
  Passing the precise Pixel width when available instead of the container width, and passing height
  100% to avoid attempting height calculations to remove changes for VC
- Updated dependencies

## 124.5.1

### Patch Changes

- [`08782f92b4f09`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/08782f92b4f09) -
  COMMENTS-5684-fe-cleanup-and-archive-cc-comments-include-path-for-renderer-emojis
- Updated dependencies

## 124.5.0

### Minor Changes

- [`af3a2c083b759`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/af3a2c083b759) -
  [ux] [EDITOR-2319] set font size for the expand title content to 13px when in dense mode

### Patch Changes

- Updated dependencies

## 124.4.4

### Patch Changes

- [`c8fcf531a86b8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c8fcf531a86b8) -
  [ux] Scale status in smart link inside excerpt when content in dense mode
- Updated dependencies

## 124.4.3

### Patch Changes

- [`83f9f7557b327`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/83f9f7557b327) -
  [EDITOR-2007] Scale paragraph margins based on paragraph size
- Updated dependencies

## 124.4.2

### Patch Changes

- [`71cac2e4cf915`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/71cac2e4cf915) -
  [FF-CLEANUP] platform_editor_add_border_for_nested_panel
- [`c0ef0bedb49c0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c0ef0bedb49c0) -
  EDITOR-1391 only send table width information events if there are tables, add enums and boolean
  values for table width, editor width and scrollbar existence for ingestion in signalfx
- Updated dependencies

## 124.4.1

### Patch Changes

- [`dbb9e84ab30e0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dbb9e84ab30e0) -
  [ux] dense mode emoji icon in panel
- [`b647f715408c4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b647f715408c4) -
  clean up platform_custom_number_column
- Updated dependencies

## 124.4.0

### Minor Changes

- [`2a9e8a0692fdc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2a9e8a0692fdc) -
  [NO-ISSUE] Switch from using `cc_editor_ai_content_mode` param `baseFontSize` to having a proper
  variable we can use for the sizing

### Patch Changes

- Updated dependencies

## 124.3.0

### Minor Changes

- [`1ca1552bd1837`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1ca1552bd1837) -
  [EDITOR-2003] export RendererContentMode type from package

### Patch Changes

- [`1e40e7f832859`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1e40e7f832859) -
  [ux] Scale emojis in editor compact mode
- [`41015d65a8be4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/41015d65a8be4) -
  [EDITOR-1992] Make table of contents text scale with dense mode
- Updated dependencies

## 124.2.0

### Minor Changes

- [`eed7bfad5be2c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/eed7bfad5be2c) -
  Lazy load expand content on opening an expand element

### Patch Changes

- Updated dependencies

## 124.1.7

### Patch Changes

- [`8cfc5fed7dc74`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8cfc5fed7dc74) -
  Cleanup annotations_defensive_node_name_calculations

## 124.1.6

### Patch Changes

- [`6b08c3a8cde08`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6b08c3a8cde08) -
  Construct confluence url from smart card embed preview href when smart card url is short
  confluence url, in the form "{host}/wiki/x/{hash}"
- Updated dependencies

## 124.1.5

### Patch Changes

- [`be54c7e850cd3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/be54c7e850cd3) -
  remove unused deprecated styles used to be consumed in editor content styles
- [`30bb04cd8a8e9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/30bb04cd8a8e9) -
  [ux] [ED-29292] Fix 2 issues with wrapped images in editor and renderer
  1. There is a gap between the first and the second wrapped images
  2. For wrapped images in layout, if image is the first node, it not horizontally aligned with the
     following wrapped images

- Updated dependencies

## 124.1.4

### Patch Changes

- Updated dependencies

## 124.1.3

### Patch Changes

- [`ca42d0b688ad9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ca42d0b688ad9) -
  [ED-29292] Fix wrapped media in table not wrapping in renderer
- Updated dependencies

## 124.1.2

### Patch Changes

- Updated dependencies

## 124.1.1

### Patch Changes

- [`bf06894c2fcd4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bf06894c2fcd4) -
  [ux] in renderer, add text highlight padding
- Updated dependencies

## 124.1.0

### Minor Changes

- [`6fabf6d555515`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6fabf6d555515) -
  EDITOR-1566 add renderer sync-block node support

### Patch Changes

- Updated dependencies

## 124.0.4

### Patch Changes

- [`76ffc91d514f3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/76ffc91d514f3) -
  Changed packages over to using the generic AIFC FG rather then an experiment
- Updated dependencies

## 124.0.3

### Patch Changes

- [`7176dbf759196`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7176dbf759196) -
  Clean up Statsig gate cc_complexit_fe_memovalidation_redundant_calls_2
- Updated dependencies

## 124.0.2

### Patch Changes

- [`5a35ce1c7b07a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5a35ce1c7b07a) -
  Clean up nested border style fg
- Updated dependencies

## 124.0.1

### Patch Changes

- [`49444f7239178`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/49444f7239178) -
  Added analytics events to preview panel hover overlays and toolbar button
- Updated dependencies

## 124.0.0

### Patch Changes

- Updated dependencies

## 123.5.1

### Patch Changes

- [`d424b3dec1a77`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d424b3dec1a77) -
  Cleans up feature gate to allow the isTopLevelRenderer prop to be passed from the ReactRenderer
  component to the underlying renderer component
- Updated dependencies

## 123.5.0

### Minor Changes

- [`687c1b8fa7801`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/687c1b8fa7801) -
  EDITOR-1566 bump adf-schema + update validator

### Patch Changes

- Updated dependencies

## 123.4.3

### Patch Changes

- [`4b9fdb2b3b95f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4b9fdb2b3b95f) -
  Replace feature gate with correct feature gate name
- [`027304205f6ce`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/027304205f6ce) -
  Clean up gate cc_complexit_fe_progressive_adf_rendering

## 123.4.2

### Patch Changes

- [`407e1dc11eeed`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/407e1dc11eeed) -
  Minor changes to border radius values.
- Updated dependencies

## 123.4.1

### Patch Changes

- [`a77acd87fef67`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a77acd87fef67) -
  EDITOR-1391 add new analytics event which logs editor width and all table widths on the page once
  after page is loaded in both editor and renderer. remove previous implementation in width plugin.
- Updated dependencies

## 123.4.0

### Minor Changes

- [`08569ab338048`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/08569ab338048) -
  Removed feature gates for cleanup

## 123.3.3

### Patch Changes

- [`45c6f8d40f9ac`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/45c6f8d40f9ac) -
  Bump i18n pkg versions for atlaskit packages for including license field
- Updated dependencies

## 123.3.2

### Patch Changes

- [`6b6eca9cee16d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6b6eca9cee16d) -
  Switch to use editorExperiment to use productKey for responsive preview panel changes.
- Updated dependencies

## 123.3.1

### Patch Changes

- Updated dependencies

## 123.3.0

### Minor Changes

- [`3463fb9dbb744`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3463fb9dbb744) -
  [ux] Add experiment for new compact mode

### Patch Changes

- Updated dependencies

## 123.2.2

### Patch Changes

- [`6fb79942fc3a5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6fb79942fc3a5) -
  Internal changes to how borders are applied.
- [`95ca7b6f56516`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/95ca7b6f56516) -
  Migrating editor pkg i18n files to use i18n NPM package from Traduki
- Updated dependencies

## 123.2.1

### Patch Changes

- [`10f7cde204c1e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/10f7cde204c1e) -
  Increase heading 1 ranking in block menu and add date-local-id on bodiedExtension and blockCard in
  renderer
- Updated dependencies

## 123.2.0

### Minor Changes

- [`7d5ceec8d7064`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7d5ceec8d7064) -
  Removed feature gates for cleanup

## 123.1.1

### Patch Changes

- [`0b31405e5ec3b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0b31405e5ec3b) -
  Add local-id data attribute on nodes
- Updated dependencies

## 123.1.0

### Minor Changes

- [`b367661ba720e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b367661ba720e) -
  EDITOR-1562 bump adf-schema for afm

### Patch Changes

- Updated dependencies

## 123.0.0

### Patch Changes

- [`17a448dee00a6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/17a448dee00a6) -
  FD-86538 clean up fg platform_editor_renderer_table_header_styles
- Updated dependencies

## 122.3.0

### Minor Changes

- [`d352feb9b2d97`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d352feb9b2d97) -
  [ux] NO-ISSUE Change blocktaskItem enablement experiment to a new tenantId based experiment
- [`b7f7b3822d9ed`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b7f7b3822d9ed) -
  Add data-local-id on node components and scroll to block under platform_editor_block_menu FG

### Patch Changes

- Updated dependencies

## 122.2.0

### Minor Changes

- [`1659bfa496416`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1659bfa496416) -
  Fix for preview panels hover on Smartlinks for shortened confluence urls

### Patch Changes

- Updated dependencies

## 122.1.0

### Minor Changes

- [`64ec65231b4cf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/64ec65231b4cf) -
  EDITOR-1568 bump adf-schema for afm

### Patch Changes

- Updated dependencies

## 122.0.2

### Patch Changes

- [`217c12d914348`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/217c12d914348) -
  [ux] Fire exposure for Preview panel linking experiment in renderer to fix exposure imbalance.
- Updated dependencies

## 122.0.1

### Patch Changes

- [`f0662cd7a143e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f0662cd7a143e) -
  Internal changes to how borders are applied.
- Updated dependencies

## 122.0.0

### Patch Changes

- Updated dependencies

## 121.3.1

### Patch Changes

- [`e8bb67ae70797`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e8bb67ae70797) -
  [ux] Update CardSSR to have HoverLinkOverlay shown on hover
- Updated dependencies

## 121.3.0

### Minor Changes

- [`9fd320fad58ed`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9fd320fad58ed) -
  EDITOR-1516 Updated ADF experiments

### Patch Changes

- Updated dependencies

## 121.2.1

### Patch Changes

- [`5237c47d9ee25`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5237c47d9ee25) -
  FD-95294 clean up fg sticky_header_in_embedded_confluence_fix
- [`34525433d4537`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/34525433d4537) -
  Updated profile card snapshot
- Updated dependencies

## 121.2.0

### Minor Changes

- [`d9be3a6937275`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d9be3a6937275) -
  Add the list of ancestor node types to the result of applyAnnotation, to make it easier to debug
  comments errors

### Patch Changes

- Updated dependencies

## 121.1.1

### Patch Changes

- [`3ab04666dacdf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3ab04666dacdf) -
  fix inline style for plain text inline extension macro

## 121.1.0

### Minor Changes

- [`7992070df7ee6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7992070df7ee6) -
  Add functionality to enable resolving sharepoint hyperlinks on the renderer

### Patch Changes

- [`d166c84c76a50`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d166c84c76a50) -
  Feature gate cleanup: cc_comments_more_complete_empty_text_check
- Updated dependencies

## 121.0.2

### Patch Changes

- [`255837cfba315`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/255837cfba315) -
  Internal changes to how border radius is applied.
- Updated dependencies

## 121.0.1

### Patch Changes

- [`e5001e144b74e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e5001e144b74e) -
  Internal changes to how border radius is applied.
- Updated dependencies

## 121.0.0

### Patch Changes

- [`3b5b4a919aaaf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3b5b4a919aaaf) -
  Internal changes to how border radius is applied.
- Updated dependencies

## 120.5.10

### Patch Changes

- [`ff39734621eff`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ff39734621eff) -
  Cleaning up several feature gates

## 120.5.9

### Patch Changes

- Updated dependencies

## 120.5.8

### Patch Changes

- [`bfec478c9e91b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bfec478c9e91b) -
  Splits platform_editor_preview_panel_linking_exp into one for Jira and one for Confluence and
  switches to editorExperiment util.
- Updated dependencies

## 120.5.7

### Patch Changes

- [`ef3b2dfa2f8a8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ef3b2dfa2f8a8) -
  Internal changes to use radius tokens. No visual changes.
- Updated dependencies

## 120.5.6

### Patch Changes

- [`a2cd8c46a3e94`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a2cd8c46a3e94) -
  EDITOR-1442 Bump adf-schema
- Updated dependencies

## 120.5.5

### Patch Changes

- [`62c653b8741a5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/62c653b8741a5) -
  [EDITOR-1202] Dates are formatted correctly for blockTaskItems
- Updated dependencies

## 120.5.4

### Patch Changes

- Updated dependencies

## 120.5.3

### Patch Changes

- [`2dbce9ef92219`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2dbce9ef92219) -
  Added a jira specific featuer flag to SSR the EmbedCard and BlockCard.
- Updated dependencies

## 120.5.2

### Patch Changes

- [`0fdcb6f2f96fd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0fdcb6f2f96fd) -
  Sorted type and interface props to improve Atlaskit docs
- Updated dependencies

## 120.5.1

### Patch Changes

- [`ffc3ef708967c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ffc3ef708967c) -
  [ux] Adds an optional disablePreviewPanel prop on a smartcard to allow consumers opt out of
  opening Preview Panel by default when a smartlink is clicked.
- Updated dependencies

## 120.5.0

### Minor Changes

- [`14e7b85d72f07`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/14e7b85d72f07) -
  EDITOR-1385 Setup platform_editor_ai_non_iw_adf_streaming experiment.

### Patch Changes

- [`e223c8a081854`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e223c8a081854) -
  EDITOR-1363 Add telepointer styles for Rovo behind platform_editor_ai_aifc experiment.
- Updated dependencies

## 120.4.9

### Patch Changes

- Updated dependencies

## 120.4.8

### Patch Changes

- [`57b19274b9fdd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/57b19274b9fdd) -
  EDITOR-1373 Bump adf-schema version
- Updated dependencies

## 120.4.7

### Patch Changes

- [`13c698778e3c6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/13c698778e3c6) -
  [ux] Atlaspack version bump
- Updated dependencies

## 120.4.6

### Patch Changes

- [`0412437292a6d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0412437292a6d) -
  Switches linking changes for Preview Panel from FG to an experiment.
- Updated dependencies

## 120.4.5

### Patch Changes

- [`3bfbc008ce4ab`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3bfbc008ce4ab) -
  Cleanup FG platform_editor_avatar_group_margin_fix
- Updated dependencies

## 120.4.4

### Patch Changes

- Updated dependencies

## 120.4.3

### Patch Changes

- [`0198dcd9d80fe`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0198dcd9d80fe) -
  Added the enableSyncMediaCard media toggle, that loads the MediaCard in sync without
  react-loadable.
- [`3fff102f55da9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3fff102f55da9) -
  Cleanup FG platform_editor_ol_padding_fix
- Updated dependencies

## 120.4.2

### Patch Changes

- [`598cea2432fa9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/598cea2432fa9) -
  [ux] UI and behaviour updates of the HoverLinkOverlay for the Preview Panels.
- Updated dependencies

## 120.4.1

### Patch Changes

- [#199353](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/199353)
  [`f2d4ca35574b8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f2d4ca35574b8) -
  Internal changes to how border radius values are applied. No visual change.
- Updated dependencies

## 120.4.0

### Minor Changes

- [`13a1ad07bb39e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/13a1ad07bb39e) -
  [ux] EDITOR-1146 | EDITOR-1176 Introduce `blockTaskItem` node to Renderer and Editor
  `editor-plugin-tasks-and-decisions` which adopts the same code and functionality as the regular
  `taskItem` except that it allows block content such as extensions to be inserted. This is to
  facilitate TinyMCE migration which requires usage of the Legacy Content Extension.

### Patch Changes

- Updated dependencies

## 120.3.7

### Patch Changes

- [`5e286a9dc4933`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5e286a9dc4933) -
  EDITOR-1230 Created isAdfStreamingEnabled to check if adf streaming is enabled or not.
- Updated dependencies

## 120.3.6

### Patch Changes

- [#195649](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/195649)
  [`231bb33e06dfe`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/231bb33e06dfe) -
  EDITOR-1131 Bump adf-schema version to 50.2.0
- Updated dependencies

## 120.3.5

### Patch Changes

- Updated dependencies

## 120.3.4

### Patch Changes

- [#191913](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/191913)
  [`6d1e56695e91d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6d1e56695e91d) -
  EDITOR-1131 Bump adf-schema package to 50.0.0
- Updated dependencies

## 120.3.3

### Patch Changes

- [#191617](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/191617)
  [`49f632112178c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/49f632112178c) -
  Bugfix - pass path for emojis during renderer serialization to generate correct renderer_start_pos
- Updated dependencies

## 120.3.2

### Patch Changes

- [#192346](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/192346)
  [`a2de3fc822824`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a2de3fc822824) -
  [JRACLOUD-95277] Modifying experiment name
- Updated dependencies

## 120.3.1

### Patch Changes

- [#191987](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/191987)
  [`6c17ad8eb833e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6c17ad8eb833e) -
  Removed import to '@atlaskit/editor-common/src/'

## 120.3.0

### Minor Changes

- [#190691](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/190691)
  [`e4343163813c4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e4343163813c4) -
  [ux] [JRACLOUD-95277] When numbered column is on, use percentage scaling for colWidths if the
  tableWidth is less than the maxWidth and the column width is greater than the min colWidth

### Patch Changes

- Updated dependencies

## 120.2.7

### Patch Changes

- [#191865](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/191865)
  [`972dbb190b357`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/972dbb190b357) -
  [ux] Fix smart link line break bug in client side rendering
- Updated dependencies

## 120.2.6

### Patch Changes

- [#190768](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/190768)
  [`45e3e754cfcc1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/45e3e754cfcc1) -
  [ux] Add open and panel hover buttons to inline smart card

## 120.2.5

### Patch Changes

- [#189276](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/189276)
  [`95e1796eaa4d0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/95e1796eaa4d0) -
  [ux] Applies reduced padding in Full page renderer on narrow screens.
- Updated dependencies

## 120.2.4

### Patch Changes

- [#185241](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/185241)
  [`0d1bffce3fedd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0d1bffce3fedd) -
  [ux] View embed as block card when page width smaller or equal to 600px
- Updated dependencies

## 120.2.3

### Patch Changes

- [#187434](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/187434)
  [`32a92d196a307`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/32a92d196a307) -
  Removes fg cc_complexit_fe_reduce_rerender_2

## 120.2.2

### Patch Changes

- [#188983](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/188983)
  [`4db0e4a06b450`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4db0e4a06b450) -
  EDITOR-1122: Fix telepointer not updating when childList is mutated instead of characterData.
  Behind platform_editor_ai_iw_adf_streaming
- Updated dependencies

## 120.2.1

### Patch Changes

- [#190087](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/190087)
  [`3a050d48dee0c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3a050d48dee0c) -
  [ux] [CONFCLOUD-82045] Fixes regression where numbered take up too much space inside include
  macros
- [#190422](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/190422)
  [`232f2b56060b1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/232f2b56060b1) -
  [ENGHEALTH-27833] Make table's with overflow scrolling a labelled focusable region that users can
  tab to so keyboard users can navigate the scrollable region
- Updated dependencies

## 120.2.0

### Minor Changes

- [#190110](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/190110)
  [`0fc96695978de`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0fc96695978de) -
  Fix breakout width calculation in full width

### Patch Changes

- Updated dependencies

## 120.1.11

### Patch Changes

- [#188198](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/188198)
  [`19d5545b5d8df`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/19d5545b5d8df) -
  [ux] EDM-10717 Clean up platform_editor_hyperlink_underline
- Updated dependencies

## 120.1.10

### Patch Changes

- [#187548](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/187548)
  [`bf0521a222e39`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bf0521a222e39) -
  Clean up `platform_breakout_cls` feature flag that was implemented to eliminate breakout content
  layout shift
- Updated dependencies

## 120.1.9

### Patch Changes

- [#188906](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/188906)
  [`0cf3b0f47d7ca`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0cf3b0f47d7ca) -
  fix SSR styling

## 120.1.8

### Patch Changes

- [#187914](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/187914)
  [`b0e2ddab3570f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b0e2ddab3570f) -
  [ux] Fix avatar group alignment in block card container

## 120.1.7

### Patch Changes

- [#184123](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/184123)
  [`3b9f5e54172a8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3b9f5e54172a8) -
  [COMPLEXIT-273] Clean up feature gate cc_complexit_reduce_portal_rerenders

## 120.1.6

### Patch Changes

- [#187144](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/187144)
  [`a16147d8fbdfe`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a16147d8fbdfe) -
  Bump @atlaskit/adf-schema to v49.0.5
- Updated dependencies

## 120.1.5

### Patch Changes

- [#183363](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/183363)
  [`01c81dc79f641`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/01c81dc79f641) -
  add legacy extension node height reservation
- Updated dependencies

## 120.1.4

### Patch Changes

- Updated dependencies

## 120.1.3

### Patch Changes

- Updated dependencies

## 120.1.2

### Patch Changes

- [#183601](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/183601)
  [`d1e802247d4cb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d1e802247d4cb) -
  Fix custom numbered column width calculation
- Updated dependencies

## 120.1.1

### Patch Changes

- Updated dependencies

## 120.1.0

### Minor Changes

- [#182230](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/182230)
  [`f11dd07fddad7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f11dd07fddad7) -
  [ux] EDM-11898 cleaning up platform-linking-visual-refresh-v1

### Patch Changes

- Updated dependencies

## 120.0.1

### Patch Changes

- Updated dependencies

## 120.0.0

### Major Changes

- [#181024](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/181024)
  [`8e80c487ca307`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8e80c487ca307) - ##
  Make `@atlaskit/editor-common` a peer dependency

  **WHAT:** `@atlaskit/editor-common` has been moved from `dependencies` to `peerDependencies` in
  all editor plugin packages.

  **WHY:** This change ensures that only a single version of `@atlaskit/editor-common` is used in
  consuming applications, preventing issues caused by multiple versions of singleton libraries (such
  as context mismatches or duplicated state). This is especially important for packages that rely on
  shared context or singletons.

  **HOW TO ADJUST:**
  - Consumers must now explicitly install `@atlaskit/editor-common` in their own project if they use
    any of these editor plugins.
  - Ensure the version you install matches the version required by the plugins.
  - You can use the
    [`check-peer-dependencies`](https://www.npmjs.com/package/check-peer-dependencies) package to
    verify that all required peer dependencies are installed and compatible.
  - Example install command:
    ```
    npm install @atlaskit/editor-common
    ```
    or
    ```
    yarn add @atlaskit/editor-common
    ```

  **Note:** This is a breaking change. If `@atlaskit/editor-common` is not installed at the
  application level, you may see errors or unexpected behavior.

### Patch Changes

- Updated dependencies

## 119.3.1

### Patch Changes

- Updated dependencies

## 119.3.0

### Minor Changes

- [#177020](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/177020)
  [`206ae7b37b4af`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/206ae7b37b4af) -
  [ux] Add Competitor Prompt for Embed Smart Link

### Patch Changes

- Updated dependencies

## 119.2.0

### Minor Changes

- [#178180](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/178180)
  [`50828d60b0bb8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/50828d60b0bb8) -
  Removes experiment to not render children of expand element until it gets expanded

### Patch Changes

- Updated dependencies

## 119.1.0

### Minor Changes

- [#174989](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/174989)
  [`98dd1fb8d1e0c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/98dd1fb8d1e0c) -
  [ux] Keep focus on open text editor in comments panel when mouse hovers away

## 119.0.7

### Patch Changes

- [#176907](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/176907)
  [`b3cdb5aa072a9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b3cdb5aa072a9) -
  [ux] Adjust non-empty selection validation logic for the renderer, to disallow annotations on
  empty block nodes like table cells and expands
- Updated dependencies

## 119.0.6

### Patch Changes

- [#176864](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/176864)
  [`96f166a864047`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/96f166a864047) -
  EDM-11898 removing all false snapshots for platform-linking-visual-refresh-v1 and renaming files
- Updated dependencies

## 119.0.5

### Patch Changes

- [#175776](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/175776)
  [`43362c25c7806`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/43362c25c7806) -
  Tidy up feature gate platform_editor_table_column_group_width_check_3
- [#175844](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/175844)
  [`4b7a1f7498119`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4b7a1f7498119) -
  Tidy up feature gate cc_complexit_fe_reduce_fragment_serialization
- Updated dependencies

## 119.0.4

### Patch Changes

- [#175396](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/175396)
  [`a40f4f8831421`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a40f4f8831421) -
  Fix numbered column width calculation
- Updated dependencies

## 119.0.3

### Patch Changes

- [#175437](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/175437)
  [`fc90fe8067613`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fc90fe8067613) -
  [EDITOR-179] FG editor_a11y_status_renderer_description clean up
- Updated dependencies

## 119.0.2

### Patch Changes

- [#174381](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/174381)
  [`eed4c1f1ccffd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/eed4c1f1ccffd) -
  Allows the isTopLevelRenderer prop to be passed from the ReactRenderer component to the underlying
  Renderer coponent
- Updated dependencies

## 119.0.1

### Patch Changes

- Updated dependencies

## 119.0.0

### Patch Changes

- Updated dependencies

## 118.7.1

### Patch Changes

- Updated dependencies

## 118.7.0

### Minor Changes

- [#167885](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/167885)
  [`c02ae038fca4f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c02ae038fca4f) -
  [ux] Add optional CompetitorPrompt component to renderer for experiment

### Patch Changes

- Updated dependencies

## 118.6.16

### Patch Changes

- [#169039](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/169039)
  [`d2488752fcad8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d2488752fcad8) -
  EDITOR-508 Part 1 of cleaning up `platform_editor_use_nested_table_pm_nodes`
- Updated dependencies

## 118.6.15

### Patch Changes

- [#171405](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/171405)
  [`cf426feee2ec4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cf426feee2ec4) -
  Use css variables for breakout width calculation
  [commit](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/924963a1871eb4c6dd79b8461da35946cca7a484).

## 118.6.14

### Patch Changes

- Updated dependencies

## 118.6.13

### Patch Changes

- [#168960](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/168960)
  [`466dfce6472d2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/466dfce6472d2) -
  Adds memoization of internal validationOverrides prop to avoid re-serialization of ADF

## 118.6.12

### Patch Changes

- [#168516](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/168516)
  [`c5bf272abb6bc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c5bf272abb6bc) -
  Allow extra prop in InlineNodeRendererWrapper
- [#166270](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/166270)
  [`231ec9798652d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/231ec9798652d) -
  [ux] Added hideIconLoadingSkeleton prop to CardSSR to allow for hiding the loading skeleton for
  image icons in the title of block cards. Set to true in the renderer.
- Updated dependencies

## 118.6.11

### Patch Changes

- Updated dependencies

## 118.6.10

### Patch Changes

- [#165707](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/165707)
  [`dc0945a65df05`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dc0945a65df05) -
  [JIV-20854] Make sure that we always use maxScalingPercent for table width when fg
  platform-ssr-table-resize is toggled on
- Updated dependencies

## 118.6.9

### Patch Changes

- [#164686](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/164686)
  [`4b2aaa6783398`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4b2aaa6783398) -
  Removed extra debug logging which was adding behind gate
  platform_renderer_annotations_create_debug_logging
- Updated dependencies

## 118.6.8

### Patch Changes

- [#166323](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/166323)
  [`51519a7335b4d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/51519a7335b4d) -
  [ux] Remove 1px margin top from inline macro wrapper that is causing hydration shift
- Updated dependencies

## 118.6.7

### Patch Changes

- [#165439](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/165439)
  [`1b15e228a1e86`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1b15e228a1e86) -
  Fixed an issue which meant the new annotation manager still realied on a FG to be enabled when in
  fact it should be enabled if an instance of the manager is supplied. Thie removed all dependencies
  relying on the FG.

## 118.6.6

### Patch Changes

- [#163587](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/163587)
  [`59a3ee21507aa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/59a3ee21507aa) -
  EDITOR-835 - Can not start another draft after starting a draft in renderer
- Updated dependencies

## 118.6.5

### Patch Changes

- [#164058](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/164058)
  [`0d27c81dc4607`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0d27c81dc4607) -
  [ux] EDITOR-843 - remove focus style for renderer annotation comment mark element
- [#164607](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/164607)
  [`e0b155ba0f97c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e0b155ba0f97c) -
  EDITOR-857 - Click a selected comment should deselect it in renderer
- [#163939](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/163939)
  [`c8320043adccd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c8320043adccd) -
  Reducing children validation in RendererActions behind an FG and sending track analytics event
- Updated dependencies

## 118.6.4

### Patch Changes

- Updated dependencies

## 118.6.3

### Patch Changes

- [#163358](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/163358)
  [`a262d3094ad41`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a262d3094ad41) -
  [ux] Allow remove 1px margin top from inline macro wrapper that causing element shift in initial
  load
- [#163361](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/163361)
  [`76c3619bccda1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/76c3619bccda1) -
  Changed the annotation manager feature gate to instead use the existance of the manager rather
  then a gate
- Updated dependencies

## 118.6.2

### Patch Changes

- [#163399](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/163399)
  [`dfe79188f0956`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dfe79188f0956) -
  [ux] Fix indent text margin issue in Renderer

## 118.6.1

### Patch Changes

- [#162889](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/162889)
  [`18bda49e04df4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/18bda49e04df4) -
  Export InlineNodeRendererWrapper for consumption in Confluence

## 118.6.0

### Minor Changes

- [#158451](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/158451)
  [`b1235f9180ac5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b1235f9180ac5) -
  EDITOR-586 - Implement Select Annotation APIs for Renderer and integrate with CCFE

### Patch Changes

- Updated dependencies

## 118.5.1

### Patch Changes

- [#161072](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/161072)
  [`a0c4a3b5661b9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a0c4a3b5661b9) -
  EDITOR-775 - Could not create new comment on extension Excerpt in renderer
- Updated dependencies

## 118.5.0

### Minor Changes

- [#158238](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/158238)
  [`6e8934b998a34`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6e8934b998a34) -
  Cleanup FG platform_renderer_annotation_draft_position_fix and removed all deprecated code as it
  no longer needed since this gate is rolled out

### Patch Changes

- Updated dependencies

## 118.4.1

### Patch Changes

- Updated dependencies

## 118.4.0

### Minor Changes

- [#160500](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/160500)
  [`c359a92c058b0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c359a92c058b0) -
  [ux] EDITOR-713 Add borders to panel when they are nested in table

### Patch Changes

- Updated dependencies

## 118.3.1

### Patch Changes

- Updated dependencies

## 118.3.0

### Minor Changes

- [#160422](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/160422)
  [`83606959c73cd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/83606959c73cd) -
  EDITOR-719 Overrides adf validation of nested tables for nested renderers inside bodied extensions
  and reverts a previous change to transformNestedTablesIncomingDocument which prevented nested
  tables inside bodied extensions from being transformed by their parent renderer. This was due to a
  bug with comment positions of nested tables inside bodied extensions which meant their positions
  were not being calculated correctly due to not being transformed in the parent renderer.

### Patch Changes

- Updated dependencies

## 118.2.2

### Patch Changes

- [#160385](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/160385)
  [`48d95956a007a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/48d95956a007a) -
  EDITOR-788 - Renderer comment creation process is broken
- Updated dependencies

## 118.2.1

### Patch Changes

- [#158353](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/158353)
  [`f2bde4220539c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f2bde4220539c) -
  Fix smart card avatar override with padding and margin
- [#148691](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/148691)
  [`8c8fad20db912`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8c8fad20db912) -
  Cleanup FG platform_editor_accessible_heading_copy_link
- Updated dependencies

## 118.2.0

### Minor Changes

- [#157072](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/157072)
  [`cc6bc0b7cd8b4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cc6bc0b7cd8b4) -
  We are testing the migration to the ADS Link component behind a feature flag. If this fix is
  successful it will be available in a later release.

### Patch Changes

- Updated dependencies

## 118.1.2

### Patch Changes

- [#155231](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/155231)
  [`6fe1356da03dd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6fe1356da03dd) -
  Cleanup FG platform_editor_speedup_media_client
- Updated dependencies

## 118.1.1

### Patch Changes

- [#156190](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/156190)
  [`f62c2d1edf517`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f62c2d1edf517) -
  CCP-6498 Cleanup FG cc_perf_reduce_rerenders
- [#157481](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/157481)
  [`c8bf1b901208a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c8bf1b901208a) -
  EDITOR-677 - Renderer - Selecting another annotation with unsaved draft/reply results in multiple
  discard prompts

## 118.1.0

### Minor Changes

- [#154702](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/154702)
  [`a44461b56d840`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a44461b56d840) -
  Prop type update for clarity and maintainability

### Patch Changes

- Updated dependencies

## 118.0.0

### Major Changes

- [#155804](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/155804)
  [`5c9c24138fe0d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5c9c24138fe0d) -
  ENGHEALTH-3649: Set useSpecBasedValidator renderer prop default to true in renderer, it is already
  default to true in editor/editor

  WHAT the breaking change is: Editor renderer package (editor view mode) has this
  useSpecBasedValidator prop,
  1. When set to true, it uses the validateADFEntity fn in
     packages/editor/editor-core/src/utils/document.ts to validate a document using the ADF schema
     dynamically
  2. useSpecBasedValidator used to exist for Editor editor (editor edit mode), but it was removed
     and default to use validateADFEntity at least before 14 Aug 2023.
  3. This means any products that are using Editor editor, they have been using validateADFEntity fn
     to validate documents for around 2 years. Any issues with it should be emerged aleady.

  WHY the change was made
  1. This useSpecBasedValidator is a deprecated prop for renderer, we already removed it for Editor
     editor, we should do the same for renderer too
  2. There was a situation around 20 April 2024, where a Jira renderer that didn’t have it enabled
     actually caused some media bug in Jira. Thread here:
     https://atlassian.slack.com/archives/CFG3PSQ9E/p1712719739079839

  HOW a consumer should update their code
  1. Consumer should not need to do anything other than update their renderer version
  2. To be safe, this change is gated, if anything goes wrong, they can turn off the feature gate
     platform_editor_renderer_rm_usespecbasedvalidator

### Patch Changes

- Updated dependencies

## 117.1.0

### Minor Changes

- [#154858](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/154858)
  [`bf96267428ccd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bf96267428ccd) -
  Adds experiment to not render children of expand element until it gets expanded

### Patch Changes

- Updated dependencies

## 117.0.1

### Patch Changes

- [#154154](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/154154)
  [`ac64f10ddbadb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ac64f10ddbadb) -
  ED-27923: Added condition check in mediaSingle in common to fix embed width during SSR"
- Updated dependencies

## 117.0.0

### Patch Changes

- Updated dependencies

## 116.0.0

### Major Changes

- [#152928](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/152928)
  [`085c1eac95c8f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/085c1eac95c8f) -
  [EDITOR-709] Removed unused analytics enums and types

### Patch Changes

- [#153538](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/153538)
  [`5c7cf4707fb42`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5c7cf4707fb42) -
  [ux] Fix Smart Link AvatarGroup padding
- Updated dependencies

## 115.1.0

### Minor Changes

- [#151824](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/151824)
  [`0828a5f0b032e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0828a5f0b032e) -
  Extract portal to a context when custom nodeComponents are not passed in.

### Patch Changes

- [#152820](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/152820)
  [`00eda15128c75`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/00eda15128c75) -
  ED-27923:Fix embeded card width during SSR

## 115.0.6

### Patch Changes

- [#152081](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/152081)
  [`703ddc882eae5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/703ddc882eae5) -
  The annotation draft position has been moved to a high-order context so it can persist across
  unmounts. The Range context has also been update to support multiple active annotation drafts.
  This is because currently both the media and selection comments can be opened

## 115.0.5

### Patch Changes

- [#152190](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/152190)
  [`28f5e254032c1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/28f5e254032c1) -
  [ux] Fix smart card avatar squashed appearance with margin-right override behind
  smartcard_avatar_margin_fix
- Updated dependencies

## 115.0.4

### Patch Changes

- [#142925](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/142925)
  [`e013698350bef`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e013698350bef) -
  This updates the renderer to use the new annotation manager create comment APIs and disables the
  use of the old create hooks. This should be backward compatible and can be controled by a FG
- Updated dependencies

## 115.0.3

### Patch Changes

- Updated dependencies

## 115.0.2

### Patch Changes

- Updated dependencies

## 115.0.1

### Patch Changes

- Updated dependencies

## 115.0.0

### Minor Changes

- [#148116](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/148116)
  [`6170d49320f56`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6170d49320f56) -
  [ux] EDITOR-618 Add border style when a panel is nested in other panels

### Patch Changes

- Updated dependencies

## 114.13.1

### Patch Changes

- [#148536](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/148536)
  [`da7c16d27cfcc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/da7c16d27cfcc) -
  Update fragment serializer logic
- Updated dependencies

## 114.13.0

### Minor Changes

- [#148846](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/148846)
  [`b98e0ab69e871`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b98e0ab69e871) -
  Add new Renderer prop createSerializer to allow Confluence to implement progressive rendering of
  ADF
  (https://hello.atlassian.net/wiki/spaces/~lmarinov/pages/5177285037/COMPLEXIT+Progressive+rendering+of+ADF)

### Patch Changes

- Updated dependencies

## 114.12.1

### Patch Changes

- [#148000](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/148000)
  [`3dc4d377d546d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3dc4d377d546d) -
  CONFCLOUD-81409 - speed up renderer media client under FG platform_editor_speedup_media_client
- [#148201](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/148201)
  [`8e811f1840de7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8e811f1840de7) -
  Either actively or pre-emptively fixes a bug with keyframe animations in CJS and ESM distribution
  targets for packages using Compiled CSS-in-JS. This may not affect this package, but the change
  was made so a future migration does not accidentally break it.
- Updated dependencies

## 114.12.0

### Minor Changes

- [#147188](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/147188)
  [`55a71b17e1c48`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/55a71b17e1c48) -
  Updated smartlink card view to support SSR

### Patch Changes

- Updated dependencies

## 114.11.2

### Patch Changes

- [#147828](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/147828)
  [`874be077a3f5f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/874be077a3f5f) -
  Wrap RendererFunctionalComponent into memo

## 114.11.1

### Patch Changes

- [#147372](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/147372)
  [`9a77b2e8909a2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9a77b2e8909a2) -
  Adding anlytics to help identify root cause of why annotaiton are not applied on some ranges
- [#147400](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/147400)
  [`800ff50276ed7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/800ff50276ed7) -
  Clean up experiment platform_editor_nested_non_bodied_macros
- Updated dependencies

## 114.11.0

### Minor Changes

- [#143555](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/143555)
  [`2827fa6f5b8d9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2827fa6f5b8d9) -
  Updated embed card to support SSR

## 114.10.2

### Patch Changes

- [#145086](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/145086)
  [`974da2c11753a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/974da2c11753a) -
  Reduced dependency list of analytics callback in renderer
- Updated dependencies

## 114.10.1

### Patch Changes

- [#142223](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/142223)
  [`af7ab9622fe12`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/af7ab9622fe12) -
  [ux] ED-27387 fix table sticky header positioning in embedded confluence
- Updated dependencies

## 114.10.0

### Minor Changes

- [#144384](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/144384)
  [`3a650f8970f01`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3a650f8970f01) -
  Adding emoji load callbacks to Renderer EmojiConfig

### Patch Changes

- Updated dependencies

## 114.9.1

### Patch Changes

- [#141018](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/141018)
  [`1d2bde2b40c75`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1d2bde2b40c75) -
  [ux] [A11Y-20936] Removed "Status: " text from statuses to prevent unintended text while copying.
  Made status nodes have an "Emphasis" role so that accessibility tools will emphasize the text
- Updated dependencies

## 114.9.0

### Minor Changes

- [#139372](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/139372)
  [`0a065cf818a4d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0a065cf818a4d) -
  Optimize tableRow.addColGroupWidth so it does not clone children when colGroupWidths array is
  empty

### Patch Changes

- Updated dependencies

## 114.8.0

### Minor Changes

- [#139497](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/139497)
  [`cac027cee3848`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cac027cee3848) -
  Clean up the forbid_comments_on_empty_newlines feature gate

## 114.7.9

### Patch Changes

- [#139133](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/139133)
  [`a66b33f8fd694`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a66b33f8fd694) -
  EDITOR-552 Fixes triple clicking on paragrpahs that contain inline nodes to select the entire
  paragraph. Changes behind FG platform_renderer_triple_click_selects_paragraph

## 114.7.8

### Patch Changes

- [#140155](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/140155)
  [`9194d276e1ed7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9194d276e1ed7) -
  NO-ISSUE cleaned up inline-comment-shadow-update
- Updated dependencies

## 114.7.7

### Patch Changes

- [#138983](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/138983)
  [`3074a17750424`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3074a17750424) -
  EDITOR-580 - Use annotation mocking in tests
- Updated dependencies

## 114.7.6

### Patch Changes

- [#133802](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/133802)
  [`f523489c8b68a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f523489c8b68a) -
  [ux] ED-27217 Clean up experiment platform_editor_element_drag_and_drop_nested
- Updated dependencies

## 114.7.5

### Patch Changes

- Updated dependencies

## 114.7.4

### Patch Changes

- [#136939](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/136939)
  [`960086975117b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/960086975117b) -
  EDITOR-566 Cleaned up platform_editor_allow_annotation_triple_click and defaulted to true
  behaviour.
- Updated dependencies

## 114.7.3

### Patch Changes

- [#136245](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/136245)
  [`3574c1c351625`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3574c1c351625) -
  EDITOR-195 Fixes issues where overlapping annotations on marks would visually break into separate
  annotations. Changes behind platform_renderer_nested_annotation_styling

## 114.7.2

### Patch Changes

- Updated dependencies

## 114.7.1

### Patch Changes

- Updated dependencies

## 114.7.0

### Minor Changes

- [#133705](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/133705)
  [`a78567c4a63e2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a78567c4a63e2) -
  Reduced the shadows for inline comments

### Patch Changes

- Updated dependencies

## 114.6.4

### Patch Changes

- [#131961](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/131961)
  [`4d3050222b5bc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4d3050222b5bc) -
  fixed issue where providerFactory needed to be passed fresh on every render

## 114.6.3

### Patch Changes

- [#129599](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/129599)
  [`4498c19bca034`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4498c19bca034) -
  [ux] [A11Y-20936] Announce status elements in the renderer to screen readers
- Updated dependencies

## 114.6.2

### Patch Changes

- [#132126](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/132126)
  [`5d45dce9796da`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5d45dce9796da) -
  Updated dependency json-ld-types to @atlaskit/json-ld-types
- Updated dependencies

## 114.6.1

### Patch Changes

- [#132819](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/132819)
  [`f873ba0617c6b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f873ba0617c6b) -
  ED-2684 Cleaned up platform_editor_nested_tables_renderer_colgroup to true behaviour.
- Updated dependencies

## 114.6.0

### Minor Changes

- [#130223](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/130223)
  [`f39f31807f1d2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f39f31807f1d2) -
  Introduce a prop UNSTABLE_isPresentational in the renderer. When true, elements may render without
  their default semantic roles (e.g., using role="presentation"), indicating that they are used
  solely for layout or styling purposes. Elements currently affected: Tables.

### Patch Changes

- Updated dependencies

## 114.5.5

### Patch Changes

- Updated dependencies

## 114.5.4

### Patch Changes

- [#132974](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/132974)
  [`fff402bebd3b3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fff402bebd3b3) -
  fix custom background color issue with custom color panel

## 114.5.3

### Patch Changes

- [#132083](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/132083)
  [`fd96380b3ebf5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fd96380b3ebf5) -
  [ux] ED-27218: Made editorUGCToken depends on fg instead of typo theme
- Updated dependencies

## 114.5.2

### Patch Changes

- [#130660](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/130660)
  [`35cca6367a1ba`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/35cca6367a1ba) -
  ED-27007 Clean up feature flag platform_editor_heading_margin_fix
- Updated dependencies

## 114.5.1

### Patch Changes

- [#131541](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/131541)
  [`14e2b8676868b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/14e2b8676868b) -
  ENGHEALTH-23692 Iconography lift for renderer

## 114.5.0

### Minor Changes

- [#130460](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/130460)
  [`661496fcc810e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/661496fcc810e) -
  Revised styles for MBE in Renderer

### Patch Changes

- Updated dependencies

## 114.4.5

### Patch Changes

- [#128664](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/128664)
  [`abca3266336d9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/abca3266336d9) -
  [ED-23250] Remove form element from MediaFromUrl and consolidate experiments and feature flags in
  prepartion for jira release
- Updated dependencies

## 114.4.4

### Patch Changes

- [#130627](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/130627)
  [`877e35d1996be`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/877e35d1996be) -
  [ux] ED-26978 Use correct background colour token for table numbered columns, to ensure that
  background color of a parent cell does not bleed through to the numbered column of a nested table
- Updated dependencies

## 114.4.3

### Patch Changes

- Updated dependencies

## 114.4.2

### Patch Changes

- [#130002](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/130002)
  [`e273880dffa90`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e273880dffa90) -
  Clean up feature flag platform_editor_nested_table_in_nested_parent_fix
- Updated dependencies

## 114.4.1

### Patch Changes

- [#128744](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/128744)
  [`2165ceedf2fc2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2165ceedf2fc2) -
  EDITOR-176 - Cleanup FG platform_editor_update_panel_icon_aria_label
- Updated dependencies

## 114.4.0

### Minor Changes

- [#128632](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/128632)
  [`4f577a185b2c4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4f577a185b2c4) -
  [ux] set transparent background for multibodied extension

### Patch Changes

- Updated dependencies

## 114.3.4

### Patch Changes

- Updated dependencies

## 114.3.3

### Patch Changes

- Updated dependencies

## 114.3.2

### Patch Changes

- Updated dependencies

## 114.3.1

### Patch Changes

- Updated dependencies

## 114.3.0

### Minor Changes

- [#124569](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/124569)
  [`d88099abc9365`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d88099abc9365) -
  Support Renderer to override bodies for multiBodiedExtensions

### Patch Changes

- Updated dependencies

## 114.2.1

### Patch Changes

- [#125487](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/125487)
  [`e435eea47c743`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e435eea47c743) -
  [ux] EDM-11991: Fix smart links avatar group padding inside editor and renderer
- Updated dependencies

## 114.2.0

### Minor Changes

- [#125286](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/125286)
  [`c930e08d002dd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c930e08d002dd) -
  Include non paragraph nodes when rendering comment without surrounding whitespace

### Patch Changes

- Updated dependencies

## 114.1.0

### Minor Changes

- [#124272](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/124272)
  [`5b434be943575`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5b434be943575) -
  [ux] Added logic to not render empty text spaces around comment content

### Patch Changes

- Updated dependencies

## 114.0.0

### Major Changes

- [#122089](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/122089)
  [`f9eb90e04e1ec`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f9eb90e04e1ec) -
  [ux] Adding new prop in comments renderer to remove empty space around comment content

## 113.3.0

### Minor Changes

- [#123549](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/123549)
  [`dd96b1dc81357`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dd96b1dc81357) -
  Deprecate `UNSTABLE_textHighlighter` prop on renderer

### Patch Changes

- Updated dependencies

## 113.2.2

### Patch Changes

- Updated dependencies

## 113.2.1

### Patch Changes

- [#121139](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/121139)
  [`3c8656ffcdb03`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3c8656ffcdb03) -
  refactor emotion styles

## 113.2.0

### Minor Changes

- [#112653](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/112653)
  [`73371f1e55712`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/73371f1e55712) -
  Accepts extension viewport size list as a prop from confluence FE in order to render this size on
  SSR.

### Patch Changes

- [#122260](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/122260)
  [`10eabde04f773`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/10eabde04f773) -
  FD-80149: cleans up platform_editor_react18_phase2_v2 from with_editor_actions
- Updated dependencies

## 113.1.2

### Patch Changes

- [#118536](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/118536)
  [`b46814682ebf8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b46814682ebf8) -
  [ux] [ED-26716] Review and fix usage of querySelectors in renderer table
- Updated dependencies

## 113.1.1

### Patch Changes

- Updated dependencies

## 113.1.0

### Minor Changes

- [#120472](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/120472)
  [`73c800ab5f2fc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/73c800ab5f2fc) -
  ED-26766 update adf-schema from 47.2.1 to 47.6.0 and adf-schema-json from 1.27.0 to 1.31.0

### Patch Changes

- Updated dependencies

## 113.0.3

### Patch Changes

- Updated dependencies

## 113.0.2

### Patch Changes

- [#120533](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/120533)
  [`f1bec731e278f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f1bec731e278f) -
  Adds a `sideEffects` field to ensure this package does not have Compiled styles tree-shaken in the
  future to avoid an accidental regression.

  This is related to
  https://community.developer.atlassian.com/t/rfc-73-migrating-our-components-to-compiled-css-in-js/85953

## 113.0.1

### Patch Changes

- Updated dependencies

## 113.0.0

### Major Changes

- [#117363](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/117363)
  [`10a0f7f6c2027`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/10a0f7f6c2027) -
  This package's `peerDependencies` have been adjusted for `react` and/or `react-dom` to reflect the
  status of only supporting React 18 going forward. No explicit breaking change to React support has
  been made in this release, but this is to signify going forward, breaking changes for React 16 or
  React 17 may come via non-major semver releases.

  Please refer this community post for more details:
  https://community.developer.atlassian.com/t/rfc-78-dropping-support-for-react-16-and-rendering-in-a-react-18-concurrent-root-in-jira-and-confluence/87026

### Minor Changes

- [#116198](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/116198)
  [`3f2a72e33616f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3f2a72e33616f) -
  ED-26667 remove borders for the Editor status node

### Patch Changes

- Updated dependencies

## 112.15.0

### Minor Changes

- [#116362](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/116362)
  [`4f47b49b5e735`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4f47b49b5e735) -
  [ED-26419] Add skipValidation for LCM nested renderer

## 112.14.6

### Patch Changes

- Updated dependencies

## 112.14.5

### Patch Changes

- [#114887](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/114887)
  [`a58aaaa91e54e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a58aaaa91e54e) -
  [ux] update aria label for panel icon
- Updated dependencies

## 112.14.4

### Patch Changes

- Updated dependencies

## 112.14.3

### Patch Changes

- [#115185](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/115185)
  [`74cb18f37ede7`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/74cb18f37ede7) -
  EDF-2469: Migrate usages of useAIThemeColor to colour constants or tokens.

## 112.14.2

### Patch Changes

- [#112186](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/112186)
  [`9462d8ca2405a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9462d8ca2405a) -
  Bump adf-schema to 47.2.1

## 112.14.1

### Patch Changes

- [#113311](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/113311)
  [`8a101cd92e89a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8a101cd92e89a) -
  Add sticky table wrapper to selector to ensures styles target duplicated table correctly
- Updated dependencies

## 112.14.0

### Minor Changes

- [#108891](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/108891)
  [`f2cdf63d500f1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f2cdf63d500f1) -
  Removing rolled out feature gate

### Patch Changes

- Updated dependencies

## 112.13.1

### Patch Changes

- [#112949](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/112949)
  [`3204ff13be49e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3204ff13be49e) -
  [ux] ED-26481 Disable sticky headers for nested tables in renderer

## 112.13.0

### Minor Changes

- [#105322](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/105322)
  [`8876083532adc`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8876083532adc) -
  Bumped editor-prosemirror version to 7.0.0

### Patch Changes

- Updated dependencies

## 112.12.4

### Patch Changes

- [#101282](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/101282)
  [`83bbb87a1ef40`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/83bbb87a1ef40) -
  Moved deprecated ADS headingSizes object directly into this package as it is the only remaining
  consumer. This is planned to be removed soon.
- Updated dependencies

## 112.12.3

### Patch Changes

- [#110251](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/110251)
  [`b6adb9244b072`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b6adb9244b072) -
  [ux] Visual refresh of the EmbedCard component
- [#110634](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/110634)
  [`62224d53da886`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/62224d53da886) -
  [ux] [ED-26283] CSS Selector fix for table with shadows when there are nested tables. It will only
  select direct children now and not descendants which prevents unnecessary shadow on parent table
  when there is a nested table.
- Updated dependencies

## 112.12.2

### Patch Changes

- Updated dependencies

## 112.12.1

### Patch Changes

- [#106923](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/106923)
  [`5f44122535833`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5f44122535833) -
  ED-26253 Update renderer table headers selector to fix calendar macro style issues when nested in
  tables
- [#106923](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/106923)
  [`5f44122535833`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5f44122535833) -
  ED-26253 Update table css selectors so they don't get applied to table elements not owned by the
  editor and nested inside an editor table

## 112.12.0

### Minor Changes

- [#109060](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/109060)
  [`4660ec858a305`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4660ec858a305) -
  Update `React` from v16 to v18

### Patch Changes

- Updated dependencies

## 112.11.2

### Patch Changes

- [#108013](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/108013)
  [`7b0f37c8dfc41`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7b0f37c8dfc41) -
  [ux] ED-26409 remove platform_editor_external_media_comment_bugfix fg

## 112.11.1

### Patch Changes

- Updated dependencies

## 112.11.0

### Minor Changes

- [#106689](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/106689)
  [`58f30540d829f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/58f30540d829f) -
  [ux] Preventing comments data clearing on nested renders to avoid infinite rerendering

## 112.10.0

### Minor Changes

- [#104677](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/104677)
  [`2b37c68e3aa84`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2b37c68e3aa84) -
  Export additional nodes that uses `react-loosely-lazy`

## 112.9.1

### Patch Changes

- [#98097](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/98097)
  [`087604ddd0822`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/087604ddd0822) -
  Update the SSR inline script to be included on client on hydrateRoot for confluence but don't
  execute the the script on client

## 112.9.0

### Minor Changes

- [#104091](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/104091)
  [`633ced5621b07`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/633ced5621b07) -
  [ux] Calling callback even for pages without comments in order to clear comment data

### Patch Changes

- Updated dependencies

## 112.8.11

### Patch Changes

- [#105386](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/105386)
  [`d03cf19cf4251`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d03cf19cf4251) -
  [ux] ED-26349 hide external media badge when images w or h is less then 200px

## 112.8.10

### Patch Changes

- Updated dependencies

## 112.8.9

### Patch Changes

- Updated dependencies

## 112.8.8

### Patch Changes

- [#103047](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/103047)
  [`2e9d79eb2d217`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2e9d79eb2d217) -
  [ux] ED-26201 Prevent generation of table colgroup in renderer if table is nested in a table and
  columns haven't been resized
- Updated dependencies

## 112.8.7

### Patch Changes

- [#102547](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/102547)
  [`b76cc60ba170b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b76cc60ba170b) -
  Internal changes to remove deprecated typography imports.

## 112.8.6

### Patch Changes

- [#102045](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/102045)
  [`44f96aff22dd9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/44f96aff22dd9) -
  [ED-26179] clean up platform_editor_elements_dnd_nested_table
- Updated dependencies

## 112.8.5

### Patch Changes

- [#99556](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/99556)
  [`861401744086f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/861401744086f) -
  [ux] Create VisuallyHidden heading copy button for screen reader & use aria-hidden to hide nested
  heading copy from screen reader

## 112.8.4

### Patch Changes

- Updated dependencies

## 112.8.3

### Patch Changes

- [#101826](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/101826)
  [`efd5cf5ab0eb2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/efd5cf5ab0eb2) -
  ED-26205 Prevent transform of nested tables inside bodied macros for renderer only
- Updated dependencies

## 112.8.2

### Patch Changes

- Updated dependencies

## 112.8.1

### Patch Changes

- Updated dependencies

## 112.8.0

### Minor Changes

- [#98407](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/98407)
  [`1fcb5e982a41c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1fcb5e982a41c) -
  [ux] Remove showAuthTooltip from smart-card

### Patch Changes

- Updated dependencies

## 112.7.13

### Patch Changes

- [#98012](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/98012)
  [`fd9a8c58ce559`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/fd9a8c58ce559) -
  ED-25744 Removed superfluous curly bracket in nested table renderer styles which caused HOT-113841

## 112.7.12

### Patch Changes

- Updated dependencies

## 112.7.11

### Patch Changes

- [#98023](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/98023)
  [`445cdd27f00ae`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/445cdd27f00ae) -
  [ux] Adds aria-hidden to table sort button in Renderer to remove extra announcement about disabled

## 112.7.10

### Patch Changes

- Updated dependencies

## 112.7.9

### Patch Changes

- [#181096](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/181096)
  [`bb4dfee4e6379`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/bb4dfee4e6379) -
  ED-26079 Fix double renderer validation

## 112.7.8

### Patch Changes

- [#181016](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/181016)
  [`fb9a503ee55c3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/fb9a503ee55c3) -
  Add new `getColumnWidths` function which will loop through each table row, looking for the max
  number of table cells to use to render the table correctly when table resizing is enabled.

## 112.7.7

### Patch Changes

- [#179934](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/179934)
  [`be121b1cf4f54`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/be121b1cf4f54) -
  Internal changes to typography font family style definitions.
- Updated dependencies

## 112.7.6

### Patch Changes

- [#180264](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/180264)
  [`9f430235ceef5`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9f430235ceef5) -
  ED-26043 Add skipValidation to ReactRenderer

## 112.7.5

### Patch Changes

- [#179610](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/179610)
  [`bd2c53ff5831b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/bd2c53ff5831b) -
  [ux] Bug fix to remove the hover state from all the nodes which are not required

## 112.7.4

### Patch Changes

- [#178990](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/178990)
  [`99dddf300e09d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/99dddf300e09d) -
  Removed internal re-exports and use more specific imports

## 112.7.3

### Patch Changes

- [#175841](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/175841)
  [`f21aa44e58c1b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f21aa44e58c1b) -
  removing platform-datasources-enable-two-way-sync FF

## 112.7.2

### Patch Changes

- [#178053](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/178053)
  [`cb318c8c28c26`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/cb318c8c28c26) -
  Internal changes to typography.
- Updated dependencies

## 112.7.1

### Patch Changes

- Updated dependencies

## 112.7.0

### Minor Changes

- [#177219](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/177219)
  [`6d8f4a8bb02d4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6d8f4a8bb02d4) -
  [ux] fix an issue where the sllv table can be blurry in renderer in some specific setup (wide
  screen, chrome, used in a spot with limited width)

### Patch Changes

- Updated dependencies

## 112.6.16

### Patch Changes

- [#176983](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/176983)
  [`b62801c154a5b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b62801c154a5b) -
  Migrated smart-card proxied exports (linking-common, link-provider, json-ld-types) to import from
  modules directly

## 112.6.15

### Patch Changes

- [#174774](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/174774)
  [`8e4f117f6abde`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8e4f117f6abde) -
  [ux] ED-25744 Resolve styling issues with column sort and background color for nested tables
- Updated dependencies

## 112.6.14

### Patch Changes

- [#174633](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/174633)
  [`11d98912f520d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/11d98912f520d) -
  Removed internal re-exports

## 112.6.13

### Patch Changes

- [#156429](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/156429)
  [`01453825d9537`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/01453825d9537) -
  added renderer functional component behind FF as part of React18 upgrade

## 112.6.12

### Patch Changes

- [#171430](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/171430)
  [`d100d121a8a38`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d100d121a8a38) -
  [ux] Update editor's links to use design system's standards

## 112.6.11

### Patch Changes

- Updated dependencies

## 112.6.10

### Patch Changes

- Updated dependencies

## 112.6.9

### Patch Changes

- [#171014](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/171014)
  [`6163248356c63`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6163248356c63) -
  [ED-25833] Replace the following FGs with experiment `platform_editor_advanced_layouts`
  - platform_editor_advanced_layouts_breakout_resizing
  - platform_editor_advanced_layouts_pre_release_1
  - platform_editor_advanced_layouts_pre_release_2

- Updated dependencies

## 112.6.8

### Patch Changes

- [#167504](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/167504)
  [`83a2ce1f5117e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/83a2ce1f5117e) -
  Replaced deprecated typography styles with new components and tokens.
- Updated dependencies

## 112.6.7

### Patch Changes

- Updated dependencies

## 112.6.6

### Patch Changes

- Updated dependencies

## 112.6.5

### Patch Changes

- Updated dependencies

## 112.6.4

### Patch Changes

- [#165765](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/165765)
  [`3f441f30e6507`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3f441f30e6507) -
  Bump adf-schema to 46.0.0
- [#168624](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/168624)
  [`6d928c0cb9227`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6d928c0cb9227) -
  [ux] [ED-25832] Hide external image badges for atlassian.com domains
- Updated dependencies

## 112.6.3

### Patch Changes

- [#168706](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/168706)
  [`b1eef0648c061`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b1eef0648c061) -
  [ED-25767] Fix responsiveness difference in editor vs renderer

## 112.6.2

### Patch Changes

- Updated dependencies

## 112.6.1

### Patch Changes

- [#168591](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/168591)
  [`b75a552ecb1c6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b75a552ecb1c6) -
  [ED-25816] Fix: non full-width resized layout becomes full width in full-width renderer
- Updated dependencies

## 112.6.0

### Minor Changes

- [#167231](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/167231)
  [`335a373081eaf`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/335a373081eaf) -
  [ux] Added hoveredAnnotation for the renderer and the editor to accomodate the newly implemented
  comment's panel

### Patch Changes

- Updated dependencies

## 112.5.5

### Patch Changes

- [#166957](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/166957)
  [`32cc3cebd2ed7`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/32cc3cebd2ed7) -
  ED-25632 Ensure table nesting transform errors are logged to analytics. This includes an upgrade
  to core-plugin to allow it to receive an anaylytics callback.
- Updated dependencies

## 112.5.4

### Patch Changes

- Updated dependencies

## 112.5.3

### Patch Changes

- [#162554](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/162554)
  [`bb0f938202ca0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/bb0f938202ca0) -
  [ux] Advanced layout responsiveness in Editor
- Updated dependencies

## 112.5.2

### Patch Changes

- [#162726](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/162726)
  [`10223ce40d9a0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/10223ce40d9a0) -
  update status appearance for visual refresh
- Updated dependencies

## 112.5.1

### Patch Changes

- [#162141](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/162141)
  [`e292090371d60`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e292090371d60) -
  migrate expand chevron to new icon

## 112.5.0

### Minor Changes

- [#162298](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/162298)
  [`f5893b7270927`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f5893b7270927) -
  ED-25498 Integrate transformNestedTablesIncomingDocument with Editor and Renderer to transform
  nested table extensions

### Patch Changes

- Updated dependencies

## 112.4.1

### Patch Changes

- [#161210](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/161210)
  [`ffa275ccb1a59`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ffa275ccb1a59) -
  adjust temporary sticky table config options to accept an id rather than the HTMLElement
- Updated dependencies

## 112.4.0

### Minor Changes

- [#159144](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/159144)
  [`139c972d12c19`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/139c972d12c19) -
  Add calcBreakoutWithCustomWidth function which uses width attribute on breakout mark for node
  width calculation, defaults to mode if not present. Add support in renderer for breakout width

### Patch Changes

- Updated dependencies

## 112.3.2

### Patch Changes

- [#160291](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/160291)
  [`223443d621e88`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/223443d621e88) -
  [ux] Fixes default table column widths when table is nested in extension that is nested in layout

## 112.3.1

### Patch Changes

- [#159704](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/159704)
  [`03e6dc49c3d4f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/03e6dc49c3d4f) -
  Add temporary sticky header configuration options to allow consumer to set the default overflow
  parent

## 112.3.0

### Minor Changes

- [#159791](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/159791)
  [`ce28bda7a3e2a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ce28bda7a3e2a) -
  Removing deprecated `data` and `importer` prop from @atlaskit/smart-card

### Patch Changes

- [#159546](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/159546)
  [`e2dc2f10636c6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e2dc2f10636c6) -
  [ux] Layout responsiveness in renderer
- Updated dependencies

## 112.2.3

### Patch Changes

- [#157334](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/157334)
  [`c3e486551954c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c3e486551954c) -
  Adds a onLoadComplete callback for useLoadAnnotations annotations hook

## 112.2.2

### Patch Changes

- [#158723](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/158723)
  [`8ff5b01b0d37f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8ff5b01b0d37f) -
  [ED-24682] Cleanup feature flag for commenting on media in the renderer

  **@atlaskit/editor-plugin-media**: Add optional checks for the api in Comment Badges on media

- Updated dependencies

## 112.2.1

### Patch Changes

- [#159176](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/159176)
  [`8f1d77592a9dc`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8f1d77592a9dc) -
  Bump adf-schema to 44.2.0
- Updated dependencies

## 112.2.0

### Minor Changes

- [#152319](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/152319)
  [`bfa9c49e1928b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/bfa9c49e1928b) -
  [ux] Added a check to handle the case where a single non-breaking space is selected and the user
  attempts to leave a comment on it.

### Patch Changes

- Updated dependencies

## 112.1.0

### Minor Changes

- [#154932](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/154932)
  [`3c26362f19c76`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3c26362f19c76) -
  Adding support for en-ZZ i18n locale to editor package

### Patch Changes

- Updated dependencies

## 112.0.0

### Major Changes

- [#156509](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/156509)
  [`c58ae26b37318`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c58ae26b37318) -
  Fix versions for tmp-editor-statsig (major used to force dependers to release new versions)

## 111.3.3

### Patch Changes

- [#157477](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/157477)
  [`b62c7289b73f2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b62c7289b73f2) -
  ED-24722 Clean up platform.editor.media.inline-image.base-support FF

## 111.3.2

### Patch Changes

- Updated dependencies

## 111.3.1

### Patch Changes

- Updated dependencies

## 111.3.0

### Minor Changes

- [#156093](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/156093)
  [`a5156f7d85a6d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a5156f7d85a6d) -
  Changes related to the nested renderer causing multiple callback binding to the annotation click

### Patch Changes

- Updated dependencies

## 111.2.9

### Patch Changes

- [#155853](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/155853)
  [`1986c9bd0cc15`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1986c9bd0cc15) -
  [ux] ED-25409 Support comments on media for external images in renderer
- [#155735](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/155735)
  [`1beeeda29023a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1beeeda29023a) -
  Upgrades editor packages to react 18
- Updated dependencies

## 111.2.8

### Patch Changes

- [#155195](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/155195)
  [`73c97aeb48ea9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/73c97aeb48ea9) -
  Add platform_editor_support_table_in_comment_jira experiment to control table drag and drop and
  table scaling features to support new table features in jira
- [#152897](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/152897)
  [`ecafb0e3e4fdf`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ecafb0e3e4fdf) -
  [ux] [ED-25418] Fix z-indexes for media badges in renderer
- Updated dependencies

## 111.2.7

### Patch Changes

- [#154186](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/154186)
  [`5c316170d29dd`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5c316170d29dd) -
  Bump @atlaskit/adf-schema to 42.3.1
- Updated dependencies

## 111.2.6

### Patch Changes

- [#154110](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/154110)
  [`3545ee83ab026`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3545ee83ab026) -
  removed cleaned up FF from package.jsons

## 111.2.5

### Patch Changes

- Updated dependencies

## 111.2.4

### Patch Changes

- [#152851](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/152851)
  [`caba4b5434f99`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/caba4b5434f99) -
  Injects a custom interaction name to CardLoading component. This will individualise the experience
  in Performance Portal
- Updated dependencies

## 111.2.3

### Patch Changes

- [#152510](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/152510)
  [`dcf9edde7ac7b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/dcf9edde7ac7b) -
  bump adf-schema to 42.0.1
- Updated dependencies

## 111.2.2

### Patch Changes

- [#149238](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/149238)
  [`3dc5893b05a80`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3dc5893b05a80) -
  Add nodes count to renderer stats
- [#152019](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/152019)
  [`5f7f23dd0c612`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5f7f23dd0c612) -
  [ux] ED-25082: Added editor custom font tokens and use them for normal texts and paragraph texts"
- Updated dependencies

## 111.2.1

### Patch Changes

- [#150548](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/150548)
  [`e2a39fd2dd76d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e2a39fd2dd76d) -
  [ux] Fix jumpiness caused by table height change when table sticky scrollbar is renderered by
  using css visibility instead of display.

## 111.2.0

### Minor Changes

- [#151190](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/151190)
  [`a3723b1cdede2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a3723b1cdede2) -
  [ux] [ED-25037] this change bumps @atlaskit/adf-schema from 40.9.0 to 40.9.4 which makes the
  blockquote selectable, adds missing marks to the PM node spec and fixes a bug that converted
  pasted external images to media groups.

### Patch Changes

- Updated dependencies

## 111.1.10

### Patch Changes

- [#151121](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/151121)
  [`7327a31a5aaec`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7327a31a5aaec) -
  [ux] [ED-25172] Update resolvePos to handle when endContainer is a non-text node.
- Updated dependencies

## 111.1.9

### Patch Changes

- [#151050](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/151050)
  [`50e38f61af619`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/50e38f61af619) -
  cleaned up ff for extended inline-extensions

## 111.1.8

### Patch Changes

- [#150725](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/150725)
  [`46e9eccf1d0bc`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/46e9eccf1d0bc) -
  ED-24117: refactors image loader for react 18
- Updated dependencies

## 111.1.7

### Patch Changes

- [#150087](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/150087)
  [`1ef4ceed97d4d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1ef4ceed97d4d) -
  Fix CSS based renderer width fix not working in nested renderer

## 111.1.6

### Patch Changes

- Updated dependencies

## 111.1.5

### Patch Changes

- [#149031](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/149031)
  [`e6c17327bfead`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e6c17327bfead) -
  Adds presentation role to hr tag for accessibility compliance

## 111.1.4

### Patch Changes

- [#148229](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/148229)
  [`e79a40a7122b6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e79a40a7122b6) -
  Fix table offset in renderer when SSR fix is enabled
- Updated dependencies

## 111.1.3

### Patch Changes

- [#148476](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/148476)
  [`4a3547a1691e2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4a3547a1691e2) -
  Reverting change to add onLoadComplete callback for useLoadAnnotations annotations hook

## 111.1.2

### Patch Changes

- [#147736](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/147736)
  [`b6868597a50cd`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b6868597a50cd) -
  [ux] Fix table resizing when rendering with AK renderer in SSR
- Updated dependencies

## 111.1.1

### Patch Changes

- [#147863](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/147863)
  [`422082d3df962`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/422082d3df962) -
  Remove TTI tracking analytics

## 111.1.0

### Minor Changes

- [#147660](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/147660)
  [`a407a8fbc874b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a407a8fbc874b) -
  ED-24365 Support commenting inside bodied extension content in the Renderer

### Patch Changes

- Updated dependencies

## 111.0.2

### Patch Changes

- [#147547](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/147547)
  [`46defc30fb9dd`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/46defc30fb9dd) -
  Cleanup of a FF for comments on media bug fix
- Updated dependencies

## 111.0.1

### Patch Changes

- [#147384](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/147384)
  [`dd88ce6ba197e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/dd88ce6ba197e) -
  Adds a onLoadComplete callback for useLoadAnnotations annotations hook

## 111.0.0

### Major Changes

- [#147220](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/147220)
  [`07a9416026f88`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/07a9416026f88) -
  Remove showActions and showServerActions from smart-card

### Patch Changes

- [#147094](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/147094)
  [`9e12a8f47cfef`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9e12a8f47cfef) -
  [ED-24721] Clean up FF `confluence.frontend.fabric.editor.comments-on-media-analytics`
- Updated dependencies

## 110.6.0

### Minor Changes

- [#146966](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/146966)
  [`ee4562a10804e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ee4562a10804e) -
  cleaned up platform_editor_get_emoji_provider_from_config feature flag

### Patch Changes

- Updated dependencies

## 110.5.5

### Patch Changes

- [#146981](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/146981)
  [`1bb47674cd3df`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1bb47674cd3df) -
  [ED-24683] clean up `confluence.frontend.fabric.editor.comments-on-media-media-inline-bug-fix`
- [#146246](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/146246)
  [`2a4fc73d45dfd`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2a4fc73d45dfd) -
  Reverting change to add onLoadComplete callback for useLoadAnnotations annotations hook

## 110.5.4

### Patch Changes

- [#146688](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/146688)
  [`f834ba0388625`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f834ba0388625) -
  [ux] Fix double horizontal scrollbar issue on table in the Preview.

## 110.5.3

### Patch Changes

- Updated dependencies

## 110.5.2

### Patch Changes

- [#145413](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/145413)
  [`b2a211bc73d86`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b2a211bc73d86) -
  Adds a onLoadComplete callback for useLoadAnnotations annotations hook

## 110.5.1

### Patch Changes

- Updated dependencies

## 110.5.0

### Minor Changes

- [#145026](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/145026)
  [`98399b2cfafdc`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/98399b2cfafdc) -
  Remove references to showActions and showServerActions

### Patch Changes

- Updated dependencies

## 110.4.5

### Patch Changes

- [#144888](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/144888)
  [`de9029605ff53`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/de9029605ff53) -
  [ED-24681] Clean up FD `confluence.frontend.comments-on-media.bug.insert.excerpt`
- Updated dependencies

## 110.4.4

### Patch Changes

- [#144052](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/144052)
  [`f4124cac65f65`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f4124cac65f65) -
  [ux] ED-24711 Clean up feature flag for media comment video bug

## 110.4.3

### Patch Changes

- Updated dependencies

## 110.4.2

### Patch Changes

- [#142938](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/142938)
  [`c6118de2fd43e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c6118de2fd43e) -
  Adds support for platformFeatureFlags and editorExperiments in Renderer Playwright tests.

## 110.4.1

### Patch Changes

- [#143055](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/143055)
  [`a596a018303f2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a596a018303f2) -
  [ux] Use 40 as max scaling percent in comment renderer when Table scaling is enabled in Comment
  Renderer

## 110.4.0

### Minor Changes

- [#142588](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/142588)
  [`982e6ecf05d18`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/982e6ecf05d18) -
  Add data vc to some components

### Patch Changes

- Updated dependencies

## 110.3.0

### Minor Changes

- [#142806](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/142806)
  [`f73667130fb7d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f73667130fb7d) -
  [ux] Update styles for nested dnd to only apply to full page editor. Removed
  blockquoteSharedStylesNew export.

### Patch Changes

- Updated dependencies

## 110.2.2

### Patch Changes

- [#141244](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/141244)
  [`df87e6ab23533`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/df87e6ab23533) -
  Remove references to webdriver tooling in editor packages

## 110.2.1

### Patch Changes

- [#139038](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/139038)
  [`86a6dad9fb62e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/86a6dad9fb62e) -
  [ux] Enables Table sticky scrollbar in Renderer under an experiment FF.
- Updated dependencies

## 110.2.0

### Minor Changes

- [#142155](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/142155)
  [`9749eb9ba2987`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9749eb9ba2987) -
  Remove platform.editor.table.use-increased-scaling-percent feature flag

## 110.1.1

### Patch Changes

- [#140707](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/140707)
  [`972fb840acf35`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/972fb840acf35) -
  Switch from fg to experiment for media-from-url
- Updated dependencies

## 110.1.0

### Minor Changes

- [#140717](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/140717)
  [`b68c21839cdb7`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b68c21839cdb7) -
  Remove platform.comments-on-media.bug.incorrect-badge-highlight feature gate

## 110.0.4

### Patch Changes

- [#136861](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/136861)
  [`d640bacacaa13`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d640bacacaa13) -
  bumped react-magnetic-di to 3.1.4

## 110.0.3

### Patch Changes

- [#140548](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/140548)
  [`93e3974b2538e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/93e3974b2538e) -
  Fix annotation range on triple click when text containing an inline code
- [#140574](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/140574)
  [`91964e2471abb`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/91964e2471abb) -
  Select input content when select all is triggered inside an input
- Updated dependencies

## 110.0.2

### Patch Changes

- Updated dependencies

## 110.0.1

### Patch Changes

- [#139334](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/139334)
  [`30793649657c0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/30793649657c0) -
  [HOT-111629] We had an incident where the last character disappears when hitting the enter key on
  windows OS for Korean characters. Bumping to prosemirror-view@1.34.2 for the fix.
- Updated dependencies

## 110.0.0

### Major Changes

- [#139052](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/139052)
  [`6e5c1f6bbf028`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6e5c1f6bbf028) -
  removed mobile from the renderer appearance, as we no longer support this

### Patch Changes

- Updated dependencies

## 109.53.3

### Patch Changes

- [#138899](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/138899)
  [`e18d6c037fd51`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e18d6c037fd51) -
  Fix comment button disabled on triple click

## 109.53.2

### Patch Changes

- [#139453](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/139453)
  [`6ca31cec5324f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6ca31cec5324f) -
  EDF-957 Removed renderer re-render tracking analytics.

## 109.53.1

### Patch Changes

- [#138801](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/138801)
  [`eeb1f7ad41211`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/eeb1f7ad41211) -
  Adding new entry-points to editor-common to optimise bundle size and move away from "utils"
  entry-point.
- Updated dependencies

## 109.53.0

### Minor Changes

- [#137821](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/137821)
  [`e26174c7d02a6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e26174c7d02a6) -
  ED-24631 Refactor how ExternalImageBadge and CommentBadge are rendered

### Patch Changes

- Updated dependencies

## 109.52.0

### Minor Changes

- [#137755](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/137755)
  [`f3d004d4e3a3e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f3d004d4e3a3e) -
  ED-24650 fix nested node jittering issue

### Patch Changes

- [#137736](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/137736)
  [`2a88fdd213838`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2a88fdd213838) -
  Introducing new smaller refined entry-points for editor-common to reduce bundle size.
- [#137404](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/137404)
  [`adae1f3dc8fca`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/adae1f3dc8fca) -
  Switches Support Table in Comment features to use Statsig experiment instead of a Feature Gate.
- Updated dependencies

## 109.51.6

### Patch Changes

- [#136023](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/136023)
  [`462ac84782509`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/462ac84782509) -
  ED-24794: Fixed numbered column tables not scaling down in renderer
- [#137344](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/137344)
  [`00c81bdf34c46`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/00c81bdf34c46) -
  [ux] Fixes an issue where tables that existed before "Support Table in Comment" are displayed as
  centered 760px width tables when FF for Support Table in Comment is enabled.

## 109.51.5

### Patch Changes

- [#136410](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/136410)
  [`52083ca79b5dc`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/52083ca79b5dc) -
  [ux] ED-24603 Disable dragging nested nodes within table behind FF

## 109.51.4

### Patch Changes

- [#136348](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/136348)
  [`fb4fb56f1da7c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/fb4fb56f1da7c) -
  Use optimised entry-points on editor-common for browser.
- Updated dependencies

## 109.51.3

### Patch Changes

- [#136143](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/136143)
  [`851c2575d214e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/851c2575d214e) -
  Use optimised entry-points for analytics packages to reduce bundle size.
- Updated dependencies

## 109.51.2

### Patch Changes

- [#136078](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/136078)
  [`09414d7233497`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/09414d7233497) -
  ED-24507 Switch nested dnd FG to experiment and include padding changes"
- [#135911](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/135911)
  [`554309ca8fbe5`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/554309ca8fbe5) -
  ED-24371: Support new 100% scaling and 40%PTW scaling in Comment Renderer
- [#135954](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/135954)
  [`62ec64be9ed01`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/62ec64be9ed01) -
  Table alignment feature flag cleanup

## 109.51.1

### Patch Changes

- [#134066](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/134066)
  [`43a1d7aed352b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/43a1d7aed352b) -
  UNSTABLE_allowTableResizing in renderer added

## 109.51.0

### Minor Changes

- [#134423](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/134423)
  [`026952a6b9ee5`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/026952a6b9ee5) -
  [ux] EDF-1284: Cleanup platform.editor.renderer-error-boundary-for-dom-errors platform flag in
  renderer

### Patch Changes

- Updated dependencies

## 109.50.7

### Patch Changes

- [#134213](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/134213)
  [`93bd7032842ec`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/93bd7032842ec) -
  [ux] [ED-24636] Bump ADF Schema package

## 109.50.6

### Patch Changes

- [#133592](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/133592)
  [`4f2ae93fd3ff1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4f2ae93fd3ff1) -
  Updates vr tests related to datasources as the TableCell height has now become 40px
- Updated dependencies

## 109.50.5

### Patch Changes

- [`638f18de80136`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/638f18de80136) -
  Remove unused exports
- [`638f18de80136`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/638f18de80136) -
  Remove unsused code

## 109.50.4

### Patch Changes

- [#129514](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/129514)
  [`c6b7ba441248a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c6b7ba441248a) -
  Fixed an issue where changing translations to Icelandic or Romanian doesn't work

## 109.50.3

### Patch Changes

- [#133513](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/133513)
  [`be0d9eb2d3a01`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/be0d9eb2d3a01) -
  [ux] ED-23401 remove media include page feature flag

## 109.50.2

### Patch Changes

- Updated dependencies

## 109.50.1

### Patch Changes

- [#131172](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/131172)
  [`4b528c8da4120`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4b528c8da4120) -
  No putting visibility hidden on width detector childen if in SSR but no breakout inline script
- Updated dependencies

## 109.50.0

### Minor Changes

- [#130806](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/130806)
  [`0354a6dc7bfb9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0354a6dc7bfb9) -
  ENGHEALTH-9888 : Bumps React 18 in Editor

### Patch Changes

- Updated dependencies

## 109.49.0

### Minor Changes

- [#131048](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/131048)
  [`b6d65a4ed682d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b6d65a4ed682d) -
  [ux] Adds UNSTABLE_allowTableAlignment prop on Renderer to allow consumers enable Table Alignment
  feature (for now available only for Confluence)

## 109.48.0

### Minor Changes

- [#130065](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/130065)
  [`e71a357ea40dd`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e71a357ea40dd) -
  [ux] [ED-24323] Add external image badge for externally hosted images

### Patch Changes

- Updated dependencies

## 109.47.0

### Minor Changes

- [#130260](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/130260)
  [`d338ce6e4ff6e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d338ce6e4ff6e) -
  [ux] Add padding to left side of blockquote content to allow space for element drag handle

### Patch Changes

- [#129828](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/129828)
  [`814b77933fedc`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/814b77933fedc) -
  [ux] Enable Table Alignmnent in Renderer
- Updated dependencies

## 109.46.2

### Patch Changes

- Updated dependencies

## 109.46.1

### Patch Changes

- [#119417](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/119417)
  [`8cb3eccfd2a71`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8cb3eccfd2a71) -
  Fix table resizing in SSR and hydration
- Updated dependencies

## 109.46.0

### Minor Changes

- [#128347](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/128347)
  [`e33566cebd5d1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e33566cebd5d1) -
  [ED-24175] bump @atlaskit/adf-schema to 40.8.1 and @atlassian/adf-schema-json to 1.22.0 to
  promotecodeblocks & media in quotes, and nested expands in expands to full schema, and allow
  quotes in panels and decisions in lists in stage0 schema, and a validator spec change

### Patch Changes

- Updated dependencies

## 109.45.2

### Patch Changes

- [#127573](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/127573)
  [`ec71eb1c2d1c8`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ec71eb1c2d1c8) -
  adds an undefined window check to the renderer

## 109.45.1

### Patch Changes

- Updated dependencies

## 109.45.0

### Minor Changes

- [#125866](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/125866)
  [`42f304a6a5e68`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/42f304a6a5e68) -
  Excludes resolved inline comments from being read by screenreaders

### Patch Changes

- [#125830](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/125830)
  [`0886d04fff5e6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0886d04fff5e6) -
  [ux] Fix bug in dark mode for table header pasted from light mode.
- Updated dependencies

## 109.44.1

### Patch Changes

- Updated dependencies

## 109.44.0

### Minor Changes

- [#124209](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/124209)
  [`8aa1792f12ed3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8aa1792f12ed3) -
  bump @atlaskit/editor-prosemirror to 5.0.0, bump @atlaskit/adf-schema to 40.1.0

### Patch Changes

- Updated dependencies

## 109.43.0

### Minor Changes

- [#122895](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/122895)
  [`49b8c7658f3b5`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/49b8c7658f3b5) -
  [ED-24173] bump @atlaskit/adf-schema to 40.3.0 and @atlassian/adf-schema-json to 1.18.0

### Patch Changes

- Updated dependencies

## 109.42.7

### Patch Changes

- [#123311](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/123311)
  [`d3af2ef54521c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d3af2ef54521c) -
  [ux] Enables table resizing in comment renderer under a feature gate.

## 109.42.6

### Patch Changes

- [#121678](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/121678)
  [`9ca02c9c7c5ce`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9ca02c9c7c5ce) -
  created new entrypoint for startMeasure,stopMeasure,clearMeasure, deprecated those functions in
  editor-common/utils
- Updated dependencies

## 109.42.5

### Patch Changes

- [#121315](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/121315)
  [`f550b1a0c6e85`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f550b1a0c6e85) -
  [ux] ED-24237 Fix comment appearances in renderer to match editor
- [#121452](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/121452)
  [`9696ad7f5108a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9696ad7f5108a) -
  ensure nested tables don't have left alignment styles
- [#120992](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/120992)
  [`a61cfb5567823`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a61cfb5567823) -
  ED-23357 Update annotation node name calculations to avoid crashes on invalid ranges
- [#121315](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/121315)
  [`f550b1a0c6e85`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f550b1a0c6e85) -
  ED-24236 fix missing underline for draft annotations in renderer (when annotations on inline nodes
  fg is on)
- Updated dependencies

## 109.42.4

### Patch Changes

- [#120324](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/120324)
  [`9cb22ec2da5c2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9cb22ec2da5c2) -
  ED-24236 fix missing underline for draft annotations in renderer (when annotations on inline nodes
  fg is on)
- Updated dependencies

## 109.42.3

### Patch Changes

- Updated dependencies

## 109.42.2

### Patch Changes

- [#120575](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/120575)
  [`3ec789f43cde4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3ec789f43cde4) -
  Add null check for media node before attempting to create range
- Updated dependencies

## 109.42.1

### Patch Changes

- Updated dependencies

## 109.42.0

### Minor Changes

- [#118585](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/118585)
  [`88aa7acfd24eb`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/88aa7acfd24eb) -
  refactor: remove all UNSAFE\_ react APIs from @atlaskit/renderer

### Patch Changes

- Updated dependencies

## 109.41.0

### Minor Changes

- [#118748](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/118748)
  [`10bb9e2def098`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/10bb9e2def098) -
  [ux] Reduce media single max width padding for all editors except full page

### Patch Changes

- [#118372](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/118372)
  [`9f3d530e68972`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9f3d530e68972) -
  Cleanup of table ff, when table is resized and num column is enabled, the table is not in
  overflow.
- Updated dependencies

## 109.40.11

### Patch Changes

- [#118361](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/118361)
  [`5dc690bcdd97a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5dc690bcdd97a) -
  Table FF cleanup
- Updated dependencies

## 109.40.10

### Patch Changes

- [#113218](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/113218)
  [`d1b428ec29d68`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d1b428ec29d68) -
  [ED-23765] migrate inline node commenting feature flags to statsig feature gate
- Updated dependencies

## 109.40.9

### Patch Changes

- [#117398](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/117398)
  [`ff47bec4e7b6e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ff47bec4e7b6e) -
  [ux] Fix issue where inline node calculation would crash renderer
- Updated dependencies

## 109.40.8

### Patch Changes

- Updated dependencies

## 109.40.7

### Patch Changes

- [`e114f7d115e72`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e114f7d115e72) -
  increase table cell padding under FF

## 109.40.6

### Patch Changes

- [#116251](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/116251)
  [`a1184c9108a20`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a1184c9108a20) -
  ED-23648 fix feature flagging for renderer comments

## 109.40.5

### Patch Changes

- [#116410](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/116410)
  [`ce3834d457869`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ce3834d457869) -
  [ED-23887] Add unit tests for nested renderers invalid range bug fix.
- Updated dependencies

## 109.40.4

### Patch Changes

- [#116344](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/116344)
  [`12f4724969d35`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/12f4724969d35) -
  Use caption as targetNodeType instead of text for annotation event
- [#114548](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/114548)
  [`8b2d47bffb50e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8b2d47bffb50e) -
  bump adf-schema version
- Updated dependencies

## 109.40.3

### Patch Changes

- Updated dependencies

## 109.40.2

### Patch Changes

- Updated dependencies

## 109.40.1

### Patch Changes

- [#116104](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/116104)
  [`ed6b070c03e93`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ed6b070c03e93) -
  [ED-23887] fix issue where invalid range calculations led to renderer crashes.

## 109.40.0

### Minor Changes

- [`955949c077d4f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/955949c077d4f) -
  [ux] [ED-23627] Text highlighting UI review

### Patch Changes

- Updated dependencies

## 109.39.0

### Minor Changes

- [#115188](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/115188)
  [`6d33539d8ed41`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6d33539d8ed41) -
  Announcing inline comments to screenreaders on renderer

## 109.38.0

### Minor Changes

- [#115247](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/115247)
  [`251d23ff9e6c8`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/251d23ff9e6c8) -
  upgrade adf-schema version to 38.0.0

### Patch Changes

- Updated dependencies

## 109.37.0

### Minor Changes

- [#115232](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/115232)
  [`67c2dc683387a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/67c2dc683387a) -
  [ux] adding keyboard support for inline comments in renderer

### Patch Changes

- Updated dependencies

## 109.36.1

### Patch Changes

- [#112336](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/112336)
  [`a1733f8d7c4cc`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a1733f8d7c4cc) -
  [ux] ED-23648 tweak editor and renderer inline comment sizing to fit inline nodes
- Updated dependencies

## 109.36.0

### Minor Changes

- [#114477](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/114477)
  [`33e0090cf80ef`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/33e0090cf80ef) -
  ED-23785 - add `inlineNodeTypes` to `InlineCommentSelectionComponentProps`

### Patch Changes

- Updated dependencies

## 109.35.0

### Minor Changes

- [#113571](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/113571)
  [`67a148fad7f47`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/67a148fad7f47) -
  ED-23785 - add `inlineNodeTypes` to `InlineCommentSelectionComponentProps`

### Patch Changes

- Updated dependencies

## 109.34.0

### Minor Changes

- [#114156](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/114156)
  [`bc6a63af2d1d0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/bc6a63af2d1d0) -
  Bump adf-schema to 37.0.0 and adf-schema-json to 1.16.0

### Patch Changes

- [#113904](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/113904)
  [`5c0a612e2326f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5c0a612e2326f) -
  [ux] Fixes special symbols showing from left to right on renderer for headings.
- Updated dependencies

## 109.33.1

### Patch Changes

- Updated dependencies

## 109.33.0

### Minor Changes

- [#112275](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/112275)
  [`6f3058e0347a3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6f3058e0347a3) -
  ED-23734 - add `getInlineNodeTypes` function to `InlineCommentViewComponentProps`

### Patch Changes

- Updated dependencies

## 109.32.5

### Patch Changes

- [#110948](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/110948)
  [`6567f4bf996b3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6567f4bf996b3) -
  [ux] When we select caption comment, the comment badge should not be active (with FF) and rename
  prop name to mediaSingleElement
- Updated dependencies

## 109.32.4

### Patch Changes

- [#110966](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/110966)
  [`31348c335b4b3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/31348c335b4b3) -
  ED-23690 - add inlineNodeTypes property to AnnotationComponentProps
- Updated dependencies

## 109.32.3

### Patch Changes

- [#109969](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/109969)
  [`52590a0b562ef`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/52590a0b562ef) -
  ED-23690 Adds an attribute to annotation analytic events with the name of nodes inside the
  annotation range
- Updated dependencies

## 109.32.2

### Patch Changes

- [#109033](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/109033)
  [`046555d9a96ea`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/046555d9a96ea) -
  Converts LD flag to an experiment for Preserve Table Widths part two feature.

## 109.32.1

### Patch Changes

- [#109301](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/109301)
  [`a94f80cafee03`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a94f80cafee03) -
  [ux] [ED-23638] allow clicks on commented links and mentions to work.
- Updated dependencies

## 109.32.0

### Minor Changes

- [#108459](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/108459)
  [`dff16b735e876`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/dff16b735e876) -
  [ED-23613] Avoid blending background color when inline comments overlap with highlights
- [#108623](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/108623)
  [`5af1dca5d4168`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5af1dca5d4168) -
  [ux] ED-23616 Introduces support in renderer for commenting on status, emoji, date and mention
  nodes.

### Patch Changes

- [#108623](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/108623)
  [`2d2feeab0d09c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2d2feeab0d09c) -
  [ux] ED-23420 Fix various issues with commenting on inline cards in renderer.
- Updated dependencies

## 109.31.3

### Patch Changes

- Updated dependencies

## 109.31.2

### Patch Changes

- [#105930](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/105930)
  [`939b873db211`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/939b873db211) -
  [ux] Sets increased table scaling percent when FF is enabled.

## 109.31.1

### Patch Changes

- [#107304](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/107304)
  [`1ced2f2b9b2d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1ced2f2b9b2d) -
  Add display mode and layout to table node to support copy paste from renderer to editor

## 109.31.0

### Minor Changes

- [#104585](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/104585)
  [`901f576c6ea3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/901f576c6ea3) -
  [ux] Insert Excerpt should not be showing comment badge with FF

## 109.30.2

### Patch Changes

- [#106530](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/106530)
  [`94e59a7490d4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/94e59a7490d4) -
  When table width is smaller than container, scale table colwidths up before applying num col
  scaling to avoid overflow

## 109.30.1

### Patch Changes

- [#104676](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/104676)
  [`0a92fe4ddbe9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0a92fe4ddbe9) -
  Only scale columns when num columns is enabled and col widths equal container width to fix issues
  of renderer and editor mismatches

## 109.30.0

### Minor Changes

- [#101591](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/101591)
  [`0fd18de5a2e3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0fd18de5a2e3) -
  [ux] removing the isInPageInclude prop in renderer and will access isInPageInclude directly in
  HoverComponent

## 109.29.6

### Patch Changes

- [#103816](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/103816)
  [`3fb50173376f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3fb50173376f) -
  [ED-23159] Added blending styling for when highlights overlap inline comments
- Updated dependencies

## 109.29.5

### Patch Changes

- [#103178](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/103178)
  [`71c9ef285341`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/71c9ef285341) -
  ED-22930: Support for table alignment in renderer

## 109.29.4

### Patch Changes

- [#102478](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/102478)
  [`3378951608b0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3378951608b0) -
  [ED-23332] Update adf-schema package to 36.10.1
- Updated dependencies

## 109.29.3

### Patch Changes

- [#101087](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/101087)
  [`e554b1f02f8f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e554b1f02f8f) -
  Updates margin bottom to datasource blockCards in renderer.
- Updated dependencies

## 109.29.2

### Patch Changes

- [#101524](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/101524)
  [`4821570088e6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4821570088e6) -
  ED-23362 Bump ADF schema to version 36.8.1 and add support for adf validation and transformation

## 109.29.1

### Patch Changes

- [#97803](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/97803)
  [`4c1023ffb3d8`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4c1023ffb3d8) -
  [ED-23094] Ignore annotations on mediaInline node, including highlight styling,
  event(onMouseEnter, onClick) listeners, update active annotations when the node is selected or the
  cursor is right after the node

## 109.29.0

### Minor Changes

- [#99230](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/99230)
  [`8b5008e65c2c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8b5008e65c2c) -
  [ux] Feature Flag with fix for include page on media

## 109.28.2

### Patch Changes

- [#100662](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/100662)
  [`3d61cd8f2afe`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3d61cd8f2afe) -
  [ED-23355] Update annotation viewed event to with attributes nodeType and method to capture usage
  for comments on media
- Updated dependencies

## 109.28.1

### Patch Changes

- [#100619](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/100619)
  [`515f029a457a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/515f029a457a) -
  [ED-23178] VR tests for highlight text

## 109.28.0

### Minor Changes

- [#99579](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/99579)
  [`f222af5687e9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f222af5687e9) -
  Bump adf-schema to 36.3.0 and adf-schema-json to 1.14.0

### Patch Changes

- Updated dependencies

## 109.27.0

### Minor Changes

- [#97196](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/97196)
  [`b9e49dbef2a3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b9e49dbef2a3) -
  [ED-23179] Added background mark react view to renderer

### Patch Changes

- [#98285](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/98285)
  [`0225618cf16f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0225618cf16f) -
  [ux] Add auto scale when table resized and numbered column enabled.
- Updated dependencies

## 109.26.0

### Minor Changes

- [#98890](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/98890)
  [`9a61210caecb`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9a61210caecb) -
  Updating parameters of the applyDraftMode() function to return a step if an annotationId is passed
  in

### Patch Changes

- Updated dependencies

## 109.25.5

### Patch Changes

- [#98978](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/98978)
  [`b0e975e054e4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b0e975e054e4) -
  FF to fix comments on video

## 109.25.4

### Patch Changes

- [#97599](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/97599)
  [`32c3130b08fe`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/32c3130b08fe) -
  [ED-22282] Bump adf-schema to 36.1.0

## 109.25.3

### Patch Changes

- Updated dependencies

## 109.25.2

### Patch Changes

- [#97277](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/97277)
  [`c54bc21684fc`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c54bc21684fc) -
  [ux] Table should not scale down when width is locked
- Updated dependencies

## 109.25.1

### Patch Changes

- [#97698](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/97698)
  [`1c7b378c0d3b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1c7b378c0d3b) -
  [HOT-108999] We had an incident where the cursor jumps back a character in table headers for any
  language triggering composition on an empty line.This was fixed in a patch bump of
  prosemirror-view. https://github.com/ProseMirror/prosemirror-view/compare/1.33.4...1.33.5
- Updated dependencies

## 109.25.0

### Minor Changes

- [#94548](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/94548)
  [`9eacc753e6eb`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9eacc753e6eb) - -
  Update applyAnnotation action to return annotation target nodeType
  - Define MEDIA_CONTAINER for media node

### Patch Changes

- Updated dependencies

## 109.24.2

### Patch Changes

- Updated dependencies

## 109.24.1

### Patch Changes

- Updated dependencies

## 109.24.0

### Minor Changes

- [#96450](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/96450)
  [`3e582786c210`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3e582786c210) -
  Exported default node components for use with the renderer

## 109.23.2

### Patch Changes

- [#96237](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/96237)
  [`0401e7b5a88e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0401e7b5a88e) -
  [ED-23102] Bump ADF schema to version 35.12.2

## 109.23.1

### Patch Changes

- [#96489](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/96489)
  [`0055bf04acc6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0055bf04acc6) -
  Don't render comment badge on media if FF is false
- Updated dependencies

## 109.23.0

### Minor Changes

- [#94933](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/94933)
  [`7ff4fe1eecfa`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7ff4fe1eecfa) -
  Added isNestedRenderer to check for macros

## 109.22.4

### Patch Changes

- [#95715](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/95715)
  [`f036f2fd9ccf`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f036f2fd9ccf) -
  [ED-23102] Added global styles that map the custom CSS variables to background color for
  background color mark
- Updated dependencies

## 109.22.3

### Patch Changes

- [#95871](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/95871)
  [`138e1985998f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/138e1985998f) -
  [ux] Tables in comment renderer should take full width.
- Updated dependencies

## 109.22.2

### Patch Changes

- Updated dependencies

## 109.22.1

### Patch Changes

- [#94901](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/94901)
  [`da964fcdc828`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/da964fcdc828) -
  [ED-23097] Bump ADF schema to version 35.12.1

## 109.22.0

### Minor Changes

- [#90188](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/90188)
  [`a3520474fc12`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a3520474fc12) -
  move SortingIcon component from Renderer to Editor Common

### Patch Changes

- Updated dependencies

## 109.21.1

### Patch Changes

- [#94757](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/94757)
  [`22e7c4a1a8f4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/22e7c4a1a8f4) -
  add ff and fix table width issue in renderer
- Updated dependencies

## 109.21.0

### Minor Changes

- [#93519](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/93519)
  [`587934fc0174`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/587934fc0174) -
  Allow real time comments to correctly infer position of comment on media

### Patch Changes

- Updated dependencies

## 109.20.3

### Patch Changes

- [#94652](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/94652)
  [`11a68d0a971a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/11a68d0a971a) -
  Clear query params when copying link to header
- Updated dependencies

## 109.20.2

### Patch Changes

- [#92007](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/92007)
  [`85525725cb0d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/85525725cb0d) -
  Migrated to the new button component

## 109.20.1

### Patch Changes

- [#93689](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/93689)
  [`5ba5d2b4a9ac`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5ba5d2b4a9ac) -
  Updating adf-schema version to 35.10.0

## 109.20.0

### Minor Changes

- [#91934](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/91934)
  [`b76a78c6a199`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b76a78c6a199) -
  bumped editor-prosemirror version to 4.0.0

### Patch Changes

- [#93451](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/93451)
  [`33ccdcc238ab`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/33ccdcc238ab) -
  [ED-22917] Wrap inline cards in data attributes used by clipboard handlers, and annotation
  calculations.
- Updated dependencies

## 109.19.5

### Patch Changes

- [#92426](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/92426)
  [`32c76c7c225c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/32c76c7c225c) -
  Bump adf-schema to 35.9.2 to support table alignment options
- Updated dependencies

## 109.19.4

### Patch Changes

- [#91941](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/91941)
  [`fded4cd65773`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/fded4cd65773) -
  [ED-22917] fixes position calculation logic for comments on commented inline cards
- [#92745](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/92745)
  [`0058e08c0a70`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0058e08c0a70) -
  Revert fix for "Allow realtime comments to correctly infer position of comment on media"
  (HOT-108750)

## 109.19.3

### Patch Changes

- [#92483](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/92483)
  [`bd8804c2b4ad`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/bd8804c2b4ad) -
  Allow realtime comments to correctly infer position of comment on media

## 109.19.2

### Patch Changes

- [#91468](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/91468)
  [`4ad8a0bc6051`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4ad8a0bc6051) -
  Fixes preview linking and annotation flow on media with annotation

## 109.19.1

### Patch Changes

- [#91808](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/91808)
  [`00e5dcfdf240`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/00e5dcfdf240) -
  [ux] Does not add comment button on hover on media that is inside comment or inline comment
  rendereres

## 109.19.0

### Minor Changes

- [#90964](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/90964)
  [`6e7df33eb280`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6e7df33eb280) -
  [ux] [ED-22992] Auto-dismiss comment button on media if mouse rolling away from media and comment
  popup, remove popup position transition so that popup does not appear sliding across the page when
  mouse moving from one media to another

### Patch Changes

- Updated dependencies

## 109.18.1

### Patch Changes

- [#90969](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/90969)
  [`e6b63a9cbe78`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e6b63a9cbe78) -
  Fix issues with comment hover for media nodes

## 109.18.0

### Minor Changes

- [#90742](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/90742)
  [`f893b885cc0a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f893b885cc0a) -
  [ux] Add comment on media badge states

### Patch Changes

- [#90680](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/90680)
  [`876804648156`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/876804648156) -
  ED-22917 fix comment positioning logic to account for inline-card comments
- [#91106](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/91106)
  [`b6ffa30186b9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b6ffa30186b9) -
  Bump ADF-schema package to version 35.0.0
- [#89296](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/89296)
  [`14a5e5877b97`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/14a5e5877b97) -
  [ux] [ED-22875] - Removed borders from multi-bodied extensions
- Updated dependencies

## 109.17.3

### Patch Changes

- [#89790](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/89790)
  [`38cbee5b6ee4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/38cbee5b6ee4) -
  Adds errorboundary around bodiedExtension to try to get more error info

## 109.17.2

### Patch Changes

- [#86368](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/86368)
  [`8499e6f0fef4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8499e6f0fef4) -
  Remove custom-table-width feature flag
- Updated dependencies

## 109.17.1

### Patch Changes

- [#89893](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/89893)
  [`8103423f9266`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8103423f9266) -
  [ED-22909] Update media content wrap dom with annotation draft related data attributes so that
  create dialog can be correctly positioned next to media

## 109.17.0

### Minor Changes

- [#88000](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/88000)
  [`61b44e565851`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/61b44e565851) -
  [ux] FF clean up platform.editor.show-embed-card-frame-renderer

### Patch Changes

- Updated dependencies

## 109.16.1

### Patch Changes

- [#88763](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/88763)
  [`9fcd30347b0c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9fcd30347b0c) -
  [ux] Removed annotation styling for media in editor and renderer
- Updated dependencies

## 109.16.0

### Minor Changes

- [#89299](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/89299)
  [`b462593ddae0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b462593ddae0) -
  [ED-22909] Update AnnotationRangeDispatchContext with actions to set and clear draft range for
  hover component

### Patch Changes

- [#89269](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/89269)
  [`78ee8b68398b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/78ee8b68398b) -
  Add onClick functionality to comment badge renderer
- Updated dependencies

## 109.15.3

### Patch Changes

- [#88742](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/88742)
  [`6771cedeadd3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6771cedeadd3) -
  Add UI for comment badge in Renderer, clean up props

## 109.15.2

### Patch Changes

- [#88323](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/88323)
  [`b56b60b50087`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b56b60b50087) -
  Support nested annotation marks for media nodes in renderer
- Updated dependencies

## 109.15.1

### Patch Changes

- [#87575](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/87575)
  [`d528eb09243a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d528eb09243a) -
  Update renderer to force skip context media client

## 109.15.0

### Minor Changes

- [#87820](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/87820)
  [`120f76a32bf9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/120f76a32bf9) -
  [ED-22819]
  - Update ApplyAnnotation to return `step` of type AddNodeMarkStep for annotation on media and
    correct `doc` that includes newly add annotation mark
  - Make media node read in data attributes so that it shows data-renderer-start-pos

### Patch Changes

- Updated dependencies

## 109.14.0

### Minor Changes

- [#87313](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/87313)
  [`1789491c0687`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1789491c0687) -
  [ED-22804] Update renderer action deleteAnnotation to function with media node

### Patch Changes

- Updated dependencies

## 109.13.1

### Patch Changes

- [#86408](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/86408)
  [`6bff86c31d81`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6bff86c31d81) -
  Clean up feature flag for increasing visibility of table scroll shadows

## 109.13.0

### Minor Changes

- [#86103](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/86103)
  [`af2544086b27`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/af2544086b27) -
  Changed comment create mutation to send pos if comment is added to a block node

### Patch Changes

- Updated dependencies

## 109.12.5

### Patch Changes

- [#86429](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/86429)
  [`f7ed11720c73`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f7ed11720c73) -
  ED-22675: removes redundant attribute from editor html button, adds gemini error log pattern
- [#86724](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/86724)
  [`718a9aa2424d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/718a9aa2424d) -
  [ED-22607] Remove references to maxFrames for multi bodied extensions and bump adf-schema from
  35.7.0 to 35.8.0

## 109.12.4

### Patch Changes

- [#85294](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/85294)
  [`be63992e342e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/be63992e342e) -
  Fixes bug regarding datasources not expanding to full width in renderer

## 109.12.3

### Patch Changes

- [#85984](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/85984)
  [`3689328bd7c4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3689328bd7c4) -
  Fix resolvePos for renderer TextHighlight

## 109.12.2

### Patch Changes

- [#85922](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/85922)
  [`9cb0eef56b9d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9cb0eef56b9d) -
  Adjusted renderer TextHighlighter API added more tests and fixed off by 1 error

## 109.12.1

### Patch Changes

- [#85780](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/85780)
  [`f9127d5f97ed`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f9127d5f97ed) -
  Add marks to TextHighlighter component

## 109.12.0

### Minor Changes

- [#85610](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/85610)
  [`9e962c72289e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9e962c72289e) -
  Adding UNSTABLE_textHighlight API to renderer. It allows to wrap text that matches a RegEx in a
  provided React Component.

### Patch Changes

- Updated dependencies

## 109.11.2

### Patch Changes

- [#84404](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/84404)
  [`eb8c1300b8ee`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/eb8c1300b8ee) -
  Click on media with annotation will no longer open the annotation view behind the media preview

## 109.11.1

### Patch Changes

- [#85141](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/85141)
  [`eb4d99e5be1e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/eb4d99e5be1e) -
  Adding a try-catch around selection validation to prevent errors being thrown by nested renderers

## 109.11.0

### Minor Changes

- [#84616](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/84616)
  [`57b0c76cdce6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/57b0c76cdce6) -
  Adding support for draft ranges in selection component for renderer annotation provider

### Patch Changes

- Updated dependencies

## 109.10.7

### Patch Changes

- [#83297](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/83297)
  [`6b1707c169e0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6b1707c169e0) -
  The internal composition of this component has changed. There is no expected change in behaviour.

## 109.10.6

### Patch Changes

- [#84179](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/84179)
  [`8bd86714a915`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8bd86714a915) -
  Fixed annotation highlight support for media elements by allow mark to be changed to a block level
  element

## 109.10.5

### Patch Changes

- [#82755](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/82755)
  [`c204f74b46a5`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c204f74b46a5) -
  The media renderer node will now correctly render annotation marks if/when they're applied to the
  node.
- Updated dependencies

## 109.10.4

### Patch Changes

- [#81323](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/81323)
  [`88bfdbce168d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/88bfdbce168d) -
  [EDF-426] Added special handling for dom errors in renderer to resolve DOM errors from Google
  translate interactions. This is behind a platform flag
  (platform.editor.renderer-error-boundary-for-dom-errors) and adds a new analytics event
  (CAUGHT_DOM_ERROR).

## 109.10.3

### Patch Changes

- [#83164](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/83164)
  [`4d25a598eda2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4d25a598eda2) -
  [ux] Update alignment for summary block error text

## 109.10.2

### Patch Changes

- [#81777](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/81777)
  [`c6d7a5378751`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c6d7a5378751) -
  Bump adf-schema to 35.7.0

## 109.10.1

### Patch Changes

- [#83116](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/83116)
  [`8d4e99057fe0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8d4e99057fe0) -
  Upgrade Typescript from `4.9.5` to `5.4.2`
- Updated dependencies

## 109.10.0

### Minor Changes

- [#78436](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/78436)
  [`89ff7202e5fe`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/89ff7202e5fe) -
  The annotation comment provider will now accept a new hoverComponent which is displayed by the
  annotation ui when specific block nodes are rolled over by the users mouse

### Patch Changes

- Updated dependencies

## 109.9.0

### Minor Changes

- [#82078](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/82078)
  [`76ecf197027a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/76ecf197027a) -
  Setting the range to null on the useEffect clean up function and removed range from dependancy
  array to avoid the infinite loop

## 109.8.4

### Patch Changes

- [#76893](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/76893)
  [`8d781cb52f84`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8d781cb52f84) -
  [ux] Add support for datasource column wrapping controls
- Updated dependencies

## 109.8.3

### Patch Changes

- [#81759](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/81759)
  [`912bb3a58129`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/912bb3a58129) -
  fix regression issue of WidthProvider in renderer used when hover template marco inline extension

## 109.8.2

### Patch Changes

- [#81133](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/81133)
  [`ad1f563ea96b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ad1f563ea96b) -
  [ux] ED-22503 Styling for annotations on the inline card for edit and render view

## 109.8.1

### Patch Changes

- [#80679](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/80679)
  [`104eb9443b7e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/104eb9443b7e) -
  ED-22553 Updating adf-schema version to 35.6.0

## 109.8.0

### Minor Changes

- [#80781](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/80781)
  [`972cc5041482`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/972cc5041482) -
  useEffect creates a closure, so we need to assign the exact props passed to useUserSelectionRange

## 109.7.7

### Patch Changes

- [#80085](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/80085)
  [`7febfed958dd`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7febfed958dd) -
  Update usage of `React.FC` to explicity include `children`

## 109.7.6

### Patch Changes

- [#80549](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/80549)
  [`8167ff5eb362`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8167ff5eb362) -
  [ux] Revert change to renderer embed card styling for margin.
- Updated dependencies

## 109.7.5

### Patch Changes

- [#80518](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/80518)
  [`e0d5e8fd9495`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e0d5e8fd9495) -
  Migrates some style calls to a slightly different object syntax and other minor cleanup around
  eslint rules.
- [#80170](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/80170)
  [`25cea639817f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/25cea639817f) -
  [ux] Migrate to use tokens. The padding on the top of the editor in full-page has changed from
  50px to 48px.
- [#80427](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/80427)
  [`cc0e2b5dba10`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/cc0e2b5dba10) -
  React 18 types for renderer (missed eslint issues)
- Updated dependencies

## 109.7.4

### Patch Changes

- [#79608](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/79608)
  [`81ae5b4e3713`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/81ae5b4e3713) -
  Fix inline rendering for inline extension nodes in View mode

## 109.7.3

### Patch Changes

- [#79344](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/79344)
  [`b6bc418abde3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b6bc418abde3) -
  CXP-3050 Enforced design tokens and primitives on media-card

## 109.7.2

### Patch Changes

- [#75947](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/75947)
  [`43549c3789b1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/43549c3789b1) -
  Migrate @atlaskit/editor-core to use declarative entry points

## 109.7.1

### Patch Changes

- [#78877](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/78877)
  [`e5ca78a1788d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e5ca78a1788d) -
  Upgrade @atlaskit/renderer types to be React 18 compatible

## 109.7.0

### Minor Changes

- [#63691](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/63691)
  [`02293e70771b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/02293e70771b) -
  add allowWidthDetector option to be used to skip width detector in renderer, to make media single
  works in inline extension like excerpt include

### Patch Changes

- Updated dependencies

## 109.6.3

### Patch Changes

- [#78224](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/78224)
  [`6b4c9dd4ad34`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6b4c9dd4ad34) -
  ED-22219: adf-schema updated to 35.5.2
- Updated dependencies

## 109.6.2

### Patch Changes

- [#75568](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/75568)
  [`cf557c64b311`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/cf557c64b311) -
  Updated CardErrorBoundary to pass error and datasourceId to
  LazyLoadedDatasourceRenderFailedAnalyticsWrapper
- Updated dependencies

## 109.6.1

### Patch Changes

- [#75436](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/75436)
  [`bfcf32bb4fa3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/bfcf32bb4fa3) -
  [ux] ED-21941 Disable resize/layout options for table, media and extension when added to MBE.
  Table rendering fixed for Confluence editor

## 109.6.0

### Minor Changes

- [#76262](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/76262)
  [`19f46b47a53f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/19f46b47a53f) -
  Adding new AnnotationUpdateEvent to deselect all annotations

### Patch Changes

- Updated dependencies

## 109.5.2

### Patch Changes

- [#75775](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/75775)
  [`d0cee3285a1a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d0cee3285a1a) -
  ED-22287: Adding 16px right padding to panel for all elements. Also using 12px for the no-icon
  usecase.
- Updated dependencies

## 109.5.1

### Patch Changes

- [#74946](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/74946)
  [`6a1fca4dee65`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6a1fca4dee65) -
  [ux] Media Inline Images now support previewer when clicked in renderer

## 109.5.0

### Minor Changes

- [#74783](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/74783)
  [`84e3254e4558`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/84e3254e4558) -
  migration to declarative entry points for renderer

## 109.4.7

### Patch Changes

- [#74333](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/74333)
  [`600bcf196eab`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/600bcf196eab) -
  [ux] ED-21950: CSS fixes related to MBE

## 109.4.6

### Patch Changes

- [#73177](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/73177)
  [`22452599ed8f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/22452599ed8f) -
  Move styling for certain packages to tokens.

## 109.4.5

### Patch Changes

- Updated dependencies

## 109.4.4

### Patch Changes

- [#72231](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/72231)
  [`edf38e369597`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/edf38e369597) -
  ED-21768 enable ssr for inline image

## 109.4.3

### Patch Changes

- [#72081](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/72081)
  [`4487160917d2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4487160917d2) -
  [ux] ED-22052: adds button type attribute to non atlaskit button instances

## 109.4.2

### Patch Changes

- [#71201](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/71201)
  [`1b48cdd3c074`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1b48cdd3c074) -
  ED-21767 fixed dom structure for inline images.
- Updated dependencies

## 109.4.1

### Patch Changes

- [#68572](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/68572)
  [`15d407fe5143`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/15d407fe5143) -
  Upgrading @atlaskit/editor-prosemirror dependency

## 109.4.0

### Minor Changes

- [#69866](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/69866)
  [`c0bf12e2229c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c0bf12e2229c) -
  Adding a new export for the Renderer and the AnnotationsWrapper to allow consumers to choose if
  they want annotations

## 109.3.1

### Patch Changes

- [#70152](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/70152)
  [`53ed3673df28`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/53ed3673df28) -
  Updating adf-schema version to 35.5.1

## 109.3.0

### Minor Changes

- [#68535](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/68535)
  [`9d9c89e4ff0c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9d9c89e4ff0c) -
  Implement smart-card actionOptions prop within editor and expose prop to editor and renderer
- [#69296](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/69296)
  [`de8513419971`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/de8513419971) -
  EDF-26 Cleaned up platform.editor.use-lch-for-color-inversion_1qv8ol feature flag. Text and table
  cell background colors now use the LCH inversion method by default.

### Patch Changes

- [#69403](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/69403)
  [`a0f886ed02f4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a0f886ed02f4) -
  fix blurriness in images by reverting to using container width for media single
- [#68264](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/68264)
  [`daa71f6aa162`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/daa71f6aa162) -
  [ux] ED-21883: Updated MultiBodied Extension related CSS and selections
- Updated dependencies

## 109.2.7

### Patch Changes

- [#67831](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/67831)
  [`6027f6646d15`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6027f6646d15) -
  Fix table scroll when pressing CMD+A to select all

## 109.2.6

### Patch Changes

- Updated dependencies

## 109.2.5

### Patch Changes

- [#68067](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/68067)
  [`5b13ed605a1b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5b13ed605a1b) -
  ED-21828 -fix layouts for wide inline images

## 109.2.4

### Patch Changes

- [#67197](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/67197)
  [`cb5f569a1b4a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/cb5f569a1b4a) -
  ED-21819 support copy inline image from renderer

## 109.2.3

### Patch Changes

- [#66919](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/66919)
  [`d23cba211264`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d23cba211264) -
  Added a unsupported node type counts map to the unsupported content level tracking analytics
  event. This will provide information as to the type of unsupported nodes being encountered by user
  and help with debuggging the issue.
- [#67106](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/67106)
  [`f35f74b0b1e5`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f35f74b0b1e5) -
  fix embed link overlaps table sticky header in Renderer

## 109.2.2

### Patch Changes

- [#65494](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/65494)
  [`14c48a2fa93d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/14c48a2fa93d) -
  Moved the example helpers from the test utlity library to editor-core
- [#65444](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/65444)
  [`3fe0f77f03fb`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3fe0f77f03fb) -
  Added type to expand button in Renderer & prevent default behaviour on click

## 109.2.1

### Patch Changes

- [#65031](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/65031)
  [`a00094111b5a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a00094111b5a) -
  ED-21609 Update adf-schema to 35.3.0
- Updated dependencies

## 109.2.0

### Minor Changes

- [#64836](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/64836)
  [`f3e1604287a9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f3e1604287a9) -
  ED-20879 add ssr support for mediaInline

### Patch Changes

- [#64281](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/64281)
  [`b523d60b380c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b523d60b380c) -
  Remove legacy theming logic from @atlaskit/editor-core and @atlaskit/renderer. Theming is still
  available via @atlaskit/tokens.
- [#64694](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/64694)
  [`8d601c3ee546`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8d601c3ee546) -
  ED-21174 Cleaned up FF from ED-19147 and updated testcases
- [#63266](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/63266)
  [`630f6c9fc80c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/630f6c9fc80c) -
  ED-21576: Added new Example for MBE - Interactive Fake Tabs
- Updated dependencies

## 109.1.6

### Patch Changes

- [#64546](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/64546)
  [`105de5d67d78`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/105de5d67d78) -
  ED-21733 fix style for inline image with link mark
- Updated dependencies

## 109.1.5

### Patch Changes

- [#63612](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/63612)
  [`ce40b4308ec7`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ce40b4308ec7) -
  Fix an issue with datasource table where rendering inside another component causes it to overflow
  beyound the parent component.
- Updated dependencies

## 109.1.4

### Patch Changes

- [#63354](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/63354)
  [`0b49755d1170`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0b49755d1170) -
  [ux] Include embed card frame as part of its width when frameStyle is set to "show" and show embed
  frame by default in renderer

## 109.1.3

### Patch Changes

- [#63477](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/63477)
  [`a4168e118d27`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a4168e118d27) -
  Add visual regression test for media single sized between default and full width

## 109.1.2

### Patch Changes

- [#63384](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/63384)
  [`0537b3f0a76d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0537b3f0a76d) -
  [ED-11625] Avoid that Mod+Shift+A shortcut gets intercepted in Renderer as part of the select all
  trap
- Updated dependencies

## 109.1.1

### Patch Changes

- [#62765](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/62765)
  [`ec6a2bbae20e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ec6a2bbae20e) -
  ED-21606: Width options support for MBE renderer and adding back edit option on toolbar

## 109.1.0

### Minor Changes

- [#61685](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/61685)
  [`ac1ec9ea4cd3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ac1ec9ea4cd3) -
  [ux] Add border mark support to mediaInline in Editor/Renderer

### Patch Changes

- Updated dependencies

## 109.0.5

### Patch Changes

- [#61676](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/61676)
  [`0d892d819bab`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0d892d819bab) -
  [ux] Updated tests and mediaInline node to mock inline files correctly
- [#62545](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/62545)
  [`85392e5f9be9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/85392e5f9be9) -
  Remove legacy theming logic from the @atlaskit/editor-common package. Theming is still available
  via @atlaskit/tokens.
- Updated dependencies

## 109.0.4

### Patch Changes

- [#61923](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/61923)
  [`04e38cfe9e90`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/04e38cfe9e90) -
  Remove legacy theming logic from all Editor plugin packages. Theming is still available via the
  @atlaskit/tokens package.
- Updated dependencies

## 109.0.3

### Patch Changes

- [#62165](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/62165)
  [`b44ac0968d79`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b44ac0968d79) -
  [ED-21562] Bump @atlaskit/adf-schema to 35.2.0 for border mark update

## 109.0.2

### Patch Changes

- [#61186](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/61186)
  [`56c310f67664`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/56c310f67664) -
  [ED-20481] Update media breakout calculation in SSR mode for pixel resizing experience

## 109.0.1

### Patch Changes

- [#60167](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/60167)
  [`ae0930df4bfa`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ae0930df4bfa) -
  Renamed supportReact18 to runReact18

## 109.0.0

### Major Changes

- [#59319](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/59319)
  [`d2e34e936bf2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d2e34e936bf2) -
  [ED-15859] Clean up restartNumberedLists feature flag and set this feature as the default
  behaviour for ordered lists. Currently this feature is only rolled out in Confluence so this
  change will roll it out to all other products which adopt this version.

## 108.21.1

### Patch Changes

- [#60973](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/60973)
  [`0d9d4d239318`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0d9d4d239318) -
  [ux] [ED-21530] Fix bug in list styling where unordered and ordered lists have different left
  padding when restart numbered lists feature flag is enabled
- Updated dependencies

## 108.21.0

### Minor Changes

- [#59780](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/59780)
  [`31d9b09ffea0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/31d9b09ffea0) -
  ED-20985 use mediaClientContext to replace getMediaClient

## 108.20.10

### Patch Changes

- Updated dependencies

## 108.20.9

### Patch Changes

- [#60504](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/60504)
  [`fdd20fa0201f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/fdd20fa0201f) -
  ED-21506: multiBodiedExtension- Fix issues with Renderer

## 108.20.8

### Patch Changes

- [#60808](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/60808)
  [`f509a21be124`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f509a21be124) -
  ED-21506: @atlaskit/adf-schema upgraded to 35.1.1 to support renderer for MBE

## 108.20.7

### Patch Changes

- Updated dependencies

## 108.20.6

### Patch Changes

- [#58246](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/58246)
  [`a381b2599716`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a381b2599716) -
  ED-21371 Update adf-schema to 35.1.0

## 108.20.5

### Patch Changes

- [#59951](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/59951)
  [`a42a17e8af1b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a42a17e8af1b) -
  ED-21106: Remove nonPrivacySafeAttributes from editor operational events

## 108.20.4

### Patch Changes

- [#58702](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/58702)
  [`f49d6c29036c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f49d6c29036c) -
  [ux] ED-20924 Fixed smart card avatar being cut off on safari by preventing the code block in
  lists fix for li elements in cards.

## 108.20.3

### Patch Changes

- [#59245](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/59245)
  [`0faff8fd352b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0faff8fd352b) -
  ED-20980 implemented default size for inline images.
- Updated dependencies

## 108.20.2

### Patch Changes

- [#57137](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/57137)
  [`a02f991bd476`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a02f991bd476) -
  Update and remove various visual regression tests and snapshots in @atlaskit/editor-core and
  @atlaskit/renderer related to the deprecated legacy theming system.
- Updated dependencies

## 108.20.1

### Patch Changes

- [#59485](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/59485)
  [`724d7b798878`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/724d7b798878) -
  Accessiblity: Fixes 'Copy link to heading' icon not showing when navigated through keyboard tab

## 108.20.0

### Minor Changes

- [#58963](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/58963)
  [`f66aaa97f90e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f66aaa97f90e) -
  Revert "Merge pull request #58452 in CONFCLOUD/confluence-frontend from
  ED-20985-use-mediaClientContext-in-renderer-m to master"

## 108.19.0

### Minor Changes

- [#58884](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/58884)
  [`a149612dc46d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a149612dc46d) -
  [ux] Added support for Media Inline Image Card in Editor and Renderer

### Patch Changes

- [#59147](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/59147)
  [`f12e489f23b0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f12e489f23b0) -
  Re-build and deploy packages to NPM to resolve React/Compiled not found error (HOT-106483).
- [#58527](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/58527)
  [`900c6892df7e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/900c6892df7e) -
  Small fix on Renderer example page

## 108.18.0

### Minor Changes

- [#58452](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/58452)
  [`320b83ce7502`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/320b83ce7502) -
  ED-20985 use mediaClientContext to replace getMediaClient

## 108.17.4

### Patch Changes

- [#58763](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/58763)
  [`0fdbd64522bf`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0fdbd64522bf) -
  update ADF schema

## 108.17.3

### Patch Changes

- Updated dependencies

## 108.17.2

### Patch Changes

- [#57185](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/57185)
  [`f2c6be423042`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f2c6be423042) -
  Feature flag cleanup platform.editor.disable-default-width-table-scaling-renderer and updated
  relevant snapshots
- Updated dependencies

## 108.17.1

### Patch Changes

- [#56790](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/56790)
  [`ff577a7969d4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ff577a7969d4) -
  ED-21266: Updated @atlaskit/adf-schema to 34.0.1

## 108.17.0

### Minor Changes

- [#43569](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43569)
  [`8c40410ca78`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8c40410ca78) -
  ED-20043: MultiBodied Extension changes

### Patch Changes

- Updated dependencies

## 108.16.5

### Patch Changes

- [#43362](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43362)
  [`e4cea0e13b9`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e4cea0e13b9) - [ux]
  ED-20699 Use LCH color inversion method in dark mode, behind
  platform.editor.use-lch-for-color-inversion_1qv8ol feature flag.

## 108.16.4

### Patch Changes

- [#43417](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43417)
  [`3f3c17f0273`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3f3c17f0273) - ED-20971
  Upgrade adf-schema package to ^34.0.0
- Updated dependencies

## 108.16.3

### Patch Changes

- [#41498](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41498)
  [`73adf14896c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/73adf14896c) - Remove
  usage of legacy theming from the Code component and refactor where necessary to accomodate the
  updated API.
- Updated dependencies

## 108.16.2

### Patch Changes

- [#43419](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43419)
  [`27726a80705`](https://bitbucket.org/atlassian/atlassian-frontend/commits/27726a80705) - [ux]
  Updated borders and added grid lines in datasource tables.

## 108.16.1

### Patch Changes

- Updated dependencies

## 108.16.0

### Minor Changes

- [#43063](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43063)
  [`df4cc6a4be0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/df4cc6a4be0) - [ux]
  enable smart link hover previews by default in renderer and add opt-out prop hideHoverPreview to
  smart link options renderer prop

## 108.15.24

### Patch Changes

- [#43379](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43379)
  [`482c025520d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/482c025520d) - ED-20763
  Upgrade ADF schema version to 33.2.3 for MBE nodes.
- Updated dependencies

## 108.15.23

### Patch Changes

- [#43122](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43122)
  [`55046644e33`](https://bitbucket.org/atlassian/atlassian-frontend/commits/55046644e33) - Support
  datasources table custom column sizes

## 108.15.22

### Patch Changes

- Updated dependencies

## 108.15.21

### Patch Changes

- [#43083](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43083)
  [`5fab3712542`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5fab3712542) - Add data
  attribute to table in renderer for width
- Updated dependencies

## 108.15.20

### Patch Changes

- [#43014](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43014)
  [`f021d31543e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f021d31543e) - create
  useFileState hook versions of header and itemviewer, create list-v2, refactor MediaFileStateError
  to media-client-react
- [#42702](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42702)
  [`79e5ed8fac7`](https://bitbucket.org/atlassian/atlassian-frontend/commits/79e5ed8fac7) - ED-19543
  remove unused FF check
- [#43014](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43014)
  [`761551f78ab`](https://bitbucket.org/atlassian/atlassian-frontend/commits/761551f78ab) -
  Implement useFileState hook on Media Viewer under Version 2
- Updated dependencies

## 108.15.19

### Patch Changes

- Updated dependencies

## 108.15.18

### Patch Changes

- [#42725](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42725)
  [`a05b3548339`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a05b3548339) - [ux]
  ED-20700 Clean up color inversion feature flag

## 108.15.17

### Patch Changes

- Updated dependencies

## 108.15.16

### Patch Changes

- [#41659](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41659)
  [`a0c97a19dba`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a0c97a19dba) - Remove
  unused utils and depreciated exports in mediaClient.
- [#42195](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42195)
  [`09876d718cc`](https://bitbucket.org/atlassian/atlassian-frontend/commits/09876d718cc) - add back
  important styles to nested table, fixes table in expand width issue
- Updated dependencies

## 108.15.15

### Patch Changes

- [#40326](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40326)
  [`596e7daf364`](https://bitbucket.org/atlassian/atlassian-frontend/commits/596e7daf364) - [ux]
  ED-20037 feat(adf-schema): invert custom tableCell backgrounds in dark mode

## 108.15.14

### Patch Changes

- [#41531](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41531)
  [`7301110e9d4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7301110e9d4) - [ux]
  remove force width in editor table container to fix right shadow

## 108.15.13

### Patch Changes

- [#41521](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41521)
  [`3787f4e37c7`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3787f4e37c7) - Fix
  smart link embed url display veritically on ssr when the renderer is full width.

## 108.15.12

### Patch Changes

- [#41589](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41589)
  [`ed53fde1ce5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ed53fde1ce5) - Add a
  unit test for inline SSR script for renderer breakout

## 108.15.11

### Patch Changes

- [#41579](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41579)
  [`826ee5c6530`](https://bitbucket.org/atlassian/atlassian-frontend/commits/826ee5c6530) - Handle
  comment nodes in Media SSR inline script

## 108.15.10

### Patch Changes

- [#40745](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40745)
  [`dbc9194d7e1`](https://bitbucket.org/atlassian/atlassian-frontend/commits/dbc9194d7e1) -
  CardErrorBoundary now uses lazy loaded DatasourceRenderFailedAnalyticsWrapper
- Updated dependencies

## 108.15.9

### Patch Changes

- [#41151](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41151)
  [`d6300ceb512`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d6300ceb512) - Pass
  through allowCaptions from media prop to mediaSingle

## 108.15.8

### Patch Changes

- [#40912](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40912)
  [`1b1cb811d4d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1b1cb811d4d) -
  [ED-20170] Fix telepointer being duplicated when renderer telepointer feature flag is on
- [#40912](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40912)
  [`050cf3ed98f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/050cf3ed98f) -
  [ED-19844] Fix issue where mutation observer was being created in SSR environments

## 108.15.7

### Patch Changes

- [#39749](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39749)
  [`e6b69f455c3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e6b69f455c3) - Connect
  yarn changeset to packages, upgrade adf-schema

## 108.15.6

### Patch Changes

- [#40718](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40718)
  [`c1d4b48bdd9`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c1d4b48bdd9) - WHAT:
  This change removes plugin exports from editor-core that were used only for the mobile bridge.

  This includes:
  - All plugin keys
  - Plugin commands
  - Plugin types

  The full list is:
  - EditorFeatureFlags (available via '@atlaskit/editor-common/types' as `FeatureFlags`)
  - EmojiResource (available via '@atlaskit/emoji/resource' as `EmojiResource`)
  - mediaPlugin
  - insertMediaSingleNode
  - CustomMediaPicker
  - mediaPluginKey
  - textColorPluginKey
  - TextColorPluginState
  - changeColor
  - CodeBlockPlugin
  - PanelPlugin
  - subscribeToToolbarAndPickerUpdates
  - subscribeTypeAheadUpdates
  - TextFormattingInputMethodToolbar
  - TextFormattingInputMethodBasic
  - createTable
  - insertTaskDecisionCommand
  - TaskDecisionInputMethod
  - EventDispatcher
  - statusPluginKey
  - StatusState
  - StatusType
  - DatePluginState
  - insertDate
  - openDatePicker
  - deleteDate
  - dateToDateType
  - datePluginKey
  - commitStatusPicker
  - setStatusPickerAt
  - updateStatus
  - updateStatusWithAnalytics
  - removeStatus
  - typeAheadPluginKey
  - TypeAheadPluginState
  - setKeyboardHeight
  - setMobilePaddingTop
  - setIsExpanded
  - dedupe (available via '@atlaskit/editor-common/utils' as `dedupe`)
  - GapCursorSelection (available via '@atlaskit/editor-common/selection' as `GapCursorSelection`)
  - GapCursorSide (available via '@atlaskit/editor-common/selection' as `Side`)
  - HistoryPluginState
  - MentionPluginState
  - InsertBlockInputMethodToolbar
  - selectionPluginKey
  - SelectionData
  - SelectionDataState
  - insertExpand
  - createTypeAheadTools
  - AbstractMentionResource (available via '@atlaskit/mention/resource' as
    `AbstractMentionResource`)
  - PresenceResource (available via '@atlaskit/mention/resource' as `PresenceResource`)
  - ReactEditorView
  - BaseReactEditorView
  - getDefaultPresetOptionsFromEditorProps
  - lightModeStatusColorPalette
  - darkModeStatusColorPalette
  - PaletteColor
  - DEFAULT_BORDER_COLOR

  WHY: We have been extracting plugins out of `editor-core` and as we move them out we need to
  remove these exports as the new architecture does not support plugin keys or commands.

  This major bump will remove all remaining commands and keys in one go - some of these features
  will be accessible in a safe manner in the future via the `ComposableEditor` and the appropriate
  plugins.

  HOW: Should be no consumers using these methods currently (only mobile bridge which has been
  updated).

  If there are any issues please reach out to the #help-editor for information on how to update
  appropriately.

- [#40841](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40841)
  [`de739cb4d0b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/de739cb4d0b) - update
  renderer sticky header position to avoid flashing

## 108.15.5

### Patch Changes

- [#40666](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40666)
  [`77537cc2f90`](https://bitbucket.org/atlassian/atlassian-frontend/commits/77537cc2f90) -
  ED-20094-fix-media-SSR

## 108.15.4

### Patch Changes

- Updated dependencies

## 108.15.3

### Patch Changes

- [#40454](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40454)
  [`1b31bd53b23`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1b31bd53b23) - [ux]
  [ECA11Y-89] Added aria-label for sortable table header cell button

## 108.15.2

### Patch Changes

- [#40478](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40478)
  [`ae2c0db7186`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ae2c0db7186) - Add
  datasource failed analytic events to card fallback error boundary
- Updated dependencies

## 108.15.1

### Patch Changes

- [#40231](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40231)
  [`05b9c2db1dc`](https://bitbucket.org/atlassian/atlassian-frontend/commits/05b9c2db1dc) - [ux]
  Increase visibility of table scroll shadows

## 108.15.0

### Minor Changes

- [#40408](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40408)
  [`e4721cc5a3f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e4721cc5a3f) - Make
  issue count clickable

### Patch Changes

- Updated dependencies

## 108.14.0

### Minor Changes

- [#40451](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40451)
  [`fd3a855ab5a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/fd3a855ab5a) -
  [ED-19844] Add trailing telepointer logic to renderer behind feature flag

## 108.13.1

### Patch Changes

- [#40237](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40237)
  [`c7f60374a72`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c7f60374a72) - The
  ReactSerializer will now re-render when the passed extensionHandlers changes. This is avoid SSR
  pages with dynamic macros breaking when re-renders is reduced. Add safety catch tests to avoid
  future breakages.
- Updated dependencies

## 108.13.0

### Minor Changes

- [#40052](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40052)
  [`3d5a4dfddba`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3d5a4dfddba) - Make
  Smart Card frameStyle for embeds configurable via `@atlaskit/renderer`

### Patch Changes

- Updated dependencies

## 108.12.0

### Minor Changes

- [#39320](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39320)
  [`ec4867e1376`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ec4867e1376) - Removed
  captions flag and replaced with a new media prop `allowCaptions`. `allowCaptions` is set to
  `false` by default and products will need to opt in to be able to use captions from now on.

## 108.11.18

### Patch Changes

- [#39984](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39984)
  [`37c62369dae`](https://bitbucket.org/atlassian/atlassian-frontend/commits/37c62369dae) - NO-ISSUE
  Import doc builder types from editor-common

## 108.11.17

### Patch Changes

- [#39427](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39427)
  [`e6122bf1c9a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e6122bf1c9a) - MEX-2481
  revert and re-introduce a new fix for media border gap issue
- Updated dependencies

## 108.11.16

### Patch Changes

- [#39892](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39892)
  [`b821b2d7ac1`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b821b2d7ac1) - Fix
  issue where tables with no column widths would render at their layout value when nested inside
  another node, render tables with no column widths in this scenario so they scale with the parent
  node.

## 108.11.15

### Patch Changes

- [#39656](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39656)
  [`2325dd0eb57`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2325dd0eb57) - fix
  width issue on initial load

## 108.11.14

### Patch Changes

- [#39481](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39481)
  [`aeb5c9a01e8`](https://bitbucket.org/atlassian/atlassian-frontend/commits/aeb5c9a01e8) - Delete
  adf-schema from AFE and rely on npm package for adf-schema
- [`4b4dcfe0bba`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4b4dcfe0bba) - Delete
  adf-schema, use published version

## 108.11.13

### Patch Changes

- [#39837](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39837)
  [`c06bb97591a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c06bb97591a) -
  [ED-19023] Add distorted duration to TTI event (tracking tab visibility)
- Updated dependencies

## 108.11.12

### Patch Changes

- [#38532](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38532)
  [`7b6a2c6671b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7b6a2c6671b) -
  Introducing 'media-state' for handling media internal file state. Introducing 'media-client-react'
  to provide hooks for seamless media-client integration with React. Introducing 'MediaCardV2' with
  a feature flag to replace rxjs based fileState subscription with 'useFileState' hook. Removed
  unused feature flags APIs from 'media-client' and its helper functions from 'media-common'.
- Updated dependencies

## 108.11.11

### Patch Changes

- [#39454](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39454)
  [`e0de9e09b5f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e0de9e09b5f) - Use
  table container width when calculating column widths to scale down, in renderer. Behind feature
  flag platform.editor.custom-table-width-scale-down-undefined-column_nkyvx
- Updated dependencies

## 108.11.10

### Patch Changes

- [#39311](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39311)
  [`b4b0b6fa972`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b4b0b6fa972) - Include
  hash when calling FF platform.editor.custom-table-width-scale-down-undefined-column_nkyvx
- Updated dependencies

## 108.11.9

### Patch Changes

- [#39127](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39127)
  [`3fa17b4c298`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3fa17b4c298) - Update
  type definitions to conform to changes within `@types/react@16.14.15`.
- Updated dependencies

## 108.11.8

### Patch Changes

- [#38976](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38976)
  [`33cb07de05f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/33cb07de05f) - change
  adf-schema to fixed versioning

## 108.11.7

### Patch Changes

- Updated dependencies

## 108.11.6

### Patch Changes

- [#38162](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38162)
  [`fd6bb9c9184`](https://bitbucket.org/atlassian/atlassian-frontend/commits/fd6bb9c9184) - Delete
  version.json
- Updated dependencies

## 108.11.5

### Patch Changes

- [#38554](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38554)
  [`41e6188b408`](https://bitbucket.org/atlassian/atlassian-frontend/commits/41e6188b408) - [ux] add
  scale down to undefined table in custom table width
- Updated dependencies

## 108.11.4

### Patch Changes

- Updated dependencies

## 108.11.3

### Patch Changes

- Updated dependencies

## 108.11.2

### Patch Changes

- [#38451](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38451)
  [`32f9d24dcdb`](https://bitbucket.org/atlassian/atlassian-frontend/commits/32f9d24dcdb) - Improve
  table renderer resizing performance.

## 108.11.1

### Patch Changes

- [#38344](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38344)
  [`39099193642`](https://bitbucket.org/atlassian/atlassian-frontend/commits/39099193642) - Cleanup
  breakout styling when table has fragment mark ff

## 108.11.0

### Minor Changes

- [#38273](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38273)
  [`0ea10bbad32`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0ea10bbad32) - Export
  type StickyHeaderProps for usages in CFE

## 108.10.1

### Patch Changes

- Updated dependencies

## 108.10.0

### Minor Changes

- [#37644](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37644)
  [`b9a083dc04d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b9a083dc04d) - [ux]
  Adds error boundaries specific to datasource in editor and renderer. Fallback to unsupported block
  if no url or inline if url

## 108.9.1

### Patch Changes

- Updated dependencies

## 108.9.0

### Minor Changes

- [#38217](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38217)
  [`8695abdde8e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8695abdde8e) -
  [ED-18289] Clean-up Editor Sentry feature flag

### Patch Changes

- Updated dependencies

## 108.8.12

### Patch Changes

- Updated dependencies

## 108.8.11

### Patch Changes

- Updated dependencies

## 108.8.10

### Patch Changes

- [#37790](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37790)
  [`35dbae44050`](https://bitbucket.org/atlassian/atlassian-frontend/commits/35dbae44050) - [ux]
  [ED-19225] fix width of numbered column in table for renderer

## 108.8.9

### Patch Changes

- Updated dependencies

## 108.8.8

### Patch Changes

- [#37505](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37505)
  [`02d1ab1d57d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/02d1ab1d57d) - Improve
  DnD Experience in Datasource Table view

## 108.8.7

### Patch Changes

- [#37659](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37659)
  [`2babc4663c5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2babc4663c5) - Fix
  unnecessary table scaling in Renderer

## 108.8.6

### Patch Changes

- Updated dependencies

## 108.8.5

### Patch Changes

- [#37785](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37785)
  [`4e6f1bf8511`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4e6f1bf8511) -
  [ED-19233] Import prosemirror libraries from internal facade package

## 108.8.4

### Patch Changes

- Updated dependencies

## 108.8.3

### Patch Changes

- [#37340](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37340)
  [`b9355830504`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b9355830504) - Opt out
  of peer dependency enforcement

## 108.8.2

### Patch Changes

- [#37281](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37281)
  [`7639c62cc20`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7639c62cc20) -
  [ED-18776] Use local media types to avoid circular dependencies in renderer

## 108.8.1

### Patch Changes

- Updated dependencies

## 108.8.0

### Minor Changes

- [#36750](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/36750)
  [`6bacee18c2d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6bacee18c2d) - [ux] Add
  new allowDatasource prop for enabling datasource in editor and add inlineCard fallback render for
  blockCard with datasource

### Patch Changes

- Updated dependencies

## 108.7.5

### Patch Changes

- [#37283](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37283)
  [`3e0e943a837`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3e0e943a837) - [ux] Fix
  size issue for image with border in renderer

## 108.7.4

### Patch Changes

- [#37260](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37260)
  [`5057217ab16`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5057217ab16) - [ux] Fix
  border cutoff on renderer for linked images

## 108.7.3

### Patch Changes

- [#36960](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/36960)
  [`e7ed90bad7c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e7ed90bad7c) - Use
  renderer appearance to use custom width

## 108.7.2

### Patch Changes

- [#36757](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/36757)
  [`3fb20c4aeba`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3fb20c4aeba) - Add
  postinstall check to enforce internal peer dependencies

## 108.7.1

### Patch Changes

- [#36968](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/36968)
  [`4fe49c40988`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4fe49c40988) - [ux]
  ED-18966 fix default table in renderer full-width appearance mode

## 108.7.0

### Minor Changes

- [#36801](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/36801)
  [`5f028fb62a1`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5f028fb62a1) - ED-19038
  added mediaSingle.widthType support to renderer.

### Patch Changes

- Updated dependencies

## 108.6.11

### Patch Changes

- [#36835](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/36835)
  [`a46a10e8368`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a46a10e8368) - align
  table sticky header for custom table widths

## 108.6.10

### Patch Changes

- [#36344](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/36344)
  [`76e2f35ef70`](https://bitbucket.org/atlassian/atlassian-frontend/commits/76e2f35ef70) - Updated
  `canRenderDatasource` to use object args.
- Updated dependencies

## 108.6.9

### Patch Changes

- [#36822](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/36822)
  [`4d66cb26fcb`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4d66cb26fcb) - Bump
  jsdom to ^17.0.0
- Updated dependencies

## 108.6.8

### Patch Changes

- [#35424](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/35424)
  [`776a88442e4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/776a88442e4) - [ux]
  When on mobile, the datasources will fallback to inline smartcard views.

## 108.6.7

### Patch Changes

- [#36777](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/36777)
  [`caa8dc8e5f5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/caa8dc8e5f5) -
  ED-18758:Making the box-shadow used in table with sticky headers consistent in light theme to
  original

## 108.6.6

### Patch Changes

- [#36626](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/36626)
  [`202f8c2ee69`](https://bitbucket.org/atlassian/atlassian-frontend/commits/202f8c2ee69) - The
  changes here adds support for datasource feature flag for rollout.

## 108.6.5

### Patch Changes

- [#36498](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/36498)
  [`f486dbd535c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f486dbd535c) - MEX-2481
  Fix minor gap between image and border
- Updated dependencies

## 108.6.4

### Patch Changes

- [#35173](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/35173)
  [`0d603996f7f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0d603996f7f) - [ux]
  TSLA-609 update code block wrap button and copy button to work in dark/light theme by adding back
  the wrapper element behind the buttons.

## 108.6.3

### Patch Changes

- [#36241](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/36241)
  [`5f5ba16de66`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5f5ba16de66) -
  [ED-13910] Fix prosemirror types

## 108.6.2

### Patch Changes

- Updated dependencies

## 108.6.1

### Patch Changes

- [#36219](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/36219)
  [`a8428f91c64`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a8428f91c64) - Block
  introduction of enzyme tests in editor code.

## 108.6.0

### Minor Changes

- [#35767](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/35767)
  [`cb69e6847ec`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cb69e6847ec) - [ux] The
  table colgroup will always set the width to the min width when the custom-table-width flag is
  enabled

### Patch Changes

- [#36236](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/36236)
  [`0c22ffc68ac`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0c22ffc68ac) - Fix
  issue where attempting to add an inline comment (annotation) on inline code nodes wrapped in bidi
  warnings would result in the editor crashing
- Updated dependencies

## 108.5.1

### Patch Changes

- Updated dependencies

## 108.5.0

### Minor Changes

- [#35499](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/35499)
  [`a1b70608039`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a1b70608039) - [ux]
  Adds editor toolbar to link datasource component

### Patch Changes

- Updated dependencies

## 108.4.3

### Patch Changes

- [#35176](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/35176)
  [`a390f5a61da`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a390f5a61da) - [ux] The
  change here enables the datasource table to render based on the layout defined in ADF.

## 108.4.2

### Patch Changes

- [#36116](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/36116)
  [`05435759325`](https://bitbucket.org/atlassian/atlassian-frontend/commits/05435759325) - Revert
  ED-17462 due to scroll issue in renderer for table

## 108.4.1

### Patch Changes

- [#36051](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/36051)
  [`9d91eb4b59b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9d91eb4b59b) - MEX-2411
  Remove Observed Width feature flag
- Updated dependencies

## 108.4.0

### Minor Changes

- [#35032](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/35032)
  [`5462d0142c7`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5462d0142c7) - [ux]
  Updating ORS response to include datasources and faciliating pasting JQL links turning into
  datasource tables

### Patch Changes

- Updated dependencies

## 108.3.2

### Patch Changes

- Updated dependencies

## 108.3.1

### Patch Changes

- [#36011](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/36011)
  [`5e15dddfbe2`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5e15dddfbe2) - skip
  border mark if it is not a child of mediaSingle

## 108.3.0

### Minor Changes

- [#34936](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34936)
  [`714f16e525a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/714f16e525a) - [ux]
  Added blockCard integration with datasource ADFs

## 108.2.6

### Patch Changes

- [#35798](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/35798)
  [`4807883cf8e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4807883cf8e) -
  [MEX-2468] Disable Tooltip in Media Card in Hybrid Renderer
- Updated dependencies

## 108.2.5

### Patch Changes

- [#35558](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/35558)
  [`077e0fdfa41`](https://bitbucket.org/atlassian/atlassian-frontend/commits/077e0fdfa41) -
  [MEX-2452] Add Inline in Viewer Carousel

## 108.2.4

### Patch Changes

- [#35930](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/35930)
  [`d14653566eb`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d14653566eb) - Pass
  onClick to CardSSR component as prop

## 108.2.3

### Patch Changes

- Updated dependencies

## 108.2.2

### Patch Changes

- [#34956](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34956)
  [`fef7f2e3676`](https://bitbucket.org/atlassian/atlassian-frontend/commits/fef7f2e3676) - [ux]
  ED-17462 fix table column shriking in renderer

## 108.2.1

### Patch Changes

- [#35546](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/35546)
  [`1b8397cca2c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1b8397cca2c) - [ux]
  Stop event from bubbling when user clicks on either the copy clipboard button or wrap button for
  code blocks in renderer view

## 108.2.0

### Minor Changes

- [#35459](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/35459)
  [`149b6c14e3e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/149b6c14e3e) - [ux]
  [ED-17634] Use the table width attribute in the renderer when platform.editor.custom-table-width
  FF is true

### Patch Changes

- [#35514](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/35514)
  [`406f89ad910`](https://bitbucket.org/atlassian/atlassian-frontend/commits/406f89ad910) - [ux] fix
  image border missing in renderer when image is linked and also double seperators issue

## 108.1.8

### Patch Changes

- [#34036](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34036)
  [`f22911fb9be`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f22911fb9be) -
  ENGHEALTH-2667: Adjust table cell color logic to enable static analysis of token usages and follow
  eslint rules
- Updated dependencies

## 108.1.7

### Patch Changes

- [#34954](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34954)
  [`07cc766e1ac`](https://bitbucket.org/atlassian/atlassian-frontend/commits/07cc766e1ac) - Remove
  conversion of width from string to number
- Updated dependencies

## 108.1.6

### Patch Changes

- Updated dependencies

## 108.1.5

### Patch Changes

- Updated dependencies

## 108.1.4

### Patch Changes

- [#34887](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34887)
  [`bb442ced942`](https://bitbucket.org/atlassian/atlassian-frontend/commits/bb442ced942) - Remove
  newCardExperience feature flag
- Updated dependencies

## 108.1.3

### Patch Changes

- [#34644](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34644)
  [`077e086c53f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/077e086c53f) - [ux]
  ED-17971 Changes the color token used for table borders and background of table controls and
  numbered column.
- [`65ff31a2ad4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/65ff31a2ad4) - use
  onError prop on smart card to handle errors
- Updated dependencies

## 108.1.2

### Patch Changes

- [#34192](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34192)
  [`f0b51f8f06c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f0b51f8f06c) - Fix copy
  paste file state for Inline Files
- Updated dependencies

## 108.1.1

### Patch Changes

- [#33793](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33793)
  [`9d00501a414`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9d00501a414) - Ensure
  legacy types are published for TS 4.5-4.8
- Updated dependencies

## 108.1.0

### Minor Changes

- [#33771](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33771)
  [`6bc52e5a406`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6bc52e5a406) -
  [ED-17687] Capture errors caught in error boundaries in Sentry
- [`7faffcf8450`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7faffcf8450) - Add
  location attribute to smard link related componentes in renderer (link, inlinecard, embedcard,
  blockcard)

### Patch Changes

- [`dc1ca0331ae`](https://bitbucket.org/atlassian/atlassian-frontend/commits/dc1ca0331ae) - [ux]
  Changed code-block to display: block to fix issue with list alignment
- [`9220da2225b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9220da2225b) -
  ED-16320: Add checks to certain SLO related events to see if they are explicitly disabled, in
  preparation for disabling them for synthetic tenants in prod
- [`a142ba1aa28`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a142ba1aa28) -
  [ED17172] Bump prosemirror-model to 1.16.0 and prosemirror-view to 1.23.7 and removed work-arounds
  for fixed issues
- [`9369cc38a68`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9369cc38a68) - Migrated
  use of `gridSize` to space tokens where possible. There is no expected visual or behaviour change.
- Updated dependencies

## 108.0.1

### Patch Changes

- [#33649](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33649)
  [`41fae2c6f68`](https://bitbucket.org/atlassian/atlassian-frontend/commits/41fae2c6f68) - Upgrade
  Typescript from `4.5.5` to `4.9.5`
- Updated dependencies

## 108.0.0

### Minor Changes

- [#33258](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33258)
  [`56507598609`](https://bitbucket.org/atlassian/atlassian-frontend/commits/56507598609) - Skip
  minor dependency bump

### Patch Changes

- Updated dependencies

## 107.3.4

### Patch Changes

- [#33004](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33004)
  [`0ffb55018c9`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0ffb55018c9) - Revert
  "[ED-17172] Bumped prosemirror-view from 1.23.2 to 1.23.7 and removed work-around for fixed
  issues"
- [`be610dca836`](https://bitbucket.org/atlassian/atlassian-frontend/commits/be610dca836) - [ux]
  replace deprecated placeholder theme with tokens
- Updated dependencies

## 107.3.3

### Patch Changes

- [#32424](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32424)
  [`2e01c9c74b5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2e01c9c74b5) - DUMMY
  remove before merging to master; dupe adf-schema via adf-utils
- [`11fd2f313a3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/11fd2f313a3) - ED-16760
  Fixed sticky header transparency issue in renderer when themeing is on.
- Updated dependencies

## 107.3.2

### Patch Changes

- [#32147](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32147)
  [`bcdf4f2913f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/bcdf4f2913f) - add
  missing border mark data to the media analytic context

## 107.3.1

### Patch Changes

- [#31852](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/31852)
  [`9f9b4b1cf60`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9f9b4b1cf60) - [ux]
  [HOT-103036] Fix table width styling when broken out with fragment mark
- Updated dependencies

## 107.3.0

### Minor Changes

- [#31891](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/31891)
  [`4f75910f899`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4f75910f899) - [ux] Add
  code wrapping button to code block TSLA-266
- [`bf04c417bfd`](https://bitbucket.org/atlassian/atlassian-frontend/commits/bf04c417bfd) - Add
  "border" mark to stage0 ADF schema

### Patch Changes

- [`31717a1fe63`](https://bitbucket.org/atlassian/atlassian-frontend/commits/31717a1fe63) - Fix the
  bug when clicking on media inline files in Hybrid Renderer, viewer is not opening.
- Updated dependencies

## 107.2.0

### Minor Changes

- [#31299](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/31299)
  [`0078ddc7e2e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0078ddc7e2e) - New
  smartLinks prop to allow renderer and editor to determine whether smart link should show actions
  that can change the link resource.

### Patch Changes

- [`2367ba14aa0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2367ba14aa0) - [ux]
  ED-16758 Added support for theme tokens in table cell background color.
- Updated dependencies

## 107.1.0

### Minor Changes

- [#30248](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/30248)
  [`9a25538e0ef`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9a25538e0ef) - [ux]
  ED-16723 Custom panel background color is tokensied. More details at
  https://hello.atlassian.net/wiki/spaces/DST/pages/2382075153/Draft+Custom+panel+background+color+is+tokenised
- [`9d84c21338b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9d84c21338b) - Renderer
  link mark updated by LinkUrl from the smart-card package with a built-in link safety validation

### Patch Changes

- [`c3eba8c788d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c3eba8c788d) - Updates
  Media Card input data object
- Updated dependencies

## 107.0.0

### Patch Changes

- Updated dependencies

## 106.0.2

### Patch Changes

- [#30732](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/30732)
  [`8c04b73312e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8c04b73312e) - ED-16758
  Added data-cell-background attribute to store table cell background color information.

## 106.0.1

### Patch Changes

- [#29470](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/29470)
  [`1bd38dae4ab`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1bd38dae4ab) - [ux] add
  back table column max scaling percent logic
- [`336f7dab111`](https://bitbucket.org/atlassian/atlassian-frontend/commits/336f7dab111) - ED-16200
  Updating CRASHED event action to map to new event "unhandledErrorCaughtV2 and moving its
  errorStack attribute to nonPrivacySafeAttributes"
- Updated dependencies

## 106.0.0

### Patch Changes

- Updated dependencies

## 105.1.2

### Patch Changes

- Updated dependencies

## 105.1.1

### Patch Changes

- [#29227](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/29227)
  [`4ee60bafc6d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4ee60bafc6d) -
  ED-16603: Remove tooltips from VR tests and make them opt in. To opt-in, add `allowedSideEffects`
  when loading the page.

## 105.1.0

### Minor Changes

- [#28932](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/28932)
  [`a40ac7f5614`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a40ac7f5614) - New
  Smartlinks prop to allow renderer to determine whether smart link component inside AK renderer
  should show auth tooltip on unauthenticated inline links

### Patch Changes

- [`a1031a55381`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a1031a55381) -
  [ux][ed-16466] Tooltip that notifies if expand is open or closed should not render on mobile
- Updated dependencies

## 105.0.4

### Patch Changes

- [#29169](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/29169)
  [`2ff1c66a6ab`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2ff1c66a6ab) - [ux]
  ED-16490 fixed bug so big margin will not occur before a Decision node in Renderer on iOS

## 105.0.3

### Patch Changes

- Updated dependencies

## 105.0.2

### Patch Changes

- [#28324](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/28324)
  [`6455cf006b3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6455cf006b3) - Builds
  for this package now pass through a tokens babel plugin, removing runtime invocations of the
  tokens() function and improving performance.

## 105.0.1

### Patch Changes

- [#28268](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/28268)
  [`d61e8688afd`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d61e8688afd) -
  DSP-8078: Fixes bug where windowed codeblock rendered incorrectly

## 105.0.0

### Major Changes

- [#28090](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/28090)
  [`224a2482244`](https://bitbucket.org/atlassian/atlassian-frontend/commits/224a2482244) -
  [ED-16166] Changes the renderer prop document type from any to DocNode

  BREAKING for `@atlaskit/renderer`: Previously the `document` prop for the renderer component had
  the type of `any`. This has now been changed to `DocNode` which comes from `@atlaskit/adf-schema`.

  Documents being passed into the renderer component will need to be updated to use this type.

  Example Usage:

  ```tsx
  import { DocNode } from '@atlaskit/adf-schema';

  const emptyDoc: DocNode = {
  	type: 'doc',
  	version: 1,
  	content: [],
  };
  ```

- [`5d317ed8aa3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5d317ed8aa3) - [ux]
  ED-15882: Implement custom starting numbers for orderedList nodes in adf-schema, editor, renderer,
  transformers behind restartNumberedLists feature flag. Users will be able to set a custom starting
  number when typing to create a numbered list in the Editor and this will be persisted across
  Renderer and other format transformations.

  Note: restartNumberedLists will be off by default. To enable it, consumers will need to set
  <Editor featureFlags={{ restartNumberedLists: true }}> or <Renderer
  featureFlags={{ restartNumberedLists: true }}>

### Minor Changes

- [`a730df6e3ed`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a730df6e3ed) - ED-16163
  Refactored analytics constants to be in editor-common
- [`1d41bbc2965`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1d41bbc2965) - This
  changeset introduces non breaking changes to support ssr within the loader emoji component

### Patch Changes

- [`b616ba20f04`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b616ba20f04) - [ux] The
  height of the panel stays the same when the emoji is removed
- [`ec05886ac07`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ec05886ac07) - [ux]
  ED-15871 Fixed issue with pasting a table from renderer does not respect theme mode
- [`b2fa6d3e611`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b2fa6d3e611) -
  [ED-16106] Fix margin top when paragraph has alignment marks
- [`4fbaeb2a1fd`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4fbaeb2a1fd) - DSP-4118
  Updated tokens used to render overflow shadows in code blocks.

  New tokens will be visible only in applications configured to use the new Tokens API (currently in
  beta). These changes are intended to be interoperable with the legacy theme implementation. Legacy
  dark mode users should expect no visual or breaking changes.

  `overflowShadow` now optionally supports customizing the size of the "covers" that appear over
  shadows when at the edge of content, via `leftCoverWidth` and `rightCoverWidth`, and the shadow
  width via the `width` prop.

- Updated dependencies

## 104.0.2

### Patch Changes

- Updated dependencies

## 104.0.1

### Patch Changes

- Updated dependencies

## 104.0.0

### Major Changes

- [#26712](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/26712)
  [`2df5ab17c10`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2df5ab17c10) -
  DSP-6459: Adds a background to code blocks in the editor to remove transparency. E.g. prevents
  table cell background colors from affecting code blocks. Also modifies code blocks in table
  headers to have a border instead of a different color when design tokens are enabled.

### Patch Changes

- [`c472a1eed2f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c472a1eed2f) - DSP-3443
  Updates tokens used for floating buttons; updated appearances only visible in applications
  configured to use the new Tokens API (currently in alpha).
- [`34f8542468b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/34f8542468b) -
  [ED-12592] Updates the renderer rendered measurement to indicate when the measurement is
  distorted. Re uses distorted measurement identification logic from other render measurements.
- [`977ac74443c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/977ac74443c) -
  DSP-7235: Fixes issue with overflow shadows on code blocks due to layered transparent colors.
- [`c2510fa261f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c2510fa261f) - [ux]
  ED-15961 [ux] Updates the presentation of text color to use dark and light mode colors when those
  modes are enabled
- Updated dependencies

## 103.0.2

### Patch Changes

- Updated dependencies

## 103.0.1

### Patch Changes

- [#25860](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/25860)
  [`324e88d23ad`](https://bitbucket.org/atlassian/atlassian-frontend/commits/324e88d23ad) - Exposes
  fragmentLocalId as part of ExtensionRenderer.
- [`3f7900cbf37`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3f7900cbf37) - [ux]
  ED-14993 added better support for codeblocks inside lists and gap cursor selection inside lists:
  - made list markers visible in safari (desktop and mobile) when list contains codeblocks;
  - fixed bug so users can now set gapcursor next to codeblock by clicking or touching (mobile) the
    list marker;
  - fixed bug so when users have gapcursor next to a codeblock, they can still toggle (or untoggle)
    it into a list;
  - fixed margins for codeblocks in lists;

- [`51e84999643`](https://bitbucket.org/atlassian/atlassian-frontend/commits/51e84999643) -
  ED-15381 - Patch table / layout CSS to fix issue of ProseMirror gapcursor within the cell
- [`268cd192e21`](https://bitbucket.org/atlassian/atlassian-frontend/commits/268cd192e21) -
  DSP-4136 - Update renderer's table sorting icon to support design tokens.
- [`907a18e29bb`](https://bitbucket.org/atlassian/atlassian-frontend/commits/907a18e29bb) - [ux]
  Increase padding for panels with no emoji
- [`cff103bb0c4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cff103bb0c4) - [ux]
  Only allow sort table columns when sort button is clicked
- [`0915ecdd1db`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0915ecdd1db) - Removed
  styled components from dev and peer dependencies
- [`5a57831530b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5a57831530b) - ED-15353
  Fix comments dialog table overlap flakey testwq
- [`1adad899d8a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1adad899d8a) - Fix typo
  in table sort tooltip
- Updated dependencies

## 103.0.0

### Patch Changes

- Updated dependencies

## 102.0.0

### Patch Changes

- Updated dependencies

## 101.1.1

### Patch Changes

- [#24874](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24874)
  [`8cc2f888c83`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8cc2f888c83) - Upgrade
  Typescript from `4.3.5` to `4.5.5`
- Updated dependencies

## 101.1.0

### Minor Changes

- [#24004](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24004)
  [`8308bf30800`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8308bf30800) - [ux]
  ED-14862: Fix triple click selection in table cells in Renderer so that copy paste doesnt always
  copy a whole table cell with selected content
- [`d7c4506066d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d7c4506066d) -
  [ux][ed-15295] improve code block copy button label to better indicate to users what will end up
  in the clipboard when used.

### Patch Changes

- [`1a559c9fb1f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1a559c9fb1f) -
  [ux][ed-15168] PR 2 removes scale down logic from table columns in renderer
- [`5fd9cd8ae25`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5fd9cd8ae25) - PCC-583
  Fixing duplicated i18n messages ids
- [`85417020bac`](https://bitbucket.org/atlassian/atlassian-frontend/commits/85417020bac) -
  [ED-15173] removed uses of calcLineLength
- Updated dependencies

## 101.0.3

### Patch Changes

- Updated dependencies

## 101.0.2

### Patch Changes

- [#24492](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24492)
  [`8d4228767b0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8d4228767b0) - Upgrade
  Typescript from `4.2.4` to `4.3.5`.
- Updated dependencies

## 101.0.1

### Patch Changes

- [#24287](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24287)
  [`844e560b02f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/844e560b02f) - ED-15453
  Fixed incorrect import in renderer

## 101.0.0

### Major Changes

- [#23381](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/23381)
  [`83730e9b1fa`](https://bitbucket.org/atlassian/atlassian-frontend/commits/83730e9b1fa) - replace
  @atlaskit/smart-card peer dependency by @atlaskit/link-provider
- [`080e2269f18`](https://bitbucket.org/atlassian/atlassian-frontend/commits/080e2269f18) -
  ED-14838: Completely remove allowDynamicTextSizing prop references and deprecation warnings from
  editor and renderer

### Patch Changes

- [`721bc4d7794`](https://bitbucket.org/atlassian/atlassian-frontend/commits/721bc4d7794) - ED-14377
  To remove the imports of version.json which is deprecated
- [`a293488d55d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a293488d55d) - [ux]
  ED-13304 fixes inconsistent date in action item formatting between edit/render mode when
  checked/unchecked
- [`16fa5a45e7a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/16fa5a45e7a) -
  [EDM-3364] Remove @atlaskit/smart-card peer dependency which was accidentally put back during a
  conflict resolution. It should no longer be in the peer dependencies of editor-core or renderer
  packages as it has been replaced by @atlaskit/link-provider
- [`cad3842e2d3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cad3842e2d3) - fix
  media viewer navigation issue when files have different collection Ids
- [`b10472a1e57`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b10472a1e57) - ED-14471
  remove codeBidiWarnings feature flag
- Updated dependencies

## 100.0.0

### Patch Changes

- Updated dependencies

## 99.0.0

### Patch Changes

- Updated dependencies

## 98.1.0

### Minor Changes

- [#22642](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/22642)
  [`ab4f37635d9`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ab4f37635d9) - Modified
  the renderer package to include a prop 'nodeComponents' that will override the nodes the renderer
  provides and allow us to render our own custom nodes
- [`2d979ce9877`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2d979ce9877) - [ux]
  ED-14945: Add windowed codeblock support in renderer (This feature sits behind a flag in the
  featureFlags prop 'allow-windowed-code-block')

### Patch Changes

- [`153b80fdcda`](https://bitbucket.org/atlassian/atlassian-frontend/commits/153b80fdcda) - [ux]
  ED-15111: Fix aligned text and headings margin-top values in layouts in Renderer (by clearing
  them)
- [`07e38f1e753`](https://bitbucket.org/atlassian/atlassian-frontend/commits/07e38f1e753) - [ux]
  ED-14419: removed CopyTextProvider in favour of util function copyTextToClipboard()

  This removes workarounds for unsupported browsers such as Internet Explorer and Safari releases
  before v12.

- Updated dependencies

## 98.0.0

### Patch Changes

- Updated dependencies

## 97.0.0

### Patch Changes

- Updated dependencies

## 96.0.2

### Patch Changes

- [#23097](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/23097)
  [`d5ebbd97b8c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d5ebbd97b8c) - ED-15264
  add styled-components dependency

## 96.0.1

### Patch Changes

- [#22029](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/22029)
  [`9dc961ea69e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9dc961ea69e) -
  ED-14610: reduce code bundled with table sticky headers
- [`d6b54a2fd48`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d6b54a2fd48) - [ux] Fix
  custom panel dark mode colour regression
- Updated dependencies

## 96.0.0

### Major Changes

- [#21570](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/21570)
  [`d8b3bc73330`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d8b3bc73330) -
  [ED-14507] Deprecate the allowDynamicTextSizing editor prop and remove all code related to it.
  This feature has been unused since 2020.

### Minor Changes

- [`8949731bc6a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8949731bc6a) -
  ED-14608: Migrate adf-utils imports in atlassian-frontend to new child entry points to improve
  treeshaking
- [`b7b72b61dca`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b7b72b61dca) - ED-10337
  Refactor overflow shadows using intersection observer to improve renderer performance on initial
  load and when scrolling contents of the tables and extensions horizontally. This is affecting
  vertical shadows inside tables and extensions in renderer. On the OverflowShadowOptions interface
  of the shadows component exported from editor-common we are also removing scrollableSelector
  option which is no longer used.

### Patch Changes

- [`edc63f42fbb`](https://bitbucket.org/atlassian/atlassian-frontend/commits/edc63f42fbb) - Fix:
  Media inline renderer sometimes stuck in loading view state
- [`b68e80d658f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b68e80d658f) - add
  hover previews feature flag
- [`d15a5a556af`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d15a5a556af) - ED-15037
  fixed issue with extensions not showing correctly inside tables nested in expands
- [`27b079fa0a5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/27b079fa0a5) -
  [ED-14111] Allow spaces in input field in renderer table cell header
- [`789b211a5e5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/789b211a5e5) - Removed
  the use of :first-child and nth-child selectors in CSS
- [`420808687d2`](https://bitbucket.org/atlassian/atlassian-frontend/commits/420808687d2) -
  EDM-3072: fix copy-paste of media inline stuck on loading and renderer copy-paste copying only
  text
- [`c5ef8dd9621`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c5ef8dd9621) - [ux]
  ED-14913 Fix expand text in renderer dark mode
- [`c4829f17445`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c4829f17445) - [ux]
  ED-10642 Fix null annotation ids in renderer
- Updated dependencies

## 95.0.1

### Patch Changes

- Updated dependencies

## 95.0.0

### Minor Changes

- [#20721](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20721)
  [`bd24b9d71d2`](https://bitbucket.org/atlassian/atlassian-frontend/commits/bd24b9d71d2) - [ux]
  Instrumented `@atlaskit/renderer` with the new theming package, `@atlaskit/tokens`.

  New tokens will be visible only in applications configured to use the new Tokens API (currently in
  alpha). These changes are intended to be interoperable with the legacy theme implementation.
  Legacy dark mode users should expect no visual or breaking changes.

### Patch Changes

- [`ccde3d9eb43`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ccde3d9eb43) - [ux]
  ED-10335: memoize schema, validation and serialization for Renderer
- [`59e17ae76c1`](https://bitbucket.org/atlassian/atlassian-frontend/commits/59e17ae76c1) - [ux]
  ED-14961: fix table sticky header in renderer overlapping typeahead popup in comment section
- [`47a59c220af`](https://bitbucket.org/atlassian/atlassian-frontend/commits/47a59c220af) - [ux]
  ED-10334: memoised schema.nodeFromJSON() and node.check() in Renderer.renderDocument()
- [`08edcd36c6f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/08edcd36c6f) - [ux]
  Convert RGB color usage to Design Tokens. This change is backwards compatible with existing
  theming
- Updated dependencies

## 94.0.0

### Patch Changes

- Updated dependencies

## 93.0.4

### Patch Changes

- [#21095](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/21095)
  [`42d1107698a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/42d1107698a) - [ux]
  ED-14913 Fix expand text in renderer dark mode

## 93.0.3

### Patch Changes

- [#21063](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/21063)
  [`dd0d549d232`](https://bitbucket.org/atlassian/atlassian-frontend/commits/dd0d549d232) - [ux]
  ED-14943 Fix dark theme colors for annotations (inline comments) in renderer
- Updated dependencies

## 93.0.2

### Patch Changes

- [#20650](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20650)
  [`cb2392f6d33`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cb2392f6d33) - Upgrade
  to TypeScript 4.2.4
- Updated dependencies

## 93.0.1

### Patch Changes

- [#20033](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20033)
  [`0c64f6136e6`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0c64f6136e6) - ED-14268
  migrate editor-core to use emotion
- [`b29ce16dad8`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b29ce16dad8) -
  [ED-14606] Move bitbucket schema, confluence schema, jira schema, and default schema from
  @atlaskit/adf-schema to their own entry points. These new entry points are as follows

  @atlaskit/adf-schema/schema-bitbucket for:
  - bitbucketSchema

  @atlaskit/adf-schema/schema-confluence for:
  - confluenceSchema
  - confluenceSchemaWithMediaSingle

  @atlaskit/adf-schema/schema-jira for:
  - default as createJIRASchema
  - isSchemaWithLists
  - isSchemaWithMentions
  - isSchemaWithEmojis
  - isSchemaWithLinks
  - isSchemaWithAdvancedTextFormattingMarks
  - isSchemaWithCodeBlock
  - isSchemaWithBlockQuotes
  - isSchemaWithMedia
  - isSchemaWithSubSupMark
  - isSchemaWithTextColor
  - isSchemaWithTables

  @atlaskit/adf-schema/schema-default for:
  - defaultSchema
  - getSchemaBasedOnStage
  - defaultSchemaConfig

  This change also includes codemods in @atlaskit/adf-schema to update these entry points. It also
  introduces a new util function "changeImportEntryPoint" to @atlaskit/codemod-utils to handle this
  scenario.

- [`3ef794dc11f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3ef794dc11f) - Removed
  emoji and media packages dependencies from renderer initial load.
- Updated dependencies

## 93.0.0

### Major Changes

- [#19618](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/19618)
  [`2ec99bf6f9f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2ec99bf6f9f) - [ux]
  ED-14651: removed react-intl v2.

### Minor Changes

- [`e78e261ac6f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e78e261ac6f) - [ux]
  ED-14487: Removed IE11/Edge18 support in @atlaskit/width-detector. No longer exporting
  IframeWidthObserverFallbackWrapper and IframeWrapperConsumer.
  - Fixed example pages
  - Updated docs/comments
  - Removed tests

- [`bceab5fa97d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/bceab5fa97d) -
  ED-14632: Add render count tracking reRendered event in Renderer
- [`033bcd50ab8`](https://bitbucket.org/atlassian/atlassian-frontend/commits/033bcd50ab8) - ED-14266
  Removed all the usages of styled-components from renderer.

### Patch Changes

- [`ced96eebe47`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ced96eebe47) - Minor
  changes in MarkWrapper and Expand styles.
- [`44c6c36d8d9`](https://bitbucket.org/atlassian/atlassian-frontend/commits/44c6c36d8d9) - ED-14263
  replaced styled usages
- [`860c5f319c9`](https://bitbucket.org/atlassian/atlassian-frontend/commits/860c5f319c9) - [ux]
  ED-14454: Add clearfix to renderer document container to prevent content outside renderer from
  sliding up alongside floated media images
- [`08a5acc6d0e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/08a5acc6d0e) - ED-14338
  Migrated renderer examples to emotion
- [`5c6607ee0e7`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5c6607ee0e7) - Migrated
  link, rule, panel and expand styles in editor-common to emotion.
- [`7cc9d0d6927`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7cc9d0d6927) - ED-14671
  Fixed table sticky header height issue.
- Updated dependencies

## 92.0.1

### Patch Changes

- [#19569](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/19569)
  [`9671dfa12b1`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9671dfa12b1) - Revert
  [MEX-1276] fix vertical scroll for firefox when media link is wrapped

## 92.0.0

### Minor Changes

- [#19019](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/19019)
  [`9712e78abb0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9712e78abb0) - ED-14255
  moved some usages of editor-shared-styles to emotion

### Patch Changes

- [`3c717788e4d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3c717788e4d) - ED-14569
  Feature flag the renderer TTI analytic event
- [`d0eed99c3e3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d0eed99c3e3) - ED-14264
  Moved styles to emotion css
- [`f9a144c5a71`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f9a144c5a71) - ED-14255
  migrated table styles to use emotion
- [`3fcadf8ab52`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3fcadf8ab52) - ED-14263
  migrate editor common styled usagese to emotion
- [`244512e8724`](https://bitbucket.org/atlassian/atlassian-frontend/commits/244512e8724) - ED-14301
  Add tti metrics for renderer
- [`47d10a85190`](https://bitbucket.org/atlassian/atlassian-frontend/commits/47d10a85190) -
  [ED-10235] When a heading is used as a header in a sticky headers table, two headers are added
  into the document to enable sticky header behaviour. We need to ensure the heading ID is not
  duplicated so scroll behaviour remains intact when user uses the heading anchor link in renderer.
- Updated dependencies

## 91.0.0

### Patch Changes

- Updated dependencies

## 90.0.0

### Patch Changes

- Updated dependencies

## 89.0.0

### Patch Changes

- Updated dependencies

## 88.0.0

### Patch Changes

- Updated dependencies

## 87.0.0

### Patch Changes

- Updated dependencies

## 86.0.0

### Major Changes

- [#18526](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/18526)
  [`304351e4b1e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/304351e4b1e) -
  CETI-241 - Added additional panel ADF attributes (panelIconId, panelIconText) to uniquely identify
  custom panel emojis. The change has been categorised as major since it is a change to the
  full-schema ADF. However, the custom panel feature is behind a feature flag, has not yet been
  released to production, and is only currently planned for release to Confluence. See ADF change
  #61 for further details.
- [`9d1e0356622`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9d1e0356622) - [ux]
  CETI-166 Increase the standard panel icons size to make it consistent with the emojis in the panel
  content area

### Minor Changes

- [`de207a6b8e0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/de207a6b8e0) - Fixed a
  bug in SSR where media components would resize due to MutationObserver not receiving all children
  in initial call.
- [`49878ec3af4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/49878ec3af4) - Add
  `smartLinks` prop to React Renderer component

  ```
  interface SmartLinksOptions {
    ssr?: boolean;
  }
  ```

  It contains a `ssr` field which when set to true will enable SSR support for smart links nodes

  ```
  <Renderer
    smartLinks={{
      ssr: true
    }}
  >
  ```

- [#16752](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/16752)
  [`9c9557fcdd8`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9c9557fcdd8) - AK-279
  Moved copy button outside of heading, that made heading accessible
- [`bd283364aad`](https://bitbucket.org/atlassian/atlassian-frontend/commits/bd283364aad) - Fixed a
  bug for SSR where some media components would be rendered in the incorrect size resulting in
  jumping components during hydration.

### Patch Changes

- [`439cf07029a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/439cf07029a) - ED-13881
  Move @atlaskit/adf-schema test helpers to @atlaskit/editor-test-helpers

  A new entry point for @atlaskit/editor-test-helpers/adf-schema has been introduced. All test
  helpers that previously lived under @atlaskit/adf-schema have been moved there instead.

  Imports inside @atlaskit/adf-schema that previously relied on relative paths, or imports from
  other packages that referred to @atlaskit/adf-schema/test-helpers, should be updated to reference
  @atlaskit/editor-test-helpers/adf-schema instead.

  Old usages:

  ```
  import { schema } from '../relative/path/to/test-helpers';
  import { schema } from '@atlaskit/adf-schema/test-helpers';
  ```

  New usage:

  ```
  import { schema } from '@atlaskit/editor-test-helpers/adf-schema';
  ```

- [`5293a48368e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5293a48368e) - fix
  image size in layout with ref and width observer
- [`85bffe0fecb`](https://bitbucket.org/atlassian/atlassian-frontend/commits/85bffe0fecb) - Removed
  portal prop from Mention node
- [`85c4e5a71ee`](https://bitbucket.org/atlassian/atlassian-frontend/commits/85c4e5a71ee) - [AK-837]
  added role prop for Status component
- [`57f3b255fb2`](https://bitbucket.org/atlassian/atlassian-frontend/commits/57f3b255fb2) - [ux]
  AK-608: Action items are keyboard accessible
- [`3b49ff824ec`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3b49ff824ec) - ED-14043
  update prosemirror schema to only allow link mark on children of paragraph and mediaSingle
- [`16294b02fd4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/16294b02fd4) - CETI-242
  Change the Color palette labels for panel
- [`a36d06dee66`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a36d06dee66) - [ux]
  Added intl tooling to all strings that were previously not using intl tooling. Should mean that
  more things are able to be translated. Also fixed the relevent tests to account for intl tooling.
- Updated dependencies

## 85.0.0

### Major Changes

- [`5af69bfe9be`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5af69bfe9be) -
  CETI-241 - Added additional panel ADF attributes (panelIconId, panelIconText) to uniquely identify
  custom panel emojis. The change has been categorised as major since it is a change to the
  full-schema ADF. However, the custom panel feature is behind a feature flag, has not yet been
  released to production, and is only currently planned for release to Confluence. See ADF change
  #61 for further details.
- [`272a64c6bf0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/272a64c6bf0) - [ux]
  CETI-166 Increase the standard panel icons size to make it consistent with the emojis in the panel
  content area

### Minor Changes

- [`19d72473dfb`](https://bitbucket.org/atlassian/atlassian-frontend/commits/19d72473dfb) - Make
  DecisionList, TaskList, MediaSingle, EmbedCard and Panel loadable.

### Patch Changes

- [`e221ee215e7`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e221ee215e7) - fix
  vertical scroll for firefox when media link is wrapped
- [`231b3d8b718`](https://bitbucket.org/atlassian/atlassian-frontend/commits/231b3d8b718) - CETI-242
  Change the Color palette labels for panel
- [`19d72473dfb`](https://bitbucket.org/atlassian/atlassian-frontend/commits/19d72473dfb) - ED-13753
  Updated editor-common import entries.
- Updated dependencies

## 84.1.1

### Patch Changes

- [#17475](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/17475)
  [`c55c736ecea`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c55c736ecea) - Patch
  VULN AFP-3486 AFP-3487 AFP-3488 AFP-3489

## 84.1.0

### Minor Changes

- [#16928](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/16928)
  [`b9cd2373064`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b9cd2373064) -
  [ED-14106] Reset custom color when the node is inside a link

### Patch Changes

- [`d6c140182ce`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d6c140182ce) -
  [ED-14095] Send a new analytics events when the document loaded is not a valid ProseMirror Model
- Updated dependencies

## 84.0.0

### Major Changes

- [#14810](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/14810)
  [`47f58da5946`](https://bitbucket.org/atlassian/atlassian-frontend/commits/47f58da5946) -
  ED-13322, ED-13324, ED-13326, ED-13323, ED-13204: Upgrade and support react-intl@^5.18.1 including
  breaking API changes, types and tests in atlassian-frontend packages

  What changed: Upgraded our react-intl support from ^2.6.0 to ^5.18.1. This means editor packages
  now rely on consumers installing ^5.18.1, otherwise editor usage of react-intl will mismatch with
  actual installed react-intl APIs. Why change was made: As part of a coordinated upgrade effort
  across AF packages, as react-intl v2 is quite dated. How consumer should update their code: Ensure
  react-intl ^5.18.1 is installed in consuming applications.

  Upgrade guide: To consume atlassian-frontend packages that use react-intl5 setup a second provider
  for the new version, using an npm alias

  ```js
  "react-intl": "^2.6.0",
  "react-intl-next": "npm:react-intl@^5.18.1",
  ```

  ```js
  import { IntlProvider } from 'react-intl';
  import { IntlProvider as IntlNextProvider } from 'react-intl-next';

  return (
  	<IntlProvider
  		key={locale}
  		data-test-language={locale}
  		locale={locale}
  		defaultLocale={DEFAULT_LOCALE}
  		messages={messages}
  	>
  		<IntlNextProvider
  			key={locale}
  			data-test-language={locale}
  			locale={locale}
  			defaultLocale={DEFAULT_LOCALE}
  			messages={messages}
  		>
  			{children}
  		</IntlNextProvider>
  	</IntlProvider>
  );
  ```

### Patch Changes

- Updated dependencies

## 83.0.0

### Major Changes

- [#15998](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/15998)
  [`0cf5fa82add`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0cf5fa82add) - CETI-20
  Rename custom panel FF from `UNSAFE_allowCustomPanel` to `allowCustomPanel`

### Minor Changes

- [`c890a025f6c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c890a025f6c) - Fix
  annotations state from being set to null when adding a new inline comment
- [`23514411f27`](https://bitbucket.org/atlassian/atlassian-frontend/commits/23514411f27) - CETI-134
  added support to render dark colors for the custom panels in the dark mode
- [`8bbb96540ea`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8bbb96540ea) - Add
  "fragment" mark to stage0 ADF schema
- [`a3737a9b3aa`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a3737a9b3aa) - CETI-64
  Updating the dark mode colors for the standard panels
- [`d4643be4f2d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d4643be4f2d) - [ux]
  AK-551 Add focus outline on code block copy button

### Patch Changes

- [`c6feed82071`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c6feed82071) -
  ED-11632: Bump prosemirror packages;
  - prosmirror-commands 1.1.4 -> 1.1.11,
  - prosemirror-model 1.11.0 -> 1.14.3,
  - prosemirror-state 1.3.3 -> 1.3.4,
  - prosemirror-transform 1.2.8 -> 1.3.2,
  - prosemirror-view 1.15.4 + 1.18.8 -> 1.20.2.

- [`fc70978492a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/fc70978492a) - Using
  type for SSR prop to reduce dependency on media-common
- [`e741804b52a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e741804b52a) - Fixed
  media nodes not being built synchronously on SSR
- [`dd7db18ab6a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/dd7db18ab6a) - ED-13854
  Replace url-parser library with native function
- [`f461edcfd05`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f461edcfd05) - Update
  CardLoader to use react-loadable Add SSR feature prop to be passed in renderer and media card
- [`577302c5331`](https://bitbucket.org/atlassian/atlassian-frontend/commits/577302c5331) - Column
  sorting button meets the minimum contrast requirement
- [`a82305310db`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a82305310db) - [ux]
  ED-7449: Sort cells in a given table column based on case sensitivity of same letter then on
  alphabet+ascii code values
- [`9d43feb1f6a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9d43feb1f6a) - CETI-167
  Remove opacity for panels in dark mode.
- Updated dependencies

## 82.2.0

### Minor Changes

- [#16168](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/16168)
  [`db3477abb18`](https://bitbucket.org/atlassian/atlassian-frontend/commits/db3477abb18) - [ux]
  ED-13938 disabled code-bidi warning tooltip for mobile, reworked TextWrapper to fix bidi
  mitigation, and fixed issue where bidi warnings were not presented when renderer used with an
  annotation provider with draftMode set to true

### Patch Changes

- Updated dependencies

## 82.1.0

### Minor Changes

- [#16006](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/16006)
  [`c80c71b537d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c80c71b537d) - [ux]
  ED-13860 add bidi warning decorations to code components

### Patch Changes

- Updated dependencies

## 82.0.0

### Major Changes

- [#14777](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/14777)
  [`3c5548e50da`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3c5548e50da) - [ux]
  Introducing new Media Inline component to renderer

### Minor Changes

- [`971845eac0d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/971845eac0d) - CETI-96
  Added new rule to emoji to solve the duplicate icon issue when we copy from renderer

### Patch Changes

- [`f897443ad45`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f897443ad45) - Revert
  AK-279
- [`87865d3284f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/87865d3284f) - CETI-122
  Fix Rendering of hybrid renderer when the prop UNSAFE_allowCustomPanels changed.
- [`a554946e674`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a554946e674) - Skipping
  flakey tests to unblock the weasal release
- [`33bca2a18bb`](https://bitbucket.org/atlassian/atlassian-frontend/commits/33bca2a18bb) - Skipping
  a flaky test to unblock the weasal release
- Updated dependencies

## 81.1.1

### Patch Changes

- [#15694](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/15694)
  [`b85e7ce12cd`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b85e7ce12cd) - Internal
  upgrade of memoize-one to 6.0.0

## 81.1.0

### Minor Changes

- [#14319](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/14319)
  [`cf853e39278`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cf853e39278) - CETI-72
  Web: Copy from renderer loses custom panel attributes
- [`cf853e39278`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cf853e39278) - AK-279
  Moved copy button outside of heading, that made heading accessible
- [`6840e64d105`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6840e64d105) -
  CETI-124: Revert panel content wrapper from span to div

### Patch Changes

- Updated dependencies

## 81.0.0

### Minor Changes

- [#13864](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/13864)
  [`511f07f7f7b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/511f07f7f7b) - allow
  enabling download for media card via enableDownloadButton feature prop

### Patch Changes

- [`5fe6e21a9a0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5fe6e21a9a0) - [ux]
  Upgrade to the latest version of @atlaskit/modal-dialog. This change includes shifting the primary
  button in the footer of the modal to be on the right instead of the left.
- [`b90c0237824`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b90c0237824) - Update
  package.jsons to remove unused dependencies.
- [`b95863772be`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b95863772be) - Support
  external observers. Use better naming for refNode (refNode => reference). In favor of further work
  (supporting multiple references) pass array of references to Extension component. Expand node with
  localId for extentions.
- [`0bbd13a9a9c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0bbd13a9a9c) -
  Temporarily disabling VR tests (ED-13530)
- Updated dependencies

## 80.0.0

### Minor Changes

- [#13302](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/13302)
  [`ea1cb28fb03`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ea1cb28fb03) - CETI-3
  User is able to change emoji and background color when selected
- [`86aeb07cae3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/86aeb07cae3) -
  EDM-2264: allow embed resize events from all domains

  **Note:**

  The breaking change in this commit is a rename from `IframelyResizeMessageListener` to
  `EmbedResizeMessageListener`. The functionality of the component itself remains the same for all
  consumers.

### Patch Changes

- Updated dependencies

## 79.0.1

### Patch Changes

- [#12604](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/12604)
  [`21618e887d2`](https://bitbucket.org/atlassian/atlassian-frontend/commits/21618e887d2) - Updates
  puppeteer to v10.

## 79.0.0

### Minor Changes

- [#12837](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/12837)
  [`450a8582760`](https://bitbucket.org/atlassian/atlassian-frontend/commits/450a8582760) - Added
  editor re-render analytics event.
- [`797ffbdcd7f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/797ffbdcd7f) - Update
  focus style for expand button, change aria-label to aria-labelled by

### Patch Changes

- [`db4a92b9e61`](https://bitbucket.org/atlassian/atlassian-frontend/commits/db4a92b9e61) -
  ED-11460: Add Renderer Error Boundary
- Updated dependencies

## 78.0.0

### Minor Changes

- [#12328](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/12328)
  [`f3ccd83b464`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f3ccd83b464) - [ux]
  AK-271 - Implement a separate focusable button for sorting table columns
- [`1075019cefe`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1075019cefe) - Add
  NodeProps to Caption

### Patch Changes

- [`a3718b3de35`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a3718b3de35) - AK-280 -
  Expand - Fix collapsed content is announced by screen readers
- Updated dependencies

## 77.1.0

### Minor Changes

- [#11649](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/11649)
  [`9fef23ee77c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9fef23ee77c) - ED-12477
  Add unsupported node capability to Media Group
- [`b847a71298d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b847a71298d) - ED-8245
  added optional ability to render placeholder text in renderer
- [`9088388ab19`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9088388ab19) - [ux]
  ED-13080 revert implement a separate button for sorting table columns

### Patch Changes

- [`d05cb164f3f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d05cb164f3f) - NO-ISSUE
  dereference default export of async imported modules for better interop
- Updated dependencies

## 77.0.1

### Patch Changes

- Updated dependencies

## 77.0.0

### Minor Changes

- [#11113](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/11113)
  [`084abc13201`](https://bitbucket.org/atlassian/atlassian-frontend/commits/084abc13201) - ED-12265
  Add unsupport content support to media single ED-12265 Remove `caption` from default schema -
  Renderer

### Patch Changes

- [`88a1b60b052`](https://bitbucket.org/atlassian/atlassian-frontend/commits/88a1b60b052) - ED-12789
  fixed chart macro doesn't respect width adjustment
- [`f582254da39`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f582254da39) -
  [ME-1434] Set max font size on Hybrid Editor and Renderer. [ME-1450] Fix decision panel overlap.
- Updated dependencies

## 76.3.0

### Minor Changes

- [#10569](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/10569)
  [`50deb33bb0d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/50deb33bb0d) - Make
  code block scale to device font size in the Hybrid Renderer.
- [`4c05694bca8`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4c05694bca8) - Changed
  componentName to renderer in AnalyticsContext.

### Patch Changes

- Updated dependencies

## 76.2.0

### Minor Changes

- [#10230](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/10230)
  [`eb2ccccfa14`](https://bitbucket.org/atlassian/atlassian-frontend/commits/eb2ccccfa14) -
  ED-12514: Add sampling rate controls to unsupported content levels tracking

### Patch Changes

- [`fda67081c09`](https://bitbucket.org/atlassian/atlassian-frontend/commits/fda67081c09) - ED-12408
  Fix annotation selection over links and other text with regex-like syntax
- [`ac2eeccc60b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ac2eeccc60b) - Update
  internal use of code block selector in editor packages.
- [`7ba7af04db8`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7ba7af04db8) - Type
  fixes related to consumption of `@atlaskit/code`
- Updated dependencies

## 76.1.1

### Patch Changes

- [#10316](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/10316)
  [`c2c0160f566`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c2c0160f566) - Bump
  editor-shared-styles to pick up relativeFontSizeToBase16
- Updated dependencies

## 76.1.0

### Minor Changes

- [#9756](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/9756)
  [`23de387a004`](https://bitbucket.org/atlassian/atlassian-frontend/commits/23de387a004) -
  ED-12183 - add top margin to extension wrapper

### Patch Changes

- [`5c835144ef0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5c835144ef0) -
  [ME-741][me-743] Remove PX references in editor packages and modify code block font size.
- Updated dependencies

## 76.0.0

### Patch Changes

- [#9510](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/9510)
  [`e2260ead0c9`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e2260ead0c9) -
  [ME-1099] Fix image spacing in tables in the mobile renderer.
- [`58b170725be`](https://bitbucket.org/atlassian/atlassian-frontend/commits/58b170725be) - Renamed
  @atlaskit/editor-test-helpers/schema-builder to @atlaskit/editor-test-helpers/doc-builder
- [`2a8ef3203cf`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2a8ef3203cf) - Fix
  event handlers for fallback card
- Updated dependencies

## 75.0.0

### Minor Changes

- [#9083](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/9083)
  [`ada3c26e788`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ada3c26e788) - Add text
  rendering support for inlineCard node
- [`6d748ea5140`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6d748ea5140) - New
  stage-0 data consumer mark in ADF schema
- [`efdcfff1c0b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/efdcfff1c0b) - Add text
  rendering support for date node
- [`b5065367a66`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b5065367a66) - Improve
  rendering of the status node in plain text: done -> [ DONE ]

### Patch Changes

- [`e6bd5669a53`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e6bd5669a53) - ED-10888
  Deduplicate AJV initialization from our codebase
- [`d2e70ebaaa9`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d2e70ebaaa9) -
  NO-ISSUE: updated editor tests to use 'doc: DocBuilder' instead of 'doc: any'
- [`fe1c96a3d28`](https://bitbucket.org/atlassian/atlassian-frontend/commits/fe1c96a3d28) - added
  DocBuilder type to @atlaskit/editor-test-helpers, replaced duplicate definitions and DocumentType
- Updated dependencies

## 74.1.1

### Patch Changes

- [#9176](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/9176)
  [`1330382a0af`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1330382a0af) - Fix
  event handlers for fallback card

## 74.1.0

### Minor Changes

- [#8644](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/8644)
  [`4f08f25ebfe`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4f08f25ebfe) - NO-ISSUE
  pass through feature flags into renderer

### Patch Changes

- [`1f0d35a781f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1f0d35a781f) - Links on
  images now open in the same tab
- [`ef16937952e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ef16937952e) - CCP-853
  Remove react-dom/server from client-side
- [`695ce4fe717`](https://bitbucket.org/atlassian/atlassian-frontend/commits/695ce4fe717) - Adds
  additional request access metadata to forbidden urls if avalible
- Updated dependencies

## 74.0.1

### Patch Changes

- [#8353](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/8353)
  [`cf929eb9816`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cf929eb9816) - ED-10336
  Add unique ID on renderer performance mark

## 74.0.0

### Minor Changes

- [#8178](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/8178)
  [`848d9fb54a3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/848d9fb54a3) - ED-11875
  align renderer to editor tab size in code-block

### Patch Changes

- [`a2d44651925`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a2d44651925) -
  ED-11161: Track unsupported content levels severity in renderer
- Updated dependencies

## 73.2.0

### Minor Changes

- [#7762](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/7762)
  [`7ddbf962bd9`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7ddbf962bd9) - [ux]
  Updated and added new translations

### Patch Changes

- [`32613148067`](https://bitbucket.org/atlassian/atlassian-frontend/commits/32613148067) - Move
  DisableActions, DisableMediaLinking, allowAnnotaions, allowHeadingAnchorLinks feature flags from
  query param to rendererConfiguration
- [`5857b17788b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5857b17788b) - Change
  the way kitchen sink shows ADF errors
- [`6616714be75`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6616714be75) - Fix
  renderer-bridge configuration changes not occuring
- [`9d1bc4dde94`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9d1bc4dde94) - [ux] As
  part of the bump to @atlaskit/code, the codeBlock element's visual appearance has been modified in
  renderer and editor-core. Specifically the fontSize and lineHeight have been made more consistent
  with the DS parent package.
- Updated dependencies

## 73.1.0

### Minor Changes

- [#7425](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/7425)
  [`949c7174a4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/949c7174a4) - [ux]
  ED-11625: scope select all to renderer document

### Patch Changes

- Updated dependencies

## 73.0.0

### Major Changes

- [#7170](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/7170)
  [`52003c2c47`](https://bitbucket.org/atlassian/atlassian-frontend/commits/52003c2c47) -
  [ED-10690][renderer] Remove bodied extension analytics event and renderNodes function.

### Patch Changes

- [`4acc86197e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4acc86197e) -
  [TWISTA-535] Removed unused isAnnotationAllowed boolean from bridge communication, it's breaking
  change but not used on both iOS & Android
- [`73d5cb22dd`](https://bitbucket.org/atlassian/atlassian-frontend/commits/73d5cb22dd) - Ensure gap
  cursor ignores a click on a caption node
- [`e797f23ec3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e797f23ec3) - ED-10441:
  ensure code-block is WYSIWYG
- Updated dependencies

## 72.0.0

### Minor Changes

- [#6930](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/6930)
  [`c7e408f3c8`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c7e408f3c8) - [ux] Embed
  smart cart resizing now can dynamically change height when content is coming from a public
  resolver powered by iframe.

### Patch Changes

- [`81a5e08f06`](https://bitbucket.org/atlassian/atlassian-frontend/commits/81a5e08f06) - Fix
  divider not visible in dark mode
- Updated dependencies

## 71.0.0

### Minor Changes

- [#6571](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/6571)
  [`dfd440f4b5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/dfd440f4b5) - [ux] New
  functionality to add and remove captions to images and videos. Select an image or video in the
  editor to start using it! editor-core now exports dedupe which aids in not having duplicate
  plugins added when initialising an editor
- [`e2c3b5cf75`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e2c3b5cf75) -
  [TWISTA-429] Prevents useLoadAnnotations requesting annotations states when there is an empty
  array of Annotations received from actions"

### Patch Changes

- [`f51a912369`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f51a912369) - CMB-2437:
  Added VR tests for the Date node in both Editor and Renderer packages
- [`291910c1db`](https://bitbucket.org/atlassian/atlassian-frontend/commits/291910c1db) - [ux]
  ED-10741 Remove legacy UI/UX for heading anchor links.

  Nested header links is enabled using the `allowHeadingAnchorLinks` editor prop.

  Recently it was converted from a boolean to an object to support heading links within nested
  containers such as tables, layouts, and expands. e.g.
  `allowHeadingAnchorLinks { allowNestedHeaderLinks: true }`

  Enabling this opted into a new, revised UI/UX for the copy link button adjacent to a heading.

  Now that this feature has been adopted by Confluence and rolled out to 100% of customers, this
  change removes the code for the legacy UI/UX since we have no desire to ever use it again. This
  will reduce the bundle size slightly.

- [`4c6c92aee6`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4c6c92aee6) - Fix
  rendering of captions
- [`3e825d3253`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3e825d3253) - pass
  featureFlags to getMediaClient in MediaCard renderer node
- [`b4b07b8547`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b4b07b8547) - [ux]
  ED-10847 Restore right aligned headings copy link button to flip to the left of the heading text.
- Updated dependencies

## 70.0.3

### Patch Changes

- [#6564](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/6564)
  [`cea22d0f03`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cea22d0f03) - pass
  featureFlags to media-client

## 70.0.2

### Patch Changes

- [#5857](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/5857)
  [`d3265f19be`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d3265f19be) - Transpile
  packages using babel rather than tsc
- Updated dependencies

## 70.0.1

### Patch Changes

- [#6452](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/6452)
  [`908990b928`](https://bitbucket.org/atlassian/atlassian-frontend/commits/908990b928) - Fix mobile
  link for media

## 70.0.0

### Minor Changes

- [#6228](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/6228)
  [`28e97db5a7`](https://bitbucket.org/atlassian/atlassian-frontend/commits/28e97db5a7) - TWISTA-407
  Expose the Confluence index match API to native. On applying draft mode, the bridge will call
  `annotationIndexMatch` with the `numMatch`, `matchIndex`, `originalSelection` tuple that is
  required by Confluence.
- [`d13ccbd6c3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d13ccbd6c3) -
  [ux][twista-523] Fixed a bug in Safari/iOS where inline comment overlapping link would open url
  into current webView

### Patch Changes

- [`0175a00afc`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0175a00afc) - [ED-10670]
  Update prosemirror-model type to use posAtIndex methods
- [`d6c23f1886`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d6c23f1886) - Added dark
  mode support to table cell background colors
- [`7ba05e4164`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7ba05e4164) - EDM-1372:
  Default to akEditorFullPageMaxWidth when WidthConsumer is 0
- [`be5392f4a4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/be5392f4a4) - EDM-1395:
  Update analytic subject names for image linking
- [`3c263cb2df`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3c263cb2df) - Added
  error handling when calling media client getCurrentState()
- [`f50e5d16b1`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f50e5d16b1) - CMB-2438:
  Added dark mode VR tests for tables in both Editor and Renderer
- Updated dependencies

## 69.1.0

### Minor Changes

- [#5877](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/5877)
  [`988bc9cfc9`](https://bitbucket.org/atlassian/atlassian-frontend/commits/988bc9cfc9) - ED-10676:
  ADF scrub util

### Patch Changes

- Updated dependencies

## 69.0.0

### Minor Changes

- [#5860](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/5860)
  [`964b2be0e5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/964b2be0e5) - ED-9514
  Fix Media in MediaSingle not rendererd on web and hybrid renderer when unsupported node attributes
  and/or unsupported marks are included.
- [`1e59fd65c5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1e59fd65c5) - ED-8720
  Add OnUnhandledClickHandler for Renderer
- [`ff39f9f643`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ff39f9f643) - ED-10614
  Add match indexing (Confluence API) for annotation creation for the renderer

  BEFORE

  ```
  export type AnnotationActionResult =
    {
      step: Step;
      doc: JSONDocNode;
    } | false;
  ```

  AFTER

  ```
  export type AnnotationActionResult =
    {
      step: Step;
      doc: JSONDocNode;
      originalSelection: string;    // <<===
      numMatches: number;           // <<===
      matchIndex: number;           // <<===
    } | false;
  ```

### Patch Changes

- [`ba19b25a11`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ba19b25a11) - ED-8006
  Prevent clicks on action checkboxes from triggering table header sorting
- [`b13e3991ef`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b13e3991ef) - ED-10723:
  severity for rendered event
- [`703752d487`](https://bitbucket.org/atlassian/atlassian-frontend/commits/703752d487) - ED-10647
  Remove caret from prosemirror-model, prosemirror-keymap, prosemirror-state, prosemirror-transform
  to lock them down to an explicit version
- [`330da4d675`](https://bitbucket.org/atlassian/atlassian-frontend/commits/330da4d675) - Update
  translations via Traduki from issue/translation-2020-10-08T000543
- Updated dependencies

## 68.0.1

### Patch Changes

- [#5942](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/5942)
  [`240dd9bdbb`](https://bitbucket.org/atlassian/atlassian-frontend/commits/240dd9bdbb) - [ux]
  ED-10839 Revert RTL text to restore predictability of right aligned heading text

## 68.0.0

### Minor Changes

- [#5516](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/5516)
  [`b6b8b7ab25`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b6b8b7ab25) - ED-10678 |
  Add analytics to bodiedExtension to determine if ADF content is passed to it
- [`1bd404254e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1bd404254e) - ED-10547
  Analytics for delete annotations

### Patch Changes

- [`4b2c7ce81c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4b2c7ce81c) - ED-10580:
  Fix duplicate i18n ids
- [`e4abda244e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e4abda244e) - ED-9912:
  replace prosemirror-tables with editor-tables
- [`03d3e74853`](https://bitbucket.org/atlassian/atlassian-frontend/commits/03d3e74853) - [ux]
  ED-10540, ED-10149 Improve Heading Alignment when Heading Links are enabled.

  The following changes only apply when these feature flags are enabled:
  1. `confluence.frontend.fabric.renderer.heading.anchor` which shows copy anchor link buttons next
     to heading text within the renderer.
  2. `confluence.frontend.open.expand.when.following.link` which opts into the new copy anchor link
     UI/UX as well as supporting them within expand nodes.

  When a heading is **left aligned**:
  - No change.

  When a heading is **center aligned**:
  - The copy link button is now detached from the text so that it doesn't impact centering.
  - This respects the user's intention and resembles how it behaves in the legacy copy link button
    UI/UX.

  When a heading is **right aligned**:
  - The copy link button is now flipped to the left of the right aligned heading text.
  - The heading text is now flush against the edge of the content area.
  - This respects the user's intention and resembles how it behaves in the legacy copy link button
    UI/UX.

  When a heading is **inside a table header cell** and table _column sorting is enabled_:
  - Headings inside a table header cell now wrap once they reach the column sorting button instead
    of going behind it.

- [`d99590d680`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d99590d680) - [ux]
  ED-10376: added support for custom panels in renderer
  - convert Panel to functional component
  - added support for dark mode in renderer 99-testing.tsx

- [`02ea8214a0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/02ea8214a0) - EDM-1320
  fixed linked image overlaps table sorting button
- [`56fe4bb199`](https://bitbucket.org/atlassian/atlassian-frontend/commits/56fe4bb199) - TWISTA-367
  Add new method for annotation bounding rect for mobile bridge renderer
- Updated dependencies

## 67.0.3

### Patch Changes

- [#5821](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/5821)
  [`679a66bd92`](https://bitbucket.org/atlassian/atlassian-frontend/commits/679a66bd92) - Fix for
  renderer SSR inline script when server side bundle is minimized

## 67.0.2

### Patch Changes

- [#5497](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/5497)
  [`5f58283e1f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5f58283e1f) - Export
  types using Typescript's new "export type" syntax to satisfy Typescript's --isolatedModules
  compiler option. This requires version 3.8 of Typescript, read more about how we handle Typescript
  versions here: https://atlaskit.atlassian.com/get-started Also add `typescript` to
  `devDependencies` to denote version that the package was built with.
- Updated dependencies

## 67.0.1

### Patch Changes

- [#5344](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/5344)
  [`9798ad1405`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9798ad1405) - Remove
  deep import paths of dependencies in TS declaration files
- Updated dependencies

## 67.0.0

### Major Changes

- [#4749](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/4749)
  [`225c901919`](https://bitbucket.org/atlassian/atlassian-frontend/commits/225c901919) - ED-10351
  add API to delete the annotation

### Minor Changes

- [`79fb301be8`](https://bitbucket.org/atlassian/atlassian-frontend/commits/79fb301be8) - ED_9523
  add tooltip for unsupported content
- [`88922bed79`](https://bitbucket.org/atlassian/atlassian-frontend/commits/88922bed79) - ED-10173
  added support of unsupportedNodeAttribute to renderer
- [`0d610ee228`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0d610ee228) - Adjust
  copy link icon size depending on the Header size
- [`c87260e582`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c87260e582) - ED-10071
  localization support for renderer
- [`64b147b2f5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/64b147b2f5) - ED-10408
  updated image linking style for renderer
- [`9a39500244`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9a39500244) - Bump
  ProseMirror packages

  Read more: https://product-fabric.atlassian.net/wiki/spaces/E/pages/1671956531/2020-08

### Patch Changes

- [`0ac3eff13b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0ac3eff13b) - TWISTA-176
  Added analytics for inline comments in renderer
- [`e639f4a7c9`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e639f4a7c9) - fix copy
  to clipboard button flickering
- [`3e2b7316c8`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3e2b7316c8) - Fix bug
  for Nested Header Links, inside a table header it does a table sort whenever you click the copy
  link
- [`e0876d4a03`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e0876d4a03) - CSS fix to
  ensure consistency in image wrapping breaking to new line
- [`29125844ca`](https://bitbucket.org/atlassian/atlassian-frontend/commits/29125844ca) - CEMS-1173:
  fix content clipping behind sticky header on 90% zoom
- [`02ad57c335`](https://bitbucket.org/atlassian/atlassian-frontend/commits/02ad57c335) - Added
  theming and dark mode colors to the Expand node
- [`a0a287e01f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a0a287e01f) - ED-8001
  fix copy table in renderer on firefox.
- [`d63f13033a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d63f13033a) - [ux]
  ED-10055 Enable visually persistent Heading Anchor Links for the mobile renderer.
  - Refactors the `headingAnchorStyle` CSS styles relating to heading anchor links to remove hover
    effects by default.
  - It now uses feature detection to apply the hover effects to systems which support hover (e.g.
    Desktop)
  - Mobile uses the default styling resulting in always displays the link buttons.

- [`78b192acc9`](https://bitbucket.org/atlassian/atlassian-frontend/commits/78b192acc9) - ED-10169
  Update imports for style constants from @atlaskit/editor-common to @atlaskit/editor-shared-styles
- [`686aea926c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/686aea926c) - [ED-10294]
  Renderer: Style list items by absolute indentation level
- [`9f21deb3bb`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9f21deb3bb) - Adding
  theming support and dark mode colors to table cell backgrounds
- [`efed95f82e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/efed95f82e) - [ux]
  TWISTA-366 disabled touch feedback on annotations
- Updated dependencies

## 66.0.0

### Patch Changes

- Updated dependencies

## 65.0.1

### Patch Changes

- Updated dependencies

## 65.0.0

### Major Changes

- [#4424](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/4424)
  [`78de49291b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/78de49291b) -
  [TWISTA-130] Implements ViewComponent prop for AnnotationProviders

  # Breaking Change:

  ## WHAT

  AnnotationContext is not export anymore.

  before

  ```
  import { AnnotationContext } from '@atlaskit/renderer'

  ```

  ## WHY

  This was temporary until we defined the Provider.

  ## HOW

  The Annotation on Renderer was experimental. Probably, you were not using it.

  # Minor Change:

  ## WHAT

  AnnotationProvider can receive a ViewComponent. This component will be mounted when the user
  clicks into an inline comment.

- [`3711c0a754`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3711c0a754) - remove
  ADNode support from ExtensionRenderer

### Minor Changes

- [`5a14bab0bf`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5a14bab0bf) - ED-10112
  Add analytics for unwrapped unsupported contents
- [`caae78bb98`](https://bitbucket.org/atlassian/atlassian-frontend/commits/caae78bb98) - Adds
  support for unsupportedBlock and unsupportedInline content analytics for Hybrid Editor and Hybrid
  Renderer.
- [`a66b0a0d44`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a66b0a0d44) - ED-9497
  Adds analytics to track unsupported Marks and Mark Attributes in editor and renderer.
- [`c8cf7f9419`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c8cf7f9419) - ED-9623:

  This piece of work includes:
  - Adopting the api changes on `Renderer` to be able to open an expand that wraps a header that the
    user want to scroll to. This will change the bridge methods in order to have the expand opened
    beforehand:
    - `getContentNodeScrollOffset` -> Api is unchanged, but if the header is inside an expand, it
      will open the expand asynchronously.
    - **BREAKING CHANGE**: `scrollToContentNode` -> will return `void` instead of a boolean value as
      before, and if the header is inside an expand, it will scroll to the header once the expand is
      opened in such case.

  - Creating a query param `allowHeadingAnchorLinks` to enable/disable the entire feature on
    `Renderer`:
    - `allowHeadingAnchorLinks=false` -> will disable everything regarding headings
    - `allowHeadingAnchorLinks=true` -> will enable new nested header behaviour but the UI will not
      be enabled for mobile (see point bellow)
  - Disable UI for `mobile`/`comment` appearance: we need to enable the new expand behaviour but we
    don’t want to render the copy link button on those appearances.

- [`e313fc34d3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e313fc34d3) -
  ED=9648-Update-Header implemeneted the new designs for the Nested Header Anchor Links. It is also
  backward compatible
- [`c4b1cbec82`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c4b1cbec82) - ED-8344
  Unsupported content type lozenge for block and inline in editor and renderer
- [`48f6497c39`](https://bitbucket.org/atlassian/atlassian-frontend/commits/48f6497c39) -
  [TWISTA-343] Fix annotation click event to send only the actived ids
- [`9096846553`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9096846553) - ED-10006:
  Added copy to clipboard functionality for the code block in renderer

### Patch Changes

- [`9c25171c24`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9c25171c24) - TWISTA-242
  fixed validating full line selection for annotations
- [`6e5372dcda`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6e5372dcda) -
  **Ticket:** EDM-1121

  **Changes:**

  Added integration tests across the board, asserting that a new window is opened to kick off the
  3LO flow.
  - Added integration test for account connection and try another account flows for Inline Links;
  - Added integration test for account connection and try another account flows for Card Links;
  - Added integration test for account connection and try another account flows for Embed Links;
  - Aligned `data-testid`s across all buttons for all unauthenticated views for each of the above to
    be - `button-connect-account` for connecting account, and `button-connect-other-account` for
    trying with another account.

  Further, added an `AuthorizationWindow` method to the `@atlaskit/media-integration-test-helpers`,
  with the following methods:
  - `AuthorizationWindow.open()` - to open a window to authorize, dependent on which card state it
    is being activated from;
  - `AuthorizationWindow.checkUrl()` - to check if the window URL when redirected is the same as the
    `MOCK_URL_AUTH_PROVIDER` inside of the package for assertions which ship with our mocks;
  - `AuthorizationWindow.close()` - to close the window opened for authorization.

- [`35bf6c0738`](https://bitbucket.org/atlassian/atlassian-frontend/commits/35bf6c0738) - TWISTA-317
  fixed issue with extra text highlighted when commenting on a link
- [`234df7a24a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/234df7a24a) - Rollback
  UI changes for Nested Headers + enable NHAL only in expands
- [`1b971d8e2c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1b971d8e2c) -
  [TWISTA-346] Fix font color on Annotation Draft mode
- [`8a2e5225d5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8a2e5225d5) - Added
  theming and dark mode colors to the Date node
- [`05350d8f0c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/05350d8f0c) - TWISTA-276
  added draft annotation styles in renderer
- [`9468594ef9`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9468594ef9) -
  **Ticket:** EDM-1120

  **Changes:**
  - Refactored Card Link `view` tests to separate files to be more maintainable;
  - Added unit tests to all Card Link actions;
  - Added unit tests to Card Link PreviewAction;
  - Added `openPreviewState` and `waitForPreviewState` selectors for VR tests;
  - Added VR test in Editor for Preview State;
  - Added VR test in Renderer for Preview State.

- [`c4a9fdd4da`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c4a9fdd4da) - TYPH-236
  Use innerRef property if passed instead of creating a new one
- [`11fd2197eb`](https://bitbucket.org/atlassian/atlassian-frontend/commits/11fd2197eb) - ED-9933:
  Disable header links within tables even when nested header links are enabled via
  `{ allowHeadingAnchorLinks: { allowNestedHeaderLinks: true }}`
- [`21131ce6be`](https://bitbucket.org/atlassian/atlassian-frontend/commits/21131ce6be) -
  [TWISTA-283, TWISTA-282, TWISTA-241] Normalizes and fixes Annotation range validator logic for
  Renderer and Editor

  @atlaskit/editor-common: It creates canApplyAnnotationOnRange function @atlaskit/editor-core: It
  moves current hasInvalidNodes logic to editor-common function @atlaskit/renderer: It replaces
  current logic to use the same as Editor

- [`227581c8f4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/227581c8f4) -
  [TWISTA-348] Fixes changing user range after a draft annotation starts
- [`6089993d2e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6089993d2e) - EDM-1116:
  centralize Smart Links selector and client utils for Integration, VR tests. Added mega-VR test for
  Smart Links in Renderer.

  Selectors exported now include:
  - `inlineCardSelector` - for selecting the Inline Link representation, in any of its resolved or
    unresolved states;
  - `blockCardSelector` - for selecting the Card Link representation, in any of its resolved or
    unresolved states;
  - `embedCardSelector` - for selecting the Embed Link representation, in any of its resolved or
    unresolved states;
  - `lazyCardSelector` - for selecting the fallback representation of Smart Links whilst lazy
    rendering;
  - `getLazyRenderedCards` - for getting DOM references to all Smart Links currently off the
    viewport, and rendered with a lazy fallback;
  - `getCards` - for getting DOM references to all rendered Smart Links;
  - `waitForLazyRenderedCard` - a predicate for when a fallback Smart Link has been rendered;
  - `waitForResolvedInlineCard` - a predicate for when an Inline Link has been rendered;
  - `waitForResolvedBlockCard` - a predicate for when a Block Link has been rendered;
  - `waitForResolvedEmbedCard` - a predicate for when an Embed Link has been rendered;
  - `waitForInlineCardSelection` - a predicate for when an Inline Link has been rendered and
    selected in the Teamwork Platform Editor;
  - `waitForBlockCardSelection` - a predicate for when a Card Link has been rendered and selected in
    the Teamwork Platform Editor;
  - `waitForEmbedCardSelection` - a predicate for when an Embed Link has been rendered and selected
    in the Teamwork Platform Editor.

  Further, a `cardClient` is now shipped from the same test helpers package, with up-to-date mock
  responses for a host of test URLs (in the format,
  `https://<type: 'inline' | 'block' | 'embed'>Card/<status: 'resolved' | 'unauthorised' | 'forbidden' | ...>`).
  Importantly _all_ selectors are powered by `testId`s part of the implementation of Smart Links in
  `@atlaskit/smart-card` and `@atlaskit/media-ui`.

- [`7315203b80`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7315203b80) - Rename
  `AkCode` and `AkCodeBlock` exports to `Code` and `CodeBlock` for `@atlaskit/code`.
- [`fba7eda75d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/fba7eda75d) -
  [TWISTA-344] Fixes remove annotation focus on Renderer
- [`335cc0e6cd`](https://bitbucket.org/atlassian/atlassian-frontend/commits/335cc0e6cd) - ED-9954
  Fixed media link layout
- [`0100b2c907`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0100b2c907) -
  [TWISTA-157] changed the reflow detector to use resize observer if available and also refactored
  where this API lives as it was in the wrong place.
- [`59a31dbd73`](https://bitbucket.org/atlassian/atlassian-frontend/commits/59a31dbd73) -
  [TWISTA-349] Fixes creating annotation in nested marks
- Updated dependencies

## 64.0.2

### Patch Changes

- [#3885](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/3885)
  [`6c525a8229`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6c525a8229) - Upgraded
  to TypeScript 3.9.6 and tslib to 2.0.0

  Since tslib is a dependency for all our packages we recommend that products also follow this tslib
  upgrade to prevent duplicates of tslib being bundled.

## 64.0.1

### Patch Changes

- [#4393](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/4393)
  [`76165ad82f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/76165ad82f) - Bump
  required because of conflicts on wadmal release

## 64.0.0

### Minor Changes

- [#3823](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/3823)
  [`fe31ba459f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/fe31ba459f) - ED-8198
  Include Spec based validator behind toggle for Renderer
- [`b932cbbc42`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b932cbbc42) - Added
  support for rendering image captions
- [`62eb1114c4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/62eb1114c4) - Enable
  passing of MediaFeatureFlags through Editor Renderer via MediaOptions to Media components

### Patch Changes

- [`6262f382de`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6262f382de) - Use the
  'lodash' package instead of single-function 'lodash.\*' packages
- [`6fbaccca68`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6fbaccca68) - ED-7786
  (ED-7785, ED-7786) fix table content overlow (e.g. dates) when columns widths are smaller than the
  content
- [`a93d423be6`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a93d423be6) -
  [TWISTA-218] Implements the Mobile Bridge API methods to works with Inline Comments on Renderer
  [TWISTA-146] Remove previous annotation highlight before focus in another one
- Updated dependencies

## 63.0.0

### Minor Changes

- [#3428](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/3428)
  [`e6b946351c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e6b946351c) - Prop
  `allowHeadingAnchorLinks` can now be boolean or a config object. When the prop is `true`, heading
  anchor links will be enabled only on the top level of the document. When the prop is set to
  `{ allowNestedHeaderLinks: true }` we will enable the new UI for heading anchor links, and they
  can be supported everywhere: in tables, panels, expands, etc.
- [`a70c826d0b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a70c826d0b) -
  [TWISTER-77] Creates Inline Comments on Renderer mode
- [`93829e7c90`](https://bitbucket.org/atlassian/atlassian-frontend/commits/93829e7c90) -
  [TWISTER-162] Inline Comments on Renderer can have draft marks

  There is a new feature flag inside of the Annotation Providers. Hence, we can, for example, enable
  draft mode inside of the Inline Comments, like this:

  ```
  const annotationProviders = {
    allowDraftMode?: boolean;
    selectionComponent?: React.ComponentType<
      {
        [...]
        applyDraftMode: () => void;
        removeDraftMode: () => void;
      }
    >;
  };
  ```

  If the feature flag 'allowDraftMode' is true. You will be able to use the props `applyDraftMode`
  and `removeDraftMode` on your SelectionComponent. Nothing will happen if you Call those methods
  when the flag is `false` or undefined.

- [`fe8d48c4d1`](https://bitbucket.org/atlassian/atlassian-frontend/commits/fe8d48c4d1) - ED-9428
  Updated UI and UX for Header Links. The new UI is used when the `allowNestedHeadingAnchorLinks`
  prop is enabled.

### Patch Changes

- [`dbe5030111`](https://bitbucket.org/atlassian/atlassian-frontend/commits/dbe5030111) - CCCEM-1786
  Unify panel styling between renderer and editor
- [`4f705f6468`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4f705f6468) - Memoize
  getNodeRenderer in ExtensionRenderer to avoid unnecessary remounting of extensions
- [`ea8c96f505`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ea8c96f505) - Adding
  support to scroll to headers inside expands, by providing a new prop `activeHeadingId` within the
  config object `allowHeadingAnchorLinks` in renderer props. When `activeHeadingId` is set to a
  valid heading id, then it will search for any expand that wraps it, and if any, it will open if
  before hand. This will give the ability for the consumer to scroll to the heading id properly.
- [`c72502e22a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c72502e22a) - ED-9594:
  Remove cursor pointer from decision items in renderer
- Updated dependencies

## 62.0.0

### Major Changes

- [#3335](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/3335)
  [`87f4720f27`](https://bitbucket.org/atlassian/atlassian-frontend/commits/87f4720f27) - Officially
  dropping IE11 support, from this version onwards there are no warranties of the package working in
  IE11. For more information see:
  https://community.developer.atlassian.com/t/atlaskit-to-drop-support-for-internet-explorer-11-from-1st-july-2020/39534

### Patch Changes

- Updated dependencies

## 61.1.0

### Minor Changes

- [#2763](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/2763)
  [`a4948958c4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a4948958c4) - [FM-3820]
  Implements to set annotation state event on Renderer
- [`ea81ff42a0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ea81ff42a0) - [FM-3819]
  Implements a subscriber API to allows set focus in an specific annotation

### Patch Changes

- [`82053beb2d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/82053beb2d) - ED-8944
  fix: propagete width updates after scrolling
- [`b95b4f6374`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b95b4f6374) - CEMS-1067:
  fix breakout mode in mobile renderer appearance
- [`63aab9186d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/63aab9186d) - CEMS-1099:
  fix positioning of sticky header when table would be outside viewport
- [`d8562972e4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d8562972e4) - CEMS-1131:
  allow animation on sticky headers

  `div[mode="stick"]` will receive a `top` CSS property only in sticky mode. When in `pin-bottom`
  mode, its `top` position is applied to its relatively positioned parent. When not in sticky mode,
  neither of these elements will receive a `top` value.

  This lets you animate any `offsetTop` changes using something like:

  ```
  div[mode="stick"] {
    transition: top 0.25s ease;
  }
  ```

- Updated dependencies

## 61.0.0

### Major Changes

- [#2443](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/2443)
  [`cd6af0a113`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cd6af0a113) - CEMS-1040:
  rework sticky headers internally + match visual style to editor

  There is a breaking change to the `stickyHeaders.showStickyHeaders` prop. It has been renamed to
  `stickyHeaders.show`. You can also show sticky headers by passing a truthy value to
  `stickyHeaders`.

### Minor Changes

- [`fb1a9c8009`](https://bitbucket.org/atlassian/atlassian-frontend/commits/fb1a9c8009) - [FM-3726]
  Call onAnnotationClick when user taps in inline comment on Renderer
- [`0ae829a4ea`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0ae829a4ea) - EDM-648:
  Adds resizing and alignment to embed cards

### Patch Changes

- [`1508cc97c9`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1508cc97c9) - fix:
  lazy-rendering, React key, isFrameVisible in @atlaskit/renderer and click handlers for EmbedCard
  components.
- [`366dd3e743`](https://bitbucket.org/atlassian/atlassian-frontend/commits/366dd3e743) - CEMS-1103:
  fix sticky header row not aligning with content
- [`7c75ddf54f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7c75ddf54f) - [EDM-704]:
  Fix EmbedCard UI issues
- [`996e045cc4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/996e045cc4) - EDM-776:
  add platform prop to @atlaskit/smart-card for rendering fallback on mobile (embed -> block)
- [`71a4de3370`](https://bitbucket.org/atlassian/atlassian-frontend/commits/71a4de3370) - ED-9524
  Prevent right side shadow from overlapping product UI elements
- Updated dependencies

## 60.0.0

### Minor Changes

- [#2137](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/2137)
  [`c41b33f7af`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c41b33f7af) - ED-9251:
  Add support to RendererActions for validating a range to apply an annotation to
- [`e30894b112`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e30894b112) - [FM-3716]
  First Inline Comments implementation for Renderer
- [`177421dd67`](https://bitbucket.org/atlassian/atlassian-frontend/commits/177421dd67) - ED-9207:
  Add ability to remove annotations from the renderer
- [`5f9c856055`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5f9c856055) - ED-9221:
  Add support for adding annotations at deeper depths
- [`50c333ab3a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/50c333ab3a) - EDM-216:
  Adds EmbedCards in the Editor under the flag - allowEmbeds in the UNSAFE_cards prop

### Patch Changes

- [`f82edca013`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f82edca013) - ED-9298:
  Fix media sizing when default conatiner width is 760
- [`3ce990ebd4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3ce990ebd4) - ED-9226:
  Fixes bug where having a Range end in the middle of an inline would create an incorrect annotation
- [`0964848b95`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0964848b95) - [FM-3505]
  Add support for inline comments in the renderer mobile bridge getElementScrollOffsetByNodeType
  function
- [`f82edca013`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f82edca013) - ED-9298:
  Fix media size after changing default container width to 760px in renderer
- [`8d91382fb1`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8d91382fb1) - ED-9214:
  When creating an annotation we can identify marks rather than guessing inline nodes.
- [`d9ef0a849a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d9ef0a849a) - ED-9232:
  fix ssr rendering for tables after sticky headers change
- [`54d82b49f0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/54d82b49f0) - Remove
  unused dependencies
- [`93daf076e4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/93daf076e4) - fix: bugs
  with Block Links - floating menu placement, spacing, editing of link title or source, lazy
  loading.
- [`baaad91b65`](https://bitbucket.org/atlassian/atlassian-frontend/commits/baaad91b65) - Updated to
  use the latest and more performant version of `@atlaskit/avatar`
- Updated dependencies

## 59.0.1

### Patch Changes

- Updated dependencies

## 59.0.0

### Major Changes

- [#1868](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/1868)
  [`e97f14eade`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e97f14eade) - ED-9155:
  Rename prop `extensionParams` to `node` in the extensions api v2

### Minor Changes

- [`8bc9f3e9af`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8bc9f3e9af) - ED-8942:
  Changed default font size for full width editor and renderer
  - Previously default font size for full page editor was 14px. Now, when `allowDynamicTextSizing`
    is disabled it equals to 16px.
  - Font size in table was 14px, ignoring dynamic text sizing font size, after this change it
    follows the same rules as the rest of the editor, namely it will get updated font size.-
    [`403377ca1a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/403377ca1a) - ED-8997:
    Implements creating marks on basic text selections

### Patch Changes

- [`6c0647b10a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6c0647b10a) - ED-9225:
  Ensure position counting naming is less generic (start -> renderer-start-pos)-
  [`9b1a0d0033`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9b1a0d0033) - ED-8358
  Revert making decisions background grey-
  [`331a030a54`](https://bitbucket.org/atlassian/atlassian-frontend/commits/331a030a54) - ED-9177:
  Block creation when selection contains nodes which cannot be annotated-
  [`56a7357c81`](https://bitbucket.org/atlassian/atlassian-frontend/commits/56a7357c81) - ED-9197:
  upgrade prosemirror-transform to prevent cut and paste type errors

  It's important to make sure that there isn't any `prosemirror-transform` packages with version
  less than 1.2.5 in `yarn.lock`.-
  [`d895d21c49`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d895d21c49) - ED-9176:
  add annotations to task and decisions- Updated dependencies

## 58.0.0

### Minor Changes

- [minor][5f075c4fd2](https://bitbucket.org/atlassian/atlassian-frontend/commits/5f075c4fd2):

  ED-9033: Add initial API for Renderer Actions

  You can access the new API via `@atlaskit/renderer/actions`. Available exports include:
  `RendererActionsContext`, and `WithRendererActions`

  Renderer Actions interface:

  ```
  interface RendererActionsOptions {
    annotate: (
      range: Range,
      annotationId: string,
      annotationType: 'inlineComment',
    ) =>
      | {
          step: Step;
          doc?: ADFDoc;
        }
      | undefined;
  }
  ```

  An example setup would look like:

  ```
  import {
   RendererActionsContext as RendererContext,
   WithRendererActions
  } from '@atlaskit/renderer/actions';
  ```

function App() { return ( <RendererContext> <WithRendererActions render={(actions) => { //
actions.annotate is available now return ( <Renderer /> ) }}> </RendererContext> ) }

`````
### Patch Changes

- Updated dependencies [3b776be426](https://bitbucket.org/atlassian/atlassian-frontend/commits/3b776be426):
- Updated dependencies [999fbf849e](https://bitbucket.org/atlassian/atlassian-frontend/commits/999fbf849e):
- Updated dependencies [4d8d550d69](https://bitbucket.org/atlassian/atlassian-frontend/commits/4d8d550d69):
- Updated dependencies [3940bd71f1](https://bitbucket.org/atlassian/atlassian-frontend/commits/3940bd71f1):
- Updated dependencies [6b8e60827e](https://bitbucket.org/atlassian/atlassian-frontend/commits/6b8e60827e):
- Updated dependencies [92d04b5c28](https://bitbucket.org/atlassian/atlassian-frontend/commits/92d04b5c28):
- Updated dependencies [d6eb7bb49f](https://bitbucket.org/atlassian/atlassian-frontend/commits/d6eb7bb49f):
- Updated dependencies [449ef134b3](https://bitbucket.org/atlassian/atlassian-frontend/commits/449ef134b3):
- Updated dependencies [22704db5a3](https://bitbucket.org/atlassian/atlassian-frontend/commits/22704db5a3):
- Updated dependencies [f6667f2909](https://bitbucket.org/atlassian/atlassian-frontend/commits/f6667f2909):
- Updated dependencies [f7f2068a76](https://bitbucket.org/atlassian/atlassian-frontend/commits/f7f2068a76):
- Updated dependencies [acc12dba75](https://bitbucket.org/atlassian/atlassian-frontend/commits/acc12dba75):
- Updated dependencies [167a55fd7a](https://bitbucket.org/atlassian/atlassian-frontend/commits/167a55fd7a):
- Updated dependencies [1156536403](https://bitbucket.org/atlassian/atlassian-frontend/commits/1156536403):
- Updated dependencies [2e52d035cd](https://bitbucket.org/atlassian/atlassian-frontend/commits/2e52d035cd):
- Updated dependencies [57c0487a02](https://bitbucket.org/atlassian/atlassian-frontend/commits/57c0487a02):
- Updated dependencies [cf41823165](https://bitbucket.org/atlassian/atlassian-frontend/commits/cf41823165):
- Updated dependencies [aec7fbadcc](https://bitbucket.org/atlassian/atlassian-frontend/commits/aec7fbadcc):
- @atlaskit/smart-card@13.2.0
- @atlaskit/editor-common@45.1.0
- @atlaskit/media-card@67.2.1
- @atlaskit/tooltip@15.2.6
- @atlaskit/button@13.3.11
- @atlaskit/adf-schema@9.0.1
- @atlaskit/icon@20.1.1
- @atlaskit/logo@12.3.4
- @atlaskit/code@11.1.5
- @atlaskit/avatar@17.1.10
- @atlaskit/adf-utils@9.2.0
- @atlaskit/navigation-next@8.0.4
- @atlaskit/task-decision@16.0.11
- @atlaskit/editor-json-transformer@7.0.11
- @atlaskit/editor-test-helpers@11.1.1

## 57.0.0

### Minor Changes

- [minor][c74cc954d8](https://bitbucket.org/atlassian/atlassian-frontend/commits/c74cc954d8):

ED-8941: Add inline script to properly resize breakout nodes after ssr- [minor][16c193eb3e](https://bitbucket.org/atlassian/atlassian-frontend/commits/16c193eb3e):

FM-3455: New prop `disableActions` to disable all actions in renderer.- [minor][1a48183584](https://bitbucket.org/atlassian/atlassian-frontend/commits/1a48183584):

ED-8986 feat: guard media links with media.allowLinking feature prop- [minor][0b22d3b9ea](https://bitbucket.org/atlassian/atlassian-frontend/commits/0b22d3b9ea):

CEMS-889: add support for sticky headers in renderer

### Patch Changes

- [patch][258a36b51f](https://bitbucket.org/atlassian/atlassian-frontend/commits/258a36b51f):

pass props.document as adf document instead of window.document- [patch][109004a98e](https://bitbucket.org/atlassian/atlassian-frontend/commits/109004a98e):

Deletes internal package @atlaskit/type-helpers and removes all usages. @atlaskit/type-helpers has been superseded by native typescript helper utilities.- [patch][de6548dae5](https://bitbucket.org/atlassian/atlassian-frontend/commits/de6548dae5):

ED-8884 fixed alt text on external images in renderer- [patch][9dd4b9088b](https://bitbucket.org/atlassian/atlassian-frontend/commits/9dd4b9088b):

EDM-563: Adding onClick handlers to BlockCard to Renderer handling- [patch][17a46dd016](https://bitbucket.org/atlassian/atlassian-frontend/commits/17a46dd016):

CEMS-889: re-apply sticky styles to tables if renderer props change- [patch][67bc25bc3f](https://bitbucket.org/atlassian/atlassian-frontend/commits/67bc25bc3f):

Move WidthObserver from editor-common to width-detector

WidthObserver is a more performant version of WidthDetector and should be used going forward.

````js
import { WidthObserver } from '@atlaskit/width-detector';

<WidthObserver
  setWidth={width => console.log(`width has changed to ${width}`)}
/>;
`````

- Updated dependencies
  [6a6a991904](https://bitbucket.org/atlassian/atlassian-frontend/commits/6a6a991904):
- Updated dependencies
  [9b2570e7f1](https://bitbucket.org/atlassian/atlassian-frontend/commits/9b2570e7f1):
- Updated dependencies
  [04e54bf405](https://bitbucket.org/atlassian/atlassian-frontend/commits/04e54bf405):
- Updated dependencies
  [af10890541](https://bitbucket.org/atlassian/atlassian-frontend/commits/af10890541):
- Updated dependencies
  [84f82f7015](https://bitbucket.org/atlassian/atlassian-frontend/commits/84f82f7015):
- Updated dependencies
  [9f43b9f0ca](https://bitbucket.org/atlassian/atlassian-frontend/commits/9f43b9f0ca):
- Updated dependencies
  [c74cc954d8](https://bitbucket.org/atlassian/atlassian-frontend/commits/c74cc954d8):
- Updated dependencies
  [b4326a7eba](https://bitbucket.org/atlassian/atlassian-frontend/commits/b4326a7eba):
- Updated dependencies
  [6641c9c5b5](https://bitbucket.org/atlassian/atlassian-frontend/commits/6641c9c5b5):
- Updated dependencies
  [a81ce649c8](https://bitbucket.org/atlassian/atlassian-frontend/commits/a81ce649c8):
- Updated dependencies
  [e4076915c8](https://bitbucket.org/atlassian/atlassian-frontend/commits/e4076915c8):
- Updated dependencies
  [168b5f90e5](https://bitbucket.org/atlassian/atlassian-frontend/commits/168b5f90e5):
- Updated dependencies
  [f061ed6c98](https://bitbucket.org/atlassian/atlassian-frontend/commits/f061ed6c98):
- Updated dependencies
  [4070d17415](https://bitbucket.org/atlassian/atlassian-frontend/commits/4070d17415):
- Updated dependencies
  [5d430f7d37](https://bitbucket.org/atlassian/atlassian-frontend/commits/5d430f7d37):
- Updated dependencies
  [7e26fba915](https://bitbucket.org/atlassian/atlassian-frontend/commits/7e26fba915):
- Updated dependencies
  [49dbcfa64c](https://bitbucket.org/atlassian/atlassian-frontend/commits/49dbcfa64c):
- Updated dependencies
  [e9d555132d](https://bitbucket.org/atlassian/atlassian-frontend/commits/e9d555132d):
- Updated dependencies
  [0c270847cb](https://bitbucket.org/atlassian/atlassian-frontend/commits/0c270847cb):
- Updated dependencies
  [05539b052e](https://bitbucket.org/atlassian/atlassian-frontend/commits/05539b052e):
- Updated dependencies
  [5f8e3caf72](https://bitbucket.org/atlassian/atlassian-frontend/commits/5f8e3caf72):
- Updated dependencies
  [318a1a0f2f](https://bitbucket.org/atlassian/atlassian-frontend/commits/318a1a0f2f):
- Updated dependencies
  [9691bb8eb9](https://bitbucket.org/atlassian/atlassian-frontend/commits/9691bb8eb9):
- Updated dependencies
  [11ff95c0f0](https://bitbucket.org/atlassian/atlassian-frontend/commits/11ff95c0f0):
- Updated dependencies
  [ae426d5e97](https://bitbucket.org/atlassian/atlassian-frontend/commits/ae426d5e97):
- Updated dependencies
  [692692ba24](https://bitbucket.org/atlassian/atlassian-frontend/commits/692692ba24):
- Updated dependencies
  [109004a98e](https://bitbucket.org/atlassian/atlassian-frontend/commits/109004a98e):
- Updated dependencies
  [205b05851a](https://bitbucket.org/atlassian/atlassian-frontend/commits/205b05851a):
- Updated dependencies
  [b9903e773a](https://bitbucket.org/atlassian/atlassian-frontend/commits/b9903e773a):
- Updated dependencies
  [823d80f31c](https://bitbucket.org/atlassian/atlassian-frontend/commits/823d80f31c):
- Updated dependencies
  [e5c869ee31](https://bitbucket.org/atlassian/atlassian-frontend/commits/e5c869ee31):
- Updated dependencies
  [69b678b38c](https://bitbucket.org/atlassian/atlassian-frontend/commits/69b678b38c):
- Updated dependencies
  [9dd4b9088b](https://bitbucket.org/atlassian/atlassian-frontend/commits/9dd4b9088b):
- Updated dependencies
  [0b22d3b9ea](https://bitbucket.org/atlassian/atlassian-frontend/commits/0b22d3b9ea):
- Updated dependencies
  [fd782b0705](https://bitbucket.org/atlassian/atlassian-frontend/commits/fd782b0705):
- Updated dependencies
  [b4ef7fe214](https://bitbucket.org/atlassian/atlassian-frontend/commits/b4ef7fe214):
- Updated dependencies
  [d80b8e8fdb](https://bitbucket.org/atlassian/atlassian-frontend/commits/d80b8e8fdb):
- Updated dependencies
  [3644fc1afe](https://bitbucket.org/atlassian/atlassian-frontend/commits/3644fc1afe):
- Updated dependencies
  [b2402fc3a2](https://bitbucket.org/atlassian/atlassian-frontend/commits/b2402fc3a2):
- Updated dependencies
  [d38212e1be](https://bitbucket.org/atlassian/atlassian-frontend/commits/d38212e1be):
- Updated dependencies
  [ba8c2c4129](https://bitbucket.org/atlassian/atlassian-frontend/commits/ba8c2c4129):
- Updated dependencies
  [62f1f218d9](https://bitbucket.org/atlassian/atlassian-frontend/commits/62f1f218d9):
- Updated dependencies
  [67bc25bc3f](https://bitbucket.org/atlassian/atlassian-frontend/commits/67bc25bc3f):
- Updated dependencies
  [4aca202534](https://bitbucket.org/atlassian/atlassian-frontend/commits/4aca202534):
- Updated dependencies
  [0376c2f4fe](https://bitbucket.org/atlassian/atlassian-frontend/commits/0376c2f4fe):
- Updated dependencies
  [6eb8c0799f](https://bitbucket.org/atlassian/atlassian-frontend/commits/6eb8c0799f):
- Updated dependencies
  [8c8f0099d8](https://bitbucket.org/atlassian/atlassian-frontend/commits/8c8f0099d8):
- Updated dependencies
  [c28ff17fbd](https://bitbucket.org/atlassian/atlassian-frontend/commits/c28ff17fbd):
- Updated dependencies
  [7e363d5aba](https://bitbucket.org/atlassian/atlassian-frontend/commits/7e363d5aba):
  - @atlaskit/smart-card@13.1.0
  - @atlaskit/media-test-helpers@27.2.0
  - @atlaskit/adf-schema@9.0.0
  - @atlaskit/adf-utils@9.1.0
  - @atlaskit/editor-common@45.0.0
  - @atlaskit/docs@8.5.1
  - @atlaskit/editor-test-helpers@11.1.0
  - @atlaskit/theme@9.5.3
  - @atlaskit/media-client@6.1.0
  - @atlaskit/analytics-listeners@6.3.0
  - @atlaskit/analytics-next@6.3.6
  - @atlaskit/button@13.3.10
  - @atlaskit/width-detector@2.1.0
  - @atlaskit/media-card@67.2.0
  - @atlaskit/media-filmstrip@38.0.1
  - @atlaskit/analytics-namespaced-context@4.2.0
  - @atlaskit/editor-json-transformer@7.0.10
  - @atlaskit/task-decision@16.0.10

## 56.0.0

### Minor Changes

- [minor][bc29fbc030](https://bitbucket.org/atlassian/atlassian-frontend/commits/bc29fbc030):

  ED-8748 ED-8211: Update media linking UI experience in renderer, fixes other rendering issues and
  workarounds.

### Patch Changes

- [patch][0a0a54cb47](https://bitbucket.org/atlassian/atlassian-frontend/commits/0a0a54cb47):

  EDM-281: Fix broken image wrapping in Editor- Updated dependencies
  [bc29fbc030](https://bitbucket.org/atlassian/atlassian-frontend/commits/bc29fbc030):

- Updated dependencies
  [7d80e44c09](https://bitbucket.org/atlassian/atlassian-frontend/commits/7d80e44c09):
- Updated dependencies
  [1386afaecc](https://bitbucket.org/atlassian/atlassian-frontend/commits/1386afaecc):
- Updated dependencies
  [eb962d2c36](https://bitbucket.org/atlassian/atlassian-frontend/commits/eb962d2c36):
- Updated dependencies
  [5f5b93071f](https://bitbucket.org/atlassian/atlassian-frontend/commits/5f5b93071f):
- Updated dependencies
  [584279e2ae](https://bitbucket.org/atlassian/atlassian-frontend/commits/584279e2ae):
- Updated dependencies
  [9d2da865dd](https://bitbucket.org/atlassian/atlassian-frontend/commits/9d2da865dd):
- Updated dependencies
  [f83b67a761](https://bitbucket.org/atlassian/atlassian-frontend/commits/f83b67a761):
- Updated dependencies
  [70b68943d1](https://bitbucket.org/atlassian/atlassian-frontend/commits/70b68943d1):
- Updated dependencies
  [6b4fe5d0e0](https://bitbucket.org/atlassian/atlassian-frontend/commits/6b4fe5d0e0):
- Updated dependencies
  [9a93eff8e6](https://bitbucket.org/atlassian/atlassian-frontend/commits/9a93eff8e6):
- Updated dependencies
  [d49ebd7c7a](https://bitbucket.org/atlassian/atlassian-frontend/commits/d49ebd7c7a):
- Updated dependencies
  [53ebcdb974](https://bitbucket.org/atlassian/atlassian-frontend/commits/53ebcdb974):
- Updated dependencies
  [4bec09aa74](https://bitbucket.org/atlassian/atlassian-frontend/commits/4bec09aa74):
- Updated dependencies
  [d63888b5e5](https://bitbucket.org/atlassian/atlassian-frontend/commits/d63888b5e5):
- Updated dependencies
  [0a0a54cb47](https://bitbucket.org/atlassian/atlassian-frontend/commits/0a0a54cb47):
- Updated dependencies
  [6dcad31e41](https://bitbucket.org/atlassian/atlassian-frontend/commits/6dcad31e41):
- Updated dependencies
  [8c9e4f1ec6](https://bitbucket.org/atlassian/atlassian-frontend/commits/8c9e4f1ec6):
- Updated dependencies
  [8f046e84f0](https://bitbucket.org/atlassian/atlassian-frontend/commits/8f046e84f0):
- Updated dependencies
  [bdf25b1c4c](https://bitbucket.org/atlassian/atlassian-frontend/commits/bdf25b1c4c):
- Updated dependencies
  [3cbc8a49a2](https://bitbucket.org/atlassian/atlassian-frontend/commits/3cbc8a49a2):
- Updated dependencies
  [645918eda6](https://bitbucket.org/atlassian/atlassian-frontend/commits/645918eda6):
- Updated dependencies
  [fad8a16962](https://bitbucket.org/atlassian/atlassian-frontend/commits/fad8a16962):
- Updated dependencies
  [715572f9e5](https://bitbucket.org/atlassian/atlassian-frontend/commits/715572f9e5):
- Updated dependencies
  [cc54ca2490](https://bitbucket.org/atlassian/atlassian-frontend/commits/cc54ca2490):
  - @atlaskit/adf-schema@8.0.0
  - @atlaskit/editor-common@44.1.0
  - @atlaskit/media-client@6.0.0
  - @atlaskit/code@11.1.4
  - @atlaskit/media-card@67.1.1
  - @atlaskit/media-test-helpers@27.1.0
  - @atlaskit/mention@18.18.0
  - @atlaskit/editor-test-helpers@11.0.0
  - @atlaskit/media-core@31.1.0
  - @atlaskit/docs@8.5.0
  - @atlaskit/navigation-next@8.0.3
  - @atlaskit/adf-utils@9.0.0
  - @atlaskit/editor-json-transformer@7.0.9
  - @atlaskit/status@0.9.23
  - @atlaskit/media-filmstrip@38.0.0
  - @atlaskit/task-decision@16.0.9

## 55.0.0

### Patch Changes

- [patch][2475d1c9d8](https://bitbucket.org/atlassian/atlassian-frontend/commits/2475d1c9d8):

  ED-6885 Fix hard break without text afterwards not showing in renderer-
  [patch][c7b205c83f](https://bitbucket.org/atlassian/atlassian-frontend/commits/c7b205c83f):

  ED-8637, ED-8783 Add visit analytics to links (including mediaLink ED-8637) in renderer-
  [patch][703b72cdba](https://bitbucket.org/atlassian/atlassian-frontend/commits/703b72cdba):

  EDM-356: Fix media size in comment renderer-
  [patch][cd662c7e4c](https://bitbucket.org/atlassian/atlassian-frontend/commits/cd662c7e4c):

  Stop propagation of onClick event handlers inside any media node with a Link mark-
  [patch][5e3aab8e77](https://bitbucket.org/atlassian/atlassian-frontend/commits/5e3aab8e77):

  pass originalDimensions to media-card- Updated dependencies
  [b408e050ab](https://bitbucket.org/atlassian/atlassian-frontend/commits/b408e050ab):

- Updated dependencies
  [bc380c30ce](https://bitbucket.org/atlassian/atlassian-frontend/commits/bc380c30ce):
- Updated dependencies
  [7602615cd4](https://bitbucket.org/atlassian/atlassian-frontend/commits/7602615cd4):
- Updated dependencies
  [66dcced7a0](https://bitbucket.org/atlassian/atlassian-frontend/commits/66dcced7a0):
- Updated dependencies
  [5bb23adac3](https://bitbucket.org/atlassian/atlassian-frontend/commits/5bb23adac3):
- Updated dependencies
  [fd5292fd5a](https://bitbucket.org/atlassian/atlassian-frontend/commits/fd5292fd5a):
- Updated dependencies
  [0732eedea7](https://bitbucket.org/atlassian/atlassian-frontend/commits/0732eedea7):
- Updated dependencies
  [c171660346](https://bitbucket.org/atlassian/atlassian-frontend/commits/c171660346):
- Updated dependencies
  [27fde59914](https://bitbucket.org/atlassian/atlassian-frontend/commits/27fde59914):
- Updated dependencies
  [4695ac5697](https://bitbucket.org/atlassian/atlassian-frontend/commits/4695ac5697):
- Updated dependencies
  [96ee7441fe](https://bitbucket.org/atlassian/atlassian-frontend/commits/96ee7441fe):
- Updated dependencies
  [b18fc8a1b6](https://bitbucket.org/atlassian/atlassian-frontend/commits/b18fc8a1b6):
- Updated dependencies
  [196500df34](https://bitbucket.org/atlassian/atlassian-frontend/commits/196500df34):
- Updated dependencies
  [be57ca3829](https://bitbucket.org/atlassian/atlassian-frontend/commits/be57ca3829):
- Updated dependencies
  [9957801602](https://bitbucket.org/atlassian/atlassian-frontend/commits/9957801602):
- Updated dependencies
  [d7ed7b1513](https://bitbucket.org/atlassian/atlassian-frontend/commits/d7ed7b1513):
- Updated dependencies
  [893886e05a](https://bitbucket.org/atlassian/atlassian-frontend/commits/893886e05a):
- Updated dependencies
  [41a2496393](https://bitbucket.org/atlassian/atlassian-frontend/commits/41a2496393):
- Updated dependencies
  [7baff84f38](https://bitbucket.org/atlassian/atlassian-frontend/commits/7baff84f38):
- Updated dependencies
  [39ee28797d](https://bitbucket.org/atlassian/atlassian-frontend/commits/39ee28797d):
- Updated dependencies
  [fd5292fd5a](https://bitbucket.org/atlassian/atlassian-frontend/commits/fd5292fd5a):
- Updated dependencies
  [025842de1a](https://bitbucket.org/atlassian/atlassian-frontend/commits/025842de1a):
- Updated dependencies
  [bbf5eb8824](https://bitbucket.org/atlassian/atlassian-frontend/commits/bbf5eb8824):
- Updated dependencies
  [eea5e9bd8c](https://bitbucket.org/atlassian/atlassian-frontend/commits/eea5e9bd8c):
- Updated dependencies
  [695e1c1c31](https://bitbucket.org/atlassian/atlassian-frontend/commits/695e1c1c31):
- Updated dependencies
  [6b06a7baa9](https://bitbucket.org/atlassian/atlassian-frontend/commits/6b06a7baa9):
- Updated dependencies
  [fd5292fd5a](https://bitbucket.org/atlassian/atlassian-frontend/commits/fd5292fd5a):
- Updated dependencies
  [a5d0019a5e](https://bitbucket.org/atlassian/atlassian-frontend/commits/a5d0019a5e):
- Updated dependencies
  [8b34c7371d](https://bitbucket.org/atlassian/atlassian-frontend/commits/8b34c7371d):
- Updated dependencies
  [e981669ba5](https://bitbucket.org/atlassian/atlassian-frontend/commits/e981669ba5):
- Updated dependencies
  [5e3aab8e77](https://bitbucket.org/atlassian/atlassian-frontend/commits/5e3aab8e77):
- Updated dependencies
  [395739b5ef](https://bitbucket.org/atlassian/atlassian-frontend/commits/395739b5ef):
- Updated dependencies
  [77474b6821](https://bitbucket.org/atlassian/atlassian-frontend/commits/77474b6821):
  - @atlaskit/media-client@5.0.2
  - @atlaskit/editor-common@44.0.2
  - @atlaskit/adf-schema@7.0.0
  - @atlaskit/adf-utils@8.0.0
  - @atlaskit/docs@8.4.0
  - @atlaskit/icon@20.1.0
  - @atlaskit/logo@12.3.3
  - @atlaskit/mention@18.17.0
  - @atlaskit/util-data-test@13.1.2
  - @atlaskit/media-test-helpers@27.0.0
  - @atlaskit/media-card@67.1.0
  - @atlaskit/profilecard@12.4.0
  - @atlaskit/media-filmstrip@37.1.2
  - @atlaskit/smart-card@13.0.0
  - @atlaskit/navigation-next@8.0.2
  - @atlaskit/field-range@8.0.2
  - @atlaskit/editor-test-helpers@10.6.1
  - @atlaskit/editor-json-transformer@7.0.8
  - @atlaskit/media-core@31.0.5
  - @atlaskit/avatar@17.1.9
  - @atlaskit/button@13.3.9
  - @atlaskit/tooltip@15.2.5
  - @atlaskit/task-decision@16.0.8

## 54.0.1

### Patch Changes

- [patch][f196b7ce66](https://bitbucket.org/atlassian/atlassian-frontend/commits/f196b7ce66):

  EDM-388 Fix rendering unsupported content when no expand or layout is present in the schema

## 54.0.0

### Major Changes

- [major][a4ddcbf7e2](https://bitbucket.org/atlassian/atlassian-frontend/commits/a4ddcbf7e2):

  Remove deprecated legacy image node. It is superseded by the media single node.

### Patch Changes

- [patch][088f4f7d1e](https://bitbucket.org/atlassian/atlassian-frontend/commits/088f4f7d1e):

  ED-8306: Fix sorting tables with empty cells-
  [patch][8183f7c8da](https://bitbucket.org/atlassian/atlassian-frontend/commits/8183f7c8da):

  Remove Karma tests - based on AFP-960-
  [patch][a1bc1e6637](https://bitbucket.org/atlassian/atlassian-frontend/commits/a1bc1e6637):

  AFP-1437: Fix vulnerability issue for url-parse and bump to ^1.4.5.Packages.-
  [patch][b924951169](https://bitbucket.org/atlassian/atlassian-frontend/commits/b924951169):

  ED-7713 Update styling of table sorting button in renderer-
  [patch][02b2a2079c](https://bitbucket.org/atlassian/atlassian-frontend/commits/02b2a2079c):

  Fix image alignment in layouts in renderer + expose ClearNextSiblingMarginTop- Updated
  dependencies [9e90cb4336](https://bitbucket.org/atlassian/atlassian-frontend/commits/9e90cb4336):

- Updated dependencies
  [e8a31c2714](https://bitbucket.org/atlassian/atlassian-frontend/commits/e8a31c2714):
- Updated dependencies
  [4c6b8024c8](https://bitbucket.org/atlassian/atlassian-frontend/commits/4c6b8024c8):
- Updated dependencies
  [151240fce9](https://bitbucket.org/atlassian/atlassian-frontend/commits/151240fce9):
- Updated dependencies
  [8d09cd0408](https://bitbucket.org/atlassian/atlassian-frontend/commits/8d09cd0408):
- Updated dependencies
  [088f4f7d1e](https://bitbucket.org/atlassian/atlassian-frontend/commits/088f4f7d1e):
- Updated dependencies
  [9d6b02c04f](https://bitbucket.org/atlassian/atlassian-frontend/commits/9d6b02c04f):
- Updated dependencies
  [f709e92247](https://bitbucket.org/atlassian/atlassian-frontend/commits/f709e92247):
- Updated dependencies
  [8183f7c8da](https://bitbucket.org/atlassian/atlassian-frontend/commits/8183f7c8da):
- Updated dependencies
  [79cabaee0c](https://bitbucket.org/atlassian/atlassian-frontend/commits/79cabaee0c):
- Updated dependencies
  [ded54f7b9f](https://bitbucket.org/atlassian/atlassian-frontend/commits/ded54f7b9f):
- Updated dependencies
  [eeaa647c31](https://bitbucket.org/atlassian/atlassian-frontend/commits/eeaa647c31):
- Updated dependencies
  [0603860c07](https://bitbucket.org/atlassian/atlassian-frontend/commits/0603860c07):
- Updated dependencies
  [e3a8052151](https://bitbucket.org/atlassian/atlassian-frontend/commits/e3a8052151):
- Updated dependencies
  [c1992227dc](https://bitbucket.org/atlassian/atlassian-frontend/commits/c1992227dc):
- Updated dependencies
  [02b2a2079c](https://bitbucket.org/atlassian/atlassian-frontend/commits/02b2a2079c):
  - @atlaskit/editor-common@44.0.0
  - @atlaskit/adf-schema@6.2.0
  - @atlaskit/navigation-next@8.0.0
  - @atlaskit/editor-test-helpers@10.6.0
  - @atlaskit/smart-card@12.7.0
  - @atlaskit/adf-utils@7.4.3
  - @atlaskit/editor-json-transformer@7.0.7
  - @atlaskit/media-card@67.0.4
  - @atlaskit/icon@20.0.2
  - @atlaskit/analytics-listeners@6.2.4
  - @atlaskit/task-decision@16.0.7
  - @atlaskit/media-test-helpers@26.1.2

## 53.2.7

### Patch Changes

- [patch][6548261c9a](https://bitbucket.org/atlassian/atlassian-frontend/commits/6548261c9a):

  Remove namespace imports from React, ReactDom, and PropTypes- Updated dependencies
  [6548261c9a](https://bitbucket.org/atlassian/atlassian-frontend/commits/6548261c9a):
  - @atlaskit/docs@8.3.2
  - @atlaskit/visual-regression@0.1.9
  - @atlaskit/analytics-next@6.3.5
  - @atlaskit/avatar@17.1.7
  - @atlaskit/button@13.3.7
  - @atlaskit/code@11.1.3
  - @atlaskit/field-range@8.0.1
  - @atlaskit/icon@20.0.1
  - @atlaskit/logo@12.3.2
  - @atlaskit/navigation-next@7.3.7
  - @atlaskit/theme@9.5.1
  - @atlaskit/tooltip@15.2.3
  - @atlaskit/type-helpers@4.2.3
  - @atlaskit/adf-schema@6.1.1
  - @atlaskit/adf-utils@7.4.2
  - @atlaskit/editor-common@43.4.1
  - @atlaskit/editor-json-transformer@7.0.6
  - @atlaskit/editor-test-helpers@10.5.1
  - @atlaskit/analytics-listeners@6.2.3
  - @atlaskit/analytics-namespaced-context@4.1.11
  - @atlaskit/mention@18.16.2
  - @atlaskit/status@0.9.22
  - @atlaskit/task-decision@16.0.6
  - @atlaskit/util-data-test@13.1.1
  - @atlaskit/media-card@67.0.3
  - @atlaskit/media-client@5.0.1
  - @atlaskit/media-core@31.0.4
  - @atlaskit/media-filmstrip@37.1.1
  - @atlaskit/media-test-helpers@26.1.1
  - @atlaskit/smart-card@12.6.5
  - @atlaskit/profilecard@12.3.7

## 53.2.6

### Patch Changes

- [patch][b01fc0ceef](https://bitbucket.org/atlassian/atlassian-frontend/commits/b01fc0ceef):

  ED-8151 Alt text is promoted to full schema. Feature flag and MediaOptions property
  UNSAFE_allowAltTextOnImages was renamed to allowAltTextOnImages.-
  [patch][b8da779506](https://bitbucket.org/atlassian/atlassian-frontend/commits/b8da779506):

  ED-8607 fixed invalid spread usage for i18n messages in expand- Updated dependencies
  [5181c5d368](https://bitbucket.org/atlassian/atlassian-frontend/commits/5181c5d368):

- Updated dependencies
  [3b19e30129](https://bitbucket.org/atlassian/atlassian-frontend/commits/3b19e30129):
- Updated dependencies
  [6ca6aaa1d7](https://bitbucket.org/atlassian/atlassian-frontend/commits/6ca6aaa1d7):
- Updated dependencies
  [fe4eaf06fc](https://bitbucket.org/atlassian/atlassian-frontend/commits/fe4eaf06fc):
- Updated dependencies
  [b01fc0ceef](https://bitbucket.org/atlassian/atlassian-frontend/commits/b01fc0ceef):
- Updated dependencies
  [d085ab4419](https://bitbucket.org/atlassian/atlassian-frontend/commits/d085ab4419):
- Updated dependencies
  [c0102a3ea2](https://bitbucket.org/atlassian/atlassian-frontend/commits/c0102a3ea2):
- Updated dependencies
  [555818c33a](https://bitbucket.org/atlassian/atlassian-frontend/commits/555818c33a):
- Updated dependencies
  [0e439590a3](https://bitbucket.org/atlassian/atlassian-frontend/commits/0e439590a3):
- Updated dependencies
  [b8da779506](https://bitbucket.org/atlassian/atlassian-frontend/commits/b8da779506):
- Updated dependencies
  [b9dc265bc9](https://bitbucket.org/atlassian/atlassian-frontend/commits/b9dc265bc9):
  - @atlaskit/smart-card@12.6.4
  - @atlaskit/editor-test-helpers@10.5.0
  - @atlaskit/editor-common@43.4.0
  - @atlaskit/media-test-helpers@26.1.0
  - @atlaskit/adf-schema@6.1.0
  - @atlaskit/adf-utils@7.4.1
  - @atlaskit/field-range@8.0.0
  - @atlaskit/icon@20.0.0
  - @atlaskit/media-filmstrip@37.1.0
  - @atlaskit/avatar@17.1.6
  - @atlaskit/editor-json-transformer@7.0.5
  - @atlaskit/navigation-next@7.3.5
  - @atlaskit/logo@12.3.1
  - @atlaskit/media-card@67.0.2
  - @atlaskit/docs@8.3.1
  - @atlaskit/button@13.3.6
  - @atlaskit/tooltip@15.2.2
  - @atlaskit/mention@18.16.1
  - @atlaskit/status@0.9.21
  - @atlaskit/task-decision@16.0.5
  - @atlaskit/profilecard@12.3.6

## 53.2.5

### Patch Changes

- [patch][3160e15523](https://bitbucket.org/atlassian/atlassian-frontend/commits/3160e15523):

  fix margin top on paragraphs so it has a unit by default-
  [patch][cf9858fa09](https://bitbucket.org/atlassian/atlassian-frontend/commits/cf9858fa09):

  [ED-8189] Allow resizing media inside of native expand using the breakout container size- Updated
  dependencies [5504a7da8c](https://bitbucket.org/atlassian/atlassian-frontend/commits/5504a7da8c):

- Updated dependencies
  [966622bd45](https://bitbucket.org/atlassian/atlassian-frontend/commits/966622bd45):
- Updated dependencies
  [3002c015cc](https://bitbucket.org/atlassian/atlassian-frontend/commits/3002c015cc):
- Updated dependencies
  [b52f2be5d9](https://bitbucket.org/atlassian/atlassian-frontend/commits/b52f2be5d9):
- Updated dependencies
  [9d8752351f](https://bitbucket.org/atlassian/atlassian-frontend/commits/9d8752351f):
- Updated dependencies
  [3e87f5596a](https://bitbucket.org/atlassian/atlassian-frontend/commits/3e87f5596a):
- Updated dependencies
  [3160e15523](https://bitbucket.org/atlassian/atlassian-frontend/commits/3160e15523):
- Updated dependencies
  [d2b8166208](https://bitbucket.org/atlassian/atlassian-frontend/commits/d2b8166208):
- Updated dependencies
  [cf9858fa09](https://bitbucket.org/atlassian/atlassian-frontend/commits/cf9858fa09):
- Updated dependencies
  [26dbe7be6d](https://bitbucket.org/atlassian/atlassian-frontend/commits/26dbe7be6d):
- Updated dependencies
  [cfcd27b2e4](https://bitbucket.org/atlassian/atlassian-frontend/commits/cfcd27b2e4):
- Updated dependencies
  [6ee177aeb4](https://bitbucket.org/atlassian/atlassian-frontend/commits/6ee177aeb4):
- Updated dependencies
  [e0f0654d4c](https://bitbucket.org/atlassian/atlassian-frontend/commits/e0f0654d4c):
- Updated dependencies
  [ec929ab10e](https://bitbucket.org/atlassian/atlassian-frontend/commits/ec929ab10e):
  - @atlaskit/media-card@67.0.1
  - @atlaskit/media-test-helpers@26.0.0
  - @atlaskit/smart-card@12.6.3
  - @atlaskit/code@11.1.2
  - @atlaskit/adf-utils@7.4.0
  - @atlaskit/adf-schema@6.0.0
  - @atlaskit/editor-common@43.3.1
  - @atlaskit/docs@8.3.0
  - @atlaskit/editor-test-helpers@10.4.3
  - @atlaskit/media-client@5.0.0
  - @atlaskit/media-core@31.0.3
  - @atlaskit/media-filmstrip@37.0.1
  - @atlaskit/editor-json-transformer@7.0.4

## 53.2.4

### Patch Changes

- Updated dependencies
  [761dcd6d19](https://bitbucket.org/atlassian/atlassian-frontend/commits/761dcd6d19):
- Updated dependencies
  [faccb537d0](https://bitbucket.org/atlassian/atlassian-frontend/commits/faccb537d0):
- Updated dependencies
  [8c7f8fcf92](https://bitbucket.org/atlassian/atlassian-frontend/commits/8c7f8fcf92):
- Updated dependencies
  [45cb48558f](https://bitbucket.org/atlassian/atlassian-frontend/commits/45cb48558f):
- Updated dependencies
  [edc4a4a7ae](https://bitbucket.org/atlassian/atlassian-frontend/commits/edc4a4a7ae):
- Updated dependencies
  [a47d750b5d](https://bitbucket.org/atlassian/atlassian-frontend/commits/a47d750b5d):
  - @atlaskit/adf-schema@5.0.0
  - @atlaskit/adf-utils@7.3.2
  - @atlaskit/media-client@4.3.0
  - @atlaskit/status@0.9.20
  - @atlaskit/editor-common@43.3.0
  - @atlaskit/editor-test-helpers@10.4.1
  - @atlaskit/editor-json-transformer@7.0.3
  - @atlaskit/media-test-helpers@25.2.7

## 53.2.3

### Patch Changes

- [patch][98a904dd02](https://bitbucket.org/atlassian/atlassian-frontend/commits/98a904dd02):

  [ED-8307] Create an IframeWidthObserverFallbackWrapper when product does not given one to
  WidthObserver-
  [patch][2ffdeb5a48](https://bitbucket.org/atlassian/atlassian-frontend/commits/2ffdeb5a48):

  [ED-6984] Fix timestamp convert dates to use UTC and implements proper internationalization-
  [patch][29643d4593](https://bitbucket.org/atlassian/atlassian-frontend/commits/29643d4593):

  ED-8025 Sort table tooltip renderer-
  [patch][4cd37dd052](https://bitbucket.org/atlassian/atlassian-frontend/commits/4cd37dd052):

  ED-8153 ED-8302: Styling fixes for expands including: increasing the hit area for expand titles in
  the renderer, better hover transitions and lowered spacing between expands.-
  [patch][dfb3b76a4b](https://bitbucket.org/atlassian/atlassian-frontend/commits/dfb3b76a4b):

  ED-7781 Update anchor link text- Updated dependencies
  [28f8f0e089](https://bitbucket.org/atlassian/atlassian-frontend/commits/28f8f0e089):

- Updated dependencies
  [d1055e0e50](https://bitbucket.org/atlassian/atlassian-frontend/commits/d1055e0e50):
- Updated dependencies
  [e0daa78402](https://bitbucket.org/atlassian/atlassian-frontend/commits/e0daa78402):
- Updated dependencies
  [2ffdeb5a48](https://bitbucket.org/atlassian/atlassian-frontend/commits/2ffdeb5a48):
- Updated dependencies
  [97d1245875](https://bitbucket.org/atlassian/atlassian-frontend/commits/97d1245875):
- Updated dependencies
  [4eefd368a8](https://bitbucket.org/atlassian/atlassian-frontend/commits/4eefd368a8):
- Updated dependencies
  [82747f2922](https://bitbucket.org/atlassian/atlassian-frontend/commits/82747f2922):
- Updated dependencies
  [5a54e163a7](https://bitbucket.org/atlassian/atlassian-frontend/commits/5a54e163a7):
- Updated dependencies
  [486a5aec29](https://bitbucket.org/atlassian/atlassian-frontend/commits/486a5aec29):
- Updated dependencies
  [46e6693eb3](https://bitbucket.org/atlassian/atlassian-frontend/commits/46e6693eb3):
- Updated dependencies
  [4cd37dd052](https://bitbucket.org/atlassian/atlassian-frontend/commits/4cd37dd052):
- Updated dependencies
  [03c917044e](https://bitbucket.org/atlassian/atlassian-frontend/commits/03c917044e):
- Updated dependencies
  [83300f0b6d](https://bitbucket.org/atlassian/atlassian-frontend/commits/83300f0b6d):
- Updated dependencies
  [d3f4c97f6a](https://bitbucket.org/atlassian/atlassian-frontend/commits/d3f4c97f6a):
- Updated dependencies
  [e5dd37f7a4](https://bitbucket.org/atlassian/atlassian-frontend/commits/e5dd37f7a4):
- Updated dependencies
  [81897eb2e6](https://bitbucket.org/atlassian/atlassian-frontend/commits/81897eb2e6):
- Updated dependencies
  [4a223473c5](https://bitbucket.org/atlassian/atlassian-frontend/commits/4a223473c5):
  - @atlaskit/icon@19.1.0
  - @atlaskit/editor-common@43.2.0
  - @atlaskit/status@0.9.19
  - @atlaskit/adf-schema@4.4.0
  - @atlaskit/theme@9.5.0
  - @atlaskit/navigation-next@7.3.1
  - @atlaskit/media-card@67.0.0
  - @atlaskit/editor-test-helpers@10.4.0
  - @atlaskit/media-filmstrip@37.0.0
  - @atlaskit/util-data-test@13.1.0
  - @atlaskit/button@13.3.5
  - @atlaskit/code@11.1.1
  - @atlaskit/tooltip@15.2.1
  - @atlaskit/editor-json-transformer@7.0.2
  - @atlaskit/media-client@4.2.2
  - @atlaskit/media-core@31.0.2
  - @atlaskit/media-test-helpers@25.2.6

## 53.2.2

### Patch Changes

- [patch][36f6e99c5b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/36f6e99c5b):

  Fix type errors caused when generating declaration files- Updated dependencies
  [36f6e99c5b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/36f6e99c5b):
  - @atlaskit/editor-test-helpers@10.3.2
  - @atlaskit/media-client@4.2.1

## 53.2.1

### Patch Changes

- [patch][24865cfaff](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/24865cfaff):

  ED-8082 fixed click are for media link

- [patch][24865cfaff](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/24865cfaff):

  ED-8191 fix expand button position when disabled-
  [patch][24865cfaff](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/24865cfaff):

  Make @atlaskit/smart-card a peerDependency of editor/renderer- Updated dependencies
  [24865cfaff](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/24865cfaff):

- Updated dependencies
  [24865cfaff](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/24865cfaff):
- Updated dependencies
  [24865cfaff](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/24865cfaff):
- Updated dependencies
  [24865cfaff](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/24865cfaff):
- Updated dependencies
  [24865cfaff](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/24865cfaff):
- Updated dependencies
  [24865cfaff](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/24865cfaff):
- Updated dependencies
  [24865cfaff](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/24865cfaff):
- Updated dependencies
  [24865cfaff](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/24865cfaff):
- Updated dependencies
  [24865cfaff](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/24865cfaff):
- Updated dependencies
  [24865cfaff](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/24865cfaff):
- Updated dependencies
  [24865cfaff](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/24865cfaff):
- Updated dependencies
  [24865cfaff](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/24865cfaff):
- Updated dependencies
  [24865cfaff](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/24865cfaff):
- Updated dependencies
  [24865cfaff](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/24865cfaff):
- Updated dependencies
  [24865cfaff](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/24865cfaff):
- Updated dependencies
  [24865cfaff](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/24865cfaff):
- Updated dependencies
  [24865cfaff](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/24865cfaff):
  - @atlaskit/adf-schema@4.3.2
  - @atlaskit/adf-utils@7.3.1
  - @atlaskit/editor-common@43.1.0
  - @atlaskit/tooltip@15.2.0
  - @atlaskit/analytics-next@6.3.3
  - @atlaskit/media-client@4.2.0
  - @atlaskit/smart-card@12.6.2
  - @atlaskit/avatar@17.1.5
  - @atlaskit/media-card@66.1.2
  - @atlaskit/navigation-next@7.3.0
  - @atlaskit/status@0.9.18

## 53.2.0

### Minor Changes

- [minor][10425b84b4](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/10425b84b4):

  Add support to extensions v2 (using manifests and extension providers)

- [minor][7f8de51c36](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7f8de51c36):

  Exposed the fadeOutHeight prop and passed the value through to the TruncatedWrapper when Renderer
  is rendering a truncated document

### Patch Changes

- [patch][ef2ba36d5c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ef2ba36d5c):

  Add alt text support for renderer

- [patch][bb164fbd1e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/bb164fbd1e):

  ED-8073 ED-8074: Align expand title to the left when it wraps and align the expand chevron to the
  top

- [patch][b4fda095ef](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b4fda095ef):

  ED-8018 fixed an issue when click on a linked media, it opens preview.

- [patch][f9c291923c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f9c291923c):

  Corrects the type exports for typography, colors, elevation and layers. If you were doing any
  dynamic code it may break you. Refer to the
  [upgrade guide](/packages/core/theme/docs/upgrade-guide) for help upgrading.- Updated dependencies
  [271945fd08](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/271945fd08):

- Updated dependencies
  [161a30be16](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/161a30be16):
- Updated dependencies
  [ea0e619cc7](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ea0e619cc7):
- Updated dependencies
  [5b8a074ce6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/5b8a074ce6):
- Updated dependencies
  [49fbe3d3bf](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/49fbe3d3bf):
- Updated dependencies
  [c1d4898af5](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c1d4898af5):
- Updated dependencies
  [579779f5aa](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/579779f5aa):
- Updated dependencies
  [ef2ba36d5c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ef2ba36d5c):
- Updated dependencies
  [6e4b678428](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6e4b678428):
- Updated dependencies
  [bb164fbd1e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/bb164fbd1e):
- Updated dependencies
  [3c0f6feee5](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3c0f6feee5):
- Updated dependencies
  [b3fd0964f2](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b3fd0964f2):
- Updated dependencies
  [10425b84b4](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/10425b84b4):
- Updated dependencies
  [4700477bbe](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4700477bbe):
- Updated dependencies
  [f9c291923c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f9c291923c):
- Updated dependencies
  [9a261337b5](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9a261337b5):
- Updated dependencies
  [cc1b89d310](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/cc1b89d310):
- Updated dependencies
  [938f1c2902](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/938f1c2902):
- Updated dependencies
  [926798632e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/926798632e):
  - @atlaskit/editor-common@43.0.0
  - @atlaskit/adf-schema@4.3.1
  - @atlaskit/smart-card@12.6.1
  - @atlaskit/mention@18.16.0
  - @atlaskit/icon@19.0.11
  - @atlaskit/media-client@4.1.1
  - @atlaskit/theme@9.3.0
  - @atlaskit/editor-test-helpers@10.3.0
  - @atlaskit/profilecard@12.3.5
  - @atlaskit/editor-json-transformer@7.0.1
  - @atlaskit/task-decision@16.0.4

## 53.1.0

### Minor Changes

- [minor][166dd996a8](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/166dd996a8):

  ED-7949: Migrate expand react component to renderer from common to avoid extra deps being added to
  common

- [minor][3a4aa18da6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3a4aa18da6):

  ED-7878 Add expand analytics v1

- [minor][f1a06fc2fd](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f1a06fc2fd):

  ED-7876 Implement expand and nestedExpand in Editor and Renderer

  A **work in progress** implementation of the new `expand` and `nestedExpand` nodes. These are
  currently **disabled** by default, but can be tested by enabling an editor prop.

  `UNSAFE_allowExpand={true}`

  Note, `expand` and `nestedExpand` are only in the `stage-0` ADF schema (as of this changeset).

### Patch Changes

- [patch][e76d2904b4](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e76d2904b4):

  Adding support for alt text on editor and renderer

- [patch][5b2c89203e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/5b2c89203e):

  Fix linting errors from prettier upgrade

- Updated dependencies
  [6d9c8a9073](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6d9c8a9073):
- Updated dependencies
  [70e1055b8f](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/70e1055b8f):
  - @atlaskit/adf-schema@4.3.0
  - @atlaskit/editor-common@42.0.0
  - @atlaskit/editor-json-transformer@7.0.0
  - @atlaskit/editor-test-helpers@10.2.0
  - @atlaskit/task-decision@16.0.3

## 53.0.0

### Patch Changes

- [patch][e47220a6b2](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e47220a6b2):

  ED-5450: remove most of ts-ignores from editor packages-
  [patch][0e10be832e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0e10be832e):

  ## Remove media-core Context usage from MediaCard node in order to use MediaClientConfig

  > this is not a breaking change

  Renderer public remains the same since the `ProviderFactory` type has not direct contract with
  media

- Updated dependencies
  [24b8ea2667](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/24b8ea2667):
  - @atlaskit/editor-test-helpers@10.1.3
  - @atlaskit/media-client@4.0.0
  - @atlaskit/media-filmstrip@36.0.0
  - @atlaskit/media-test-helpers@25.2.2
  - @atlaskit/editor-json-transformer@6.3.5
  - @atlaskit/task-decision@16.0.2
  - @atlaskit/editor-common@41.2.1
  - @atlaskit/media-card@66.0.1
  - @atlaskit/media-core@31.0.0

## 52.0.1

### Patch Changes

- [patch][846d2fbcbb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/846d2fbcbb):

  ED-7932 Fixed copy to clipboard in IE 11

## 52.0.0

### Major Changes

- [major][4585681e3d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4585681e3d):

  ED-7631: removed containerAri for task-decisions components-
  [major][ae4f336a3a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ae4f336a3a):

**FABDODGEM-13 Editor Damask Release** - [Internal post](http://go.atlassian.com/damask-release)

**BREAKING CHANGES**

- **Media:** Removed deprecated "context" property from media components in favor of
  "mediaClientConfig". This affects all public media UI components.
  - https://product-fabric.atlassian.net/browse/MS-2038
- **Tasks & Decisions:** Removed containerAri for task-decisions components.
  - https://product-fabric.atlassian.net/browse/ED-7631
- **Renderer:** Adapts to task-decision changes.
- **Editor Mobile Bridge:** Adapts to task-decision changes.
- **Util Data Test:** Adapts to task-decision changes.

---

**Affected Editor Components:**

tables, media, mobile, emoji, tasks & decisions, analytics

**Editor**

- Support nested actions in stage-0 schema; Change DOM representation of actions
  - https://product-fabric.atlassian.net/browse/ED-7674
- Updated i18n translations
  - https://product-fabric.atlassian.net/browse/ED-7750
- Improved analytics & crash reporting (via a new error boundary)
  - https://product-fabric.atlassian.net/browse/ED-7766
  - https://product-fabric.atlassian.net/browse/ED-7806
- Improvements to heading anchor links.
  - https://product-fabric.atlassian.net/browse/ED-7849
  - https://product-fabric.atlassian.net/browse/ED-7860
- Copy/Paste improvements
  - https://product-fabric.atlassian.net/browse/ED-7840
  - https://product-fabric.atlassian.net/browse/ED-7849
- Fixes for the selection state of Smart links.
  - https://product-fabric.atlassian.net/browse/ED-7602?src=confmacro
- Improvements for table resizing & column creation.
  - https://product-fabric.atlassian.net/browse/ED-7698
  - https://product-fabric.atlassian.net/browse/ED-7319
  - https://product-fabric.atlassian.net/browse/ED-7799

**Mobile**

- GASv3 Analytics Events are now relayed from the web to the native context, ready for dispatching.
  - https://product-fabric.atlassian.net/browse/FM-2502
- Hybrid Renderer Recycler view now handles invalid ADF nodes gracefully.
  - https://product-fabric.atlassian.net/browse/FM-2370

**Media**

- Improved analytics
  - https://product-fabric.atlassian.net/browse/MS-2036
  - https://product-fabric.atlassian.net/browse/MS-2145
  - https://product-fabric.atlassian.net/browse/MS-2416
  - https://product-fabric.atlassian.net/browse/MS-2487
- Added shouldOpenMediaViewer property to renderer
  - https://product-fabric.atlassian.net/browse/MS-2393
- Implemented analytics for file copy
  - https://product-fabric.atlassian.net/browse/MS-2036
- New `media-viewed` event dispatched when media is interacted with via the media card or viewer.
  - https://product-fabric.atlassian.net/browse/MS-2284
- Support for `alt` text attribute on media image elements.
  - https://product-fabric.atlassian.net/browse/ED-7776

**i18n-tools**

Bumped dependencies.

### Minor Changes

- [minor][1a0fe670f9](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1a0fe670f9):

  ED-7674: support nested actions in stage-0 schema; change DOM representation of actions

  ### Nested actions

  This changeset adds support for nesting actions _at the schema level_, currently only within the
  stage-0 ADF schema.

  The editor and renderer currently do nothing special to represent these nested actions. As of this
  release, they appear as as flat list.

  To enable this feature, use the new `allowNestedTasks` prop.

  ### DOM representation of actions in renderer + editor

  This release also changes the DOM representation of actions away from a `ol > li` structure, to a
  `div > div` one. That is, both the `taskList` and `taskItem` are wrapped in `div` elements.

  Because taskLists can now be allowed to nest themselves, this would otherwise have created an
  `ol > ol` structure, which is invalid.-
  [minor][7f3b4e4ec1](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7f3b4e4ec1):

  FM-2370 Add "onError" callback prop to Renderer element

  This is called when the provided ADF is invalid and does not load

- [minor][6936864261](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6936864261):

  Added shouldOpenMediaViewer property to Renderer to override the default behaviour.

  The new optional property will act according to the following:
  - **undefined**: (default behaviour) Media Card will open media viewer on click only if it's not
    in a mobile app and "on card click" event handler is not provided
  - **true**: Media Card will open media viewer regardless of the default conditions
  - **false**: Media Card will **not** open viewer regardless of the default conditions

### Patch Changes

- [patch][cc28419139](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/cc28419139):

  Adding missing license to packages and update to Copyright 2019 Atlassian Pty Ltd.-
  [patch][3c1c4a4bed](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3c1c4a4bed):

  ED-7849 fixed issue for header anchor links can't be copied in Columns-
  [patch][a86ad00736](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a86ad00736):

  MS-2416: Adding package info in analytics GASv3 payload-
  [patch][e0a1c40a84](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e0a1c40a84):

  make the text serializer for renderer to respect ADF mention attributes (text is not mandatory)-
  [patch][0a7a1e4995](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0a7a1e4995):

  ED-7860 Fix empty heading ids caused by striping out all special characters

- [patch][03dea4c51a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/03dea4c51a):

  ED-7766 improve heading anchor link analytics

- Updated dependencies
  [c3e65f1b9e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c3e65f1b9e):
- Updated dependencies
  [bd94b1d552](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/bd94b1d552):
- Updated dependencies
  [e7b5c917de](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e7b5c917de):
  - @atlaskit/editor-common@41.2.0
  - @atlaskit/media-client@3.0.0
  - @atlaskit/media-core@30.0.17
  - @atlaskit/media-test-helpers@25.2.0
  - @atlaskit/media-card@66.0.0
  - @atlaskit/media-filmstrip@35.0.0
  - @atlaskit/editor-json-transformer@6.3.4
  - @atlaskit/mention@18.15.5
  - @atlaskit/profilecard@12.3.3
  - @atlaskit/task-decision@16.0.0
  - @atlaskit/util-data-test@13.0.0

## 51.1.2

- Updated dependencies
  [4778521db3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4778521db3):
  - @atlaskit/navigation-next@7.0.0

## 51.1.1

### Patch Changes

- [patch][a2d0043716](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a2d0043716):

  Updated version of analytics-next to fix potential incompatibilities with TS 3.6

## 51.1.0

### Minor Changes

- [minor][37af022ca2](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/37af022ca2):

  Delay loading code blocks and task items-
  [minor][65ada7f318](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/65ada7f318):

  **FABDODGEM-12 Editor Cashmere Release**
  - [Internal post](http://go.atlassian.com/cashmere-release)

  **Affected editor components:**

  tables, media, mobile, text color, emoji, copy/paste, analytics

  **Performance**
  - Async import for code blocks and task items on renderer
    - https://product-fabric.atlassian.net/browse/ED-7155

  **Table**
  - Add support to sort tables that contains smart links
    - https://product-fabric.atlassian.net/browse/ED-7449
  - Scale table when changing to full width mode
    - https://product-fabric.atlassian.net/browse/ED-7724

  **Text color**
  - Update text color toolbar with right color when text is inside a list, panel, etc.
    - https://product-fabric.atlassian.net/browse/FM-1752

**Mobile** - Implement undo/redo interface on Hybrid Editor -
https://product-fabric.atlassian.net/browse/FM-2393

**Copy and Paste**

    - Support copy & paste when missing context-id attr
      - https://product-fabric.atlassian.net/browse/MS-2344
    - Right click + copy image fails the second time that is pasted
      - https://product-fabric.atlassian.net/browse/MS-2324
    - Copying a never touched image for the first time from editor fails to paste
      - https://product-fabric.atlassian.net/browse/MS-2338
    - Implement analytics when a file is copied
      - https://product-fabric.atlassian.net/browse/MS-2036

**Media**

- Add analytics events and error reporting [NEW BIG FEATURE]
  - https://product-fabric.atlassian.net/browse/MS-2275
  - https://product-fabric.atlassian.net/browse/MS-2329
  - https://product-fabric.atlassian.net/browse/MS-2330
  - https://product-fabric.atlassian.net/browse/MS-2331
  - https://product-fabric.atlassian.net/browse/MS-2332
  - https://product-fabric.atlassian.net/browse/MS-2390
- Fixed issue where we can’t insert same file from MediaPicker twice
  - https://product-fabric.atlassian.net/browse/MS-2080
- Disable upload of external files to media
  - https://product-fabric.atlassian.net/browse/MS-2372

**Notable Bug Fixes**

    - Implement consistent behaviour for rule and mediaSingle on insertion
      - Feature Flag:
        - allowNewInsertionBehaviour - [default: true]
      - https://product-fabric.atlassian.net/browse/ED-7503
    - Fixed bug where we were showing table controls on mobile.
      - https://product-fabric.atlassian.net/browse/ED-7690
    - Fixed bug where editor crashes after unmounting react component.
      - https://product-fabric.atlassian.net/browse/ED-7318
    - Fixed bug where custom emojis are not been showed on the editor
      - https://product-fabric.atlassian.net/browse/ED-7726

- [minor][79c69ed5cd](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/79c69ed5cd):

  ED-7449 Implement sorting inline cards inside tables base on resolved title

### Patch Changes

- [patch][92801136b9](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/92801136b9):

  [ED-7727] Improve not allowed sorting message when the table has merged cells. Now the message
  will show up only on the sorting icon avoiding conflicts with confluence comments-
  [patch][e0edc768ec](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e0edc768ec):

  ED-7743 special chars in heading will gets removed.-
  [patch][1ea48d7fd1](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1ea48d7fd1):

  ED-7244 Fixed flaky test-
  [patch][dac3a85916](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/dac3a85916):

  ED-7318 Prevent manipulating the DOM after the editor has been destroyed

## 51.0.0

### Major Changes

- [major][166eb02474](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/166eb02474):

  **Editor Bombazine Release**

  **BREAKING CHANGES**

  ​ **Renderer**

  - Change in contract for `eventHandlers.smartCard.onClick` prop:       Old: onClick(url): void
  New: onClick(event, url): void

  ​ **ADF Schema**

      - Remove applicationCard node and action mark
      - Remove exposed `tableBackgroundBorderColors` in favour of `tableBackgroundBorderColor`

  **Affected editor components:**

  Tables, Media, Headings, Copy and Paste, Mobile

  **Anchor Links**

      - Headings in the renderer now show an anchor link on hover
        - Feature Flag:
          - allowHeadingAnchorLinks - [default: false]
        - https://product-fabric.atlassian.net/browse/ED-5137

  **Copy and Paste**

      - Fixed a bug where right click for copy image failed the second time that is pasted
        - https://product-fabric.atlassian.net/browse/MS-2324

  **Media**

      - Resizing/Aligning media inside Table
        - Feature Flag:
          - allowResizingInTables - [default: false]
        - https://product-fabric.atlassian.net/browse/ED-6359
      - You can now insert same file from MediaPicker twice
        - https://product-fabric.atlassian.net/browse/MS-2080
      - Implement media link in renderer
        - https://product-fabric.atlassian.net/browse/ED-7244

  **Tables**

      - Implement table sorting in renderer - [NEW BIG FEATURE][not enabled]
        - Feature Flag:
          - allowColumnSorting – [default: false]
        - https://product-fabric.atlassian.net/browse/ED-7392
      - Expanded table cell background color palette
        - https://product-fabric.atlassian.net/browse/ED-7201

  **Mobile**

      - Provide method for scrolling to actions, decisions and mentions
        - https://product-fabric.atlassian.net/browse/FM-2261
        - https://product-fabric.atlassian.net/browse/FM-2055
      - Improve Hybrid Editor Scrolling
        - https://product-fabric.atlassian.net/browse/FM-2212

  **Notable Bug fixes**

      - Fixed an issue where you couldn't split merged cells when a cell contained a media item
        - https://product-fabric.atlassian.net/browse/ED-6898
      - Pasting content with an emoji no longer duplicates the emoji as an image
        - https://product-fabric.atlassian.net/browse/ED-7513
      - Content inside of a table cell no longer overflows if table looses focus
        - https://product-fabric.atlassian.net/browse/ED-7529
      - Fixed an issue when adding rows and cols at the same time start adding infinite columns
        - https://product-fabric.atlassian.net/browse/ED-7700- [major] [40ead387ef](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/40ead387ef):

ED-7532 Expose ability to cancel default browser behavior when clicking Smart Links-
[major][80adfefba2](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/80adfefba2):

Remove applicationCard node and action mark

### Minor Changes

- [minor][9cddedc62f](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9cddedc62f):

  ED-7244 added hover effects for media link in renderer-
  [minor][3f1c7dd26a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3f1c7dd26a):

  [ED-7392] Add sort table by column on renderer behind allowColumnSorting feature flag [ED-7392]
  Extract common methods to sort table

- [minor][decd6fceea](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/decd6fceea):

  ED-5137 added heading anchor link

  You can now use the `allowHeadingAnchorLinks` prop to display heading anchor links in renderer,
  next to all top level headings. There is also an existing property called `disableHeadingIDs`,
  when you set both `disableHeadingIDs` and `allowHeadingAnchorLinks` to false, the anchor link
  button will not display, however the heading anchor id will still be in the DOM.

  Note: This feature is only enabled for top level headings(e.g. not nested in other blocks like
  table).

### Patch Changes

- [patch][f9584ff209](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f9584ff209):

  ED-7244 updated hover animation style-
  [patch][030e778af9](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/030e778af9):

  pass contextId to media card

- Updated dependencies
  [1194ad5eb3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1194ad5eb3):
  - @atlaskit/adf-utils@7.0.0
  - @atlaskit/editor-common@41.0.0
  - @atlaskit/editor-json-transformer@6.3.3
  - @atlaskit/editor-test-helpers@10.0.0
  - @atlaskit/adf-schema@4.0.0

## 50.0.2

- Updated dependencies
  [8d0f37c23e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8d0f37c23e):
  - @atlaskit/navigation-next@6.6.2
  - @atlaskit/mention@18.15.1
  - @atlaskit/task-decision@15.3.2
  - @atlaskit/avatar@17.0.0
  - @atlaskit/theme@9.2.2
  - @atlaskit/profilecard@12.0.9

## 50.0.1

- Updated dependencies
  [af72468517](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/af72468517):
  - @atlaskit/editor-common@40.0.1
  - @atlaskit/media-client@2.1.2
  - @atlaskit/media-core@30.0.14
  - @atlaskit/media-filmstrip@34.3.6
  - @atlaskit/media-test-helpers@25.1.1
  - @atlaskit/media-card@65.0.0
  - @atlaskit/analytics-listeners@6.2.0

## 50.0.0

### Major Changes

- [major][08ec269915](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/08ec269915):

  ED-7532 Expose ability to cancel default browser behaviour when clicking Smart Links within the
  Mobile Renderer.

## 49.9.3

### Patch Changes

- [patch][6b9ed8f471](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6b9ed8f471):

  Export and consume validator from editor-common

## 49.9.2

### Patch Changes

- [patch][b0804f563f](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b0804f563f):

  Fix default export of text serializer

## 49.9.1

### Patch Changes

- [patch][8b07822f8a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8b07822f8a):

  Add entry-point for text-serializer

## 49.9.0

### Minor Changes

- [minor][c6efb2f5b6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c6efb2f5b6):

  Prefix the legacy lifecycle methods with UNSAFE\_\* to avoid warning in React 16.9+

  More information about the deprecation of lifecycles methods can be found here:
  https://reactjs.org/blog/2018/03/29/react-v-16-3.html#component-lifecycle-changes

## 49.8.3

### Patch Changes

- [patch][097b696613](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/097b696613):

  Components now depend on TS 3.6 internally, in order to fix an issue with TS resolving
  non-relative imports as relative imports

## 49.8.2

### Patch Changes

- [patch][0d7d459f1a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0d7d459f1a):

  Fixes type errors which were incompatible with TS 3.6

## 49.8.1

### Patch Changes

- [patch][ecca4d1dbb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ecca4d1dbb):

  Upgraded Typescript to 3.3.x

## 49.8.0

### Minor Changes

- [minor][d438397a89](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d438397a89):

  ## Editor Azlon Release

  ### Affected editor components:

  Tables, Media, Smart Cards, Extensions, Analytics, Copy and Paste, Code Block, Undo, Emoji

  ### Performance
  - Reduce number of wrapping nodes in table cells. – [table][affects: wrapping, overflow, resizing]
    - https://product-fabric.atlassian.net/browse/ED-7288
  - Cache resizeState in pluginState to avoid expensive DOM operations. – [table][affects: resizing]
    - https://product-fabric.atlassian.net/browse/ED-7343
  - Delay MutationObserver initialization in table. – [table][affects: initial table rendering, size
    adjustment on initial render]
    - https://product-fabric.atlassian.net/browse/ED-7436
  - Improve the way we handle mouse events in table – [table][affects: column drag handlers, table
    controls, resizing]
    - https://product-fabric.atlassian.net/browse/ED-7342

  ### SmartCards
  - Pending and error states do not pass onClick prop
    - https://product-fabric.atlassian.net/browse/SL-359
  - Make toolbars consistent between blue link and smart link – [affects: link and smart link]
    - https://product-fabric.atlassian.net/browse/ED-7157

  ### Mention Highlights

  Not clear how to test. – [affects: all type aheads, mention type ahead]

  ### Emoji Refactor

  Emoji has been rewritten to use common TypeAhead plugin (same as quick insert and mention). Need
  to thoroughly look at emoji typeahead, e.g. typing ":" and inserting emojis...
  - https://product-fabric.atlassian.net/browse/ED-5369

  ### Copy and Paste
  - Copying text & images from Google doc changes formatting on paste [affects: media]
    - https://product-fabric.atlassian.net/browse/ED-7338
  - Pasted code block does not persist selected language – [affects: code block]
    - https://product-fabric.atlassian.net/browse/ED-7050
  - Copy and paste media

  ### Tables
  - Table add 40+ blank columns
    - https://product-fabric.atlassian.net/browse/ED-7031
  - Implement Table Sorting in Edit Mode – [NEW BIG FEATURE][not enabled]
    - Feature flag:
      - allowColumnSorting – [default: false]
    - https://product-fabric.atlassian.net/browse/ED-7391

  ### Analytics
  - Fire undo events – [affects: undo]
    - https://product-fabric.atlassian.net/browse/ED-7276
  - Make all insert events set analytics meta
    - https://product-fabric.atlassian.net/browse/ED-7277

  ### Notable Bug fixes
  - Issue with ctrl+z [affects: undo on different languages, e.g. Russian keyboard]
    - https://product-fabric.atlassian.net/browse/ED-7310

- [minor][5ed73a70a9](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/5ed73a70a9):

  ## Editor Azlon Release

  TODO: RELEASE NOTES

### Patch Changes

- [patch][48de0e74ae](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/48de0e74ae):

  add missing attrs to MediaSingle node for copy and paste

## 49.7.10

- Updated dependencies
  [3624730f44](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3624730f44):
  - @atlaskit/editor-common@39.17.4
  - @atlaskit/media-client@2.0.2
  - @atlaskit/media-core@30.0.11
  - @atlaskit/media-filmstrip@34.3.3
  - @atlaskit/media-test-helpers@25.0.2
  - @atlaskit/media-card@64.0.0

## 49.7.9

### Patch Changes

- [patch][926b43142b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/926b43142b):

  Analytics-next has been converted to Typescript. Typescript consumers will now get static type
  safety. Flow types are no longer provided. No behavioural changes.

  **Breaking changes**
  - `withAnalyticsForSumTypeProps` alias has been removed, please use `withAnalyticsEvents`
  - `AnalyticsContextWrappedComp` alias has been removed, please use `withAnalyticsContext`

  **Breaking changes to TypeScript annotations**
  - `withAnalyticsEvents` now infers proptypes automatically, consumers no longer need to provide
    props as a generic type.
  - `withAnalyticsContext` now infers proptypes automatically, consumers no longer need to provide
    props as a generic type.
  - Type `WithAnalyticsEventProps` has been renamed to `WithAnalyticsEventsProps` to match source
    code
  - Type `CreateUIAnalyticsEventSignature` has been renamed to `CreateUIAnalyticsEvent` to match
    source code
  - Type `UIAnalyticsEventHandlerSignature` has been renamed to `UIAnalyticsEventHandler` to match
    source code
  - Type `AnalyticsEventsPayload` has been renamed to `AnalyticsEventPayload`
  - Type `ObjectType` has been removed, please use `Record<string, any>` or `[key: string]: any`
  - Type `UIAnalyticsEventInterface` has been removed, please use `UIAnalyticsEvent`
  - Type `AnalyticsEventInterface` has been removed, please use `AnalyticsEvent`
  - Type `CreateAndFireEventFunction` removed and should now be inferred by TypeScript
  - Type `AnalyticsEventUpdater` removed and should now be inferred by TypeScript

## 49.7.8

- Updated dependencies
  [69586b5353](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/69586b5353):
  - @atlaskit/editor-test-helpers@9.11.6
  - @atlaskit/media-card@63.3.11
  - @atlaskit/media-client@2.0.1
  - @atlaskit/media-core@30.0.10
  - @atlaskit/media-filmstrip@34.3.2
  - @atlaskit/media-test-helpers@25.0.0

## 49.7.7

- Updated dependencies
  [ee804f3eeb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ee804f3eeb):
  - @atlaskit/editor-common@39.17.2
  - @atlaskit/media-card@63.3.9
  - @atlaskit/media-core@30.0.9
  - @atlaskit/media-filmstrip@34.3.1
  - @atlaskit/media-test-helpers@24.3.5
  - @atlaskit/media-client@2.0.0

## 49.7.6

### Patch Changes

- [patch][80a3f4224a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/80a3f4224a):

  fix: ensure smart cards lazily load correctly

## 49.7.5

### Patch Changes

- [patch][6164bc2629](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6164bc2629):

  ED-6806 Move 'calcTableColumnWidths' from adf-schema into editor-common

  BREAKING CHANGE

  We move 'calcTableColumnWidths' helper from adf-schema into our helper library editor-common, you
  can use it from editor-common in the same way:

  Before:

  ```javascript
  import { calcTableColumnWidths } from '@atlaskit/adf-schema';
  ```

  Now:

  ````javascript
  import { calcTableColumnWidths } from '@atlaskit/editor-common';
  ```- [patch] [d4223be707](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d4223be707):

  ED-6805 Fix table column widths calculation (renderer/confluence-transformer)
  ````

## 49.7.4

### Patch Changes

- [patch][a892339c19](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a892339c19):

  Give all editor decorations a key to prevent ProseMirror from re-rendering decorations constantly.

  Enables YAML language for codeblocks

## 49.7.3

### Patch Changes

- [patch][ba223c9878](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ba223c9878):

  ED-7267: Validate URLs passing through smart links-
  [patch][9f8ab1084b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9f8ab1084b):

  Consume analytics-next ts type definitions as an ambient declaration.

## 49.7.2

### Patch Changes

- [patch][bbff8a7d87](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/bbff8a7d87):

  Fixes bug, missing version.json file

## 49.7.1

### Patch Changes

- [patch][18dfac7332](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/18dfac7332):

  In this PR, we are:
  - Re-introducing dist build folders
  - Adding back cjs
  - Replacing es5 by cjs and es2015 by esm
  - Creating folders at the root for entry-points
  - Removing the generation of the entry-points at the root Please see this
    [ticket](https://product-fabric.atlassian.net/browse/BUILDTOOLS-118) or this
    [page](https://hello.atlassian.net/wiki/spaces/FED/pages/452325500/Finishing+Atlaskit+multiple+entry+points)
    for further details

## 49.7.0

### Minor Changes

- [minor][92dd3a8d58](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/92dd3a8d58):

  Add media attrs to MediaSingle node on renderer

  This ensures we populate the clipboard with enough media information, that can be used later on
  editor side on paste event, to copy the file to the destination collection.

## 49.6.1

### Patch Changes

- [patch][4aed452b1b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4aed452b1b):

  ED-7041, SL-231: fix copying smart link from renderer to editor

## 49.6.0

### Minor Changes

- [minor][e9cdfa5aed](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e9cdfa5aed):

  ED-7188: Full width mode is now centre aligned.

## 49.5.0

### Minor Changes

- [minor][4a22a774a6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4a22a774a6):

  AUX-36 Add update support for extension handler

## 49.4.2

### Patch Changes

- [patch][229335aab3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/229335aab3):

  ED-7192 Fix wrong version of @atlaskit/analytics-namespaced-context inside renderer

## 49.4.1

- Updated dependencies
  [06326ef3f7](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/06326ef3f7):
  - @atlaskit/docs@8.1.3
  - @atlaskit/button@13.0.9
  - @atlaskit/navigation-next@6.3.2
  - @atlaskit/editor-common@39.13.2
  - @atlaskit/editor-test-helpers@9.5.2
  - @atlaskit/mention@18.6.2
  - @atlaskit/status@0.9.3
  - @atlaskit/task-decision@15.1.1
  - @atlaskit/media-card@63.3.1
  - @atlaskit/media-filmstrip@34.2.2
  - @atlaskit/media-test-helpers@24.1.2
  - @atlaskit/smart-card@12.2.3
  - @atlaskit/profilecard@12.0.1
  - @atlaskit/icon@19.0.0

## 49.4.0

### Minor Changes

- [minor][1bc0c48926](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1bc0c48926):

  uploadContext and viewContext fields of MediaProvider (part of Editor and Renderer props) are
  deprecated. New fields uploadMediaClientConfig and viewMediaClientConfig should be used from now
  on.

## 49.3.0

### Minor Changes

- [minor][241a14694e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/241a14694e):

  IMPORTANT! This release accidentally released breaking changes. MediaProvider's field
  `viewContext` was replaced with `uploadMediaClientConfig`. This was fixed in the following version
  49.4.0.

  Minor change: Add RUM to renderer

## 49.2.0

### Minor Changes

- [minor][86bf524679](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/86bf524679):

  ED-7117, ED-7087: Fix copy pasting smart links out of editor. Fallback to HTML anchor tag if
  errors occur during rendering (e.g. no provider found).

## 49.1.2

- Updated dependencies
  [2b333a4c6d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/2b333a4c6d):
  - @atlaskit/editor-common@39.8.7
  - @atlaskit/profilecard@12.0.0

## 49.1.1

### Patch Changes

- [patch][0438f37f2c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0438f37f2c):

  ED-7105 Fix issue where images in full-width mode page could be a different size between the
  editor and renderer

## 49.1.0

### Minor Changes

- [minor][fec7d4576f](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/fec7d4576f):

  Bump new version of @atlaskit/mention to other AK packages to get correct i18n strings

## 49.0.1

- Updated dependencies
  [393fb6acd2](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/393fb6acd2):
  - @atlaskit/editor-test-helpers@9.4.1
  - @atlaskit/smart-card@12.0.0

## 49.0.0

### Major Changes

- [major][ff85c1c706](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ff85c1c706):

  Extracted email renderer outside react renderer

## 48.8.2

- Updated dependencies
  [a40f54404e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a40f54404e):
  - @atlaskit/editor-common@39.8.2
  - @atlaskit/profilecard@11.0.0

## 48.8.1

### Patch Changes

- [patch][ec0197518f](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ec0197518f):

  Fix incorrect date import path

## 48.8.0

### Minor Changes

- [minor][11a8112851](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/11a8112851):

  ED-6991 Fire analytics event for renderer started

  Set up analytics v3 in renderer

## 48.7.3

- Updated dependencies
  [cfc3c8adb3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/cfc3c8adb3):
  - @atlaskit/docs@8.1.2
  - @atlaskit/button@13.0.8
  - @atlaskit/navigation-next@6.0.8
  - @atlaskit/editor-common@39.7.2
  - @atlaskit/editor-test-helpers@9.3.9
  - @atlaskit/mention@18.3.1
  - @atlaskit/status@0.9.2
  - @atlaskit/task-decision@15.0.3
  - @atlaskit/media-card@63.1.5
  - @atlaskit/media-filmstrip@34.2.1
  - @atlaskit/media-test-helpers@24.0.3
  - @atlaskit/smart-card@11.1.6
  - @atlaskit/profilecard@10.2.6
  - @atlaskit/field-range@7.0.4
  - @atlaskit/icon@18.0.0

## 48.7.2

### Patch Changes

- [patch][750b4819e2](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/750b4819e2):

  Email serializer can stub images to pass browser tests

## 48.7.1

- [patch][b0ef06c685](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b0ef06c685):
  - This is just a safety release in case anything strange happened in in the previous one. See Pull
    Request #5942 for details

## 48.7.0

- [minor][372235caca](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/372235caca):
  - Email renderer now renders media node

- Updated dependencies
  [9ecfef12ac](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9ecfef12ac):
- Updated dependencies
  [97bfe81ec8](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/97bfe81ec8):
  - @atlaskit/editor-test-helpers@9.3.4
  - @atlaskit/media-card@63.1.0
  - @atlaskit/media-core@30.0.3
  - @atlaskit/media-filmstrip@34.1.2
  - @atlaskit/media-test-helpers@24.0.0
  - @atlaskit/docs@8.1.0
  - @atlaskit/field-range@7.0.2
  - @atlaskit/code@11.0.0

## 48.6.0

- [minor][21f5217343](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/21f5217343):
  - consume emoji new entrypoints in AK

## 48.5.0

- [minor][7089d49f61](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7089d49f61):
  - consume the new mention entrypoints

## 48.4.0

- [minor][9a1b2075e8](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9a1b2075e8):
  - consume new Status entrypoints

## 48.3.0

- [minor][79f0ef0601](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/79f0ef0601):
  - Use strict tsconfig to compile editor packages

## 48.2.0

- [minor][8555107bfd](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8555107bfd):
  - ensure that arbitary HTML does not get evaluated by email clients

## 48.1.4

- [patch][dfc7aaa563](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/dfc7aaa563):
  - ED-6863: Fix the rendering of extensions in the renderer when they have breakout layouts.

## 48.1.3

- [patch][1ec6367e00](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1ec6367e00):
  - ED-6551 - Lists should correctly wrap adjacent floated content without overlapping

## 48.1.2

- [patch][5539fc187f](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/5539fc187f):
  - Email renderer - single-line codeBlock still has rounded corners

## 48.1.1

- Updated dependencies
  [ed3f034232](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ed3f034232):
  - @atlaskit/editor-test-helpers@9.1.3
  - @atlaskit/media-card@63.0.2
  - @atlaskit/media-core@30.0.1
  - @atlaskit/media-filmstrip@34.1.1
  - @atlaskit/media-test-helpers@23.0.0

## 48.1.0

- [minor][5a49043dac](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/5a49043dac):
  - Enable strictPropertyInitialization in tsconfig.base

## 48.0.1

- [patch][8f2d13f0ec](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8f2d13f0ec):
  - Email renderer - nested lists do not have vertical margins

## 48.0.0

- [major][7c17b35107](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7c17b35107):
  - Updates react and react-dom peer dependencies to react@^16.8.0 and react-dom@^16.8.0. To use
    this package, please ensure you use at least this version of react and react-dom.

- Updated dependencies
  [7c17b35107](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7c17b35107):
  - @atlaskit/adf-utils@6.0.5
  - @atlaskit/adf-schema@2.5.5
  - @atlaskit/editor-common@39.0.0
  - @atlaskit/media-card@63.0.0
  - @atlaskit/media-filmstrip@34.0.0
  - @atlaskit/docs@8.0.0
  - @atlaskit/visual-regression@0.1.0
  - @atlaskit/button@13.0.0
  - @atlaskit/code@10.0.0
  - @atlaskit/field-range@7.0.0
  - @atlaskit/icon@17.0.0
  - @atlaskit/navigation-next@6.0.0
  - @atlaskit/theme@9.0.0
  - @atlaskit/editor-json-transformer@6.0.0
  - @atlaskit/editor-test-helpers@9.0.0
  - @atlaskit/analytics-listeners@6.0.0
  - @atlaskit/analytics-namespaced-context@4.0.0
  - @atlaskit/mention@18.0.0
  - @atlaskit/status@0.9.0
  - @atlaskit/task-decision@15.0.0
  - @atlaskit/util-data-test@12.0.0
  - @atlaskit/media-core@30.0.0
  - @atlaskit/media-test-helpers@22.0.0
  - @atlaskit/smart-card@11.0.0
  - @atlaskit/profilecard@10.0.0

## 47.1.0

- [minor][69a8870b4b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/69a8870b4b):
  - adds support for line numbers in email renderer code blocks

## 47.0.0

- Updated dependencies
  [a1192ef860](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a1192ef860):
  - @atlaskit/editor-common@38.0.0
  - @atlaskit/media-card@62.0.0
  - @atlaskit/media-filmstrip@33.0.0
  - @atlaskit/editor-json-transformer@5.0.4
  - @atlaskit/editor-test-helpers@8.0.8
  - @atlaskit/task-decision@14.0.9
  - @atlaskit/util-data-test@11.1.9
  - @atlaskit/media-test-helpers@21.4.0
  - @atlaskit/media-core@29.3.0

## 46.0.1

- [patch][166ca915ac](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/166ca915ac):
  - ED-6737: Prevent default tables from going into overflow in the renderer straight away after
    publish.

  This issue was caused by dynamic sizing, a default table being created in 760 width and then being
  rendered in 680 width.

  Also included in this patch: Preventing the shadow appearing on the right hand side of the table,
  when there is no overflow.

## 46.0.0

- Updated dependencies
  [e7292ab444](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e7292ab444):
  - @atlaskit/editor-common@37.0.0
  - @atlaskit/media-card@61.0.0
  - @atlaskit/media-filmstrip@32.0.0
  - @atlaskit/editor-json-transformer@5.0.3
  - @atlaskit/editor-test-helpers@8.0.7
  - @atlaskit/task-decision@14.0.8
  - @atlaskit/util-data-test@11.1.8
  - @atlaskit/media-test-helpers@21.3.0
  - @atlaskit/media-core@29.2.0

## 45.6.5

- [patch][8eeac8c104](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8eeac8c104):
  - ED-6725: Update renderer nodes when appearances changes

## 45.6.4

- [patch][9047a1921a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9047a1921a):
  - Bugfix of email renderer list vertical indentation

## 45.6.3

- [patch][a6fb248987](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a6fb248987):
  - ED-6639 Align lists styles between editor & renderer

## 45.6.2

- [patch][0d23e11834](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0d23e11834):
  - ED-6736 Prevent extensions with specified width from overflowing between layout cols.

## 45.6.1

- Updated dependencies
  [9c0b4744be](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9c0b4744be):
  - @atlaskit/docs@7.0.3
  - @atlaskit/button@12.0.3
  - @atlaskit/code@9.0.1
  - @atlaskit/field-range@6.0.4
  - @atlaskit/icon@16.0.9
  - @atlaskit/navigation-next@5.1.5
  - @atlaskit/editor-common@36.1.12
  - @atlaskit/mention@17.6.7
  - @atlaskit/status@0.8.3
  - @atlaskit/task-decision@14.0.5
  - @atlaskit/media-card@60.0.3
  - @atlaskit/media-filmstrip@31.0.4
  - @atlaskit/smart-card@10.2.4
  - @atlaskit/profilecard@9.0.2
  - @atlaskit/theme@8.1.7

## 45.6.0

- [minor][ca3c087624](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ca3c087624):
  - ED-6606: Add 'full-width' appearance to renderer

  Example:

  ```js
  import Renderer from '@atlaskit/renderer';

  <Renderer document={...} appearance="full-width" />
  ```

## 45.5.1

- [patch][86d11a504b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/86d11a504b):
  - [ED-5837] Fix copy-paste table from renderer to editor to keep column widths

## 45.5.0

- [minor][3d34915d24](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3d34915d24):
  - Fixed heading render for ADF->Email

## 45.4.3

- Updated dependencies
  [1e826b2966](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1e826b2966):
  - @atlaskit/docs@7.0.2
  - @atlaskit/icon@16.0.8
  - @atlaskit/navigation-next@5.1.4
  - @atlaskit/theme@8.1.6
  - @atlaskit/analytics-listeners@5.0.3
  - @atlaskit/task-decision@14.0.3
  - @atlaskit/media-card@60.0.1
  - @atlaskit/media-core@29.1.4
  - @atlaskit/media-filmstrip@31.0.3
  - @atlaskit/smart-card@10.2.2
  - @atlaskit/profilecard@9.0.1
  - @atlaskit/field-range@6.0.3
  - @atlaskit/button@12.0.0

## 45.4.2

- [patch][c01f9e1cc7](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c01f9e1cc7):
  - Standardise code-block class between editor/renderer. Fix bg color when code-block is nested
    within a table heading.

## 45.4.1

- [patch][55e47676aa](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/55e47676aa):
  - revert update status code splits in Renderer/Editor which causes component dist to be broken

## 45.4.0

- [minor][969915d261](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/969915d261):
  - update status import entrypoints in Renderer/editor

## 45.3.3

- [patch][32317ff8f3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/32317ff8f3):
  - MS-1633 Renderer passes a list of files and external images to a Card to be opened with Media
    Viewer

## 45.3.2

- [patch][0ff405bd0f](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0ff405bd0f):
  - Removed CardView and CardViewLoader from public APIs and replaced it with light-weight and
    stateless CardLoading and CardError components. Handling of external images is now done by Card
    component itself using ExternalImageIdentifier interface.

  If you’ve been using CardView for loading:

  ```js
  <CardView status="loading" mediaItemType="file" dimensions={cardDimensions} />
  ```

  Now you can use new component:

  ```js
  <CardLoading dimensions={cardDimensions} />
  ```

  If you were using CardView to show an error

  ```js
  <CardView status="error" mediaItemType={type} dimensions={cardDimensions} />
  ```

  Now you can use new component:

  ```js
  <CardError dimensions={cardDimensions} />
  ```

  In case you were using CardView to show image with known external URI:

  ```js
  <CardView status="complete" dataURI={dataURI} metadata={metadata} />
  ```

  You will have to find a way to switch to using Card component using ExternalImageIdentifier
  interface:

  ```js
  <Card identifier={identifier} context={context} />
  ```

## 45.3.1

- [patch][823d44ebb0](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/823d44ebb0):
  - ED-6667 Enfoce consistent whitespace between renderer & editor

## 45.3.0

- [minor][7a656ef460](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7a656ef460):
  - Email renderer - tables now honor table widths

## 45.2.4

- [patch][370476ca07](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/370476ca07):
  - ED-6674: fix table shadow overlapping inline comments

## 45.2.3

- [patch][d13fad66df](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d13fad66df):
  - Enable esModuleInterop for typescript, this allows correct use of default exports

## 45.2.2

- Updated dependencies
  [bfca144ea5](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/bfca144ea5):
  - @atlaskit/editor-common@36.1.1
  - @atlaskit/profilecard@9.0.0

## 45.2.1

- [patch][acfd88ba22](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/acfd88ba22):
  - ED-6639 Align lists styles between editor & renderer

## 45.2.0

- [minor][b6f4afdec5](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b6f4afdec5):
  - add date renderer

## 45.1.0

- [minor][827ed599a0](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/827ed599a0):
  - add placeholders for media nodes

## 45.0.0

- Updated dependencies
  [c2c36de22b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c2c36de22b):
  - @atlaskit/editor-common@36.0.0
  - @atlaskit/media-card@59.0.0
  - @atlaskit/media-filmstrip@31.0.0
  - @atlaskit/editor-json-transformer@5.0.2
  - @atlaskit/editor-test-helpers@8.0.3
  - @atlaskit/task-decision@14.0.1
  - @atlaskit/util-data-test@11.1.5
  - @atlaskit/media-test-helpers@21.1.0
  - @atlaskit/media-core@29.1.0

## 44.7.0

- [minor][001fa9a7d0](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/001fa9a7d0):
  - render adf - email actions and decisions

## 44.6.1

- [patch][106d046114](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/106d046114):
  - Fix issue with media-viewer opening in CC on inline video player controlls clicked

## 44.6.0

- [minor][1593822e4d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1593822e4d):
  - CS-857 Email renderer puts placeholders in place of extensions

## 44.5.0

- [minor][e6f58b1837](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e6f58b1837):
  - Email renderer layout column and section support

## 44.4.3

- Updated dependencies
  [9c316bd8aa](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9c316bd8aa):
  - @atlaskit/editor-common@35.1.3
  - @atlaskit/media-core@29.0.2
  - @atlaskit/media-filmstrip@30.0.2
  - @atlaskit/media-test-helpers@21.0.3
  - @atlaskit/media-card@58.0.0

## 44.4.2

- Updated dependencies
  [eb4323c388](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/eb4323c388):
  - @atlaskit/util-data-test@11.1.4
  - @atlaskit/task-decision@14.0.0

## 44.4.1

- Updated dependencies
  [97abf5e006](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/97abf5e006):
  - @atlaskit/status@0.8.0

## 44.4.0

- [minor][1b3c18ae43](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1b3c18ae43):
  - CS-856: Create no-op nodes and marks for email renderer

## 44.3.0

- [minor][0fea11af41](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0fea11af41):
  - Email renderer supports numbered columns, adf-schema extended with colors

## 44.2.1

- [patch][ea6b08700c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ea6b08700c):
  - ED-6245: Ensure extensions scroll + overflow when they may break out of their parent container.

## 44.2.0

- [minor][d91db66a8f](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d91db66a8f):
  - add support for block and inline smart cards in ADF to email renderer

## 44.1.0

- [minor][b4ce89e3cb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b4ce89e3cb):
  - improve the display of info panels in email renderer

## 44.0.3

- [patch][abd1e85008](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/abd1e85008):
  - ED-6536: Fixes non-resized tables accidently getting a width applied.

## 44.0.2

- [patch][1bcaa1b991](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1bcaa1b991):
  - Add npmignore for index.ts to prevent some jest tests from resolving that instead of index.js

## 44.0.1

- Updated dependencies
  [b684722884](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b684722884):
  - @atlaskit/mention@17.1.0
  - @atlaskit/status@0.7.0
  - @atlaskit/task-decision@13.1.0
  - @atlaskit/util-data-test@11.1.0

## 44.0.0

- [major][9d5cc39394](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9d5cc39394):
  - Dropped ES5 distributables from the typescript packages

- Updated dependencies
  [9d5cc39394](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9d5cc39394):
  - @atlaskit/profilecard@8.0.2
  - @atlaskit/docs@7.0.1
  - @atlaskit/icon@16.0.5
  - @atlaskit/navigation-next@5.0.1
  - @atlaskit/theme@8.0.1
  - @atlaskit/editor-common@35.0.0
  - @atlaskit/media-card@57.0.0
  - @atlaskit/media-filmstrip@30.0.0
  - @atlaskit/field-range@6.0.1
  - @atlaskit/button@11.0.0
  - @atlaskit/adf-schema@2.0.0
  - @atlaskit/editor-json-transformer@5.0.0
  - @atlaskit/editor-test-helpers@8.0.0
  - @atlaskit/analytics-listeners@5.0.0
  - @atlaskit/analytics-namespaced-context@3.0.0
  - @atlaskit/mention@17.0.0
  - @atlaskit/status@0.6.0
  - @atlaskit/task-decision@13.0.0
  - @atlaskit/util-data-test@11.0.0
  - @atlaskit/media-core@29.0.0
  - @atlaskit/media-test-helpers@21.0.0
  - @atlaskit/smart-card@10.0.0

## 43.1.0

- [minor][feec817d38](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/feec817d38):
  - add email renderer for status

## 43.0.1

- [patch][5b226754b8](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/5b226754b8):
  - ED-5939: Replace SizeDetector with WidthDetector in all editor components

## 43.0.0

- Updated dependencies
  [7ab3e93996](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7ab3e93996):
  - @atlaskit/editor-common@34.0.0
  - @atlaskit/editor-test-helpers@7.0.6
  - @atlaskit/media-card@56.0.0
  - @atlaskit/media-filmstrip@29.0.0
  - @atlaskit/media-test-helpers@20.1.8
  - @atlaskit/editor-json-transformer@4.3.5
  - @atlaskit/task-decision@12.0.1
  - @atlaskit/util-data-test@10.2.5
  - @atlaskit/media-core@28.0.0

## 42.0.1

- Updated dependencies
  [72c6f68226](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/72c6f68226):
  - @atlaskit/util-data-test@10.2.4
  - @atlaskit/task-decision@12.0.0

## 42.0.0

- [major][4d17df92f8](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4d17df92f8):
  - ED-6484: Remove the 'inline-comment' appearance from Editor.

## 41.6.1

- [patch][8ed53a1cbb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8ed53a1cbb):
  - fix padding, wrapping for inline smart links.

## 41.6.0

- [minor][345bc86152](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/345bc86152):
  - Email renderer does not underline links anymore

## 41.5.0

- [minor][8ec7dd4cb2](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8ec7dd4cb2):
  - email rendering - fixed a bug with em

## 41.4.0

- [minor][3a2836d6d7](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3a2836d6d7):
  - move MediaViewer opening logic into Card by passing shouldOpenMediaViewer flag when there is no
    click handler defined

## 41.3.1

- Updated dependencies
  [dbff4fdcf9](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/dbff4fdcf9):
  - @atlaskit/editor-common@33.0.4
  - @atlaskit/profilecard@8.0.0

## 41.3.0

- [minor][b8d146fb27](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b8d146fb27):
  - CS-843 Email renderer codeblock support for outlook

## 41.2.1

- Updated dependencies
  [76299208e6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/76299208e6):
  - @atlaskit/button@10.1.3
  - @atlaskit/icon@16.0.4
  - @atlaskit/editor-json-transformer@4.3.3
  - @atlaskit/analytics-listeners@4.2.1
  - @atlaskit/analytics-namespaced-context@2.2.1
  - @atlaskit/mention@16.2.2
  - @atlaskit/status@0.5.1
  - @atlaskit/task-decision@11.3.1
  - @atlaskit/util-data-test@10.2.3
  - @atlaskit/media-card@55.0.2
  - @atlaskit/media-core@27.2.3
  - @atlaskit/media-filmstrip@28.0.1
  - @atlaskit/smart-card@9.11.3
  - @atlaskit/media-test-helpers@20.1.7
  - @atlaskit/editor-common@33.0.3
  - @atlaskit/docs@7.0.0
  - @atlaskit/code@9.0.0
  - @atlaskit/field-range@6.0.0
  - @atlaskit/navigation-next@5.0.0
  - @atlaskit/size-detector@7.0.0
  - @atlaskit/theme@8.0.0
  - @atlaskit/profilecard@7.0.0

## 41.2.0

- [minor][bdde0f4f25](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/bdde0f4f25):
  - CS-858: Alignment support for email html rendering

## 41.1.1

- Updated dependencies
  [4072865c1c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4072865c1c):
  - @atlaskit/status@0.5.0
  - @atlaskit/task-decision@11.3.0

## 41.1.0

- [minor][e385e90f31](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e385e90f31):
  - CS-840 Email renderer now supports indentations

## 41.0.1

- Updated dependencies
  [36bb743af0](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/36bb743af0):
  - @atlaskit/status@0.4.0

## 41.0.0

- Updated dependencies
  [4aee5f3cec](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4aee5f3cec):
  - @atlaskit/editor-common@33.0.0
  - @atlaskit/media-card@55.0.0
  - @atlaskit/media-filmstrip@28.0.0
  - @atlaskit/editor-json-transformer@4.3.1
  - @atlaskit/editor-test-helpers@7.0.2
  - @atlaskit/task-decision@11.2.3
  - @atlaskit/util-data-test@10.2.2
  - @atlaskit/media-test-helpers@20.1.6
  - @atlaskit/media-core@27.2.0

## 40.1.1

- Updated dependencies
  [0de1251ad1](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0de1251ad1):
  - @atlaskit/editor-common@32.4.3
  - @atlaskit/size-detector@6.0.0

## 40.1.0

- [minor][09e8eb968f](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/09e8eb968f):
  - ED-6256: render media items with occurenceKey; ignore link cards

## 40.0.0

- [major][4a84fc40e0](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4a84fc40e0):
  - ED-5766 Remove the deprecated 'message' appearance from Editor

## 39.0.2

- Updated dependencies
  [4af5bd2a58](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4af5bd2a58):
  - @atlaskit/editor-json-transformer@4.1.11
  - @atlaskit/adf-schema@1.5.4
  - @atlaskit/editor-common@32.0.2
  - @atlaskit/mention@16.2.1
  - @atlaskit/status@0.3.6
  - @atlaskit/editor-test-helpers@7.0.0

## 39.0.1

- [patch][ca17040178](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ca17040178):
  - ED-6243: Dont use breakpoint width calculations for tables in renderer

## 39.0.0

- [patch][5b5ae91921](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/5b5ae91921):
  - Require Identifier type from media-core instead of media-card

- Updated dependencies
  [fc6164c8c2](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/fc6164c8c2):
- Updated dependencies
  [190c4b7bd3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/190c4b7bd3):
  - @atlaskit/editor-common@32.0.0
  - @atlaskit/media-card@54.0.0
  - @atlaskit/media-filmstrip@27.0.0
  - @atlaskit/editor-json-transformer@4.1.10
  - @atlaskit/editor-test-helpers@6.3.22
  - @atlaskit/task-decision@11.2.1
  - @atlaskit/util-data-test@10.2.1
  - @atlaskit/media-test-helpers@20.1.5
  - @atlaskit/media-core@27.1.0

## 38.0.8

- [patch][e609e6d78c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e609e6d78c):
  - FM-1464: Add callback to ReactRenderer.onComplete to notify native renderBridge

## 38.0.7

- Updated dependencies
  [46dfcfbeca](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/46dfcfbeca):
  - @atlaskit/editor-common@31.1.1
  - @atlaskit/media-core@27.0.2
  - @atlaskit/media-filmstrip@26.1.2
  - @atlaskit/media-test-helpers@20.1.4
  - @atlaskit/media-card@53.0.0

## 38.0.6

- [patch][05c5bf7a93](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/05c5bf7a93):
  - Dont user pointer cursor for external images in Cards

## 38.0.5

- [patch][6ebe368d95](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6ebe368d95):
  - Allow passing through renderer props

## 38.0.4

- [patch][fb61c590cf](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/fb61c590cf):
  - ED-6173: stop renderer from sending useInlinePlayer to mediaGroup

## 38.0.3

- [patch][a1ad76375d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a1ad76375d):
  - ED-6123: scale down table columns by 15if table is bigger than renderer width

## 38.0.2

- [patch][557a2b5734](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/557a2b5734):
  - ED-5788: bump prosemirror-view and prosemirror-model

## 38.0.1

- [patch][fab72e17b1](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/fab72e17b1):
  - ED-6122: Handle TinyMCE migrated tables, where total table width is less than defined layout

## 38.0.0

- Updated dependencies
  [69c8d0c19c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/69c8d0c19c):
  - @atlaskit/editor-common@31.0.0
  - @atlaskit/editor-test-helpers@6.3.17
  - @atlaskit/media-card@52.0.0
  - @atlaskit/media-filmstrip@26.0.0
  - @atlaskit/media-test-helpers@20.1.0
  - @atlaskit/editor-json-transformer@4.1.8
  - @atlaskit/task-decision@11.1.8
  - @atlaskit/util-data-test@10.0.36
  - @atlaskit/media-core@27.0.0

## 37.0.3

- [patch][e2eca7e6d5](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e2eca7e6d5):
  - ED-6111: fixed renderer rendering unsupported content with some ADF

## 37.0.2

- Updated dependencies
  [07a187bb30](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/07a187bb30):
  - @atlaskit/editor-test-helpers@6.3.14
  - @atlaskit/media-card@51.0.2
  - @atlaskit/media-core@26.2.1
  - @atlaskit/media-filmstrip@25.0.2
  - @atlaskit/media-test-helpers@20.0.0

## 37.0.1

- Updated dependencies
  [d7ef59d432](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d7ef59d432):
  - @atlaskit/docs@6.0.1
  - @atlaskit/button@10.1.2
  - @atlaskit/navigation-next@4.1.2
  - @atlaskit/editor-common@30.0.1
  - @atlaskit/editor-test-helpers@6.3.13
  - @atlaskit/mention@16.0.1
  - @atlaskit/status@0.3.2
  - @atlaskit/task-decision@11.1.7
  - @atlaskit/media-card@51.0.1
  - @atlaskit/media-filmstrip@25.0.1
  - @atlaskit/media-test-helpers@19.1.1
  - @atlaskit/smart-card@9.4.1
  - @atlaskit/profilecard@6.1.5
  - @atlaskit/field-range@5.0.14
  - @atlaskit/icon@16.0.0

## 37.0.0

- [minor][b1627a5837](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b1627a5837):
  - Enable inline video player in Editor and Renderer

- Updated dependencies
  [85d5d168fd](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/85d5d168fd):
  - @atlaskit/editor-common@30.0.0
  - @atlaskit/media-card@51.0.0
  - @atlaskit/media-filmstrip@25.0.0
  - @atlaskit/editor-json-transformer@4.1.7
  - @atlaskit/editor-test-helpers@6.3.12
  - @atlaskit/task-decision@11.1.6
  - @atlaskit/util-data-test@10.0.34
  - @atlaskit/media-test-helpers@19.1.0
  - @atlaskit/media-core@26.2.0

## 36.0.0

- Updated dependencies [dadef80](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/dadef80):
- Updated dependencies [3ad16f3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3ad16f3):
  - @atlaskit/editor-common@29.0.0
  - @atlaskit/media-card@50.0.0
  - @atlaskit/media-filmstrip@24.0.0
  - @atlaskit/editor-json-transformer@4.1.6
  - @atlaskit/editor-test-helpers@6.3.11
  - @atlaskit/task-decision@11.1.5
  - @atlaskit/util-data-test@10.0.33
  - @atlaskit/media-test-helpers@19.0.0
  - @atlaskit/media-core@26.1.0

## 35.1.0

- [minor][be6313e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/be6313e):
  - ED-5477 Support rendering of inline code together with other marks

## 35.0.5

- [patch][c5ee0c8](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c5ee0c8):
  - Added Annotation mark to ADF, editor & renderer

## 35.0.4

- [patch][dfdfaf2](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/dfdfaf2):
  - ED-5493 Fix Media Cards bigger in renderer than editor

## 35.0.3

- [patch][48abc90](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/48abc90):
  - Fixed date border radius in renderer

## 35.0.2

- [patch][609d32d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/609d32d):
  - ED-5966 Fix issue where renderer incorrectly displayed numbered tables without headers

## 35.0.1

- Updated dependencies [0c116d6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0c116d6):
  - @atlaskit/editor-json-transformer@4.1.5
  - @atlaskit/editor-test-helpers@6.3.8
  - @atlaskit/editor-common@28.0.2
  - @atlaskit/util-data-test@10.0.32
  - @atlaskit/mention@16.0.0

## 35.0.0

- Updated dependencies [cbb8cb5](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/cbb8cb5):
  - @atlaskit/editor-common@28.0.0
  - @atlaskit/editor-test-helpers@6.3.7
  - @atlaskit/media-card@49.0.0
  - @atlaskit/media-filmstrip@23.0.0
  - @atlaskit/media-test-helpers@18.9.1
  - @atlaskit/editor-json-transformer@4.1.4
  - @atlaskit/task-decision@11.1.4
  - @atlaskit/util-data-test@10.0.31
  - @atlaskit/media-core@26.0.0

## 34.0.0

- Updated dependencies [72d37fb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/72d37fb):
  - @atlaskit/editor-common@27.0.0
  - @atlaskit/editor-test-helpers@6.3.6
  - @atlaskit/media-card@48.0.0
  - @atlaskit/media-filmstrip@22.0.0
  - @atlaskit/editor-json-transformer@4.1.3
  - @atlaskit/task-decision@11.1.3
  - @atlaskit/util-data-test@10.0.30
  - @atlaskit/media-core@25.0.0
  - @atlaskit/media-test-helpers@18.9.0

## 33.0.7

- [patch][8db5ddc](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8db5ddc):
  - ED-6002 Fixes overflowed layout column rendering in renderer

## 33.0.6

- [patch][38f3592](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/38f3592):
  - ED-5990 Fixes logic for merging marks

## 33.0.5

- [patch][f112576](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f112576):
  - ED-6001: fix react error "Maximum update depth exceeded" in renderer

## 33.0.4

- Updated dependencies [e858305](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e858305):
  - @atlaskit/editor-json-transformer@4.1.2
  - @atlaskit/editor-test-helpers@6.3.5
  - @atlaskit/task-decision@11.1.2
  - @atlaskit/editor-common@26.0.0

## 33.0.3

- Updated dependencies [00c648e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/00c648e):
- Updated dependencies [a17bb0e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a17bb0e):
- Updated dependencies [99f08a0](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/99f08a0):
  - @atlaskit/status@0.3.0

## 33.0.2

- [patch][40510b0](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/40510b0):
  - Add panel type to fix copy-paste

## 33.0.1

- Updated dependencies [135ed00](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/135ed00):
  - @atlaskit/editor-common@25.0.3
  - @atlaskit/media-core@24.7.2
  - @atlaskit/media-filmstrip@21.0.2
  - @atlaskit/media-test-helpers@18.7.2
  - @atlaskit/media-card@47.0.0

## 33.0.0

- Updated dependencies [b3738ea](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b3738ea):
  - @atlaskit/editor-common@25.0.0
  - @atlaskit/media-card@46.0.0
  - @atlaskit/media-filmstrip@21.0.0
  - @atlaskit/editor-json-transformer@4.1.1
  - @atlaskit/editor-test-helpers@6.3.4
  - @atlaskit/task-decision@11.1.1
  - @atlaskit/util-data-test@10.0.28
  - @atlaskit/media-test-helpers@18.7.0
  - @atlaskit/media-core@24.7.0

## 32.2.0

- [minor][b9f8a8f](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b9f8a8f):
  - Adding alignment options to media

## 32.1.2

- [patch][95f98cc](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/95f98cc):
  - User can click on a smart card to open a new window/tab

## 32.1.1

- [patch][d9815ba](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d9815ba):
  - ED-5888 Add dark mode for task-decision

## 32.1.0

- [minor][1205725](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1205725):
  - Move schema to its own package

## 32.0.0

- [patch][8ae67fc](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8ae67fc):
  - Use stretchy-fit resizeMode for media card components instead of full-fit or undefined values;

- Updated dependencies [80f765b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/80f765b):
  - @atlaskit/editor-common@23.0.0
  - @atlaskit/media-card@45.0.0
  - @atlaskit/media-filmstrip@20.0.0
  - @atlaskit/editor-json-transformer@4.0.25
  - @atlaskit/editor-test-helpers@6.3.2
  - @atlaskit/task-decision@11.0.9
  - @atlaskit/util-data-test@10.0.26
  - @atlaskit/media-test-helpers@18.6.2
  - @atlaskit/media-core@24.6.0

## 31.1.4

- [patch][d3f3e19](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d3f3e19):
  - restored StatusContainer to editor-core, avoid re-rendering on event handlers, removed unused
    props in the renderer

- [patch][44cc61d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/44cc61d):
  - added native status analytics

## 31.1.3

- Updated dependencies [58b84fa](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/58b84fa):
  - @atlaskit/button@10.1.1
  - @atlaskit/code@8.2.2
  - @atlaskit/field-range@5.0.12
  - @atlaskit/icon@15.0.2
  - @atlaskit/navigation-next@4.0.9
  - @atlaskit/size-detector@5.0.9
  - @atlaskit/theme@7.0.1
  - @atlaskit/editor-json-transformer@4.0.24
  - @atlaskit/analytics-listeners@4.1.4
  - @atlaskit/analytics-namespaced-context@2.1.5
  - @atlaskit/mention@15.1.8
  - @atlaskit/status@0.2.10
  - @atlaskit/task-decision@11.0.8
  - @atlaskit/util-data-test@10.0.25
  - @atlaskit/media-card@44.1.3
  - @atlaskit/media-core@24.5.2
  - @atlaskit/media-filmstrip@19.0.3
  - @atlaskit/smart-card@9.0.4
  - @atlaskit/profilecard@6.1.2
  - @atlaskit/docs@6.0.0

## 31.1.2

- [patch][0623610](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0623610):
  - Display media singles with video inside as inline video player

## 31.1.1

- [patch][232238c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/232238c):
  - ED-5866: Turn off lazy loading for images on mobile.

## 31.1.0

- [minor][a1b03d0](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a1b03d0):
  - ED-3890 Adds Indentation support on paragraphs and headings

## 31.0.7

- Updated dependencies [d13242d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d13242d):
  - @atlaskit/docs@5.2.3
  - @atlaskit/button@10.0.4
  - @atlaskit/code@8.2.1
  - @atlaskit/field-range@5.0.11
  - @atlaskit/icon@15.0.1
  - @atlaskit/editor-common@22.2.3
  - @atlaskit/mention@15.1.7
  - @atlaskit/status@0.2.8
  - @atlaskit/task-decision@11.0.7
  - @atlaskit/smart-card@9.0.2
  - @atlaskit/profilecard@6.1.1
  - @atlaskit/theme@7.0.0

## 31.0.6

- [patch][3061b52](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3061b52):
  - AK-5723 - adjust files in package.json to ensure correct publishing of dist/package.json

## 31.0.5

- [patch][4c0c2a0](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4c0c2a0):
  - Fix Cards throwing Error when client is not provided.

## 31.0.4

- Updated dependencies [df32968](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/df32968):
  - @atlaskit/editor-test-helpers@6.2.22
  - @atlaskit/smart-card@9.0.0

## 31.0.3

- Updated dependencies [ab9b69c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ab9b69c):
  - @atlaskit/smart-card@8.8.5
  - @atlaskit/docs@5.2.2
  - @atlaskit/button@10.0.1
  - @atlaskit/editor-common@22.0.2
  - @atlaskit/editor-test-helpers@6.2.21
  - @atlaskit/mention@15.1.3
  - @atlaskit/status@0.2.6
  - @atlaskit/task-decision@11.0.6
  - @atlaskit/media-card@44.0.2
  - @atlaskit/media-filmstrip@19.0.2
  - @atlaskit/media-test-helpers@18.3.1
  - @atlaskit/profilecard@6.0.3
  - @atlaskit/icon@15.0.0

## 31.0.2

- Updated dependencies [6998f11](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6998f11):
  - @atlaskit/docs@5.2.1
  - @atlaskit/icon@14.6.1
  - @atlaskit/theme@6.2.1
  - @atlaskit/analytics-listeners@4.1.1
  - @atlaskit/task-decision@11.0.5
  - @atlaskit/media-card@44.0.1
  - @atlaskit/media-core@24.5.1
  - @atlaskit/media-filmstrip@19.0.1
  - @atlaskit/smart-card@8.8.4
  - @atlaskit/profilecard@6.0.2
  - @atlaskit/field-range@5.0.9
  - @atlaskit/button@10.0.0

## 31.0.1

- [patch][1c42021](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1c42021):
  - ED-5775: fix columns collapsing in renderer

## 31.0.0

- Updated dependencies [7e8b4b9](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7e8b4b9):
  - @atlaskit/editor-common@22.0.0
  - @atlaskit/media-card@44.0.0
  - @atlaskit/media-filmstrip@19.0.0
  - @atlaskit/editor-json-transformer@4.0.22
  - @atlaskit/editor-test-helpers@6.2.19
  - @atlaskit/task-decision@11.0.4
  - @atlaskit/util-data-test@10.0.21
  - @atlaskit/media-test-helpers@18.3.0
  - @atlaskit/media-core@24.5.0

## 30.3.2

- [patch][030007e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/030007e):
  - ED-5776: fix number column when first column is resized

## 30.3.1

- [patch][f2cb9d9](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f2cb9d9):
  - ED-5785: fix number column when header row is enabled

## 30.3.0

- [minor][1e5cd32](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1e5cd32):
  - Make layouts stack on small screens

## 30.2.1

- Updated dependencies [9c0844d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9c0844d):
  - @atlaskit/editor-common@21.2.2
  - @atlaskit/profilecard@6.0.0

## 30.2.0

- [minor][14477fa](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/14477fa):
  - Adding text alignment to editor and renderer

## 30.1.1

- [patch][b19b7bb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b19b7bb):
  - ED-5721 Adds support for rendering optional content

  Renderer can now handle empty headings, actions & decisions

## 30.1.0

- [minor][b440439](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b440439):
  - Add breakout mark to editor, renderer and adf-utils

## 30.0.1

- [patch][26027dd](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/26027dd):
  - Upgrade react syntax highlighter to version that ships its own async loaded languages and
    supports SSR

## 30.0.0

- Updated dependencies [2c21466](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/2c21466):
  - @atlaskit/editor-common@21.0.0
  - @atlaskit/media-card@43.0.0
  - @atlaskit/media-filmstrip@18.0.0
  - @atlaskit/editor-json-transformer@4.0.21
  - @atlaskit/editor-test-helpers@6.2.16
  - @atlaskit/task-decision@11.0.2
  - @atlaskit/util-data-test@10.0.20
  - @atlaskit/media-test-helpers@18.2.12
  - @atlaskit/media-core@24.4.0

## 29.5.2

- [patch][f6c3f01](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f6c3f01):
  - ED-5586: Removes padding from editor and renderer for mobile.

## 29.5.1

- Updated dependencies [04c7192](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/04c7192):
  - @atlaskit/editor-common@20.3.7
  - @atlaskit/media-core@24.3.1
  - @atlaskit/media-filmstrip@17.0.2
  - @atlaskit/media-test-helpers@18.2.11
  - @atlaskit/media-card@42.0.0

## 29.5.0

- [minor][ed15858](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ed15858):
  - ED-5552: Adds shadow to overflow elements in the renderer.

## 29.4.0

- [minor][abef80b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/abef80b):
  - ED-5527: apply max-width: 100% and pass container size to Card as dimension

## 29.3.1

- Updated dependencies [a6dd6e3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a6dd6e3):
  - @atlaskit/editor-common@20.3.1
  - @atlaskit/profilecard@5.0.0

## 29.3.0

- [minor][d793999](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d793999):
  - ED-5583: Add support for more EventHandlers in the renderer
  * Added event handlers for `Link` mark, `BlockCard` node and `InlineCard` node.
  * Removed `applicationCard` event handlers as this node no longer exists in the renderer.

## 29.2.2

- [patch][f3d067d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f3d067d" d):
  - Fix font size for numbered column in tables with dynamic text sizing

## 29.2.1

- [patch][8636991](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8636991" d):
  - ED-5518: fix numbered column with merged rows

## 29.2.0

- [minor] Don't open external links in new window
  [2bb95c0](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/2bb95c0)

## 29.1.0

- This versions seems to have not published correctly, so we are republishing at 29.2.0

## 29.0.6

- [patch] Inline code should wrap
  [f1d9a54](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f1d9a54)

## 29.0.5

- [patch] Fix label for panels
  [621bf75](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/621bf75)

## 29.0.4

- [patch] ED-5513: render table that respects columns widths except on mobile
  [716bb9d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/716bb9d)

## 29.0.3

- [patch] Fix incorrect word-breaking for codeblocks in Safari. FM-1278
  [9fef2a7](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9fef2a7)

## 29.0.2

- [patch] Change breakpoints for dynamic text sizing
  [f660016](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f660016)

## 29.0.1

- [patch] ED-5523: fix rendering number column table with header column
  [f74c658](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f74c658)

## 29.0.0

- [major] Updated dependencies
  [b1ce691](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b1ce691)
  - @atlaskit/editor-common@20.0.0
  - @atlaskit/media-card@41.0.0
  - @atlaskit/media-filmstrip@17.0.0
  - @atlaskit/editor-json-transformer@4.0.18
  - @atlaskit/editor-test-helpers@6.2.7
  - @atlaskit/task-decision@11.0.1
  - @atlaskit/util-data-test@10.0.16
  - @atlaskit/media-core@24.3.0
  - @atlaskit/media-test-helpers@18.2.8

## 28.0.1

- [patch] Updated dependencies
  [8a1ccf2](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8a1ccf2)
  - @atlaskit/util-data-test@10.0.15
  - @atlaskit/task-decision@11.0.0

## 28.0.0

- [major] Remove support for ApplicationCard
  [6e510d8](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6e510d8)

## 27.2.2

- [patch] ED-5494: fix nested breakout nodes
  [1eaf1f1](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1eaf1f1)

## 27.2.1

- [patch] Fixes not rendering whitespace for empty paragraphs. ED-5500
  [b7e5935](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b7e5935)

## 27.2.0

- [minor] Replaces util-shared-styles with theme. ED-5351
  [55a4f00](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/55a4f00)

## 27.1.1

- [patch] Move render document export into seperate file
  [e976cd8](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e976cd8)

## 27.1.0

- [minor] Summary: Deprecate props, add support for new API. ED-5201
  [00e4bb3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/00e4bb3)

## 27.0.1

- [patch] Async load highlighter languages
  [9102fa2](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9102fa2)

## 27.0.0

- [major] Updated dependencies
  [2afa60d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/2afa60d)
  - @atlaskit/editor-common@19.0.0
  - @atlaskit/media-card@39.0.0
  - @atlaskit/media-filmstrip@16.0.0
  - @atlaskit/editor-json-transformer@4.0.17
  - @atlaskit/editor-test-helpers@6.2.6
  - @atlaskit/task-decision@10.0.2
  - @atlaskit/util-data-test@10.0.14
  - @atlaskit/media-test-helpers@18.2.5
  - @atlaskit/media-core@24.2.0

## 26.0.1

- [patch] Upgrade react-syntax-highlighter again and use async loaded prism
  [260d66a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/260d66a)

## 26.0.0

- [major] Updated dependencies
  [8b2c4d3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8b2c4d3)
- [major] Updated dependencies
  [3302d51](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3302d51)
  - @atlaskit/editor-common@18.0.0
  - @atlaskit/media-card@38.0.0
  - @atlaskit/media-filmstrip@15.0.0
  - @atlaskit/editor-json-transformer@4.0.16
  - @atlaskit/editor-test-helpers@6.2.5
  - @atlaskit/task-decision@10.0.1
  - @atlaskit/util-data-test@10.0.12
  - @atlaskit/media-core@24.1.0
  - @atlaskit/media-test-helpers@18.2.3

## 25.0.0

- [major] Upgrade task and decisions and editor to use @atlaskit/analytics-next. Remove usage of
  @atlaskit/analytics. [23c7eca](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/23c7eca)

## 24.3.2

- [patch] Upgraded react-syntax-highlighter to 8.0.2
  [7cc7000](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7cc7000)

## 24.3.1

- [patch] ED-5457: moving table css classnames to a const
  [2e1f627](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/2e1f627)

## 24.3.0

- [minor] ED-5246 support image resizing
  [111d02f](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/111d02f)

## 24.2.1

- [patch] Updated dependencies
  [65c6514](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/65c6514)
  - @atlaskit/docs@5.0.8
  - @atlaskit/editor-common@17.0.7
  - @atlaskit/mention@15.0.10
  - @atlaskit/status@0.2.1
  - @atlaskit/task-decision@9.0.1
  - @atlaskit/media-card@37.0.1
  - @atlaskit/media-filmstrip@14.0.3
  - @atlaskit/media-test-helpers@18.2.1
  - @atlaskit/profilecard@4.0.10
  - @atlaskit/icon@14.0.0

## 24.2.0

- [minor] ED-5203 Added support for truncating the renderer with a fade out
  [bf07ac4](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/bf07ac4)

## 24.1.2

- [patch] Added code splits to the node types of the Renderer
  [8dd6e52](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8dd6e52)

## 24.1.1

- [patch] Updated dependencies
  [dae7792](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/dae7792)
  - @atlaskit/editor-common@17.0.5
  - @atlaskit/media-core@24.0.2
  - @atlaskit/media-filmstrip@14.0.2
  - @atlaskit/smart-card@8.2.2
  - @atlaskit/media-card@37.0.0
  - @atlaskit/media-test-helpers@18.2.0

## 24.1.0

- [minor] FS-2963 When inserting a status, I can pick a colour from a predefined colour picker
  [a633d77](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a633d77)
- [patch] Updated dependencies
  [547b3d9](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/547b3d9)
  - @atlaskit/status@0.2.0

## 24.0.1

- [patch] Numbered column in table should be able to fit number > 100
  [7a43676](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7a43676)

## 24.0.0

- [major] Updated dependencies
  [927ae63](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/927ae63)
  - @atlaskit/editor-common@17.0.0
  - @atlaskit/util-data-test@10.0.10
  - @atlaskit/editor-test-helpers@6.1.2
  - @atlaskit/media-card@36.0.0
  - @atlaskit/media-filmstrip@14.0.0
  - @atlaskit/editor-json-transformer@4.0.12
  - @atlaskit/media-core@24.0.0
  - @atlaskit/media-test-helpers@18.0.0
  - @atlaskit/task-decision@9.0.0

## 23.0.1

- [patch] Updated dependencies
  [1be4bb8](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1be4bb8)
  - @atlaskit/editor-common@16.2.1
  - @atlaskit/media-core@23.2.1
  - @atlaskit/media-filmstrip@13.0.2
  - @atlaskit/media-card@35.0.0

## 23.0.0

- [major] Add dynamic text sizing support to renderer and editor
  [2a6410f](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/2a6410f)

## 22.2.0

- [minor] Add support for tables with numbered columns. ED-4709
  [cc19e25](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/cc19e25)

## 22.1.0

- [minor] FS-2961 Introduce status component and status node in editor
  [7fe2b0a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7fe2b0a)

## 22.0.0

- [major] Updated dependencies
  [6e1d642](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6e1d642)
  - @atlaskit/editor-common@16.0.0
  - @atlaskit/media-card@34.0.0
  - @atlaskit/media-filmstrip@13.0.0
  - @atlaskit/editor-json-transformer@4.0.11
  - @atlaskit/editor-test-helpers@6.0.9
  - @atlaskit/task-decision@8.1.9
  - @atlaskit/util-data-test@10.0.9
  - @atlaskit/media-core@23.2.0
  - @atlaskit/media-test-helpers@17.1.0

## 21.0.7

- [patch] Update TS to 3.0 [f68d367](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f68d367)
- [none] Updated dependencies
  [f68d367](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f68d367)
  - @atlaskit/media-test-helpers@17.0.2
  - @atlaskit/media-filmstrip@12.0.1
  - @atlaskit/media-core@23.1.1
  - @atlaskit/mention@15.0.9
  - @atlaskit/editor-json-transformer@4.0.10
  - @atlaskit/editor-common@15.0.7
  - @atlaskit/media-card@33.0.2
  - @atlaskit/editor-test-helpers@6.0.8

## 21.0.6

- [patch] MediaSingle image now has 100% max-width in table cells
  [9e5ae81](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9e5ae81)
- [patch] Updated dependencies
  [9e5ae81](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9e5ae81)
  - @atlaskit/editor-common@15.0.6

## 21.0.5

- [patch] move tests and add dev dependencies to help test
  [177a858](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/177a858)

## 21.0.4

- [patch] Unique heading IDs
  [d312d25](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d312d25)

## 21.0.3

- [patch] Fix issue where BreakoutProvider would not import correctly in Typescript
  [6b95448](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6b95448)

## 21.0.2

- [patch] ED-3919: Fix typography and other styles, align styles between editor and renderer
  [d0f9293](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d0f9293)

## 21.0.1

- [patch] Updated dependencies
  [da65dec](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/da65dec)
  - @atlaskit/editor-common@15.0.1

## 21.0.0

- [major] Updated dependencies
  [7545979](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7545979)
  - @atlaskit/editor-common@15.0.0
  - @atlaskit/media-card@33.0.0
  - @atlaskit/media-filmstrip@12.0.0
  - @atlaskit/editor-json-transformer@4.0.8
  - @atlaskit/editor-test-helpers@6.0.6
  - @atlaskit/task-decision@8.1.7
  - @atlaskit/util-data-test@10.0.8
  - @atlaskit/media-core@23.1.0

## 20.1.2

- [patch] Update Page Layout sizing to be more compact, fix quick-insert icon, fix issue with Popup
  not centering toolbar in certain situations
  [1effb83](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1effb83)

## 20.1.1

- [patch] Updated dependencies
  [911a570](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/911a570)
  - @atlaskit/media-test-helpers@17.0.0
  - @atlaskit/media-filmstrip@11.0.2
  - @atlaskit/media-core@23.0.2
  - @atlaskit/editor-json-transformer@4.0.7
  - @atlaskit/media-card@32.0.6
  - @atlaskit/editor-test-helpers@6.0.5

## 20.1.0

- [minor] Adds option to disable heading ids in renderer, and disable them by default in
  conversations [efcca1a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/efcca1a)

## 20.0.11

- [patch] Updated dependencies
  [b12f7e6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b12f7e6)
  - @atlaskit/smart-card@8.0.1
  - @atlaskit/task-decision@8.1.6
  - @atlaskit/util-data-test@10.0.7
  - @atlaskit/profilecard@4.0.8
  - @atlaskit/editor-common@14.0.11
  - @atlaskit/editor-test-helpers@6.0.3
  - @atlaskit/mention@15.0.6
  - @atlaskit/editor-json-transformer@4.0.6
  - @atlaskit/media-card@32.0.5
  - @atlaskit/media-filmstrip@11.0.1

## 20.0.10

- [patch] Updated dependencies
  [dd91bcf](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/dd91bcf)
  - @atlaskit/editor-common@14.0.10

## 20.0.9

- [patch] Updated dependencies
  [48b95b0](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/48b95b0)
  - @atlaskit/smart-card@8.0.0
  - @atlaskit/media-card@32.0.4
- [none] Updated dependencies
  [e9b1477](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e9b1477)
  - @atlaskit/media-card@32.0.4

## 20.0.8

- [patch] Renderer now only renders double height emojis when appearance is 'message'
  [fa78199](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/fa78199)
- [none] Updated dependencies
  [fa78199](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/fa78199)

## 20.0.7

- [patch] Updated dependencies
  [df22ad8](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/df22ad8)
  - @atlaskit/theme@6.0.0
  - @atlaskit/profilecard@4.0.7
  - @atlaskit/task-decision@8.1.5
  - @atlaskit/icon@13.2.5
  - @atlaskit/code@8.0.1
  - @atlaskit/docs@5.0.6

## 20.0.6

- [patch] Updated dependencies
  [f9c0cdb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f9c0cdb)
  - @atlaskit/code@8.0.0
  - @atlaskit/docs@5.0.5

## 20.0.5

- [patch] ED-5190: fixed mediaSingle styles in renderer
  [4f09dea](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4f09dea)
- [none] Updated dependencies
  [4f09dea](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4f09dea)
  - @atlaskit/editor-common@14.0.6

## 20.0.4

- [patch] ED-4824: added renderer support for smart cards
  [7cf0a78](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7cf0a78)
- [none] Updated dependencies
  [7cf0a78](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7cf0a78)
  - @atlaskit/smart-card@7.0.5
  - @atlaskit/editor-common@14.0.5

## 20.0.3

- [patch] ED-5218, extensions with default width should not be centre aligned.
  [d6bd53e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d6bd53e)
- [none] Updated dependencies
  [d6bd53e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d6bd53e)

## 20.0.2

- [patch] ED-5180: fix table columns collapse
  [2e0e5a1](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/2e0e5a1)
- [none] Updated dependencies
  [2e0e5a1](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/2e0e5a1)
  - @atlaskit/editor-json-transformer@4.0.5

## 20.0.1

- [patch] Fixes the examples in renderer
  [696acde](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/696acde)
- [none] Updated dependencies
  [696acde](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/696acde)

## 20.0.0

- [patch] ED-5170: fix table horizontal scroll in renderer
  [c8eb097](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c8eb097)

- [none] Updated dependencies
  [597e0bd](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/597e0bd)
  - @atlaskit/profilecard@4.0.3
  - @atlaskit/task-decision@8.1.3
  - @atlaskit/util-data-test@10.0.3
  - @atlaskit/editor-json-transformer@4.0.4
  - @atlaskit/editor-test-helpers@6.0.0
  - @atlaskit/editor-common@14.0.0
- [none] Updated dependencies
  [61df453](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/61df453)
  - @atlaskit/util-data-test@10.0.3
  - @atlaskit/profilecard@4.0.3
  - @atlaskit/editor-common@14.0.0
  - @atlaskit/editor-test-helpers@6.0.0
  - @atlaskit/task-decision@8.1.3
  - @atlaskit/editor-json-transformer@4.0.4
- [none] Updated dependencies
  [812a39c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/812a39c)
  - @atlaskit/profilecard@4.0.3
  - @atlaskit/task-decision@8.1.3
  - @atlaskit/util-data-test@10.0.3
  - @atlaskit/editor-json-transformer@4.0.4
  - @atlaskit/editor-test-helpers@6.0.0
  - @atlaskit/editor-common@14.0.0
- [none] Updated dependencies
  [c8eb097](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c8eb097)
  - @atlaskit/task-decision@8.1.3
  - @atlaskit/util-data-test@10.0.3
  - @atlaskit/profilecard@4.0.3
  - @atlaskit/editor-common@14.0.0
  - @atlaskit/editor-test-helpers@6.0.0
  - @atlaskit/editor-json-transformer@4.0.4
- [major] Updated dependencies
  [d02746f](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d02746f)
  - @atlaskit/media-test-helpers@16.0.0
  - @atlaskit/media-filmstrip@11.0.0
  - @atlaskit/media-core@23.0.0
  - @atlaskit/util-data-test@10.0.3
  - @atlaskit/profilecard@4.0.3
  - @atlaskit/task-decision@8.1.3
  - @atlaskit/editor-json-transformer@4.0.4
  - @atlaskit/editor-common@14.0.0
  - @atlaskit/media-card@32.0.0
  - @atlaskit/editor-test-helpers@6.0.0

## 19.2.8

- [patch] ED-5144, extensions breakout support for renderer.
  [071e7c2](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/071e7c2)
- [patch] Updated dependencies
  [071e7c2](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/071e7c2)

## 19.2.7

- [patch] Updated dependencies
  [59ccb09](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/59ccb09)
  - @atlaskit/media-card@31.3.0
  - @atlaskit/media-filmstrip@10.2.2
  - @atlaskit/editor-common@13.2.8

## 19.2.6

- [patch] Updated dependencies
  [acd86a1](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/acd86a1)
  - @atlaskit/media-card@31.2.1
  - @atlaskit/media-filmstrip@10.2.1
  - @atlaskit/task-decision@8.1.2
  - @atlaskit/util-data-test@10.0.2
  - @atlaskit/profilecard@4.0.2
  - @atlaskit/mention@15.0.2
  - @atlaskit/editor-json-transformer@4.0.3
  - @atlaskit/editor-common@13.2.7
  - @atlaskit/editor-test-helpers@5.1.2
  - @atlaskit/icon@13.2.2
  - @atlaskit/media-core@22.2.1
  - @atlaskit/media-test-helpers@15.2.1
  - @atlaskit/theme@5.1.2
  - @atlaskit/code@7.0.2
  - @atlaskit/docs@5.0.2
  - @atlaskit/size-detector@5.0.3

## 19.2.5

- [patch] Bump prosemirror-model to 1.6 in order to use toDebugString on Text node spec
  [fdd5c5d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/fdd5c5d)
- [none] Updated dependencies
  [fdd5c5d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/fdd5c5d)
  - @atlaskit/editor-common@13.2.6
  - @atlaskit/editor-test-helpers@5.1.1
  - @atlaskit/editor-json-transformer@4.0.2

## 19.2.4

- [patch] Updated dependencies
  [7fa84a2](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7fa84a2)
  - @atlaskit/media-filmstrip@10.2.0
  - @atlaskit/media-card@31.2.0

## 19.2.3

- [patch] ED-4995: added support for the rest of the page layout types in the renderer
  [9d9acfa](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9d9acfa)
- [none] Updated dependencies
  [9d9acfa](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9d9acfa)
  - @atlaskit/editor-common@13.2.4

## 19.2.2

- [patch] ED-5033, fixes for multiple date related issues.
  [c9911e0](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c9911e0)
- [patch] Updated dependencies
  [c9911e0](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c9911e0)
  - @atlaskit/editor-common@13.2.2

## 19.2.1

- [patch] Updated dependencies
  [fad25ec](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/fad25ec)
  - @atlaskit/media-test-helpers@15.2.0
  - @atlaskit/media-core@22.1.0
  - @atlaskit/editor-common@13.2.1
  - @atlaskit/media-card@31.1.0
  - @atlaskit/editor-test-helpers@5.0.3

## 19.2.0

- [patch] Updated dependencies
  [fa6f865](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/fa6f865)
  - @atlaskit/media-card@31.0.0
  - @atlaskit/media-filmstrip@10.1.0
  - @atlaskit/editor-common@13.2.0
  - @atlaskit/media-test-helpers@15.1.0
- [none] Updated dependencies
  [fdd03d8](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/fdd03d8)
  - @atlaskit/media-card@31.0.0
  - @atlaskit/media-filmstrip@10.1.0
  - @atlaskit/editor-common@13.2.0
  - @atlaskit/media-test-helpers@15.1.0
- [patch] Updated dependencies
  [49c8425](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/49c8425)
  - @atlaskit/media-card@31.0.0
  - @atlaskit/media-filmstrip@10.1.0
  - @atlaskit/editor-common@13.2.0
  - @atlaskit/media-test-helpers@15.1.0
- [minor] Updated dependencies
  [3476e01](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3476e01)
  - @atlaskit/media-card@31.0.0
  - @atlaskit/media-filmstrip@10.1.0
  - @atlaskit/editor-common@13.2.0

## 19.1.0

- [minor] Updated dependencies
  [f6bf6c8](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f6bf6c8)
  - @atlaskit/mention@15.0.0
  - @atlaskit/util-data-test@10.0.1
  - @atlaskit/editor-common@13.1.0

## 19.0.7

- [patch] ED-4199, Adding support for column layout in renderer.
  [51ccf5f](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/51ccf5f)
- [patch] Updated dependencies
  [51ccf5f](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/51ccf5f)
  - @atlaskit/editor-common@13.0.9

## 19.0.6

- [patch] ED-5123: fix getText util when passing ADNode
  [195e6e0](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/195e6e0)
- [none] Updated dependencies
  [195e6e0](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/195e6e0)

## 19.0.5

- [patch] Updated dependencies
  [b1e8a47](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b1e8a47)
  - @atlaskit/editor-common@13.0.7

## 19.0.4

- [patch] Fixing issue with image wrapper class name in renderer.
  [635c686](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/635c686)
- [none] Updated dependencies
  [635c686](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/635c686)

## 19.0.3

- [patch] New floating toolbar for Panel
  [4d528ab](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4d528ab)
- [none] Updated dependencies
  [4d528ab](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4d528ab)
  - @atlaskit/editor-common@13.0.5

## 19.0.2

- [patch] ED-5046, fixing image rendering in renderer.
  [1c70502](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1c70502)
- [none] Updated dependencies
  [1c70502](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1c70502)

## 19.0.1

- [patch] Updated dependencies
  [4342d93](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4342d93)
  - @atlaskit/editor-common@13.0.1

## 19.0.0

- [major] Updates to React ^16.4.0
  [7edb866](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7edb866)
- [major] Updated dependencies
  [563a7eb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/563a7eb)
  - @atlaskit/media-card@30.0.0
  - @atlaskit/media-filmstrip@10.0.0
  - @atlaskit/task-decision@8.0.0
  - @atlaskit/util-data-test@10.0.0
  - @atlaskit/profilecard@4.0.0
  - @atlaskit/editor-json-transformer@4.0.0
  - @atlaskit/editor-common@13.0.0
  - @atlaskit/editor-test-helpers@5.0.0
  - @atlaskit/mention@14.0.0
  - @atlaskit/media-core@22.0.0
  - @atlaskit/media-test-helpers@15.0.0
  - @atlaskit/theme@5.0.0
  - @atlaskit/code@7.0.0
  - @atlaskit/docs@5.0.0
  - @atlaskit/size-detector@5.0.0
  - @atlaskit/icon@13.0.0
- [major] Updated dependencies
  [7edb866](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7edb866)
  - @atlaskit/media-card@30.0.0
  - @atlaskit/media-filmstrip@10.0.0
  - @atlaskit/task-decision@8.0.0
  - @atlaskit/util-data-test@10.0.0
  - @atlaskit/profilecard@4.0.0
  - @atlaskit/mention@14.0.0
  - @atlaskit/editor-json-transformer@4.0.0
  - @atlaskit/editor-test-helpers@5.0.0
  - @atlaskit/editor-common@13.0.0
  - @atlaskit/media-test-helpers@15.0.0
  - @atlaskit/media-core@22.0.0
  - @atlaskit/theme@5.0.0
  - @atlaskit/code@7.0.0
  - @atlaskit/docs@5.0.0
  - @atlaskit/size-detector@5.0.0
  - @atlaskit/icon@13.0.0

## 18.2.18

- [none] Updated dependencies
  [5f6ec84](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/5f6ec84)
  - @atlaskit/editor-test-helpers@4.2.4
  - @atlaskit/task-decision@7.1.14
  - @atlaskit/editor-common@12.0.0
  - @atlaskit/editor-json-transformer@3.1.8
- [patch] Updated dependencies
  [5958588](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/5958588)
  - @atlaskit/editor-test-helpers@4.2.4
  - @atlaskit/task-decision@7.1.14
  - @atlaskit/editor-common@12.0.0
  - @atlaskit/editor-json-transformer@3.1.8

## 18.2.17

- [patch] Updated dependencies
  [c98857e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c98857e)
  - @atlaskit/mention@13.1.10
  - @atlaskit/util-data-test@9.1.19
  - @atlaskit/editor-test-helpers@4.2.3
  - @atlaskit/editor-common@11.4.6
- [patch] Updated dependencies
  [8a125a7](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8a125a7)
  - @atlaskit/mention@13.1.10
  - @atlaskit/util-data-test@9.1.19
  - @atlaskit/editor-test-helpers@4.2.3
  - @atlaskit/editor-common@11.4.6
- [patch] Updated dependencies
  [cacfb53](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/cacfb53)
  - @atlaskit/mention@13.1.10
  - @atlaskit/util-data-test@9.1.19
  - @atlaskit/editor-test-helpers@4.2.3
  - @atlaskit/editor-common@11.4.6

## 18.2.16

- [patch] Updated dependencies
  [6f51fdb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6f51fdb)
  - @atlaskit/editor-common@11.4.5

## 18.2.15

- [patch] ED-5037 don't render 0px column width if no size has been set
  [e1cb1c6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e1cb1c6)
- [none] Updated dependencies
  [e1cb1c6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e1cb1c6)

## 18.2.14

- [patch] add heading id [1f301cc](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1f301cc)

- [none] Updated dependencies
  [1f301cc](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1f301cc)
- [none] Updated dependencies
  [a973ac3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a973ac3)

## 18.2.13

- [patch] Updated dependencies
  [17b638b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/17b638b)
  - @atlaskit/editor-common@11.3.14

## 18.2.12

- [none] Updated dependencies
  [8c711bd](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8c711bd)
  - @atlaskit/editor-test-helpers@4.2.1
  - @atlaskit/editor-common@11.3.12
- [patch] Updated dependencies
  [42ee1ea](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/42ee1ea)
  - @atlaskit/media-test-helpers@14.0.6
  - @atlaskit/media-filmstrip@9.0.7
  - @atlaskit/media-core@21.0.0
  - @atlaskit/editor-common@11.3.12
  - @atlaskit/media-card@29.1.8
  - @atlaskit/editor-test-helpers@4.2.1

## 18.2.11

- [patch] Add missing dependencies to packages to get the website to build
  [99446e3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/99446e3)

- [none] Updated dependencies
  [99446e3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/99446e3)
  - @atlaskit/media-filmstrip@9.0.6
  - @atlaskit/profilecard@3.13.1
  - @atlaskit/docs@4.2.2
- [none] Updated dependencies
  [9bac948](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9bac948)
  - @atlaskit/media-filmstrip@9.0.6
  - @atlaskit/docs@4.2.2

## 18.2.10

- [patch] Updated dependencies
  [d7dca64](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d7dca64)
  - @atlaskit/mention@13.1.4
  - @atlaskit/util-data-test@9.1.16
  - @atlaskit/editor-common@11.3.10

## 18.2.9

- [patch] Updated dependencies
  [8d5053e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8d5053e)
  - @atlaskit/util-data-test@9.1.15
  - @atlaskit/task-decision@7.1.8
  - @atlaskit/mention@13.1.3
  - @atlaskit/editor-json-transformer@3.1.5
  - @atlaskit/editor-common@11.3.8
  - @atlaskit/editor-test-helpers@4.1.9

## 18.2.8

- [patch] Updated dependencies
  [eee2d45](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/eee2d45)
  - @atlaskit/code@6.0.0
  - @atlaskit/docs@4.2.1

## 18.2.7

- [patch] Updated dependencies
  [0cf2f52](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0cf2f52)
  - @atlaskit/util-data-test@9.1.14
  - @atlaskit/task-decision@7.1.7
  - @atlaskit/mention@13.1.2
  - @atlaskit/editor-json-transformer@3.1.4
  - @atlaskit/editor-test-helpers@4.1.8
  - @atlaskit/editor-common@11.3.7

## 18.2.6

- [patch] Updated dependencies
  [c57e9c1](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c57e9c1)
  - @atlaskit/media-test-helpers@14.0.4
  - @atlaskit/media-filmstrip@9.0.5
  - @atlaskit/media-card@29.1.5
  - @atlaskit/editor-common@11.3.5
  - @atlaskit/editor-test-helpers@4.1.7
  - @atlaskit/media-core@20.0.0

## 18.2.5

- [patch] Remove pinned prosemirror-model@1.4.0 and move back to caret ranges for
  prosemirror-model@^1.5.0 [4faccc0](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4faccc0)
- [patch] Updated dependencies
  [4faccc0](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4faccc0)
  - @atlaskit/task-decision@7.1.2
  - @atlaskit/editor-common@11.3.0
  - @atlaskit/editor-test-helpers@4.1.5
  - @atlaskit/editor-json-transformer@3.1.3

## 18.2.4

- [patch] ED-4741, adding support for date node in renderer.
  [2460f47](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/2460f47)
- [none] Updated dependencies
  [2460f47](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/2460f47)
  - @atlaskit/editor-common@11.2.9

## 18.2.3

- [patch] Updated dependencies
  [74a0d46](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/74a0d46)
  - @atlaskit/media-card@29.1.3
  - @atlaskit/media-filmstrip@9.0.4
  - @atlaskit/editor-common@11.2.8
- [patch] Updated dependencies
  [6c6f078](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6c6f078)
  - @atlaskit/media-card@29.1.3
  - @atlaskit/media-filmstrip@9.0.4
  - @atlaskit/editor-common@11.2.8
- [patch] Updated dependencies
  [5bb26b4](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/5bb26b4)
  - @atlaskit/media-card@29.1.3
  - @atlaskit/media-filmstrip@9.0.4
  - @atlaskit/editor-common@11.2.8

## 18.2.2

- [patch] Adds in proper task and decision support for text representation
  [e59b749](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e59b749)
- [none] Updated dependencies
  [e59b749](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e59b749)

## 18.2.1

- [patch] Add Table breakout mode in renderer
  [0d3b375](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0d3b375)
- [none] Updated dependencies
  [0d3b375](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0d3b375)
  - @atlaskit/editor-common@11.2.5

## 18.2.0

- [minor] Refactor text serializer a bit and adds in table support
  [7393dc3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7393dc3)
- [none] Updated dependencies
  [7393dc3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7393dc3)

## 18.1.2

- [patch] Clean Changelogs - remove duplicates and empty entries
  [e7756cd](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e7756cd)
- [none] Updated dependencies
  [e7756cd](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e7756cd)
  - @atlaskit/media-card@29.1.2
  - @atlaskit/util-data-test@9.1.13
  - @atlaskit/task-decision@7.1.1
  - @atlaskit/mention@13.1.1
  - @atlaskit/editor-json-transformer@3.1.2
  - @atlaskit/media-filmstrip@9.0.3
  - @atlaskit/editor-test-helpers@4.1.2
  - @atlaskit/editor-common@11.2.1
  - @atlaskit/media-test-helpers@14.0.3
  - @atlaskit/media-core@19.1.3
  - @atlaskit/theme@4.0.4
  - @atlaskit/code@5.0.4
  - @atlaskit/size-detector@4.1.2
  - @atlaskit/icon@12.1.2

## 18.1.1

- [patch] Update changelogs to remove duplicate
  [cc58e17](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/cc58e17)
- [none] Updated dependencies
  [cc58e17](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/cc58e17)
  - @atlaskit/media-card@29.1.1
  - @atlaskit/util-data-test@9.1.12
  - @atlaskit/editor-json-transformer@3.1.1
  - @atlaskit/media-filmstrip@9.0.2
  - @atlaskit/editor-test-helpers@4.1.1
  - @atlaskit/editor-common@11.1.2
  - @atlaskit/media-test-helpers@14.0.2
  - @atlaskit/media-core@19.1.2
  - @atlaskit/theme@4.0.3
  - @atlaskit/icon@12.1.1
  - @atlaskit/code@5.0.3
  - @atlaskit/docs@4.1.1
  - @atlaskit/size-detector@4.1.1

## 18.1.0

- [none] Updated dependencies
  [7217164](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7217164)
  - @atlaskit/editor-test-helpers@4.1.0
  - @atlaskit/task-decision@7.1.0
  - @atlaskit/util-data-test@9.1.11
  - @atlaskit/mention@13.1.0
  - @atlaskit/editor-common@11.1.0
  - @atlaskit/editor-json-transformer@3.1.0

## 18.0.4

- [patch] Updated dependencies
  [2de7ce7](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/2de7ce7)
  - @atlaskit/media-card@29.0.3
  - @atlaskit/editor-common@11.0.7
- [patch] Updated dependencies
  [97efb49](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/97efb49)
  - @atlaskit/media-card@29.0.3
  - @atlaskit/editor-common@11.0.7
- [patch] Updated dependencies
  [f86d117](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f86d117)
  - @atlaskit/media-card@29.0.3
  - @atlaskit/editor-common@11.0.7

## 18.0.3

- [patch] Update and lock prosemirror-model version to 1.4.0
  [febf753](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/febf753)
- [none] Updated dependencies
  [febf753](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/febf753)
  - @atlaskit/editor-common@11.0.6
  - @atlaskit/editor-test-helpers@4.0.7
  - @atlaskit/editor-json-transformer@3.0.11

## 18.0.2

- [patch] Updated dependencies
  [823caef](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/823caef)
  - @atlaskit/media-card@29.0.2
  - @atlaskit/editor-common@11.0.3

## 18.0.1

- [patch] Updated dependencies
  [732d2f5](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/732d2f5)
  - @atlaskit/media-card@29.0.1
  - @atlaskit/editor-common@11.0.2

## 18.0.0

- [major] makes styled-components a peer dependency and upgrades version range from 1.4.6 - 3 to
  ^3.2.6 [1e80619](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1e80619)
- [patch] Updated dependencies
  [1e80619](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1e80619)
  - @atlaskit/media-card@29.0.0
  - @atlaskit/util-data-test@9.1.10
  - @atlaskit/task-decision@7.0.0
  - @atlaskit/mention@13.0.0
  - @atlaskit/editor-json-transformer@3.0.9
  - @atlaskit/media-filmstrip@9.0.0
  - @atlaskit/editor-test-helpers@4.0.3
  - @atlaskit/editor-common@11.0.0
  - @atlaskit/media-test-helpers@14.0.0
  - @atlaskit/media-core@19.0.0
  - @atlaskit/icon@12.0.0
  - @atlaskit/theme@4.0.0
  - @atlaskit/code@5.0.0
  - @atlaskit/docs@4.0.0
  - @atlaskit/size-detector@4.0.0

## 17.0.9

- [patch] Updated dependencies
  [1c87e5a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1c87e5a)
  - @atlaskit/media-card@28.0.6
  - @atlaskit/util-data-test@9.1.9
  - @atlaskit/task-decision@6.0.9
  - @atlaskit/mention@12.0.3
  - @atlaskit/editor-json-transformer@3.0.8
  - @atlaskit/media-filmstrip@8.0.9
  - @atlaskit/editor-test-helpers@4.0.2
  - @atlaskit/editor-common@10.1.9

## 17.0.8

- [patch] Updated dependencies
  [35d547f](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/35d547f)
  - @atlaskit/media-card@28.0.5
  - @atlaskit/editor-common@10.1.4

## 17.0.7

- [patch] Fix mediaSingle [179332e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/179332e)
- [none] Updated dependencies
  [179332e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/179332e)

## 17.0.6

- [patch] Updated dependencies
  [41eb1c1](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/41eb1c1)
  - @atlaskit/editor-common@10.1.3

## 17.0.5

- [patch] ED-4447 Fix image breakout rendering
  [b73e05d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b73e05d)
- [none] Updated dependencies
  [b73e05d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b73e05d)
  - @atlaskit/editor-common@10.1.2

## 17.0.4

- [patch] Updated dependencies
  [639ae5e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/639ae5e)
  - @atlaskit/mention@12.0.2
  - @atlaskit/util-data-test@9.1.7
  - @atlaskit/editor-common@10.1.1

## 17.0.3

- [patch] Updated dependencies
  [0edc6c8](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0edc6c8)

## 17.0.2

- [patch] Updated dependencies
  [758b342](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/758b342)
  - @atlaskit/task-decision@6.0.7

## 17.0.1

- [none] Updated dependencies
  [ba702bc](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ba702bc)
  - @atlaskit/mention@12.0.0
  - @atlaskit/util-data-test@9.1.6
  - @atlaskit/editor-common@10.0.3

## 17.0.0

- [patch] ED-4570, application card without icon should render properly.
  [714ab32](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/714ab32)
- [none] Updated dependencies
  [febc44d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/febc44d)
  - @atlaskit/editor-test-helpers@4.0.0
  - @atlaskit/task-decision@6.0.6
  - @atlaskit/util-data-test@9.1.4
  - @atlaskit/editor-common@10.0.0
  - @atlaskit/editor-json-transformer@3.0.7

## 16.3.0

- [minor] Adds support for adfStage
  [4b303ce](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4b303ce)
- [none] Updated dependencies
  [4b303ce](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4b303ce)

## 16.2.6

- [none] Updated dependencies
  [8fd4dd1](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8fd4dd1)
  - @atlaskit/editor-test-helpers@3.1.8
  - @atlaskit/task-decision@6.0.5
  - @atlaskit/util-data-test@9.1.3
  - @atlaskit/mention@11.1.4
  - @atlaskit/editor-json-transformer@3.0.6
  - @atlaskit/editor-common@9.3.9

## 16.2.5

- [patch] Renamed smart card components and exposed inline smart card views
  [1094bb6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1094bb6)
- [patch] Updated dependencies
  [1094bb6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1094bb6)
  - @atlaskit/media-card@27.1.3

## 16.2.4

- [patch] Adding nested ul support
  [ce87690](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ce87690)
- [none] Updated dependencies
  [ce87690](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ce87690)

## 16.2.3

- [patch] Disable overlay for mediaSingle
  [147bc84](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/147bc84)
- [none] Updated dependencies
  [147bc84](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/147bc84)
  - @atlaskit/editor-common@9.3.6

## 16.2.2

- [patch] ED-4120 support placeholder text in renderer
  [616a6a5](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/616a6a5)
- [patch] Updated dependencies
  [616a6a5](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/616a6a5)
  - @atlaskit/editor-common@9.3.5

## 16.2.1

- [patch] Updated dependencies
  [3ef21cd](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3ef21cd)
  - @atlaskit/editor-common@9.3.4

## 16.2.0

- [minor] Set line-height based on appearance
  [b21cd55](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b21cd55)
- [none] Updated dependencies
  [b21cd55](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b21cd55)

## 16.1.3

- [patch] Add a blank space between mention and text in text renderer
  [940ecc7](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/940ecc7)

## 16.1.0

- [minor] Adding support for external images
  [9935105](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9935105)

## 16.0.8

- [patch] ED-4568, adding support for panel types success and error in renderer.
  [1aef8d2](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1aef8d2)

## 16.0.5

- [patch] Fix rendering of multiple text nodes in inline code
  [9ee5612](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9ee5612)

## 16.0.4

- [patch] CFE-1078: Add the type of extension to the call to extension handler
  [4db252c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4db252c)

## 16.0.2

- [patch] Use node type as fallback behavior for unsupported node
  [090d962](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/090d962)

## 16.0.1

- [patch] Always wrap text [bcd3361](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/bcd3361)

## 15.0.1

- [patch] Added missing dependencies and added lint rule to catch them all
  [0672503](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0672503)

## 15.0.0

- [major] Bump to React 16.3.
  [4251858](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4251858)

## 14.0.0

- [major] Generic Text Serializer
  [1549347](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1549347)

## 13.3.3

- [patch] support table colwidth in renderer, fix other table properties in email renderer
  [f78bef4](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f78bef4)

## 13.2.0

- [minor] stop creating mediaContext in MediaCard component
  [ad8c3c0](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ad8c3c0)

## 13.0.16

- [patch] Move types/interfaces for ExtensionHandlers to editor-common
  [3d26cab](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3d26cab)

## 13.0.14

- [patch] Prevent CodeBlocks from overflowing their container
  [50cc975](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/50cc975)

## 13.0.13

- [patch] Upgrading ProseMirror Libs
  [35d14d5](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/35d14d5)

## 13.0.11

- [patch] Adds styling for unknown blocks
  [5cdc63c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/5cdc63c)

## 13.0.10

- [patch] Add "sideEffects: false" to AKM2 packages to allow consumer's to tree-shake
  [c3b018a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c3b018a)

## 13.0.9

- [patch] Change Media Group resize mode to full-fit from crop
  [05575db](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/05575db)

## 13.0.6

- [patch] Add analytics events for click and show actions of media-card
  [031d5da](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/031d5da)

## 13.0.2

- [patch] Adds margin-top to ApplicationCard, MediaGroup and CodeBlock in renderer content
  [f2ae5ca](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f2ae5ca)

## 12.2.0

- [minor] E-mail renderer [722657b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/722657b)

## 12.1.0

- [minor] Fixes Media Cards in renderer
  [064bfb5](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/064bfb5)

## 12.0.0

- [major] Use media-core as peerDependency
  [c644812](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c644812)

## 11.5.11

- [patch] Add key as an optional parameter to applicationCard actions
  [28be081](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/28be081)

## 11.5.6

- [patch] Fix missing styled-components dependency
  [64d89c8](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/64d89c8)

## 11.5.5

- [patch] Remove margin from first headings
  [c8c342d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c8c342d)

## 11.5.4

- [patch] add span and background attribs for table nodes in renderer
  [8af61df](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8af61df)

## 11.5.1

- [patch] FS-1461 fixed rendererContext handling in TaskItem
  [6023540](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6023540)

## 11.5.0

- [minor] FS-1461 objectAri and containerAri are optional in RendererContext
  [1b20296](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1b20296)

## 11.4.5

- [patch] updated the repository url to https://bitbucket.org/atlassian/atlaskit-mk-2
  [1e57e5a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1e57e5a)

## 11.4.3

- [patch] added a prop to enable the new applicationCard designs
  [3057eb2](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3057eb2)

## 11.4.1

- [patch] bump editor-common to 6.1.2
  [bb7802e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/bb7802e)

## 11.4.0

- [minor] Support mediaSingle
  [400ff24](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/400ff24)

## 11.3.10

- [patch] bump mention to 9.1.1 to fix mention autocomplete bug
  [c7708c6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c7708c6)

## 11.3.7

- [patch] move MediaItem to renderer, bump icons
  [5e71725](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/5e71725)

## 11.3.6

- [patch] Bump editor versions
  [afa6885](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/afa6885)

## 11.3.0

- [minor] Add React 16 support.
  [12ea6e4](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/12ea6e4)

## 11.0.0

- [major] We now use ProseMirror Schema to validate document
  [d059d6a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d059d6a)

## 10.1.5

- [patch] FS-1581 decreased big emoji size
  [fe39b29](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/fe39b29)

## 10.1.3

- [patch] Fixed stand alone file and link card rendering
  [9b467a6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9b467a6)

## 10.1.0

- [minor] Add ADF-Encoder utility to simplify using a transformer with the renderer
  [5b1ea37](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/5b1ea37)

## 10.0.5

- [patch] Only bodiedExtension has content
  [6d4caae](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6d4caae)

## 10.0.3

- [patch] Bumped task decision version
  [1180bbe](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1180bbe)

## 10.0.0

- [major] Addes in extension node and modify ReactSerializer class construtor to accept an object.
  [e408698](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e408698)
- [major] Addes in extension node
  [e52d336](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e52d336)

## 9.0.0

- [major] Update signature onClick event on filmstrip (renderer)
  [30bdfcc](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/30bdfcc)

## 8.12.0

- [patch] Fix dependencies [9f9de42](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9f9de42)

## 8.11.0

- [minor] Move validators from renderer to editor-common
  [3e2fd00](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3e2fd00)

## 8.10.13

- [patch] Use styled-component for link mark to avoid cascading styles to affect media.
  [0c9475b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0c9475b)

## 8.10.10

- [patch] bump icon dependency
  [da14956](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/da14956)

## 8.10.4

- [patch] Fixed stand alone file and link card rendering
  [9b467a6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9b467a6)

## 8.10.2

- [patch] Upgrade mention to ^8.1.0 in editor and renderer [48b5af4](48b5af4)

## 8.10.0

- [minor] Adding 'image' node for bitbucket consumption; this is unstable and should not be used
  [590ce41](590ce41)

## 8.8.1

- [patch] Use correct dependencies [7b178b1](7b178b1)
- [patch] Adding responsive behavior to the editor. [e0d9867](e0d9867)

## 8.8.0

- [minor] Added big emoji rendering logic to renderer [f85c47a](f85c47a)

## 8.7.1

- [patch] Removing the attrs.language !== undefined validation check for codeBlock nodes
  [1c20b73](1c20b73)

## 8.7.0

- [minor] Upgrade Media Editor packages [193c8a0](193c8a0)
