# @atlaskit/editor-plugin-media

## 45.0.0

### Major Changes

- [`1262ea37b906c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1262ea37b906c) -
  Remove the abandoned image-editing feature and the `platform_editor_add_image_editing` experiment,
  keeping its disabled behavior permanently.

  The media-editing plugin and facade entry points, `allowImageEditing` options, and dedicated
  image-editing messages are removed. Consumers must remove media-editing plugin
  registrations/imports and stop passing `allowImageEditing`. Image editing is no longer available
  from the media toolbar.

### Patch Changes

- [`62d13c9781ce8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/62d13c9781ce8) -
  Remove exports that nothing imports from internal modules, and delete the declarations that are
  left with no use. No public entry point, package export or runtime behaviour changes.
- Updated dependencies

## 44.0.2

### Patch Changes

- Updated dependencies

## 44.0.1

### Patch Changes

- Updated dependencies

## 44.0.0

### Patch Changes

- Updated dependencies

## 43.0.2

### Patch Changes

- [`e18ebf04b0619`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e18ebf04b0619) -
  Clean up experiment platform_editor_improve_inp_batch_3, keeping the shipped treatment behaviour
- Updated dependencies

## 43.0.1

### Patch Changes

- Updated dependencies

## 43.0.0

### Patch Changes

- Updated dependencies

## 42.0.4

### Patch Changes

- Updated dependencies

## 42.0.3

### Patch Changes

- [`92b089fcab4f7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/92b089fcab4f7) -
  Cleanup feature gate `cc-maui-toolbar-separators-update-jira`. The updated media and native embed
  floating toolbar separators are now permanent.
- Updated dependencies

## 42.0.2

### Patch Changes

- [`19bf47418bd25`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/19bf47418bd25) -
  Clean up experiment `platform_editor_toolbar_submenu_open_click`. Toolbar submenus (table cell
  background color, media border color/size) now always open on click or ArrowRight instead of
  hover.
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

## 42.0.1

### Patch Changes

- [`4574ee7e88483`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4574ee7e88483) -
  Enable noUncheckedIndexedAccess in 72 Editor workspaces.
- Updated dependencies

## 42.0.0

### Patch Changes

- [`87ff2fa507bed`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/87ff2fa507bed) -
  Clean up experiment `platform_editor_media_internal_drag_move_exp`
- Updated dependencies

## 41.2.2

### Patch Changes

- Updated dependencies

## 41.2.1

### Patch Changes

- [`53b182d344e6a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/53b182d344e6a) -
  [ux] Use the top layer for Editor panel and extension colour pickers and media and native embed
  border pickers behind `platform-dst-top-layer`.
- Updated dependencies

## 41.2.0

### Minor Changes

- [`b0970cb34e5e8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b0970cb34e5e8) -
  Updated dropdown menus to use the ADS dropdown menu behind `platform-dst-new-menu`. Use the danger
  appearance for "Delete" items in the Code block, Layout, Native embed, Panel, Divider, Synced
  block, and composable table View more menus behind `platform-dst-new-menu`.

  Use radio menu items for image border color swatches in the ADS dropdown menu, open border
  submenus with Right Arrow, and restore focus to the trigger after selecting a border option.

  Use smaller icons and ADS shortcut hints in the embed card alignment menu behind
  `platform-dst-new-menu`.

### Patch Changes

- Updated dependencies

## 41.1.1

### Patch Changes

- [`c8161b22ebe12`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c8161b22ebe12) -
  Clean up the `platform_editor_improve_inp_batch_2` experiment, keeping the shipped INP
  improvements permanently enabled.
- Updated dependencies

## 41.1.0

### Minor Changes

- [`b07db9c814e1b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b07db9c814e1b) -
  Remove the platform_editor_media_drop_position experiment. Files dropped into the editor always
  insert at the pointer position, replace a directly hovered image, and show the pointer drop
  indicator.

## 41.0.3

### Patch Changes

- Updated dependencies

## 41.0.2

### Patch Changes

- [`a3219a828da48`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a3219a828da48) -
  Clean up experiment `platform_editor_inline_media_replacement`. The media replace option in the
  floating toolbar is now always available for media single nodes when uploads are allowed.
- Updated dependencies

## 41.0.1

### Patch Changes

- Updated dependencies

## 41.0.0

### Major Changes

- [`9f297aae3fb26`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9f297aae3fb26) -
  Remove the abandoned `platform_editor_ssr_toolbar_optimistic` experiment and keep the control
  behaviour.

  Breaking: the experiment-only `disableOptimisticToolbar` option is removed from
  `InsertBlockPluginOptions`, `MediaPluginOptions` and `MentionsPluginOptions`, and the
  `uploadStatus` (media) and `mentionProviderStatus` (mentions) plugin state fields are removed.
  They only affected the removed experiment. To migrate, stop passing `disableOptimisticToolbar` and
  read `allowsUploads` or `mentionProvider` instead of the status fields.

### Patch Changes

- Updated dependencies

## 40.1.2

### Patch Changes

- Updated dependencies

## 40.1.1

### Patch Changes

- Updated dependencies

## 40.1.0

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

## 40.0.0

### Patch Changes

- Updated dependencies

## 39.0.4

### Patch Changes

- Updated dependencies

## 39.0.3

### Patch Changes

- Updated dependencies

## 39.0.2

### Patch Changes

- [`4c014360fcb04`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4c014360fcb04) -
  Clean up the reduced editor and renderer gutter changes of
  `platform_editor_preview_panel_responsiveness` as enabled. Containers up to 600px wide now always
  use the 24px gutter, and widths that depend on the gutter always match it.
- Updated dependencies

## 39.0.1

### Patch Changes

- Updated dependencies

## 39.0.0

### Patch Changes

- Updated dependencies

## 38.0.5

### Patch Changes

- Updated dependencies

## 38.0.4

### Patch Changes

- Updated dependencies

## 38.0.3

### Patch Changes

- [`22d77407a9345`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/22d77407a9345) -
  Clean up the ccaig_clear-remix-alt-on-replace experiment. Replacing a Rovo Remix image now always
  clears its generated alt text.
- Updated dependencies

## 38.0.2

### Patch Changes

- Updated dependencies

## 38.0.1

### Patch Changes

- Updated dependencies

## 38.0.0

### Minor Changes

- [`3d7144cd6206e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3d7144cd6206e) -
  Clean up the `cc_editor_limited_mode_perf_improvements` experiment, which shipped the control
  variant. Tables, expands and media singles no longer apply `content-visibility: auto` when limited
  mode is enabled.

  Breaking change in `@atlaskit/editor-common`: the
  `@atlaskit/editor-common/utils/content-visibility` entry point is removed, along with
  `applyContentVisibility`, `getContentVisibilityStyle`, `formatIntrinsicSize`,
  `estimateTableIntrinsicHeight`, `estimateExpandIntrinsicHeight`,
  `estimateMediaSingleIntrinsicSize` and the `IntrinsicSize` type. They only had an effect while the
  experiment was on. If you import any of them, copy the implementation into your package.

  `@atlaskit/editor-plugin-expand` and `@atlaskit/editor-plugin-media` no longer depend on
  `@atlaskit/editor-plugin-limited-mode`, and `LimitedModePlugin` is removed from their optional
  plugin dependencies.

### Patch Changes

- Updated dependencies

## 37.0.5

### Patch Changes

- Updated dependencies

## 37.0.4

### Patch Changes

- Updated dependencies

## 37.0.3

### Patch Changes

- Updated dependencies

## 37.0.2

### Patch Changes

- [`f5affe005d912`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f5affe005d912) -
  Remove redundant Emotion JSX helpers in files that use React for JSX.
- Updated dependencies

## 37.0.1

### Patch Changes

- Updated dependencies

## 37.0.0

### Patch Changes

- Updated dependencies

## 36.0.15

### Patch Changes

- Updated dependencies

## 36.0.14

### Patch Changes

- Updated dependencies

## 36.0.13

### Patch Changes

- [`b26a1abaea142`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b26a1abaea142) -
  [ux] Clean up experiment `platform_editor_remove_left_resize_handle`: the left resize handle is
  now permanently removed from breakout nodes, embeds and media (except layouts where it is the only
  handle).

## 36.0.12

### Patch Changes

- Updated dependencies

## 36.0.11

### Patch Changes

- [`7a977f6dc6fd5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7a977f6dc6fd5) -
  Clean up platform_editor_media_hydration_skip_history feature gate
- Updated dependencies

## 36.0.10

### Patch Changes

- Updated dependencies

## 36.0.9

### Patch Changes

- Updated dependencies

## 36.0.8

### Patch Changes

- Updated dependencies

## 36.0.7

### Patch Changes

- Updated dependencies

## 36.0.6

### Patch Changes

- Updated dependencies

## 36.0.5

### Patch Changes

- Updated dependencies

## 36.0.4

### Patch Changes

- Updated dependencies

## 36.0.3

### Patch Changes

- Updated dependencies

## 36.0.2

### Patch Changes

- Updated dependencies

## 36.0.1

### Patch Changes

- Updated dependencies

## 36.0.0

### Patch Changes

- Updated dependencies

## 35.1.4

### Patch Changes

- Updated dependencies

## 35.1.3

### Patch Changes

- [`a3267dd2fabc6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a3267dd2fabc6) -
  Keep the updated media border dropdown styles.
- Updated dependencies

## 35.1.2

### Patch Changes

- [`74ec70fcebc93`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/74ec70fcebc93) -
  Clean up the `platform_editor_reduce_forced_layout` experiment, keeping the Test behaviour.
- Updated dependencies

## 35.1.1

### Patch Changes

- Updated dependencies

## 35.1.0

### Minor Changes

- [`f08d809fe8723`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f08d809fe8723) -
  Dragging an image inside the editor now moves it once instead of sometimes leaving a copy behind,
  works without selecting the image first, shows the media drop indicator where it will land, and
  uses a small, height-capped drag preview that trails the pointer (behind the
  platform_editor_media_internal_drag_move_exp experiment)

### Patch Changes

- Updated dependencies

## 35.0.5

### Patch Changes

- [`843d247bdf065`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/843d247bdf065) -
  Behind `platform-dst-top-layer`, the alt text keymap takes Escape only to close an open alt text
  menu, so a modal around the editor closes on it.

## 35.0.4

### Patch Changes

- [`ed6d235096cd3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ed6d235096cd3) -
  [ux] `@atlaskit/editor-plugin-media` passes `useInsetViewer` from its `mediaViewerExtensions`
  option to the editor's media card, so videos in the editor get the inset Media Viewer's footer in
  fullscreen.
- Updated dependencies

## 35.0.3

### Patch Changes

- Updated dependencies

## 35.0.2

### Patch Changes

- Updated dependencies

## 35.0.1

### Patch Changes

- Updated dependencies

## 35.0.0

### Patch Changes

- [`cabf3c7e59b8d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cabf3c7e59b8d) -
  Remove internal uses of the always-true `areToolbarFlagsEnabled` helper and delete legacy toolbar
  code that only rendered when it returned false (`ScrollButtons`, `LinkToolbarAppearance`,
  `HyperlinkToolbarAppearance` and the media `LayoutGroup`).
- Updated dependencies

## 34.0.0

### Patch Changes

- [`f039487b0e531`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f039487b0e531) -
  Remove internal code that the `platform_editor_controls` experiment cleanup left unused: unused
  component props, an unused view mode subscription in media groups, unused placeholder messages,
  and the internal bracket placeholder text.
- [`b2444e74978c4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b2444e74978c4) -
  Make the shipped editor memory-leak reductions permanent and remove the experiment checks.
- Updated dependencies

## 33.1.0

### Minor Changes

- [`c13b574ab38d2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c13b574ab38d2) -
  Declare the workspace dependencies used by package source and emitted types so isolated
  installations can resolve them.

### Patch Changes

- [`84f221954c9fb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/84f221954c9fb) -
  Remove the `control` branches of experiment `platform_editor_controls`; the editor controls
  (`variant1`) experience is now permanent.
- [`5b44df5f1aa56`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5b44df5f1aa56) -
  Report a `failedToInsert` analytics event (and capture the exception) when the media insertion
  type cannot be determined, including whether the `mediaInline` flag is on while the schema has no
  `mediaInline` node. The error is rethrown, so behaviour is unchanged.
- Updated dependencies

## 33.0.0

### Patch Changes

- Updated dependencies

## 32.4.2

### Patch Changes

- Updated dependencies

## 32.4.1

### Patch Changes

- [`1d1b39fac5db6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1d1b39fac5db6) -
  With the `cc_comments_media_viewer_sidebar` experiment and `cc_comments_inset_media_viewer`
  feature gate on, clicking an image that is already selected opens the Media Viewer, and the first
  click on an annotated image only selects it instead of also opening its comment. The caption
  placeholder for an image then says "Add a caption - click again to preview".

  `@atlaskit/editor-common` adds the `captionMessages.placeholderWithClickAgainPrompt` message.

- Updated dependencies

## 32.4.0

### Minor Changes

- [`8bcfd4cbc0135`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8bcfd4cbc0135) -
  Scope generated media and native embed entrance animations to the final Rovo create insertion
  using existing media and extension plugin state behind cwr_remix_animate_stream_only.

### Patch Changes

- Updated dependencies

## 32.3.5

### Patch Changes

- Updated dependencies

## 32.3.4

### Patch Changes

- Updated dependencies

## 32.3.3

### Patch Changes

- [`ca46449f94e5b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ca46449f94e5b) -
  Remove the fully rolled-out `platform_media_cross_client_copy_with_auth` gate, retaining client-ID
  propagation through media copy, preview URLs, and editor paste.
- Updated dependencies

## 32.3.2

### Patch Changes

- [`9f0b7d1361070`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9f0b7d1361070) -
  Behind platform_editor_improve_inp_batch_3, skip the legacy nested width read for pixel-width
  mediaSingle nodes.

## 32.3.1

### Patch Changes

- [`51e95538007af`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/51e95538007af) -
  Clean up feature gate platform_editor_a11y_border_radiogroup_label
- [`76a9e522fc180`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/76a9e522fc180) -
  Delete unreachable source files
- Updated dependencies

## 32.3.0

### Minor Changes

- [`059477aa93f45`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/059477aa93f45) -
  Add an optimistic-toolbar opt-out to plugin configuration. Exclude Live pages from
  platform_editor_ssr_toolbar_optimistic, including early editor-state exposure, toolbar rendering,
  and asynchronous media and mention provider initialization. Preserve the experiment for Edit pages
  regardless of toolbar docking position.

### Patch Changes

- Updated dependencies

## 32.2.16

### Patch Changes

- Updated dependencies

## 32.2.15

### Patch Changes

- [`5115f648812e3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5115f648812e3) -
  EDITOR-9978: Behind the `platform_editor_improve_inp_batch_2` experiment, reduce selection changes
  and forced layout on clicks. Before calling `posAtCoords`, the gap cursor click handler now skips
  clicks where it can never place a gap cursor: clicks on text or inline content, and clicks on an
  atom node such as media. The media node view no longer re-dispatches a `mediaSingle` selection
  that is already set.
- Updated dependencies

## 32.2.14

### Patch Changes

- Updated dependencies

## 32.2.13

### Patch Changes

- Updated dependencies

## 32.2.12

### Patch Changes

- Updated dependencies

## 32.2.11

### Patch Changes

- Updated dependencies

## 32.2.10

### Patch Changes

- [`8a3ef7c9293bc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8a3ef7c9293bc) -
  Remove the fully launched cc-maui-phase-2 gate from Editor AI, media decorations, and the Rovo
  bridge, retaining enabled behavior.
- Updated dependencies

## 32.2.9

### Patch Changes

- Updated dependencies

## 32.2.8

### Patch Changes

- Updated dependencies

## 32.2.7

### Patch Changes

- Updated dependencies

## 32.2.6

### Patch Changes

- [`e5bf10bc48245`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e5bf10bc48245) -
  When the Media Viewer opens or closes, the media plugin now calls the viewer extensions'
  `onSelectedItemChange` with the item it opened on, or `null` when it closes, as `media-card` does
  for the viewers it opens. Applies when `cc_comments_media_viewer_sidebar` is on.

## 32.2.5

### Patch Changes

- [`62178229dae88`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/62178229dae88) -
  Clear Rovo Remix alt text when the image is replaced from the media toolbar, behind the
  ccaig_clear-remix-alt-on-replace experiment.

## 32.2.4

### Patch Changes

- Updated dependencies

## 32.2.3

### Patch Changes

- Updated dependencies

## 32.2.2

### Patch Changes

- Updated dependencies

## 32.2.1

### Patch Changes

- Updated dependencies

## 32.2.0

### Minor Changes

- [`afb0fcc5ed7a9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/afb0fcc5ed7a9) -
  Media attribute hydration no longer adds an undo step, so one undo reverts a file display change
  (behind platform_editor_media_hydration_skip_history)

## 32.1.0

### Minor Changes

- [`6344f531f7d03`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6344f531f7d03) -
  [ux] Show the Expand toolbar button for videos, so they open in the Media Viewer like images.
  Confluence enables it with the `cc_comments_media_viewer_sidebar` experiment and the
  `cc_comments_inset_media_viewer` feature gate.

  `@atlaskit/editor-plugin-media` adds an `allowVideoPreview` option, the video counterpart of
  `allowImagePreview`. It shows the Expand toolbar button for videos and defaults off.

  `@atlaskit/editor-presets` sets `allowVideoPreview` in the Confluence base full-page preset when
  both the `cc_comments_media_viewer_sidebar` experiment and the `cc_comments_inset_media_viewer`
  feature gate are on.

### Patch Changes

- Updated dependencies

## 32.0.2

### Patch Changes

- [`800e9d2b92528`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/800e9d2b92528) -
  Add viewport-aware rendered events for MAUI embeds and Remix media behind
  `platform_maui_retention_analytics`, deduplicated per result within each tracker.

  Native embeds opt in through `uiConfig.deferRenderedEventUntilVisible` and can provide
  `getRenderedResultId` for analytics attribution. Other embeds retain existing timing.

  Media tracking preserves preview readiness across replacements and observes only eligible Remix
  media. Analytics prefer the matching Remix source regardless of tracking eligibility.

- Updated dependencies

## 32.0.1

### Patch Changes

- Updated dependencies

## 32.0.0

### Patch Changes

- Updated dependencies

## 31.0.8

### Patch Changes

- [`c570c6f9b75f7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c570c6f9b75f7) -
  Warm the media viewer when a media card is hovered or focused, so opening it does not have to load
  the viewer chunks and the full resolution image from cold.

  Media cards that open the viewer on click warm it on `mouseenter`, when keyboard focus enters the
  card, and when the "open in viewer" button receives focus. That button renders outside the card
  wrapper, so its focus never reaches the card-level `onFocus`, and it is covered by a separate
  internal `CardView` hook. Editor media nodes warm the viewer on hover and focus when
  `allowImagePreview` is enabled.

  Both fire the warm-up's operational events on the media channel: media-card through its analytics
  context, and the editor through the analytics plugin.

  Behind the `platform_media_viewer_preload_on_hover` experiment. The hover and focus handlers run
  in both arms, so both arms are exposed on the same hover or focus.

- Updated dependencies

## 31.0.7

### Patch Changes

- [`9b0d5710e9cfe`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9b0d5710e9cfe) -
  [ux] Apply background-removal results from original transparent PNGs without changing the selected
  image dimensions or layout, and complete the replacement lifecycle behind
  `cc_image_remove_background`.

  Hydrate image metadata without waiting for the analytics context provider behind the same
  experiment.

## 31.0.6

### Patch Changes

- [`36a41f480cf20`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/36a41f480cf20) -
  Disambiguate canonical module suffixes while preserving existing public import paths. Share
  existing entrypoints where aliases normalize to the same name; preserve implementations and rename
  the less-used private file only where needed.
- Updated dependencies

## 31.0.5

### Patch Changes

- Updated dependencies

## 31.0.4

### Patch Changes

- Updated dependencies

## 31.0.3

### Patch Changes

- [`53facf8e5239c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/53facf8e5239c) -
  Add comment target attribution to editor thread opens and toolbar screen events behind
  cc_maui_annotations_on_extensions.

  Add a shared analytics payload type for the inline comment toolbar screen event.

- Updated dependencies

## 31.0.2

### Patch Changes

- Updated dependencies

## 31.0.1

### Patch Changes

- Updated dependencies

## 31.0.0

### Patch Changes

- Updated dependencies

## 30.0.3

### Patch Changes

- Updated dependencies

## 30.0.2

### Patch Changes

- Updated dependencies

## 30.0.1

### Patch Changes

- [`021563d868a03`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/021563d868a03) -
  Remove the `confluence_fe_create_inline_comment_exp_coverage_2` feature gate and always start
  inline-comment experience tracking when creating a comment from the media toolbar.

## 30.0.0

### Patch Changes

- [`4210c1146290b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4210c1146290b) -
  Move shared media and native embed toolbar separators to cc-maui-toolbar-separators-update-jira so
  Confluence keeps the launched experience and Jira owns its rollout independently of the retired
  gate.
- [`d8fb14630d56a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d8fb14630d56a) -
  Remove platform_editor_remove_media_inline_feature_flag while preserving configured inline
  attachment support and inline media in AI previews.
- Updated dependencies

## 29.1.0

### Minor Changes

- [`c62e1d4fde59b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c62e1d4fde59b) -
  Remove the obsolete CWR image placeholder loading path formerly gated by
  `aifc_page_create_with_rovo_include_infographics`, including its media decoration source and Rovo
  bridge tracking callback. MAUI/Remix inline-edit loading remains unchanged.

## 29.0.5

### Patch Changes

- Updated dependencies

## 29.0.4

### Patch Changes

- Updated dependencies

## 29.0.3

### Patch Changes

- [`6df50c65425ef`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6df50c65425ef) -
  Clean up experiment `platform_editor_media_error_analytics`
- Updated dependencies

## 29.0.2

### Patch Changes

- Updated dependencies

## 29.0.1

### Patch Changes

- Updated dependencies

## 29.0.0

### Patch Changes

- Updated dependencies

## 28.1.1

### Patch Changes

- Updated dependencies

## 28.1.0

### Minor Changes

- [`04659a71e96bd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/04659a71e96bd) -
  Reduce duplicate media drop candidate checks and skip empty position mappings behind
  platform_editor_media_drop_position.
- [`04659a71e96bd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/04659a71e96bd) -
  Preserve direct image-drop replacement behind platform_editor_media_drop_position while retaining
  nearby insertion behavior.
- [`04659a71e96bd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/04659a71e96bd) -
  Position media uploads near the pointer using a non-displacing drop indicator, and retain drop
  targets through asynchronous uploads and document changes, behind the
  `platform_editor_media_drop_position` experiment. Record exposure only for accepted external-file
  drags and drops.

### Patch Changes

- Updated dependencies

## 28.0.7

### Patch Changes

- Updated dependencies

## 28.0.6

### Patch Changes

- Updated dependencies

## 28.0.5

### Patch Changes

- Updated dependencies

## 28.0.4

### Patch Changes

- Updated dependencies

## 28.0.3

### Patch Changes

- Updated dependencies

## 28.0.2

### Patch Changes

- [`a56ffa3fe0de2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a56ffa3fe0de2) -
  Fix `MediaSingleNodeView.destroy()` skipping `super.destroy()`, which left the node view's React
  portal mounted after the node was removed from the document. This kept every listener and
  subscription inside it (including the nested `media` node view and `media-card`) alive
  indefinitely, causing memory to grow unbounded as media nodes were added and removed. Gated under
  `platform_editor_reduce_memory_leaks`.
- Updated dependencies

## 28.0.1

### Patch Changes

- Updated dependencies

## 28.0.0

### Patch Changes

- Updated dependencies

## 27.0.3

### Patch Changes

- Updated dependencies

## 27.0.2

### Patch Changes

- Updated dependencies

## 27.0.1

### Patch Changes

- Updated dependencies

## 27.0.0

### Patch Changes

- Updated dependencies

## 26.0.5

### Patch Changes

- [`678cc32521fe1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/678cc32521fe1) -
  Remove the cc-maui-add-mark-for-remix-generated-images gate and keep Remix image source marks
  enabled.

## 26.0.4

### Patch Changes

- Updated dependencies

## 26.0.3

### Patch Changes

- Updated dependencies

## 26.0.2

### Patch Changes

- Updated dependencies

## 26.0.1

### Patch Changes

- Updated dependencies

## 26.0.0

### Patch Changes

- Updated dependencies

## 25.0.2

### Patch Changes

- Updated dependencies

## 25.0.1

### Patch Changes

- [`e9abdca4bf1d7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e9abdca4bf1d7) -
  Restore legacy inline media configuration behind platform_editor_remove_media_inline_feature_flag
  to fix inline attachment insertion and upload completion in Jira.
- Updated dependencies

## 25.0.0

### Patch Changes

- Updated dependencies

## 24.1.0

### Minor Changes

- [`051cd10867eae`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/051cd10867eae) -
  Expose uploadStatus and mentionProviderStatus to distinguish pending providers from unavailable
  capabilities. Under platform_editor_ssr_toolbar_optimistic, keep mention and media toolbar buttons
  enabled while providers are pending, avoiding class changes on successful initialization while
  preserving existing insertion restrictions.

  When a view-only synchronous SSR media provider accompanies a pending full provider, keep uploads
  pending until the full provider resolves instead of treating the SSR config as a permission
  denial.

### Patch Changes

- Updated dependencies

## 24.0.10

### Patch Changes

- [`b67e12494653e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b67e12494653e) -
  Clean up feature gate `platform_editor_remove_media_inline_feature_flag`

## 24.0.9

### Patch Changes

- Updated dependencies

## 24.0.8

### Patch Changes

- Updated dependencies

## 24.0.7

### Patch Changes

- Updated dependencies

## 24.0.6

### Patch Changes

- [`e88ec21b2ee73`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e88ec21b2ee73) -
  Re-land of EDITOR-9164. Behind the shared `platform_editor_reduce_forced_layout` experiment, the
  media single node view no longer reads `offsetLeft` from `ignoreMutation` when nothing can consume
  the result — that is, when pixel resizing is enabled (the resizer used in that mode never reads
  it) or when resizing is disabled. The read forced a synchronous layout recalculation on every DOM
  mutation and every caret move inside a media single. Percentage-based resizing is unaffected.

  The skip decision is now resolved lazily on the first `ignoreMutation` call instead of in a
  class-field initializer, avoiding the optional chaining in a class field that caused
  `jsx is not defined` in the Help Center build.

- Updated dependencies

## 24.0.5

### Patch Changes

- Updated dependencies

## 24.0.4

### Patch Changes

- Updated dependencies

## 24.0.3

### Patch Changes

- Updated dependencies

## 24.0.2

### Patch Changes

- Updated dependencies

## 24.0.1

### Patch Changes

- Updated dependencies

## 24.0.0

### Patch Changes

- Updated dependencies

## 23.0.4

### Patch Changes

- [`1b3056181e6ac`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1b3056181e6ac) -
  Revert EDITOR-9164 (`platform_editor_reduce_forced_layout` `ignoreMutation` change in the media
  single node view). Its optional chaining in a class-field initializer made Babel's
  optional-chaining transform hoist temp variables above the `@jsx jsx` pragma, so the `jsx` import
  from `@emotion/react` was stripped and inserting images threw `ReferenceError: jsx is not defined`
  in Help Center.
- Updated dependencies

## 23.0.3

### Patch Changes

- Updated dependencies

## 23.0.2

### Patch Changes

- Updated dependencies

## 23.0.1

### Patch Changes

- [`ae39a248bd118`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ae39a248bd118) -
  FFCLEANUP-147994 clean up fg relating to fallback media name fetcher
  platform_editor_media_name_fallback, platform_editor_media_file_rename_on_fallback,
  platform_editor_media_file_rename_on_fallback, platform_editor_media_name_fallback_viewer_card
- Updated dependencies

## 23.0.0

### Patch Changes

- Updated dependencies

## 22.0.0

### Patch Changes

- Updated dependencies

## 21.0.7

### Patch Changes

- [`fc379967e4bb6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fc379967e4bb6) -
  Behind the shared `platform_editor_reduce_forced_layout` experiment, the media single node view no
  longer reads `offsetLeft` from `ignoreMutation` when nothing can consume the result — that is,
  when pixel resizing is enabled (the resizer used in that mode never reads it) or when resizing is
  disabled. The read forced a synchronous layout recalculation on every DOM mutation and every caret
  move inside a media single. Percentage-based resizing is unaffected.
- Updated dependencies

## 21.0.6

### Patch Changes

- Updated dependencies

## 21.0.5

### Patch Changes

- Updated dependencies

## 21.0.4

### Patch Changes

- Updated dependencies

## 21.0.3

### Patch Changes

- [`22e02fb26ca02`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/22e02fb26ca02) -
  Make the shipped media border radius styling permanent and remove the obsolete feature gate.
- Updated dependencies

## 21.0.2

### Patch Changes

- Updated dependencies

## 21.0.1

### Patch Changes

- Updated dependencies

## 21.0.0

### Patch Changes

- Updated dependencies

## 20.1.8

### Patch Changes

- Updated dependencies

## 20.1.7

### Patch Changes

- Updated dependencies

## 20.1.6

### Patch Changes

- Updated dependencies

## 20.1.5

### Patch Changes

- [`c942b90687404`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c942b90687404) -
  Label the image border color and size radio groups for screen readers behind
  platform_editor_a11y_border_radiogroup_label
- Updated dependencies

## 20.1.4

### Patch Changes

- Updated dependencies

## 20.1.3

### Patch Changes

- Updated dependencies

## 20.1.2

### Patch Changes

- Updated dependencies

## 20.1.1

### Patch Changes

- Updated dependencies

## 20.1.0

### Minor Changes

- [`2d026706450c6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2d026706450c6) -
  Add the `allowAIGeneratedMediaMotion` media plugin option and the `hasLoadingMotion` card prop, so
  media that arrives mid-flight opens the document out to make room for itself and then fades its
  preview in, instead of drawing a loading indicator and snapping into place. Behind
  `aifc_page_create_defer_generated_visuals`.

### Patch Changes

- Updated dependencies

## 20.0.4

### Patch Changes

- Updated dependencies

## 20.0.3

### Patch Changes

- Updated dependencies

## 20.0.2

### Patch Changes

- Updated dependencies

## 20.0.1

### Patch Changes

- Updated dependencies

## 20.0.0

### Patch Changes

- Updated dependencies

## 19.2.1

### Patch Changes

- [`357df7b291d07`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/357df7b291d07) -
  [ux] remove the left hand resizer behind experiment `platform_editor_remove_left_resize_handle`
- Updated dependencies

## 19.2.0

### Minor Changes

- [`d3a7f9016da28`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d3a7f9016da28) -
  Add media render lifecycle callbacks for Remix-generated media behind
  cc-maui-add-mark-for-remix-generated-images.

## 19.1.9

### Patch Changes

- Updated dependencies

## 19.1.8

### Patch Changes

- Updated dependencies

## 19.1.7

### Patch Changes

- Updated dependencies

## 19.1.6

### Patch Changes

- Updated dependencies

## 19.1.5

### Patch Changes

- Updated dependencies

## 19.1.4

### Patch Changes

- Updated dependencies

## 19.1.3

### Patch Changes

- Updated dependencies

## 19.1.2

### Patch Changes

- Updated dependencies

## 19.1.1

### Patch Changes

- Updated dependencies

## 19.1.0

### Minor Changes

- [`aec3fcfe13ff9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/aec3fcfe13ff9) -
  EDITOR-8303 Add runtime input-latency trigger for limited mode behind
  platform_editor_dynamic_limited_mode. Limited mode can now latch mid-session when sustained slow
  input or repeated browser freezes indicate the device is struggling, in addition to the existing
  document-size decision. The latch is one-way. Nothing is constructed when the experiment is off.

  How much evidence is needed is a single tunable, `requiredConfirmations`: that many qualifying
  windows, each separated from the last by `confirmationGapMs`. The hardware no longer feeds into
  the decision — `navigator.hardwareConcurrency` and `navigator.deviceMemory` are reported with the
  `limitedModeLatched` event instead, so which devices latch can be answered from the data rather
  than assumed up front.

  `LimitedModePluginState` gains a derived `enabled` flag, which is now the single thing consumers
  should branch on — the individual reasons (`documentSizeBreachesThreshold`, `latchPolicyBreached`)
  no longer need to be combined at each call site, so a future reason needs no change outside this
  plugin. `sharedState.enabled` reads from it.

  Under the experiment the document decision is also evaluated on load and on document replacement
  only, rather than on every transaction that changes the document. That check walks the whole
  document, so it was a full-document scan per keystroke on exactly the pages least able to afford
  one. The trade-off is that a document editing its way past the thresholds is not re-judged until
  it next loads.

  Consumers updated to react to a mid-session change: table sticky headers now subscribe instead of
  reading once at construction, block-controls resets rather than freezes its state on entry, and
  the expand, media and table nodeviews read the derived flag so they no longer miss a runtime
  latch.

### Patch Changes

- Updated dependencies

## 19.0.0

### Patch Changes

- Updated dependencies

## 18.1.11

### Patch Changes

- Updated dependencies

## 18.1.10

### Patch Changes

- Updated dependencies

## 18.1.9

### Patch Changes

- Updated dependencies

## 18.1.8

### Patch Changes

- Updated dependencies

## 18.1.7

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

## 18.1.6

### Patch Changes

- [`a6c26b16402ca`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a6c26b16402ca) -
  Migrate nine dogfooding editor experiments from `@atlaskit/tmp-editor-statsig` to the Platform
  experiment API and move their tests to Platform experiment mocks.
- Updated dependencies

## 18.1.5

### Patch Changes

- Updated dependencies

## 18.1.4

### Patch Changes

- Updated dependencies

## 18.1.3

### Patch Changes

- Updated dependencies

## 18.1.2

### Patch Changes

- Updated dependencies

## 18.1.1

### Patch Changes

- [`08bf773f7599a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/08bf773f7599a) -
  Migrate experiments to use the new platform experiment API. This major release removes the
  migrated experiment entries from `@atlaskit/tmp-editor-statsig`'s `editorExperimentsConfig` and
  test overrides. Consumers must replace legacy `expVal`/`expValEquals` calls with
  `@atlaskit/platform-feature-experiments` APIs, using `isExperimentEnabled` for boolean `isEnabled`
  experiments and `expVal` for parameterized experiments; use `mockExpEnabled`/`mockExpDisabled` in
  tests.
- Updated dependencies

## 18.1.0

### Minor Changes

- [`bd2c5b0112185`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bd2c5b0112185) -
  Remove stale API report artifacts from published Platform packages.

### Patch Changes

- Updated dependencies

## 18.0.9

### Patch Changes

- Updated dependencies

## 18.0.8

### Patch Changes

- Updated dependencies

## 18.0.7

### Patch Changes

- Updated dependencies

## 18.0.6

### Patch Changes

- Updated dependencies

## 18.0.5

### Patch Changes

- Updated dependencies

## 18.0.4

### Patch Changes

- Updated dependencies

## 18.0.3

### Patch Changes

- [`53ad40b08a887`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/53ad40b08a887) -
  Clean up platform_editor_video_caption_commit
- Updated dependencies

## 18.0.2

### Patch Changes

- Updated dependencies

## 18.0.1

### Patch Changes

- Updated dependencies

## 18.0.0

### Patch Changes

- Updated dependencies

## 17.2.4

### Patch Changes

- Updated dependencies

## 17.2.3

### Patch Changes

- [`656801b9e097c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/656801b9e097c) -
  VOLTC-331 - Migrate updated package usage in platform/editor: rewrite barrel imports of
  voltCompliant provider packages to deep/subpath imports (consumer-side debarrel). No public API
  changes.
- Updated dependencies

## 17.2.2

### Patch Changes

- Updated dependencies

## 17.2.1

### Patch Changes

- Updated dependencies

## 17.2.0

### Minor Changes

- [`d96f86ff344b8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d96f86ff344b8) -
  Use @atlaskit/platform-feature-experiments directly for
  platform_editor_vc90_transition_expand_icon, platform_editor_add_image_editing,
  platform_editor_ai_multi_format_streaming, platform_editor_default_toolbar_state,
  platform_editor_early_exit_return_draft, platform_editor_fix_focus_MediaInsertPicker,
  platform_editor_fix_table_move_shortcut, platform_editor_menu_radius_update,
  platform_editor_react19_migration, and show_mentions_in_suggest_reply.

### Patch Changes

- Updated dependencies

## 17.1.1

### Patch Changes

- Updated dependencies

## 17.1.0

### Minor Changes

- [`a285770e5decb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a285770e5decb) -
  Use @atlaskit/platform-feature-experiments directly for platform_editor_ai_move_node,
  platform_editor_confluence_base_preset, platform_editor_inline_media_replacement, and
  platform_editor_lovability_color_schema_change.

### Patch Changes

- Updated dependencies

## 17.0.8

### Patch Changes

- Updated dependencies

## 17.0.7

### Patch Changes

- Updated dependencies

## 17.0.6

### Patch Changes

- Updated dependencies

## 17.0.5

### Patch Changes

- Updated dependencies

## 17.0.4

### Patch Changes

- Updated dependencies

## 17.0.3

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

## 17.0.2

### Patch Changes

- Updated dependencies

## 17.0.1

### Patch Changes

- Updated dependencies

## 17.0.0

### Patch Changes

- Updated dependencies

## 16.2.0

### Minor Changes

- [`da5eaf0bc37da`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/da5eaf0bc37da) -
  Clean up the platform_editor_editor_ssr_streaming experiment. The SSR streaming code paths are now
  permanent and the isSSRStreaming() utility has been removed from
  @atlaskit/editor-common/core-utils.

### Patch Changes

- Updated dependencies

## 16.1.0

### Minor Changes

- [`2d23b40eed4f0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2d23b40eed4f0) -
  Add gated content-visibility:auto to tables, expands and media singles to improve editor rendering
  performance on large documents. Applied only to nodes whose rendered size can be estimated closely
  — structurally (row/child counts) for tables and expands, and from the media's own dimensions and
  the renderer's width calculation for media singles. Behind the
  cc_editor_limited_mode_perf_improvements experiment and only active when limited mode is enabled
  for the document (shared large-document detection with the limited-mode plugin).

### Patch Changes

- Updated dependencies

## 16.0.6

### Patch Changes

- Updated dependencies

## 16.0.5

### Patch Changes

- Updated dependencies

## 16.0.4

### Patch Changes

- Updated dependencies

## 16.0.3

### Patch Changes

- Updated dependencies

## 16.0.2

### Patch Changes

- Updated dependencies

## 16.0.1

### Patch Changes

- Updated dependencies

## 16.0.0

### Patch Changes

- Updated dependencies

## 15.1.0

### Minor Changes

- [`8043a37357f34`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8043a37357f34) -
  Added an `isCWR` prop to the media `Card`/`FileCard`. When set, the AI-generating loading state
  renders an opaque `elevation.surface.sunken` overlay (instead of the translucent blanket) so the
  generic media type icon isn't shown while a create-with-Rovo infographic streams in. Behaviour is
  gated by the `aifc_page_create_with_rovo_include_infographics` experiment.

  ```tsx
  <FileCard identifier={identifier} isAIGenerating isCWR />
  ```

### Patch Changes

- Updated dependencies

## 15.0.4

### Patch Changes

- Updated dependencies

## 15.0.3

### Patch Changes

- Updated dependencies

## 15.0.2

### Patch Changes

- Updated dependencies

## 15.0.1

### Patch Changes

- Updated dependencies

## 15.0.0

### Patch Changes

- Updated dependencies

## 14.4.3

### Patch Changes

- Updated dependencies

## 14.4.2

### Patch Changes

- Updated dependencies

## 14.4.1

### Patch Changes

- Updated dependencies

## 14.4.0

### Minor Changes

- [`51c33ef5349b6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/51c33ef5349b6) -
  Enable compatibility with React 19.2.0

### Patch Changes

- Updated dependencies

## 14.3.17

### Patch Changes

- Updated dependencies

## 14.3.16

### Patch Changes

- Updated dependencies

## 14.3.15

### Patch Changes

- Updated dependencies

## 14.3.14

### Patch Changes

- Updated dependencies

## 14.3.13

### Patch Changes

- Updated dependencies

## 14.3.12

### Patch Changes

- Updated dependencies

## 14.3.11

### Patch Changes

- Updated dependencies

## 14.3.10

### Patch Changes

- Updated dependencies

## 14.3.9

### Patch Changes

- Updated dependencies

## 14.3.8

### Patch Changes

- Updated dependencies

## 14.3.7

### Patch Changes

- Updated dependencies

## 14.3.6

### Patch Changes

- Updated dependencies

## 14.3.5

### Patch Changes

- Updated dependencies

## 14.3.4

### Patch Changes

- Updated dependencies

## 14.3.3

### Patch Changes

- Updated dependencies

## 14.3.2

### Patch Changes

- Updated dependencies

## 14.3.1

### Patch Changes

- [`4fa93c380fa24`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4fa93c380fa24) -
  Clean up platform editor typography UGC feature gate

## 14.3.0

### Minor Changes

- [`1bdd62ad6abf9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1bdd62ad6abf9) -
  Fix the AI "Ask Rovo" / "Edit image" loading overlay appearing on every copy of a duplicated
  image, so only the acted-on image shows the loading state. Behind an experiment.

### Patch Changes

- Updated dependencies

## 14.2.18

### Patch Changes

- Updated dependencies

## 14.2.17

### Patch Changes

- Updated dependencies

## 14.2.16

### Patch Changes

- Updated dependencies

## 14.2.15

### Patch Changes

- [`bea4da79c297d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bea4da79c297d) -
  [ux] EDITOR-7679 use fallback media name for filename in download
- Updated dependencies

## 14.2.14

### Patch Changes

- Updated dependencies

## 14.2.13

### Patch Changes

- Updated dependencies

## 14.2.12

### Patch Changes

- [`a72d5084ae782`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a72d5084ae782) -
  Add a rendered analytics event for remix generated images
- Updated dependencies

## 14.2.11

### Patch Changes

- Updated dependencies

## 14.2.10

### Patch Changes

- [`46ee61dd53e91`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/46ee61dd53e91) -
  Remove stale experiment confluence_compact_text_format (FFCLEANUP-85812): inline final values
  (flag enabled), simplify conditions, remove experiment config entries.
- Updated dependencies

## 14.2.9

### Patch Changes

- Updated dependencies

## 14.2.8

### Patch Changes

- Updated dependencies

## 14.2.7

### Patch Changes

- Updated dependencies

## 14.2.6

### Patch Changes

- Updated dependencies

## 14.2.5

### Patch Changes

- Updated dependencies

## 14.2.4

### Patch Changes

- Updated dependencies

## 14.2.3

### Patch Changes

- [`1586e012495ed`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1586e012495ed) -
  [ux] Disables left resize handle on media nodes except for when media is aligned or wrapped right.

## 14.2.2

### Patch Changes

- Updated dependencies

## 14.2.1

### Patch Changes

- Updated dependencies

## 14.2.0

### Minor Changes

- [`fe857f3a8f72b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fe857f3a8f72b) -
  Gate media toolbar separator changes behind cc-maui-toolbar-separators-update feature flag

### Patch Changes

- Updated dependencies

## 14.1.1

### Patch Changes

- Updated dependencies

## 14.1.0

### Minor Changes

- [`19773530cd51c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/19773530cd51c) -
  Add fallbackMediaNameFetcher support to MediaCard (FileCard) and MediaViewer (header display),
  gated behind the platform_editor_media_name_fallback_viewer_card experiment

### Patch Changes

- Updated dependencies

## 14.0.4

### Patch Changes

- Updated dependencies

## 14.0.3

### Patch Changes

- Updated dependencies

## 14.0.2

### Patch Changes

- Updated dependencies

## 14.0.1

### Patch Changes

- [`cf674939028c9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cf674939028c9) -
  Preserve table cell sizing metadata when generated images are inserted as media singles.
- Updated dependencies

## 14.0.0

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

### Patch Changes

- Updated dependencies

## 13.6.0

### Minor Changes

- [`a80e758660883`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a80e758660883) -
  add remixSource attribute to mediaCardRender events behind
  cc-maui-add-mark-for-remix-generated-images FF

## 13.5.2

### Patch Changes

- Updated dependencies

## 13.5.1

### Patch Changes

- Updated dependencies

## 13.5.0

### Minor Changes

- [`01c0f76dfce1e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/01c0f76dfce1e) -
  Cleanup experiment `platform_editor_media_vc_fixes_patch1`.

### Patch Changes

- [`d1b772ec7a247`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d1b772ec7a247) -
  Disable video caption management controls while editor media renders in view mode.
- Updated dependencies

## 13.4.11

### Patch Changes

- Updated dependencies

## 13.4.10

### Patch Changes

- Updated dependencies

## 13.4.9

### Patch Changes

- Updated dependencies

## 13.4.8

### Patch Changes

- Updated dependencies

## 13.4.7

### Patch Changes

- Updated dependencies

## 13.4.6

### Patch Changes

- Updated dependencies

## 13.4.5

### Patch Changes

- Updated dependencies

## 13.4.4

### Patch Changes

- Updated dependencies

## 13.4.3

### Patch Changes

- Updated dependencies

## 13.4.2

### Patch Changes

- Updated dependencies

## 13.4.1

### Patch Changes

- Updated dependencies

## 13.4.0

### Minor Changes

- [`1b0c575cc96b6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1b0c575cc96b6) -
  make remix generated images identifiable from regular images

## 13.3.1

### Patch Changes

- Updated dependencies

## 13.3.0

### Minor Changes

- [`6e3b4e2317b34`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6e3b4e2317b34) -
  [EDITOR-7476](https://hello.jira.atlassian.cloud/browse/EDITOR-7476) - centralize SSR streaming
  checks behind `isSSRStreaming()` so SSR eligibility is checked before emitting exposure for the
  `platform_editor_editor_ssr_streaming` experiment.

### Patch Changes

- Updated dependencies

## 13.2.0

### Minor Changes

- [`220363acedb01`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/220363acedb01) -
  MAUI-590 in-editor remix image update - use saved positions to insert the image

## 13.1.1

### Patch Changes

- Updated dependencies

## 13.1.0

### Minor Changes

- [`e52fe1a335508`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e52fe1a335508) -
  [ux] Fixed evaluating experiment as FG instead of experiment

### Patch Changes

- Updated dependencies

## 13.0.0

### Patch Changes

- Updated dependencies

## 12.9.4

### Patch Changes

- Updated dependencies

## 12.9.3

### Patch Changes

- Updated dependencies

## 12.9.2

### Patch Changes

- Updated dependencies

## 12.9.1

### Patch Changes

- [`cd85cdec5ae7e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cd85cdec5ae7e) -
  EDITOR-7170 add transform for panel -> panel_c1
- Updated dependencies

## 12.9.0

### Minor Changes

- [`330e005b44aa7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/330e005b44aa7) -
  [ux] Adding support for loading state on media nodes during CWR with image gen. We reuse the
  ai-generating-decoration and make gated changes to rebuild logic for this use case. We add
  onPreviewRender callback to media-card to signal when the image has rendered.

### Patch Changes

- Updated dependencies

## 12.8.3

### Patch Changes

- Updated dependencies

## 12.8.2

### Patch Changes

- [`00871f73e3651`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/00871f73e3651) -
  [ux] Update translations package for media plugin and use expand tooltip instead of preview for
  consistency across elements
- Updated dependencies

## 12.8.1

### Patch Changes

- Updated dependencies

## 12.8.0

### Minor Changes

- [`58dc3a8cd70e2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/58dc3a8cd70e2) -
  Remove confluence_frontend_preload_inline_comment_editor feature gate

### Patch Changes

- Updated dependencies

## 12.7.5

### Patch Changes

- Updated dependencies

## 12.7.4

### Patch Changes

- Updated dependencies

## 12.7.3

### Patch Changes

- [`ed7459903c172`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ed7459903c172) -
  Updated media to display correctly when ssr streaming is used.
- Updated dependencies

## 12.7.2

### Patch Changes

- Updated dependencies

## 12.7.1

### Patch Changes

- [`3a96ba83a62ba`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3a96ba83a62ba) -
  Clean up feature gate platform_editor_media_disable_save_during_upload. The attempted fix for
  disabling save during upload did not resolve the issue and the code behind this gate has been
  reverted.
- Updated dependencies

## 12.7.0

### Minor Changes

- [`64bd49d58dcd8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/64bd49d58dcd8) -
  Remove cc-maui-phase-2-loading fg references. Replace with cc-maui-phase-2

### Patch Changes

- Updated dependencies

## 12.6.1

### Patch Changes

- [`ebab8f80bfc40`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ebab8f80bfc40) -
  Cleanup dynamic config maui_ai_border_killswitch (resolved as false). Removed FeatureGates import
  and killswitch condition check.
- Updated dependencies

## 12.6.0

### Minor Changes

- [`a94a013546f69`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a94a013546f69) -
  Autofix: add explicit package exports (barrel removal)

### Patch Changes

- Updated dependencies

## 12.5.6

### Patch Changes

- Updated dependencies

## 12.5.5

### Patch Changes

- Updated dependencies

## 12.5.4

### Patch Changes

- Updated dependencies

## 12.5.3

### Patch Changes

- Updated dependencies

## 12.5.2

### Patch Changes

- Updated dependencies

## 12.5.1

### Patch Changes

- Updated dependencies

## 12.5.0

### Minor Changes

- [`76dff28130c6a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/76dff28130c6a) -
  Add replace-media button to media plugin

### Patch Changes

- Updated dependencies

## 12.4.1

### Patch Changes

- Updated dependencies

## 12.4.0

### Minor Changes

- [`a759f33417d9b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a759f33417d9b) -
  [PIRA-1311](https://opsj.atlassian.net/browse/PIRA-1311) - clean up platform_editor_media_vc_fixes

### Patch Changes

- Updated dependencies

## 12.3.0

### Minor Changes

- [`e8a04d9738c5a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e8a04d9738c5a) -
  Add a rainbow `AIGeneratingOverlay` shown over media nodes during AI inline edits, gated by
  `fg('cc-maui-phase-2-loading')` layered on top of the existing MAUI gates and killswitch.

### Patch Changes

- Updated dependencies

## 12.2.6

### Patch Changes

- Updated dependencies

## 12.2.5

### Patch Changes

- Updated dependencies

## 12.2.4

### Patch Changes

- Updated dependencies

## 12.2.3

### Patch Changes

- Updated dependencies

## 12.2.2

### Patch Changes

- Updated dependencies

## 12.2.1

### Patch Changes

- Updated dependencies

## 12.2.0

### Minor Changes

- [`a0b1822615d7e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a0b1822615d7e) -
  Refactor inline editor AI image generation loading state to use ProseMirror decorations:
  - Add AI generating decoration plugin to editor-plugin-media for transient visual state tracking
    via ProseMirror decorations instead of ADF schema attributes
  - Remove \_\_isAIGenerating transient attribute from ADF media node schema
  - Update editor-rovo-bridge to dispatch decoration meta instead of mutating node attributes
  - Media NodeView reads decoration state and passes isAIGenerating prop to media-card
  - AIBorder component with pulsing gradient border and translucent blanket during AI image
    generation
  - Internationalized AI generating progress bar aria label

### Patch Changes

- Updated dependencies

## 12.1.5

### Patch Changes

- Updated dependencies

## 12.1.4

### Patch Changes

- Updated dependencies

## 12.1.3

### Patch Changes

- Updated dependencies

## 12.1.2

### Patch Changes

- Updated dependencies

## 12.1.1

### Patch Changes

- Updated dependencies

## 12.1.0

### Minor Changes

- [`b6bb07e5d72ac`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b6bb07e5d72ac) -
  [ux] Fix for #hot-301450, add new media option for fallback media name fetcher to allow confluence
  to use the attachment service instead of the media service to get filenames. After DC -> Cloud
  migration filenames were not properly copied across to the media service causing inline media to
  show an error.

### Patch Changes

- Updated dependencies

## 12.0.0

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

## 11.0.0

### Patch Changes

- [`b10c935ca9497`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b10c935ca9497) -
  Removed deprecated `browser` singleton from editor-common. This has been replaced with a
  `getBrowserInfo` function that returns the same information. This change was made to avoid issues
  with module loading order and to provide a more consistent API for accessing browser information.

  Please update any imports of `browser` to use `getBrowserInfo` instead. For example, the following
  imports have been removed:

  ```javascript
  import { browser } from '@atlaskit/editor-common/utils';
  import { browser } from '@atlaskit/editor-common/browser';
  ```

  Instead, please use:

  ```javascript
  import { getBrowserInfo } from '@atlaskit/editor-common/browser';
  ```

  If you were previously using `browser.ie_version`, you would now use
  `getBrowserInfo().ie_version`.

- Updated dependencies

## 10.2.13

### Patch Changes

- [`73b2fc243f544`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/73b2fc243f544) -
  Cleaning up getBrowserInfo which was behind experiment platform_editor_hydratable_ui and is now
  rolled out
- Updated dependencies

## 10.2.12

### Patch Changes

- Updated dependencies

## 10.2.11

### Patch Changes

- Updated dependencies

## 10.2.10

### Patch Changes

- Updated dependencies

## 10.2.9

### Patch Changes

- [`7b7c52dff5d7d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7b7c52dff5d7d) -
  Fix eslint violations for type import syntax
- Updated dependencies

## 10.2.8

### Patch Changes

- Updated dependencies

## 10.2.7

### Patch Changes

- [`ddd049a745d38`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ddd049a745d38) -
  Internal change to how legacy colors are applied. No visual changes.
- Updated dependencies

## 10.2.6

### Patch Changes

- Updated dependencies

## 10.2.5

### Patch Changes

- [`14803a836f641`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/14803a836f641) -
  Update README.md and 0-intro.tsx
- Updated dependencies

## 10.2.4

### Patch Changes

- Updated dependencies

## 10.2.3

### Patch Changes

- Updated dependencies

## 10.2.2

### Patch Changes

- [`b42704f7ca9d8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b42704f7ca9d8) -
  Clean up stale feature flag `platform_editor_media_insert_check` (final value: `true`). The
  flag-gated code paths are now the default behaviour — media insert popup is shown via
  `mediaInsert` plugin when available, falling back to the legacy `showMediaPicker`.

## 10.2.1

### Patch Changes

- Updated dependencies

## 10.2.0

### Minor Changes

- [`3778325d7b086`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3778325d7b086) -
  Fix save button disable in editor

### Patch Changes

- Updated dependencies

## 10.1.13

### Patch Changes

- Updated dependencies

## 10.1.12

### Patch Changes

- [`1229e42f9f503`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1229e42f9f503) -
  fix layout shift issue and initial size issue on legacy media
- Updated dependencies

## 10.1.11

### Patch Changes

- Updated dependencies

## 10.1.10

### Patch Changes

- Updated dependencies

## 10.1.9

### Patch Changes

- [`a3b34e2d09709`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a3b34e2d09709) -
  Cleanup experiment platform_editor_add_aria_checked_to_inline_img_btn - ships the enabled code
  path (selected: false on inline image button)
- Updated dependencies

## 10.1.8

### Patch Changes

- Updated dependencies

## 10.1.7

### Patch Changes

- Updated dependencies

## 10.1.6

### Patch Changes

- Updated dependencies

## 10.1.5

### Patch Changes

- Updated dependencies

## 10.1.4

### Patch Changes

- [`5892e575833a1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5892e575833a1) -
  Internal changes to remove unnecessary token fallbacks and imports from `@atlaskit/theme`
- Updated dependencies

## 10.1.3

### Patch Changes

- Updated dependencies

## 10.1.2

### Patch Changes

- [`ca2338799c141`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ca2338799c141) -
  [ux] Fix media cards and media singles to use the correct border radius in the editor, renderer
  and inline media player.
- Updated dependencies

## 10.1.1

### Patch Changes

- Updated dependencies

## 10.1.0

### Minor Changes

- [`6e25e8bbb01c3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6e25e8bbb01c3) -
  [ux] Adds mediaViewerExtensions prop to media-viewer/src/header and threads it through parents.
  Allows callers to pass in additional buttons to the image / video preview'

### Patch Changes

- Updated dependencies

## 10.0.11

### Patch Changes

- [`0d04e250bdf4b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0d04e250bdf4b) -
  [ux] Making submenus for media (color/size) and table (background color) consistent with ADS and
  fixing incorrect gate mocking in editor-plugin-ai-tests
- Updated dependencies

## 10.0.10

### Patch Changes

- [`46ff42199054d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/46ff42199054d) -
  Cleans up experiment platform_editor_eslint_suppression_fix
- Updated dependencies

## 10.0.9

### Patch Changes

- Updated dependencies

## 10.0.8

### Patch Changes

- [`7428d9bf3aa13`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7428d9bf3aa13) -
  Clean up platform_synced_block_patch_5 feature gate
- Updated dependencies

## 10.0.7

### Patch Changes

- Updated dependencies

## 10.0.6

### Patch Changes

- [`be5f64b1c1011`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/be5f64b1c1011) -
  [ux] Patch for image editor tool bar border drop downUI size
- Updated dependencies

## 10.0.5

### Patch Changes

- Updated dependencies

## 10.0.4

### Patch Changes

- Updated dependencies

## 10.0.3

### Patch Changes

- Updated dependencies

## 10.0.2

### Patch Changes

- Updated dependencies

## 10.0.1

### Patch Changes

- Updated dependencies

## 10.0.0

### Patch Changes

- Updated dependencies

## 9.9.1

### Patch Changes

- [`31ee998a097db`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/31ee998a097db) -
  Replace expValEquals/expValEqualsNoExposure with editorExperiment for platform_synced_block
  experiment checks
- Updated dependencies

## 9.9.0

### Minor Changes

- [`528cef02f2f27`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/528cef02f2f27) -
  EDITOR-5532 improve duplicate media error handling in editor

### Patch Changes

- Updated dependencies

## 9.8.1

### Patch Changes

- Updated dependencies

## 9.8.0

### Minor Changes

- [`17119fb95e0a4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/17119fb95e0a4) -
  [EDITOR-3747](https://hello.jira.atlassian.cloud/browse/EDITOR-3747) - clean up
  platform_editor_ssr_renderer experiment

### Patch Changes

- Updated dependencies

## 9.7.3

### Patch Changes

- [`c28209fcfdfd2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c28209fcfdfd2) -
  [ENGHEALTH-46817] Resolving eslint suppressions for accessibility violations
- Updated dependencies

## 9.7.2

### Patch Changes

- Updated dependencies

## 9.7.1

### Patch Changes

- Updated dependencies

## 9.7.0

### Minor Changes

- [`27de3457c3a79`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/27de3457c3a79) -
  EDITOR-5532 add context to media error events

### Patch Changes

- Updated dependencies

## 9.6.4

### Patch Changes

- Updated dependencies

## 9.6.3

### Patch Changes

- Updated dependencies

## 9.6.2

### Patch Changes

- Updated dependencies

## 9.6.1

### Patch Changes

- Updated dependencies

## 9.6.0

### Minor Changes

- [`88ce28af57fa3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/88ce28af57fa3) -
  Support starting createCommentExperience from editor media toolbar

## 9.5.8

### Patch Changes

- Updated dependencies

## 9.5.7

### Patch Changes

- Updated dependencies

## 9.5.6

### Patch Changes

- [`5ad6e24098de0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5ad6e24098de0) -
  tidy up fg platform_editor_media_video_check_fix_new
- Updated dependencies

## 9.5.5

### Patch Changes

- [`231bc5802c7de`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/231bc5802c7de) -
  fix stale node position issue in media single
- Updated dependencies

## 9.5.4

### Patch Changes

- Updated dependencies

## 9.5.3

### Patch Changes

- Updated dependencies

## 9.5.2

### Patch Changes

- Updated dependencies

## 9.5.1

### Patch Changes

- Updated dependencies

## 9.5.0

### Minor Changes

- [`c90ccf0c600ee`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c90ccf0c600ee) -
  Enable cross product/cross client copy and paste of Media files by including clientId during Copy
  operations.

### Patch Changes

- Updated dependencies

## 9.4.17

### Patch Changes

- [`f2da582faba66`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f2da582faba66) -
  Fix EES013 method-signature-style violations
- Updated dependencies

## 9.4.16

### Patch Changes

- Updated dependencies

## 9.4.15

### Patch Changes

- Updated dependencies

## 9.4.14

### Patch Changes

- [`d23c1256b236c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d23c1256b236c) -
  Disabled image editing for gifs

## 9.4.13

### Patch Changes

- Updated dependencies

## 9.4.12

### Patch Changes

- Updated dependencies

## 9.4.11

### Patch Changes

- Updated dependencies

## 9.4.10

### Patch Changes

- [`5e2874bf0d495`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5e2874bf0d495) -
  Cleanup exp platform_editor_nested_media_selection_fix
- Updated dependencies

## 9.4.9

### Patch Changes

- Updated dependencies

## 9.4.8

### Patch Changes

- Updated dependencies

## 9.4.7

### Patch Changes

- Updated dependencies

## 9.4.6

### Patch Changes

- Updated dependencies

## 9.4.5

### Patch Changes

- [`23b8923f86fb9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/23b8923f86fb9) -
  swap feature gate platform_editor_media_video_check_fix with
  platform_editor_media_video_check_fix_new

## 9.4.4

### Patch Changes

- Updated dependencies

## 9.4.3

### Patch Changes

- [`0a9962a3aa24c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0a9962a3aa24c) -
  tidy up experiment platform_editor_resizer_styles_cleanup
- Updated dependencies

## 9.4.2

### Patch Changes

- [`688d81c54687e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/688d81c54687e) -
  fix media client config undefined issue in media node
- Updated dependencies

## 9.4.1

### Patch Changes

- Updated dependencies

## 9.4.0

### Minor Changes

- [`f552961081787`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f552961081787) -
  Removed the editing button from the toolbar for external media Introduced cropping for image
  editing

### Patch Changes

- Updated dependencies

## 9.3.3

### Patch Changes

- [`0457795b04c62`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0457795b04c62) -
  EDITOR-4396 Media toolbar button doesn't when missing the mediaInsert Plugin

## 9.3.2

### Patch Changes

- [`f0aa021b562bb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f0aa021b562bb) -
  Updated with default media provider and handle optional view in media state
- Updated dependencies

## 9.3.1

### Patch Changes

- [`17e77ddc106cc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/17e77ddc106cc) -
  Added basic image modal tests for editor-plugin-media-editing Added image-edit-toolbar-button into
  the editor media testing toolbar Imported media editing plugin into the editor test helper
- Updated dependencies

## 9.3.0

### Minor Changes

- [`12da6b7aac3a9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/12da6b7aac3a9) -
  add support of disable resize handles in resizable media single

## 9.2.0

### Minor Changes

- [`ca937489954b8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ca937489954b8) -
  Introduce new insertMediaSingle on media plugin and deprecate old action version.

### Patch Changes

- Updated dependencies

## 9.1.1

### Patch Changes

- [`fabf67c3ca239`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fabf67c3ca239) -
  EDITOR-4191 Use node selection for all nodes selected via drag handle

## 9.1.0

### Minor Changes

- [`00e69e0b7c839`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/00e69e0b7c839) -
  Clean up and removal of the `platform-visual-refresh-icons` feature flag.

### Patch Changes

- Updated dependencies

## 9.0.1

### Patch Changes

- [`b429c01ce6af9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b429c01ce6af9) -
  icon migration entry point update
- [`1c2342ca6f2b0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1c2342ca6f2b0) -
  tidy up fg platform_editor_ssr_media, clean up lazy node view for media, and fix re-mount issue in
  media group
- Updated dependencies

## 9.0.0

### Patch Changes

- Updated dependencies

## 8.10.0

### Minor Changes

- [`3323827ca91e6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3323827ca91e6) -
  [ux] EDITOR-4139 Refactor existing image editing functionality into its own plugin
  editor-plugin-media-editing

### Patch Changes

- Updated dependencies

## 8.9.0

### Minor Changes

- [`bb5f3706afa84`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bb5f3706afa84) -
  fix media card dimensions on load for ssr

### Patch Changes

- Updated dependencies

## 8.8.0

### Minor Changes

- [`82d57d01a0f61`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/82d57d01a0f61) -
  Distinguish between collab offline and internet offline cases for connectivity mode

### Patch Changes

- Updated dependencies

## 8.7.2

### Patch Changes

- Updated dependencies

## 8.7.1

### Patch Changes

- Updated dependencies

## 8.7.0

### Minor Changes

- [`79b6f0fef0ecb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/79b6f0fef0ecb) -
  Added a modal upon clicking the image editing button

### Patch Changes

- [`53aef9589ca55`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/53aef9589ca55) -
  [EDITOR-3786] Make sure that for any check of `cc_editor_ai_content_mode` &&
  `platform_editor_content_mode_button_mvp` in the code we are also checking
  `confluence_compact_text_format`
- Updated dependencies

## 8.6.1

### Patch Changes

- [`b6a737b41d065`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b6a737b41d065) -
  Clean up experiment platform_editor_fix_clone_nesting_exp
- Updated dependencies

## 8.6.0

### Minor Changes

- [`762b79e21f96a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/762b79e21f96a) -
  Migrated and cleaned up legacy iconography usage.

### Patch Changes

- Updated dependencies

## 8.5.2

### Patch Changes

- [`90abe9b926a6f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/90abe9b926a6f) -
  Icon entrypoint migration
- Updated dependencies

## 8.5.1

### Patch Changes

- Updated dependencies

## 8.5.0

### Minor Changes

- [`6ecbe7ee10388`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6ecbe7ee10388) -
  Started an experiment on image editing, added a button in the floating toolbar

### Patch Changes

- Updated dependencies

## 8.4.19

### Patch Changes

- Updated dependencies

## 8.4.18

### Patch Changes

- [`840338033507a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/840338033507a) -
  Migrating custom icons behind feature flag.

## 8.4.17

### Patch Changes

- [`1083b6f1f8eb2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1083b6f1f8eb2) -
  [ux] Fix issues where media is selected when a parent node is selected
- Updated dependencies

## 8.4.16

### Patch Changes

- [`1344d6deac8a3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1344d6deac8a3) -
  provide better max dimensions to media to fix blurry image on load
- [`e3779b75fdeca`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e3779b75fdeca) -
  EDITOR-1643 Promote syncBlock and bodiedSyncBlock to full schema
- Updated dependencies

## 8.4.15

### Patch Changes

- [`55920a92e882a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/55920a92e882a) -
  tsignores added for help-center local consumpton removed
- Updated dependencies

## 8.4.14

### Patch Changes

- [`5d8ba7e59f96f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5d8ba7e59f96f) -
  simplify the media single resizer classnames
- Updated dependencies

## 8.4.13

### Patch Changes

- Updated dependencies

## 8.4.12

### Patch Changes

- [`4d676bbdb3ce6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4d676bbdb3ce6) -
  ts-ignore added temporarily to unblock local consumption for help-center, will be removed once
  project refs are setup
- Updated dependencies

## 8.4.11

### Patch Changes

- [`a05464ea42678`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a05464ea42678) -
  EDITOR-2791 bump adf-schema
- Updated dependencies

## 8.4.10

### Patch Changes

- [`98517a05bfada`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/98517a05bfada) -
  fix styling for full-width and wide media single
- Updated dependencies

## 8.4.9

### Patch Changes

- [`768cc7c86e0af`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/768cc7c86e0af) -
  [FG-CLEANUP] platform_editor_track_media_fail_to_insert
- Updated dependencies

## 8.4.8

### Patch Changes

- [`dbf82f5cfa21e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dbf82f5cfa21e) -
  fix media border styles mutation
- Updated dependencies

## 8.4.7

### Patch Changes

- Updated dependencies

## 8.4.6

### Patch Changes

- Updated dependencies

## 8.4.5

### Patch Changes

- [`9f7ed79776010`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9f7ed79776010) -
  [EDF-2767] Better documentation on features that cannot be rolled back - starting on attribute
  allowPixelResizing
- Updated dependencies

## 8.4.4

### Patch Changes

- [`dba0cb8c22976`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dba0cb8c22976) -
  Cleans up FG platform_editor_fix_media_card_removal
- Updated dependencies

## 8.4.3

### Patch Changes

- [`da82d015556d4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/da82d015556d4) -
  Fix a bug where repeatedly cloning the media plugin state would cause severe performance
  degradation over time
- Updated dependencies

## 8.4.2

### Patch Changes

- [`21fe79119fe74`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/21fe79119fe74) -
  EDITOR-2447 Bump adf-schema to 51.3.2
- Updated dependencies

## 8.4.1

### Patch Changes

- [`c28cd65d12c24`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c28cd65d12c24) -
  EDITOR-2447 Bump adf-schema to 51.3.1
- Updated dependencies

## 8.4.0

### Minor Changes

- [`641ffaa365b47`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/641ffaa365b47) -
  [ux] add prevent auto focus after uploading support

## 8.3.1

### Patch Changes

- [`507be0327d12c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/507be0327d12c) -
  [ux] ED-29558 [Jira] Media element toolbar 'resize' doesn't work
- Updated dependencies

## 8.3.0

### Minor Changes

- [`e5f402044b1c6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e5f402044b1c6) -
  Add media render error analytics

### Patch Changes

- [`2352f7c910f27`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2352f7c910f27) -
  upgrade use of browser util
- Updated dependencies

## 8.2.1

### Patch Changes

- [`5771b6f88f16a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5771b6f88f16a) -
  Clean up platform_editor_fix_image_size_diff_during_ssr
- Updated dependencies

## 8.2.0

### Minor Changes

- [`5167552fe1a93`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5167552fe1a93) -
  [EDITOR-2339] Bump @atlaskit/adf-schema to 51.3.0

### Patch Changes

- [`2bdec5e9ec1c9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2bdec5e9ec1c9) -
  [EDITOR-442] Cleans up FG platform_editor_add_media_from_url_rollout
- Updated dependencies

## 8.1.5

### Patch Changes

- Updated dependencies

## 8.1.4

### Patch Changes

- [`5c07f0d4e428f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5c07f0d4e428f) -
  [EDITOR-1998] Make media captions follow dense/ compact content mode
- Updated dependencies

## 8.1.3

### Patch Changes

- Updated dependencies

## 8.1.2

### Patch Changes

- [`ef001bf65d48f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ef001bf65d48f) -
  Remove usage of `platform_editor_toolbar_aifc` inside editor packages - instead rely on checking
  for new toolbar plugin option, make `enableNewToolbarExperience` mandatory for consumers to opt in
  to new toolbar experience
- Updated dependencies

## 8.1.1

### Patch Changes

- [`bb3c94399895a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bb3c94399895a) -
  [CONFCLOUD-82847] Fixes a bug where users cannot delete the last media card in a filmstrip using
  the delete button in the floating toolbar

## 8.1.0

### Minor Changes

- [`2e913b897ced3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2e913b897ced3) -
  [https://product-fabric.atlassian.net/browse/ED-29463](ED-29463) - clean up
  platform_editor_media_card_vc_wrapper_attribute Statsig experiment

### Patch Changes

- Updated dependencies

## 8.0.1

### Patch Changes

- Updated dependencies

## 8.0.0

### Patch Changes

- Updated dependencies

## 7.3.0

### Minor Changes

- [`687c1b8fa7801`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/687c1b8fa7801) -
  EDITOR-1566 bump adf-schema + update validator

### Patch Changes

- Updated dependencies

## 7.2.6

### Patch Changes

- Updated dependencies

## 7.2.5

### Patch Changes

- Updated dependencies

## 7.2.4

### Patch Changes

- [`6b6eca9cee16d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6b6eca9cee16d) -
  Switch to use editorExperiment to use productKey for responsive preview panel changes.
- Updated dependencies

## 7.2.3

### Patch Changes

- [`f789827e18f93`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f789827e18f93) -
  FD-92214 clean up fg platform_editor_multi_images_overridden_upload_fix
- [`6fb79942fc3a5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6fb79942fc3a5) -
  Internal changes to how borders are applied.
- Updated dependencies

## 7.2.2

### Patch Changes

- [`1c474ad18f3ac`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1c474ad18f3ac) -
  [ED-28566] Clean up platform_editor_controls_patch_15
- Updated dependencies

## 7.2.1

### Patch Changes

- [`28ca2de894404`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/28ca2de894404) -
  ENGHEALTH-40158 fix inline image button in media element menu missing aria-checked when unselected
- [`39f3b00f65aa0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/39f3b00f65aa0) -
  NOISSUE: Patches emotion CSS exports in various editor packages
- Updated dependencies

## 7.2.0

### Minor Changes

- [`b367661ba720e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b367661ba720e) -
  EDITOR-1562 bump adf-schema for afm

### Patch Changes

- Updated dependencies

## 7.1.0

### Minor Changes

- [`64ec65231b4cf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/64ec65231b4cf) -
  EDITOR-1568 bump adf-schema for afm

### Patch Changes

- Updated dependencies

## 7.0.1

### Patch Changes

- Updated dependencies

## 7.0.0

### Patch Changes

- [`0d0fe7a300841`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0d0fe7a300841) -
  Cleanup platform_editor_usesharedpluginstatewithselector experiment
  - BREAKING CHANGE: sharedPluginStateHookMigratorFactory is deleted from @atlaskit/editor-common

- Updated dependencies

## 6.2.1

### Patch Changes

- [`8c22cc3a06ba9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8c22cc3a06ba9) -
  FD-85117 clean up fg platform_editor_axe_leading_paragraph_from_media
- Updated dependencies

## 6.2.0

### Minor Changes

- [`c0113eeccb2df`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c0113eeccb2df) -
  [ux] ED-29120 add a new config option for default editor preset
  (`toolbar.enableNewToolbarExperience`) which allows the new toolbar to be disabled. This is needed
  for editors that can't be excluded at the experiment level.

### Patch Changes

- Updated dependencies

## 6.1.0

### Minor Changes

- [`a498274ad526d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a498274ad526d) -
  Allow hiding of the 'Media' quick-insert option using `disableQuickInsert` boolean option

### Patch Changes

- Updated dependencies

## 6.0.3

### Patch Changes

- [`db97eb262cc5a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/db97eb262cc5a) -
  replace platform_editor_toolbar_aifc with separate experiements for jira and confluence
- Updated dependencies

## 6.0.2

### Patch Changes

- [`255837cfba315`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/255837cfba315) -
  Internal changes to how border radius is applied.
- Updated dependencies

## 6.0.1

### Patch Changes

- [`e5001e144b74e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e5001e144b74e) -
  Internal changes to how border radius is applied.
- Updated dependencies

## 6.0.0

### Patch Changes

- [`eaaa054620847`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/eaaa054620847) -
  Cleanup media toolbar performance experiment
- Updated dependencies

## 5.4.4

### Patch Changes

- [`15d43fdcf6ec2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/15d43fdcf6ec2) -
  PR to cleanup platform_editor_usesharedpluginstatewithselector for `media`
- Updated dependencies

## 5.4.3

### Patch Changes

- [`c2f5cb191fe33`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c2f5cb191fe33) -
  PR to cleanup platform_editor_usesharedpluginstatewithselector for `media`
- Updated dependencies

## 5.4.2

### Patch Changes

- [`a2cd8c46a3e94`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a2cd8c46a3e94) -
  EDITOR-1442 Bump adf-schema
- Updated dependencies

## 5.4.1

### Patch Changes

- [`20a5aa8c4e7a0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/20a5aa8c4e7a0) -
  Removed gridSize import. No visual changes.
- Updated dependencies

## 5.4.0

### Minor Changes

- [`180ac73668d0b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/180ac73668d0b) -
  Debounced media single rendering

### Patch Changes

- Updated dependencies

## 5.3.1

### Patch Changes

- Updated dependencies

## 5.3.0

### Minor Changes

- [`be641b962b3ca`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/be641b962b3ca) -
  Debounced media inline rendering
- [`a994e589f089b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a994e589f089b) -
  Debounced media group rendering
- [`b78d65b49af6a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b78d65b49af6a) -
  Debounced media nodeview rendering

### Patch Changes

- Updated dependencies

## 5.2.14

### Patch Changes

- [`265c1bf0cefa4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/265c1bf0cefa4) -
  Sorted type and interface props to improve Atlaskit docs
- Updated dependencies

## 5.2.13

### Patch Changes

- Updated dependencies

## 5.2.12

### Patch Changes

- [`57b19274b9fdd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/57b19274b9fdd) -
  EDITOR-1373 Bump adf-schema version
- Updated dependencies

## 5.2.11

### Patch Changes

- [`20d3223b57972`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/20d3223b57972) -
  Opted out of debounced portal provider
- [`2af42ad93c3e0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2af42ad93c3e0) -
  Internal changes to use tokens for border radius.
- Updated dependencies

## 5.2.10

### Patch Changes

- Updated dependencies

## 5.2.9

### Patch Changes

- Updated dependencies

## 5.2.8

### Patch Changes

- [#200948](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/200948)
  [`8dd9a944113d5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8dd9a944113d5) -
  Opt out of throttling rendering
- Updated dependencies

## 5.2.7

### Patch Changes

- [#199487](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/199487)
  [`859430405e506`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/859430405e506) -
  ED-28970 remove platform_editor_inline_resize_media_to_edge
- [#199353](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/199353)
  [`f2d4ca35574b8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f2d4ca35574b8) -
  Internal changes to how border radius values are applied. No visual change.
- Updated dependencies

## 5.2.6

### Patch Changes

- [#195649](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/195649)
  [`231bb33e06dfe`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/231bb33e06dfe) -
  EDITOR-1131 Bump adf-schema version to 50.2.0
- Updated dependencies

## 5.2.5

### Patch Changes

- Updated dependencies

## 5.2.4

### Patch Changes

- [#191913](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/191913)
  [`6d1e56695e91d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6d1e56695e91d) -
  EDITOR-1131 Bump adf-schema package to 50.0.0
- Updated dependencies

## 5.2.3

### Patch Changes

- [#190588](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/190588)
  [`b22e308cfd320`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b22e308cfd320) -
  Replace experiment key platform_editor_useSharedPluginStateSelector with
  platform_editor_useSharedPluginStateWithSelector
- Updated dependencies

## 5.2.2

### Patch Changes

- [#189903](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/189903)
  [`f5ccd32e607db`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f5ccd32e607db) -
  [ED-28567] Add/remove missing/extra separators in media, table and panel toolbars shown in Jira
- Updated dependencies

## 5.2.1

### Patch Changes

- [#188952](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/188952)
  [`1a88e6e2601ae`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1a88e6e2601ae) -
  Migrated usage of renamed/deprecated icons
- Updated dependencies

## 5.2.0

### Minor Changes

- [#189314](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/189314)
  [`22c6251496010`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/22c6251496010) -
  Exported missing types that were already being inferred from existing exports

### Patch Changes

- Updated dependencies

## 5.1.8

### Patch Changes

- [#188597](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/188597)
  [`4de5a96f3e24c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4de5a96f3e24c) -
  [ED-28523] Enable new editor element toolbars UI for Jira
- Updated dependencies

## 5.1.7

### Patch Changes

- [#185940](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/185940)
  [`456bee393c4d3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/456bee393c4d3) -
  [ux] When editor-area is less than 768px wide, we reduce editor gutters to 24px in Full-page
  editor.
- Updated dependencies

## 5.1.6

### Patch Changes

- [#187144](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/187144)
  [`a16147d8fbdfe`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a16147d8fbdfe) -
  Bump @atlaskit/adf-schema to v49.0.5
- Updated dependencies

## 5.1.5

### Patch Changes

- [#184968](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/184968)
  [`a52007f9eed36`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a52007f9eed36) -
  Introduce a performance experiment to avoid running media floating toolbar code unless selected.
- Updated dependencies

## 5.1.4

### Patch Changes

- [#184004](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/184004)
  [`a08a65a80b5a3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a08a65a80b5a3) -
  [ux] Ensure data security policy enforced for download buttons in mediaInline and mediaSingle
  floating toolbars
- Updated dependencies

## 5.1.3

### Patch Changes

- Updated dependencies

## 5.1.2

### Patch Changes

- [#182839](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/182839)
  [`81f1c3383bdab`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/81f1c3383bdab) -
  refactor: use useSharedPluginStateWithSelector instead of useSharedPluginStateSelector
- Updated dependencies

## 5.1.1

### Patch Changes

- Updated dependencies

## 5.1.0

### Minor Changes

- [#175869](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/175869)
  [`e7f822af7edc1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e7f822af7edc1) -
  Updated usages of deprecated icons with replacement icons

### Patch Changes

- Updated dependencies

## 5.0.1

### Patch Changes

- [#172541](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/172541)
  [`6da45cbd2c77f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6da45cbd2c77f) -
  clean up FF for batch media update attributes
- Updated dependencies

## 5.0.0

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

## 4.1.6

### Patch Changes

- [#180346](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/180346)
  [`d00d1d362bd18`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d00d1d362bd18) -
  ED-28086 Clean up platform_editor_no_cursor_on_live_doc_init
- Updated dependencies

## 4.1.5

### Patch Changes

- [#180410](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/180410)
  [`04eb4c41a97ee`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/04eb4c41a97ee) -
  [ux] [ED-27804] Update alt text icon for media toolbar

## 4.1.4

### Patch Changes

- Updated dependencies

## 4.1.3

### Patch Changes

- [#177941](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/177941)
  [`982a4695e943c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/982a4695e943c) -
  [ux] Make isVideoFile default to false to prevent 320px limitation
- Updated dependencies

## 4.1.2

### Patch Changes

- [#173895](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/173895)
  [`6e123631d7c26`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6e123631d7c26) -
  Clean up platform_editor_interaction_api_refactor
- Updated dependencies

## 4.1.1

### Patch Changes

- [#174513](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/174513)
  [`9190f78c5c704`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9190f78c5c704) -
  Remove platform_editor_exp_disable_lnv experiment key.
- Updated dependencies

## 4.1.0

### Minor Changes

- [#172447](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/172447)
  [`06e9b6904aff2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/06e9b6904aff2) -
  [https://product-fabric.atlassian.net/browse/ED-27984](ED-27984) - clean up
  platform_editor_react18_phase2**media_single and platform_editor_react18_phase2**media_single_jira
  FFs

## 4.0.0

### Minor Changes

- [#169011](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/169011)
  [`8b33fc800cc29`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8b33fc800cc29) -
  Using viewAndUploadMediaClientConfig to enable Video Captions upload and delete from Media Card

### Patch Changes

- Updated dependencies

## 3.2.0

### Minor Changes

- [#172247](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/172247)
  [`67d04382f5777`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/67d04382f5777) -
  Add data-media-vc-wrapper to ProseMirror media signle node

### Patch Changes

- Updated dependencies

## 3.1.0

### Minor Changes

- [#170742](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/170742)
  [`9c026e8d50959`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9c026e8d50959) -
  Add data-media-vc-wrapper attribute to Editor MediaCardWrapper component

### Patch Changes

- Updated dependencies

## 3.0.15

### Patch Changes

- Updated dependencies

## 3.0.14

### Patch Changes

- Updated dependencies

## 3.0.13

### Patch Changes

- [#165113](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/165113)
  [`867bcb05452bf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/867bcb05452bf) -
  Cleaned up platform_editor_controls_patch_analytics and platform_editor_controls_patch_analytics_2
- Updated dependencies

## 3.0.12

### Patch Changes

- Updated dependencies

## 3.0.11

### Patch Changes

- [#163183](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/163183)
  [`90c987607095d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/90c987607095d) -
  Disable lazy node view behind an experiment
- Updated dependencies

## 3.0.10

### Patch Changes

- [#161063](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/161063)
  [`1a976ba4cbdc4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1a976ba4cbdc4) -
  [ED-26871] Remove icon fallback for toolbar icons and create an utility function that returns size
  option dropdown config for inline and block node types
- Updated dependencies

## 3.0.9

### Patch Changes

- Updated dependencies

## 3.0.8

### Patch Changes

- Updated dependencies

## 3.0.7

### Patch Changes

- [#159390](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/159390)
  [`cc1d530fb6ed2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cc1d530fb6ed2) -
  [ux] [ED-28074] Fix media selection state and remove css-based targeting
- Updated dependencies

## 3.0.6

### Patch Changes

- [#157322](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/157322)
  [`0e61040734cef`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0e61040734cef) -
  [ED-27842] Consolidate extraneous no_cursor flags into one flag for full rollout
- Updated dependencies

## 3.0.5

### Patch Changes

- [#154892](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/154892)
  [`406f074dcf056`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/406f074dcf056) -
  [ux] When media's floating toolbar option's popups for "Alt text", "Add link" or "Resize" are
  closed by space key press, the focus should be set on "View more" button.

## 3.0.4

### Patch Changes

- [#153009](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/153009)
  [`c8a0f30534d85`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c8a0f30534d85) -
  Refactor to use sharedPluginStateHookMigratorFactory
- Updated dependencies

## 3.0.3

### Patch Changes

- [#153256](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/153256)
  [`3644fbe36073d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3644fbe36073d) -
  [ux] When ViewAll dropdown closes via ESC key press or submenus close via ESC or Enter, the focus
  is set on ViewAll button.
- Updated dependencies

## 3.0.2

### Patch Changes

- Updated dependencies

## 3.0.1

### Patch Changes

- [#150219](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/150219)
  [`8f6e3a7613db0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8f6e3a7613db0) -
  Fixes invalid css comments in template literal styles
- [#150731](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/150731)
  [`e21eb5fc3b241`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e21eb5fc3b241) -
  ED-27860 Fix media deleted events and update inputMethod to floatingToolbar for expands
- Updated dependencies

## 3.0.0

### Patch Changes

- [#149482](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/149482)
  [`1f1f73876c3c8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1f1f73876c3c8) -
  ED-27860 Add analytics for copy and delete button in floating toolbars
- Updated dependencies

## 2.7.3

### Patch Changes

- [#148591](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/148591)
  [`035d279540218`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/035d279540218) -
  Clean up platform_editor_render_media_viewer_as_inline
- Updated dependencies

## 2.7.2

### Patch Changes

- [#149374](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/149374)
  [`8ceea3e0f2f07`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8ceea3e0f2f07) -
  ENGHEALTH-8721 use design token for colour in media border colour button border
- Updated dependencies

## 2.7.1

### Patch Changes

- [#146359](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/146359)
  [`cb179949b078a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cb179949b078a) -
  Migrate media to use useSharedPluginStateSelector
- [#147618](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/147618)
  [`3069d34098b9e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3069d34098b9e) -
  Fix image size difference during SSR
- [#147467](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/147467)
  [`cce4ef288b918`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cce4ef288b918) -
  [EDITOR-633] Fire document failedToInsert event when media inline fails to be inserted
- Updated dependencies

## 2.7.0

### Minor Changes

- [#143009](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/143009)
  [`6711c20c022e4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6711c20c022e4) -
  [UX-3339] Adds a configuration for media insert to only allow for external links.

## 2.6.7

### Patch Changes

- [#146103](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/146103)
  [`de3c759c70129`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/de3c759c70129) -
  [ux] ED-26971 Update media toolbar icons and show resize option in disabled state for inline media

## 2.6.6

### Patch Changes

- [#144194](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/144194)
  [`542b82e03416e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/542b82e03416e) -
  [ux] Remove separators within group in Editor floating toolbar
- Updated dependencies

## 2.6.5

### Patch Changes

- [#144182](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/144182)
  [`94ee57c2be328`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/94ee57c2be328) -
  A11Y-9934: Update aria labels to be translated and more accurate.
- Updated dependencies

## 2.6.4

### Patch Changes

- [#144829](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/144829)
  [`14b488c2295de`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/14b488c2295de) -
  [ux] ED27537 Update alignment dropdown in media and embed card floating toolbar
- Updated dependencies

## 2.6.3

### Patch Changes

- [#142352](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/142352)
  [`05903fde6d94d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/05903fde6d94d) -
  Internal change to use Compiled variant of `@atlaskit/primitives`.
- Updated dependencies

## 2.6.2

### Patch Changes

- [#140969](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/140969)
  [`b4ac22e73d43c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b4ac22e73d43c) -
  [ux] [ED-27253] hide selection states until editor has been interacted with
- Updated dependencies

## 2.6.1

### Patch Changes

- Updated dependencies

## 2.6.0

### Minor Changes

- [#123268](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/123268)
  [`f47a830143188`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f47a830143188) -
  Allow for passing in a resolved media provider to enable SSR'ing media in the editor

### Patch Changes

- [#140448](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/140448)
  [`1bbf6b1e2ade5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1bbf6b1e2ade5) -
  [HOT-116646] Fix inline media check
- Updated dependencies

## 2.5.0

### Minor Changes

- [#134613](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/134613)
  [`be20cc186939b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/be20cc186939b) -
  ED-26247 Remove feature flag platform_media_extended_resize_experience and replace it with a new
  media prop which defaults to false allowPixelResizing

### Patch Changes

- Updated dependencies

## 2.4.1

### Patch Changes

- [#139216](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/139216)
  [`e8f596d2b1910`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e8f596d2b1910) -
  [ux] Cleaned up platform_editor_controls_patch_1 FG
- Updated dependencies

## 2.4.0

### Minor Changes

- [#139139](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/139139)
  [`7f6b665d778dd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7f6b665d778dd) -
  [https://product-fabric.atlassian.net/browse/ED-27499](ED-27499) - the new
  `@atlassian/confluence-presets` package with Confluence `full-page` preset is created

### Patch Changes

- Updated dependencies

## 2.3.22

### Patch Changes

- [#137128](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/137128)
  [`9717d76a633ca`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9717d76a633ca) -
  [ux] Fix media custom toolbar position issue
- [#137153](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/137153)
  [`105ebf2f4f54b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/105ebf2f4f54b) -
  [ED-27125] This change is adding a feature gate to use the functional components for media nodes
  which will resolve the bug of attachment duplication when copying and pasting.
- Updated dependencies

## 2.3.21

### Patch Changes

- Updated dependencies

## 2.3.20

### Patch Changes

- [#135586](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/135586)
  [`3aeba66081612`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3aeba66081612) -
  ED-26593 Add missing i18n for editor control
- Updated dependencies

## 2.3.19

### Patch Changes

- [#134978](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/134978)
  [`e4ea317cdb9ac`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e4ea317cdb9ac) -
  [EDITOR-549] Update mediaInline usage behind fg platform_editor_remove_media_inline_feature_flag
- Updated dependencies

## 2.3.18

### Patch Changes

- Updated dependencies

## 2.3.17

### Patch Changes

- [#134468](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/134468)
  [`e312ec529d05a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e312ec529d05a) -
  [ux] Apply hover decoration when hovering on copy/delete button on overflow menu
- Updated dependencies

## 2.3.16

### Patch Changes

- [#131525](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/131525)
  [`cb8403ffb5a8b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cb8403ffb5a8b) -
  ENGHEALTH-23697 Iconography update for editor-plugin-media
- Updated dependencies

## 2.3.15

### Patch Changes

- [#131280](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/131280)
  [`9ff92ea2432f2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9ff92ea2432f2) -
  [ED-27082] Fix media overflow toolbar to show correct options + update separators between button
  groups
- Updated dependencies

## 2.3.14

### Patch Changes

- [#130717](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/130717)
  [`ee87c286f2f80`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ee87c286f2f80) -
  ED-27126 Multiple images upload overridden fix
- Updated dependencies

## 2.3.13

### Patch Changes

- [#130882](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/130882)
  [`df1c29f476539`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/df1c29f476539) -
  [ux] Adds a new i18n message and updates icons and tooltips on links, media and extensions.
- Updated dependencies

## 2.3.12

### Patch Changes

- [#128664](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/128664)
  [`abca3266336d9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/abca3266336d9) -
  [ED-23250] Remove form element from MediaFromUrl and consolidate experiments and feature flags in
  prepartion for jira release
- Updated dependencies

## 2.3.11

### Patch Changes

- [#128574](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/128574)
  [`cba34b8397ba2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cba34b8397ba2) -
  [ux] [ED-26973] Update floating toolbar for inline and thumbnail file
- Updated dependencies

## 2.3.10

### Patch Changes

- [#129550](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/129550)
  [`bee10fefc48ef`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bee10fefc48ef) -
  [ED-26955] Update check for external media

## 2.3.9

### Patch Changes

- [#128123](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/128123)
  [`ab71af4c9be90`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ab71af4c9be90) -
  [ux] [ED-26947] Implement media pixel resizing editor
- Updated dependencies

## 2.3.8

### Patch Changes

- Updated dependencies

## 2.3.7

### Patch Changes

- Updated dependencies

## 2.3.6

### Patch Changes

- Updated dependencies

## 2.3.5

### Patch Changes

- [#122997](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/122997)
  [`791cc6fffe214`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/791cc6fffe214) -
  Cleanup FF platform_editor_fix_edit_caption_on_edge
- [#122924](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/122924)
  [`cf36dece8da78`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cf36dece8da78) -
  [ED-26945] Hide overflow menu when resizing media single

## 2.3.4

### Patch Changes

- [#122831](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/122831)
  [`002ac06bd6251`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/002ac06bd6251) -
  [ED-26937] Fix broken typeaheads in inline comment editor
- [#122309](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/122309)
  [`7042c11d59f4c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7042c11d59f4c) -
  [ux] Add linking buttons to media
- Updated dependencies

## 2.3.3

### Patch Changes

- [#122379](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/122379)
  [`e0df50f1d4692`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e0df50f1d4692) -
  [ux] Not show pixel entry on media floating toolbar under editor control experiment

## 2.3.2

### Patch Changes

- [#122152](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/122152)
  [`c3187eef09138`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c3187eef09138) -
  [ux] Update editor floating toolbar icons
- Updated dependencies

## 2.3.1

### Patch Changes

- Updated dependencies

## 2.3.0

### Minor Changes

- [#120472](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/120472)
  [`73c800ab5f2fc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/73c800ab5f2fc) -
  ED-26766 update adf-schema from 47.2.1 to 47.6.0 and adf-schema-json from 1.27.0 to 1.31.0

### Patch Changes

- [#121822](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/121822)
  [`2316af8fbe07d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2316af8fbe07d) -
  [ux] Updates floating toolbar of the inline and media single by moving alt text option to the
  overflow menu.
- [#121533](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/121533)
  [`9efef36af09aa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9efef36af09aa) -
  Wire up the copy functionality in floating toolbar overflow menu
- Updated dependencies

## 2.2.5

### Patch Changes

- [#121092](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/121092)
  [`8cd08b738070d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8cd08b738070d) -
  [ux] Implemented full height separator as per design for media and card

## 2.2.4

### Patch Changes

- [#120999](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/120999)
  [`3d280e8a1e183`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3d280e8a1e183) -
  [ux] Moves media floating toolbar options to convert image from block to inline and back to a
  dropdown.
- [#120575](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/120575)
  [`0da64a47689b5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0da64a47689b5) -
  [ux] Add overflow menu on editor floating toolbar for media and card plugin

## 2.2.3

### Patch Changes

- Updated dependencies

## 2.2.2

### Patch Changes

- [#120533](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/120533)
  [`f1bec731e278f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f1bec731e278f) -
  Adds a `sideEffects` field to ensure this package does not have Compiled styles tree-shaken in the
  future to avoid an accidental regression.

  This is related to
  https://community.developer.atlassian.com/t/rfc-73-migrating-our-components-to-compiled-css-in-js/85953

## 2.2.1

### Patch Changes

- Updated dependencies

## 2.2.0

### Minor Changes

- [#117956](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/117956)
  [`cd2e59e78197e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cd2e59e78197e) -
  Tint transactions as dirty to prevent the change from being recognised as organic change

### Patch Changes

- Updated dependencies

## 2.1.0

### Minor Changes

- [#116463](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/116463)
  [`0c8145ed12aad`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0c8145ed12aad) -
  [ux] NARU-2555: conditionally disable toolbar download button, based on mediaClient
  enforceDataSecurityPolicy config

### Patch Changes

- [#117485](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/117485)
  [`e9a8d9ba26963`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e9a8d9ba26963) -
  Reorder icons, and remove some based on new editor controls. Changes under
  `editor_plugin_controls` experiment.
- Updated dependencies

## 2.0.1

### Patch Changes

- Updated dependencies

## 2.0.0

### Major Changes

- [#117363](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/117363)
  [`10a0f7f6c2027`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/10a0f7f6c2027) -
  This package's `peerDependencies` have been adjusted for `react` and/or `react-dom` to reflect the
  status of only supporting React 18 going forward. No explicit breaking change to React support has
  been made in this release, but this is to signify going forward, breaking changes for React 16 or
  React 17 may come via non-major semver releases.

  Please refer this community post for more details:
  https://community.developer.atlassian.com/t/rfc-78-dropping-support-for-react-16-and-rendering-in-a-react-18-concurrent-root-in-jira-and-confluence/87026

### Patch Changes

- Updated dependencies

## 1.45.4

### Patch Changes

- Updated dependencies

## 1.45.3

### Patch Changes

- Updated dependencies

## 1.45.2

### Patch Changes

- [#112186](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/112186)
  [`9462d8ca2405a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9462d8ca2405a) -
  Bump adf-schema to 47.2.1
- Updated dependencies

## 1.45.1

### Patch Changes

- [#112160](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/112160)
  [`00ccb71f91143`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/00ccb71f91143) -
  ED-26483 cleanup platform_editor_media_interaction_improvements

## 1.45.0

### Minor Changes

- [#105322](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/105322)
  [`8876083532adc`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8876083532adc) -
  Bumped editor-prosemirror version to 7.0.0

### Patch Changes

- Updated dependencies

## 1.44.14

### Patch Changes

- Updated dependencies

## 1.44.13

### Patch Changes

- [#107782](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/107782)
  [`bc422d0adbbb5`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/bc422d0adbbb5) -
  [ux] ED-26378 remove editor_nest_media_and_codeblock_in_quotes_jira
- [#107782](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/107782)
  [`cccc7a8347929`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/cccc7a8347929) -
  [ux] ED-26378 Remove editor_nest_media_and_codeblock_in_quotes_jira and
  nestMediaAndCodeblockInQuote
- Updated dependencies

## 1.44.12

### Patch Changes

- Updated dependencies

## 1.44.11

### Patch Changes

- Updated dependencies

## 1.44.10

### Patch Changes

- [#107786](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/107786)
  [`cbb228ee58b88`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/cbb228ee58b88) -
  [ux] ED-26403 remove added paragraphs when adding media to document

## 1.44.9

### Patch Changes

- Updated dependencies

## 1.44.8

### Patch Changes

- [#105278](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/105278)
  [`3fb1e0a806ca3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3fb1e0a806ca3) -
  [ux] ED-25716 fixes issue with copying media nodes on safari when
  platform_editor_exp_lazy_node_views is enabled
- Updated dependencies

## 1.44.7

### Patch Changes

- Updated dependencies

## 1.44.6

### Patch Changes

- Updated dependencies

## 1.44.5

### Patch Changes

- [#103673](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/103673)
  [`41cc17bdee600`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/41cc17bdee600) -
  Replaced feature gate "platform_media_copy_and_paste_v2" with "platform_media_cross_client_copy"
  to avoid releasing to users with broken versions in cache
- Updated dependencies

## 1.44.4

### Patch Changes

- Updated dependencies

## 1.44.3

### Patch Changes

- [#102478](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/102478)
  [`da114a3262eae`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/da114a3262eae) -
  Fixed deep copying of media single and group when provided with "editor" in copy scope
- [#102671](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/102671)
  [`6bad93b42f720`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6bad93b42f720) -
  File copy v2 endpoint will only be used when copyWithToken fails as the intents are not registered
  using copy button
- Updated dependencies

## 1.44.2

### Patch Changes

- [#100007](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/100007)
  [`afe0edcf9ef4a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/afe0edcf9ef4a) -
  added toggle so comments on media are disabled when offline :)

## 1.44.1

### Patch Changes

- Updated dependencies

## 1.44.0

### Minor Changes

- [#101768](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/101768)
  [`071c13f4f064f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/071c13f4f064f) -
  Added mediaShallowCopyScope to editor to enable the deep copying of media from different editor
  even within the same Context

## 1.43.14

### Patch Changes

- [#99761](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/99761)
  [`5198e1423c62c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5198e1423c62c) -
  ED-25404 remove extra paragraphs added to media single nodes

## 1.43.13

### Patch Changes

- Updated dependencies

## 1.43.12

### Patch Changes

- [#99080](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/99080)
  [`8b2f0af25c400`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8b2f0af25c400) -
  [ux] ED-26062: Removed icon blue borders when selected

## 1.43.11

### Patch Changes

- Updated dependencies

## 1.43.10

### Patch Changes

- [#98950](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/98950)
  [`497556595c03a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/497556595c03a) -
  ED-26125 remove fg platform_editor_media_previewer_bugfix

## 1.43.9

### Patch Changes

- [#97992](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/97992)
  [`129bc0e5c4f11`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/129bc0e5c4f11) -
  ED-26104 fix editing captions on edge browsers
- Updated dependencies

## 1.43.8

### Patch Changes

- Updated dependencies

## 1.43.7

### Patch Changes

- Updated dependencies

## 1.43.6

### Patch Changes

- Updated dependencies

## 1.43.5

### Patch Changes

- Updated dependencies

## 1.43.4

### Patch Changes

- [#181547](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/181547)
  [`40f89a75c9468`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/40f89a75c9468) -
  make guideline plugin optional to media and table plugins

## 1.43.3

### Patch Changes

- Updated dependencies

## 1.43.2

### Patch Changes

- [#179714](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/179714)
  [`7216b07b8cbe7`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7216b07b8cbe7) -
  [ux] ED-26058 Support dyanmic visibility of media badges based on media size
- Updated dependencies

## 1.43.1

### Patch Changes

- [#177963](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/177963)
  [`9c85947f30827`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9c85947f30827) -
  Clean up feature gate on media single

## 1.43.0

### Minor Changes

- [#178313](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/178313)
  [`29cb5563c4f9f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/29cb5563c4f9f) -
  [ux] Disables dropzone while the editor is offline

### Patch Changes

- Updated dependencies

## 1.42.18

### Patch Changes

- Updated dependencies

## 1.42.17

### Patch Changes

- Updated dependencies

## 1.42.16

### Patch Changes

- [#173312](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/173312)
  [`d6f0ca1ad022c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d6f0ca1ad022c) -
  ED-25112: refactors media plugin to meet folder standards
- Updated dependencies

## 1.42.15

### Patch Changes

- Updated dependencies

## 1.42.14

### Patch Changes

- Updated dependencies

## 1.42.13

### Patch Changes

- Updated dependencies

## 1.42.12

### Patch Changes

- Updated dependencies

## 1.42.11

### Patch Changes

- Updated dependencies

## 1.42.10

### Patch Changes

- [#170815](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/170815)
  [`13e4ced269179`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/13e4ced269179) -
  [ux] ED-25879 Default image insertion type should not be 'inline'
- Updated dependencies

## 1.42.9

### Patch Changes

- [#171350](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/171350)
  [`436dfb28a4833`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/436dfb28a4833) -
  [ux] Support disabled type-ahead items while user is offline for media, emoji, and mentions.
- Updated dependencies

## 1.42.8

### Patch Changes

- Updated dependencies

## 1.42.7

### Patch Changes

- Updated dependencies

## 1.42.6

### Patch Changes

- [#165765](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/165765)
  [`3f441f30e6507`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3f441f30e6507) -
  Bump adf-schema to 46.0.0
- [#168624](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/168624)
  [`6d928c0cb9227`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6d928c0cb9227) -
  [ux] [ED-25832] Hide external image badges for atlassian.com domains
- Updated dependencies

## 1.42.5

### Patch Changes

- Updated dependencies

## 1.42.4

### Patch Changes

- Updated dependencies

## 1.42.3

### Patch Changes

- Updated dependencies

## 1.42.2

### Patch Changes

- [#166487](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/166487)
  [`9764cdca27869`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9764cdca27869) -
  [ux] ED-25708 change all media cursors to pointer events in editor

## 1.42.1

### Patch Changes

- Updated dependencies

## 1.42.0

### Minor Changes

- [#164938](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/164938)
  [`c41c3a71e1f68`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c41c3a71e1f68) -
  Replaced ReactDOM.render with nodeViewPortalProviderAPI.render

### Patch Changes

- Updated dependencies

## 1.41.0

### Minor Changes

- [#161814](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/161814)
  [`6ff956fe6b784`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6ff956fe6b784) -
  [ux] Add a new property to annotation state to know whether or not we're opening the comment box
  from the media toolbar so we can scroll it into view from Confluence side

### Patch Changes

- Updated dependencies

## 1.40.1

### Patch Changes

- [#163299](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/163299)
  [`164ca5d30a1ca`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/164ca5d30a1ca) -
  ED-25335-make-media-single-non-editable-in-live-view

## 1.40.0

### Minor Changes

- [#161860](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/161860)
  [`a147e2be38608`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a147e2be38608) -
  [ux] ED-25319 Support forced media resize handle positions in media options
- [#161860](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/161860)
  [`4b8000830cac4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4b8000830cac4) -
  [ux] ED-25319 support new forceHandlePositioning media option for chromeless editors

### Patch Changes

- Updated dependencies

## 1.39.4

### Patch Changes

- [#160815](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/160815)
  [`40198d061572a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/40198d061572a) -
  migrate inline media preview icon

## 1.39.3

### Patch Changes

- [#158691](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/158691)
  [`70ef661bbbb4d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/70ef661bbbb4d) -
  Update feature flag to gate
- Updated dependencies

## 1.39.2

### Patch Changes

- [#159688](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/159688)
  [`76f89ea38f855`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/76f89ea38f855) -
  Tint media batchSteps to address a regression

## 1.39.1

### Patch Changes

- [#159807](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/159807)
  [`1bec926742a8a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1bec926742a8a) -
  ED-25583 Update getMediaFromSupportedMediaNodesFromSelection to take into consideration inline
  selections
- Updated dependencies

## 1.39.0

### Minor Changes

- [#158723](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/158723)
  [`8ff5b01b0d37f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8ff5b01b0d37f) -
  [ED-24682] Cleanup feature flag for commenting on media in the renderer

  **@atlaskit/editor-plugin-media**: Add optional checks for the api in Comment Badges on media

### Patch Changes

- [`ccf61c525278a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ccf61c525278a) -
  fix floating toolbar spacing and legacy icon issues
- Updated dependencies

## 1.38.6

### Patch Changes

- [#159176](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/159176)
  [`8f1d77592a9dc`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8f1d77592a9dc) -
  Bump adf-schema to 44.2.0
- Updated dependencies

## 1.38.5

### Patch Changes

- Updated dependencies

## 1.38.4

### Patch Changes

- Updated dependencies

## 1.38.3

### Patch Changes

- Updated dependencies

## 1.38.2

### Patch Changes

- Updated dependencies

## 1.38.1

### Patch Changes

- [#157477](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/157477)
  [`b62c7289b73f2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b62c7289b73f2) -
  ED-24722 Clean up platform.editor.media.inline-image.base-support FF

## 1.38.0

### Minor Changes

- [#156303](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/156303)
  [`dd9e4eaa8e65b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/dd9e4eaa8e65b) -
  [ux] ED-25493 Support caption onboarding, comment notification visual refresh and live view double
  click support

### Patch Changes

- [#157011](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/157011)
  [`dcdfd1e83ce5a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/dcdfd1e83ce5a) -
  change ugc typography experiment to a gate
- Updated dependencies

## 1.37.4

### Patch Changes

- [#156360](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/156360)
  [`7125e8ac235ea`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7125e8ac235ea) -
  [ED-25348] Refactor Media ResizeNext React Class component into Function Component
- Updated dependencies

## 1.37.3

### Patch Changes

- [#156556](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/156556)
  [`fa4db989cfa70`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/fa4db989cfa70) -
  [HOT-112603] Reduce memory leak footage by using WeakRef to store HTML element

## 1.37.2

### Patch Changes

- [#155735](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/155735)
  [`1beeeda29023a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1beeeda29023a) -
  Upgrades editor packages to react 18
- Updated dependencies

## 1.37.1

### Patch Changes

- [#155195](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/155195)
  [`086e77aecf6e5`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/086e77aecf6e5) -
  [ux] ED-25202 Support Preview in media files
- Updated dependencies

## 1.37.0

### Minor Changes

- [#154775](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/154775)
  [`1b353693c3119`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1b353693c3119) -
  [ED-25348] Refactor Media Group React Class component into Function Component

### Patch Changes

- [#154186](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/154186)
  [`5c316170d29dd`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5c316170d29dd) -
  Bump @atlaskit/adf-schema to 42.3.1
- Updated dependencies

## 1.36.5

### Patch Changes

- [#154581](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/154581)
  [`27d560bd2b6b6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/27d560bd2b6b6) -
  [ux] ED-25201 Enable double click to open media viewer in editor

## 1.36.4

### Patch Changes

- Updated dependencies

## 1.36.3

### Patch Changes

- [#152851](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/152851)
  [`caba4b5434f99`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/caba4b5434f99) -
  Injects a custom interaction name to CardLoading component. This will individualise the experience
  in Performance Portal
- [#152823](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/152823)
  [`0ec705650807f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0ec705650807f) -
  [ux] ED-25090: ED-25090: Migrated link toolbar and panel toolbar to use the new icons
- Updated dependencies

## 1.36.2

### Patch Changes

- [#152594](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/152594)
  [`4f17733c95c94`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4f17733c95c94) -
  [ux] ED-25093: Migrated media toolbar to use the new icons

## 1.36.1

### Patch Changes

- [#152510](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/152510)
  [`dcf9edde7ac7b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/dcf9edde7ac7b) -
  bump adf-schema to 42.0.1
- Updated dependencies

## 1.36.0

### Minor Changes

- [#151938](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/151938)
  [`91b5768ef0c7c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/91b5768ef0c7c) -
  [ux] ED-25203 refactor image previewer outside of floating toolbar

### Patch Changes

- Updated dependencies

## 1.35.1

### Patch Changes

- [#151581](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/151581)
  [`9932832b9aab3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9932832b9aab3) -
  [ED-24127] Refactor MediaSingle legacy component
- Updated dependencies

## 1.35.0

### Minor Changes

- [#151190](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/151190)
  [`a3723b1cdede2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a3723b1cdede2) -
  [ux] [ED-25037] this change bumps @atlaskit/adf-schema from 40.9.0 to 40.9.4 which makes the
  blockquote selectable, adds missing marks to the PM node spec and fixes a bug that converted
  pasted external images to media groups.

### Patch Changes

- Updated dependencies

## 1.34.10

### Patch Changes

- [#150125](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/150125)
  [`79a44707fe935`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/79a44707fe935) -
  [ED-24001] This change is cleaning up the feature gate for the image border options dropdown a11y
  fix.

## 1.34.9

### Patch Changes

- [#149558](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/149558)
  [`5e8619ac0f6e4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5e8619ac0f6e4) -
  [ux] [ED-25085] Migrate typography \

  editor-plugin-media:
  - replace caption placeholder span with button
  - replace x between width and height pixel entry with symbol × \

  tmp-editor-statsig:
  - Add experiment `platform_editor_typography_migration_ugc`

- Updated dependencies

## 1.34.8

### Patch Changes

- [#149178](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/149178)
  [`f3c027c1f8373`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f3c027c1f8373) -
  [ED-24859] Improve LazyNodeView toDOM implementation to avoid LayoutShifts

## 1.34.7

### Patch Changes

- Updated dependencies

## 1.34.6

### Patch Changes

- [#146513](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/146513)
  [`a72a93b5cd7c8`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a72a93b5cd7c8) -
  Set height for lazy node to cater for captions
- Updated dependencies

## 1.34.5

### Patch Changes

- [`9499e2f456edb`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9499e2f456edb) -
  [ED-24689] clean up `confluence.frontend.fabric.editor.comments-on-media-bug-fix`
- Updated dependencies

## 1.34.4

### Patch Changes

- [#147206](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/147206)
  [`c3f82dfdeaf62`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c3f82dfdeaf62) -
  [ED-25157] Make sure document inserted for media from the media insert plugin has the correct
  attributes (insertMediaVia)

## 1.34.3

### Patch Changes

- Updated dependencies

## 1.34.2

### Patch Changes

- Updated dependencies

## 1.34.1

### Patch Changes

- [#146446](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/146446)
  [`c98c34dd5f307`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c98c34dd5f307) -
  [ED-24941] Added analytics for media-insert
  - **@atlaskit/editor-common**: Add enums and types for new anaylics params
  - **@atlaskit/editor-plugin-media**: Include 'insertMediaVia' on analytics events for inserting
    media into the document
  - **@atlaskit/editor-plugin-media-insert**: Set 'insertMediaVia' field for particular
    'externalUpload', 'externalUrl' or 'localUpload' media inserts

## 1.34.0

### Minor Changes

- [#146025](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/146025)
  [`03eae90c614d1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/03eae90c614d1) -
  Remove platform.editor.live-view.disable-editing-in-view-mode_fi1rx feature flag

## 1.33.3

### Patch Changes

- [#145926](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/145926)
  [`5da502417a091`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5da502417a091) -
  [ED-25128] Fixed the false exposure that would not fire for external images
- Updated dependencies

## 1.33.2

### Patch Changes

- [#145874](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/145874)
  [`6299dbbe3a0b5`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6299dbbe3a0b5) -
  ED-25038: Bug where media inline inside a block quote was not deleted when transformed to a media
  single via the floating toolbar. Also caused the new media single to appear below the block quote.

## 1.33.1

### Patch Changes

- [#145306](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/145306)
  [`ca98d98a06d25`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ca98d98a06d25) -
  ED-25128 Add exposure point for when external media is rendered platform_editor_add_media_from_url

## 1.33.0

### Minor Changes

- [#145463](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/145463)
  [`d63935e60e04b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d63935e60e04b) -
  [ux] ED-24924 Fix media preview broken for external images

### Patch Changes

- Updated dependencies

## 1.32.2

### Patch Changes

- [#144324](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/144324)
  [`28ccc12f4b59f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/28ccc12f4b59f) -
  Cleanup LD FF for Add comment button in the media toolbar

## 1.32.1

### Patch Changes

- Updated dependencies

## 1.32.0

### Minor Changes

- [#143644](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/143644)
  [`b5352e3195293`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b5352e3195293) -
  [ux] [ED-24327] Integrate new media popup into toolbar and quick action

### Patch Changes

- Updated dependencies

## 1.31.10

### Patch Changes

- [#143311](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/143311)
  [`994ae05bb80fc`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/994ae05bb80fc) -
  ED-24709: FF platform.editor.media.preview-in-full-page clean up
- Updated dependencies

## 1.31.9

### Patch Changes

- Updated dependencies

## 1.31.8

### Patch Changes

- [#141594](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/141594)
  [`3f6b2eb7bd493`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3f6b2eb7bd493) -
  [ux] [ED-24867] This change moves nesting codeblocks and media in blockquotes via insertion
  methods behind an experiment gate.
- Updated dependencies

## 1.31.7

### Patch Changes

- [#140707](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/140707)
  [`972fb840acf35`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/972fb840acf35) -
  Switch from fg to experiment for media-from-url
- Updated dependencies

## 1.31.6

### Patch Changes

- Updated dependencies

## 1.31.5

### Patch Changes

- [#140146](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/140146)
  [`1d9fce7fc2523`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1d9fce7fc2523) -
  [ux] [ED-24912] **@atlaskit/editor-plugin-media-insert**: Makes sure that users can upload
  non-media files, users can also select multiple files from their local media browser to upload at
  once **@atlaskit/editor-plugin-media**: Adds a type export for `MediaStateEventListener` &
  `MediaStateEventSubscriber`
- [#139475](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/139475)
  [`6402db241c334`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6402db241c334) -
  ED-24899 fix media disappears after dnd

## 1.31.4

### Patch Changes

- [#139334](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/139334)
  [`30793649657c0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/30793649657c0) -
  [HOT-111629] We had an incident where the last character disappears when hitting the enter key on
  windows OS for Korean characters. Bumping to prosemirror-view@1.34.2 for the fix.
- Updated dependencies

## 1.31.3

### Patch Changes

- Updated dependencies

## 1.31.2

### Patch Changes

- [#139335](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/139335)
  [`ac5e66fc71394`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ac5e66fc71394) -
  ED-24798 bug-fix: pressing Backspace before media that is nested in a quote should move your
  selection to the media

## 1.31.1

### Patch Changes

- [#139034](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/139034)
  [`517cdc0f7ea1a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/517cdc0f7ea1a) -
  Used experiment for lazy node view

## 1.31.0

### Minor Changes

- [#138140](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/138140)
  [`d912a8053c5f9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d912a8053c5f9) -
  [ED-24869] ensure images inserted from outside media plugin are given pixel widthType

### Patch Changes

- Updated dependencies

## 1.30.0

### Minor Changes

- [#137821](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/137821)
  [`e26174c7d02a6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e26174c7d02a6) -
  ED-24631 Refactor how ExternalImageBadge and CommentBadge are rendered

### Patch Changes

- [#138118](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/138118)
  [`5e4d9eb1aefe4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5e4d9eb1aefe4) -
  NOISSUE: Upgrades editor React peer dependencies to v18
- Updated dependencies

## 1.29.9

### Patch Changes

- [#135555](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/135555)
  [`b7c55014a5c15`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b7c55014a5c15) -
  add batch steps for media node attributes update

## 1.29.8

### Patch Changes

- [#131403](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/131403)
  [`1ac0252dbed37`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1ac0252dbed37) -
  [ED-24665] Fire analytics event for media insert via file browser

## 1.29.7

### Patch Changes

- [#134213](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/134213)
  [`93bd7032842ec`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/93bd7032842ec) -
  [ux] [ED-24636] Bump ADF Schema package
- Updated dependencies

## 1.29.6

### Patch Changes

- [#133462](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/133462)
  [`bfd75eee7c115`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/bfd75eee7c115) -
  added keyword to media plugin so /file shows insert media first
- Updated dependencies

## 1.29.5

### Patch Changes

- [`638f18de80136`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/638f18de80136) -
  Remove unused exports
- [`638f18de80136`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/638f18de80136) -
  Remove unused exports

## 1.29.4

### Patch Changes

- [#133207](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/133207)
  [`1f50735af1144`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1f50735af1144) -
  Cleanup feature flag to stop using provider factory for media provider. This should be an under
  the hood change to decouple editor from the media provider.

## 1.29.3

### Patch Changes

- [#131378](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/131378)
  [`04848ee5982e0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/04848ee5982e0) -
  Remove `reactContext` from `PMPluginFactoryParams` type. This was an unused property and so
  shouldn't have any upgrade friction.
- Updated dependencies

## 1.29.2

### Patch Changes

- Updated dependencies

## 1.29.1

### Patch Changes

- [#131711](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/131711)
  [`00a61b846f2a1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/00a61b846f2a1) -
  Cleanup FF platform.editor.media.fix-copy-paste-excel_62g4s

## 1.29.0

### Minor Changes

- [#130065](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/130065)
  [`e71a357ea40dd`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e71a357ea40dd) -
  [ux] [ED-24323] Add external image badge for externally hosted images

### Patch Changes

- Updated dependencies

## 1.28.5

### Patch Changes

- [#129804](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/129804)
  [`790a6fe6bc9e8`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/790a6fe6bc9e8) -
  [ED-24516] Fix VR test helpers for fallback LazyNodeViews
- Updated dependencies

## 1.28.4

### Patch Changes

- Updated dependencies

## 1.28.3

### Patch Changes

- Updated dependencies

## 1.28.2

### Patch Changes

- [#128977](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/128977)
  [`bfcf3686fbc97`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/bfcf3686fbc97) -
  Improvement to setting media provider performance to only set it once.

## 1.28.1

### Patch Changes

- [#128613](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/128613)
  [`9ca6a3874ec07`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9ca6a3874ec07) -
  [ED-24516] Fix prepareDiff to avoid toDOM usage
- Updated dependencies

## 1.28.0

### Minor Changes

- [#128347](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/128347)
  [`e33566cebd5d1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e33566cebd5d1) -
  [ED-24175] bump @atlaskit/adf-schema to 40.8.1 and @atlassian/adf-schema-json to 1.22.0 to
  promotecodeblocks & media in quotes, and nested expands in expands to full schema, and allow
  quotes in panels and decisions in lists in stage0 schema, and a validator spec change

### Patch Changes

- Updated dependencies

## 1.27.4

### Patch Changes

- Updated dependencies

## 1.27.3

### Patch Changes

- [#126418](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/126418)
  [`dc10688cd20b6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/dc10688cd20b6) -
  [ux] Migrate typography with new ADS token and primitive
- Updated dependencies

## 1.27.2

### Patch Changes

- [#125044](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/125044)
  [`340243f088aaf`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/340243f088aaf) -
  Use lazy node view behind a feature flag for media nodes.

## 1.27.1

### Patch Changes

- Updated dependencies

## 1.27.0

### Minor Changes

- [#124209](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/124209)
  [`8aa1792f12ed3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8aa1792f12ed3) -
  bump @atlaskit/editor-prosemirror to 5.0.0, bump @atlaskit/adf-schema to 40.1.0

### Patch Changes

- Updated dependencies

## 1.26.0

### Minor Changes

- [#122895](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/122895)
  [`49b8c7658f3b5`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/49b8c7658f3b5) -
  [ED-24173] bump @atlaskit/adf-schema to 40.3.0 and @atlassian/adf-schema-json to 1.18.0

### Patch Changes

- Updated dependencies

## 1.25.0

### Minor Changes

- [#123036](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/123036)
  [`89dbc07d4028b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/89dbc07d4028b) -
  Introduces new "setProvider" action on media plugin. This allows a consumer to update the initial
  configured media provider at a later point. This makes a difference if you are passing the media
  prop to the media plugin rather than the Editor itself.

### Patch Changes

- Updated dependencies

## 1.24.4

### Patch Changes

- Updated dependencies

## 1.24.3

### Patch Changes

- Updated dependencies

## 1.24.2

### Patch Changes

- Updated dependencies

## 1.24.1

### Patch Changes

- [#120417](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/120417)
  [`26e76bb38b63f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/26e76bb38b63f) -
  [ux] ECA11Y-175: This changes improves the floating toolbar a11y by making the image border
  options menu accessible for keyboard-only users, and is behind the feature gate
  `platform-editor-a11y-image-border-options-dropdown`.
- Updated dependencies

## 1.24.0

### Minor Changes

- [#119966](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/119966)
  [`596ad24e38929`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/596ad24e38929) -
  Clean up typescript references to LegacyPortalProviderAPI

### Patch Changes

- Updated dependencies

## 1.23.2

### Patch Changes

- Updated dependencies

## 1.23.1

### Patch Changes

- Updated dependencies

## 1.23.0

### Minor Changes

- [#118748](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/118748)
  [`10bb9e2def098`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/10bb9e2def098) -
  [ux] Reduce media single max width padding for all editors except full page

### Patch Changes

- Updated dependencies

## 1.22.8

### Patch Changes

- Updated dependencies

## 1.22.7

### Patch Changes

- [`666ab2fb8703d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/666ab2fb8703d) -
  Accept the media provider from the plugin rather than only from editor-core
- Updated dependencies

## 1.22.6

### Patch Changes

- [#116846](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/116846)
  [`b9c3dabe8ea72`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b9c3dabe8ea72) -
  ECA11Y-66: Make video controls accessible for keyboard users, feature flag removal

## 1.22.5

### Patch Changes

- [`d9b562bd66f8e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d9b562bd66f8e) -
  [ux] [ED-23947] restoring the original order of the typeahead menu so that actions, media,
  mentions and emojis are above the fold (in the top 5 results). this change is a major because it
  removes the `getEditorFeatureFlags prop` for plugins. if any consumers who have adopted these
  changes to the public API, they should remove them on their side too.
- Updated dependencies

## 1.22.4

### Patch Changes

- [#114548](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/114548)
  [`8b2d47bffb50e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8b2d47bffb50e) -
  bump adf-schema version
- Updated dependencies

## 1.22.3

### Patch Changes

- Updated dependencies

## 1.22.2

### Patch Changes

- Updated dependencies

## 1.22.1

### Patch Changes

- [#115817](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/115817)
  [`d647eedc6ddd4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d647eedc6ddd4) -
  [ux] [ED-23275] Feature flag cleanup for allow-extended-panel
- Updated dependencies

## 1.22.0

### Minor Changes

- [#115247](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/115247)
  [`251d23ff9e6c8`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/251d23ff9e6c8) -
  upgrade adf-schema version to 38.0.0

### Patch Changes

- Updated dependencies

## 1.21.2

### Patch Changes

- Updated dependencies

## 1.21.1

### Patch Changes

- Updated dependencies

## 1.21.0

### Minor Changes

- [#114156](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/114156)
  [`bc6a63af2d1d0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/bc6a63af2d1d0) -
  Bump adf-schema to 37.0.0 and adf-schema-json to 1.16.0

### Patch Changes

- Updated dependencies

## 1.20.17

### Patch Changes

- Updated dependencies

## 1.20.16

### Patch Changes

- Updated dependencies

## 1.20.15

### Patch Changes

- Updated dependencies

## 1.20.14

### Patch Changes

- Updated dependencies

## 1.20.13

### Patch Changes

- Updated dependencies

## 1.20.12

### Patch Changes

- [#110948](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/110948)
  [`6567f4bf996b3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6567f4bf996b3) -
  [ux] When we select caption comment, the comment badge should not be active (with FF) and rename
  prop name to mediaSingleElement
- Updated dependencies

## 1.20.11

### Patch Changes

- [#110390](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/110390)
  [`bead123202369`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/bead123202369) -
  [ux] [ED-23642] Reordering the typeahead so that date, status, code block & info panel are above
  the fold (in the top 5 results)
- [#109353](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/109353)
  [`d932e2d76d8fc`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d932e2d76d8fc) -
  Removed FF for Media resize
- [#111045](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/111045)
  [`2f693993423ec`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2f693993423ec) -
  improve input latency of drag and drop experience and hide drag handle during resizing
- Updated dependencies

## 1.20.10

### Patch Changes

- Updated dependencies

## 1.20.9

### Patch Changes

- Updated dependencies

## 1.20.8

### Patch Changes

- [#106586](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/106586)
  [`f3486a7d141c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f3486a7d141c) -
  Update usage of akEditorGutterPadding to its dynamic version which can increase padding to support
  editor drag and drop. Breakout logic is also updated to accommodate extra padding.
- [#107903](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/107903)
  [`adfd4df52e6d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/adfd4df52e6d) -
  fix issue where selection was not being set correctly after changing media to inline
- Updated dependencies

## 1.20.7

### Patch Changes

- [#107716](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/107716)
  [`62ea5418666f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/62ea5418666f) -
  ED-22554 fix selection position after updating alt text

## 1.20.6

### Patch Changes

- [#107335](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/107335)
  [`d5457c8afe5f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d5457c8afe5f) -
  Cleaned up FF platform.editor.media.autoselect-inserted-image_oumto

## 1.20.5

### Patch Changes

- Updated dependencies

## 1.20.4

### Patch Changes

- [#102478](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/102478)
  [`3378951608b0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3378951608b0) -
  [ED-23332] Update adf-schema package to 36.10.1
- Updated dependencies

## 1.20.3

### Patch Changes

- [#101524](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/101524)
  [`4821570088e6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4821570088e6) -
  ED-23362 Bump ADF schema to version 36.8.1 and add support for adf validation and transformation
- Updated dependencies

## 1.20.2

### Patch Changes

- Updated dependencies

## 1.20.1

### Patch Changes

- [#100662](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/100662)
  [`3d61cd8f2afe`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3d61cd8f2afe) -
  [ED-23355] Update annotation viewed event to with attributes nodeType and method to capture usage
  for comments on media
- Updated dependencies

## 1.20.0

### Minor Changes

- [#99579](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/99579)
  [`f222af5687e9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f222af5687e9) -
  Bump adf-schema to 36.3.0 and adf-schema-json to 1.14.0

### Patch Changes

- Updated dependencies

## 1.19.9

### Patch Changes

- Updated dependencies

## 1.19.8

### Patch Changes

- [#98080](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/98080)
  [`23c03580e38c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/23c03580e38c) -
  [ux] [ED-23247] Allow floating toolbar copy buttons in live pages view mode.

## 1.19.7

### Patch Changes

- [#99511](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/99511)
  [`85eb87c88183`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/85eb87c88183) -
  Removed unused logic that was creating an empty span element when new portal provider is enabled

## 1.19.6

### Patch Changes

- Updated dependencies

## 1.19.5

### Patch Changes

- [#97599](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/97599)
  [`32c3130b08fe`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/32c3130b08fe) -
  [ED-22282] Bump adf-schema to 36.1.0
- Updated dependencies

## 1.19.4

### Patch Changes

- Updated dependencies

## 1.19.3

### Patch Changes

- Updated dependencies

## 1.19.2

### Patch Changes

- [#97698](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/97698)
  [`1c7b378c0d3b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1c7b378c0d3b) -
  [HOT-108999] We had an incident where the cursor jumps back a character in table headers for any
  language triggering composition on an empty line.This was fixed in a patch bump of
  prosemirror-view. https://github.com/ProseMirror/prosemirror-view/compare/1.33.4...1.33.5
- Updated dependencies

## 1.19.1

### Patch Changes

- Updated dependencies

## 1.19.0

### Minor Changes

- [#96502](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/96502)
  [`6d16f58c771d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6d16f58c771d) -
  [ux] Add floating toolbar to inline images in view mode, remove media preview on click

### Patch Changes

- Updated dependencies

## 1.18.0

### Minor Changes

- [#95168](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/95168)
  [`2091e194a817`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2091e194a817) -
  Introduced new PortalProviderAPI behind a FF

### Patch Changes

- Updated dependencies

## 1.17.2

### Patch Changes

- [#89395](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/89395)
  [`d8ff819d271c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d8ff819d271c) -
  [ux] ECA11Y-200 Make editor video seeker accessible for keyboard users

## 1.17.1

### Patch Changes

- [#96237](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/96237)
  [`0401e7b5a88e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0401e7b5a88e) -
  [ED-23102] Bump ADF schema to version 35.12.2
- Updated dependencies

## 1.17.0

### Minor Changes

- [#92514](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/92514)
  [`8f64cde1a25a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8f64cde1a25a) -
  [ux] Add floating toolbar to MediaSingle nodes for Live View editor

### Patch Changes

- Updated dependencies

## 1.16.6

### Patch Changes

- [#93412](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/93412)
  [`cc7693e3e336`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/cc7693e3e336) -
  [ux] this is to fix the annotation badge padding when rendered inside table

## 1.16.5

### Patch Changes

- [#94413](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/94413)
  [`6fa79788f5a8`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6fa79788f5a8) -
  Disallow editing of Media caption in live view mode
- Updated dependencies

## 1.16.4

### Patch Changes

- [#94901](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/94901)
  [`da964fcdc828`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/da964fcdc828) -
  [ED-23097] Bump ADF schema to version 35.12.1
- Updated dependencies

## 1.16.3

### Patch Changes

- [#94316](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/94316)
  [`35fd5ed8e1d7`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/35fd5ed8e1d7) -
  Upgrading internal dependency `bind-event-listener` to `@^3.0.0`

## 1.16.2

### Patch Changes

- [#92007](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/92007)
  [`85525725cb0d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/85525725cb0d) -
  Migrated to the new button component
- Updated dependencies

## 1.16.1

### Patch Changes

- [#93689](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/93689)
  [`5ba5d2b4a9ac`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5ba5d2b4a9ac) -
  Updating adf-schema version to 35.10.0
- Updated dependencies

## 1.16.0

### Minor Changes

- [#91934](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/91934)
  [`b76a78c6a199`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b76a78c6a199) -
  bumped editor-prosemirror version to 4.0.0

### Patch Changes

- Updated dependencies

## 1.15.5

### Patch Changes

- [#92426](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/92426)
  [`32c76c7c225c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/32c76c7c225c) -
  Bump adf-schema to 35.9.2 to support table alignment options
- Updated dependencies

## 1.15.4

### Patch Changes

- Updated dependencies

## 1.15.3

### Patch Changes

- [#91801](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/91801)
  [`6d8876d9f604`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6d8876d9f604) -
  [ux] ED-23023: Fix for comments on media button visible in template editor
- [#91801](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/91801)
  [`cec66c98f6a7`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/cec66c98f6a7) -
  [ux] Do not add comments button on the media toolbar when media is not inside full page editor.

## 1.15.2

### Patch Changes

- [#91808](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/91808)
  [`00e5dcfdf240`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/00e5dcfdf240) -
  Adds allowCommentsOnMedia in media plugin options to check the appearance of the renderer
- [#91808](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/91808)
  [`00e5dcfdf240`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/00e5dcfdf240) -
  [ux] Do not add comments button on the media toolbar when media is not inside full page editor.
- [#91594](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/91594)
  [`26b59de564d9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/26b59de564d9) -
  [ED-23025] Check for undefined in the status utility for the comment badge of media nodes

## 1.15.1

### Patch Changes

- [#91420](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/91420)
  [`6d0d6452a5a0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6d0d6452a5a0) -
  [ED-23025] Check for undefined annotations to avoid exceptions in embedded editor

## 1.15.0

### Minor Changes

- [#90742](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/90742)
  [`f893b885cc0a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f893b885cc0a) -
  [ux] Add comment on media badge states

### Patch Changes

- [#91106](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/91106)
  [`b6ffa30186b9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b6ffa30186b9) -
  Bump ADF-schema package to version 35.0.0
- Updated dependencies

## 1.14.4

### Patch Changes

- [#90865](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/90865)
  [`bffb7089e74e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/bffb7089e74e) -
  This changeset exists because a PR touches these packages in a way that doesn't require a release
- Updated dependencies

## 1.14.3

### Patch Changes

- Updated dependencies

## 1.14.2

### Patch Changes

- [#88742](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/88742)
  [`6771cedeadd3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6771cedeadd3) -
  Add UI for comment badge in Renderer, clean up props

## 1.14.1

### Patch Changes

- [#88137](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/88137)
  [`0a744349d5e6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0a744349d5e6) -
  [ux] [ED-22833] Change icon used for comment button in media floating toolbar when there are
  active comments associated with the media. The icon will now be comment icon with a dot at top
  right corner.

## 1.14.0

### Minor Changes

- [#73901](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/73901)
  [`2aefab5730ab`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2aefab5730ab) -
  ECA11Y-207 Added Tab navigation for video panel controls and handling key press on them

### Patch Changes

- Updated dependencies

## 1.13.5

### Patch Changes

- [#87596](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/87596)
  [`e0b95c3a4fba`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e0b95c3a4fba) -
  Add new UI badge for media node to trigger comments
- Updated dependencies

## 1.13.4

### Patch Changes

- [#83266](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/83266)
  [`2ccef5c67079`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2ccef5c67079) -
  fix editor comment disabled state regression issue
- Updated dependencies

## 1.13.3

### Patch Changes

- [#86920](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/86920)
  [`b06aff2f43c8`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b06aff2f43c8) -
  ECA11Y-72: fix borken changeInlineToMediaCard function
- Updated dependencies

## 1.13.2

### Patch Changes

- Updated dependencies

## 1.13.1

### Patch Changes

- [#86724](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/86724)
  [`718a9aa2424d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/718a9aa2424d) -
  [ED-22607] Remove references to maxFrames for multi bodied extensions and bump adf-schema from
  35.7.0 to 35.8.0
- Updated dependencies

## 1.13.0

### Minor Changes

- [#84964](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/84964)
  [`be8d48da5d54`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/be8d48da5d54) -
  [ux] MediaGroup should show MediaViewer when Editor in 'view' mode

## 1.12.4

### Patch Changes

- [#84432](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/84432)
  [`19324d1894bb`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/19324d1894bb) -
  [ED-22643] Update showInlineCommentForBlockNode so that it can dispatch action to show comment
  view component when there are no active comments associated with the give node
- Updated dependencies

## 1.12.3

### Patch Changes

- Updated dependencies

## 1.12.2

### Patch Changes

- [#83306](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/83306)
  [`7f90ec235c28`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7f90ec235c28) -
  [ux] Disable MediaSingle resizing when Editor in disabled or view mode states

## 1.12.1

### Patch Changes

- Updated dependencies

## 1.12.0

### Minor Changes

- [#82581](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/82581)
  [`c1be75ae15b6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c1be75ae15b6) -
  ED-22606 add toggle inline comment action

### Patch Changes

- [#81777](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/81777)
  [`c6d7a5378751`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c6d7a5378751) -
  Bump adf-schema to 35.7.0
- Updated dependencies

## 1.11.0

### Minor Changes

- [#80438](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/80438)
  [`cf8860dbf719`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/cf8860dbf719) -
  [ux] Add media viewer previews to inline media and media single images when Editor is in view mode

### Patch Changes

- Updated dependencies

## 1.10.1

### Patch Changes

- [#83116](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/83116)
  [`8d4e99057fe0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8d4e99057fe0) -
  Upgrade Typescript from `4.9.5` to `5.4.2`
- Updated dependencies

## 1.10.0

### Minor Changes

- [#82250](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/82250)
  [`5d7f76f71b82`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5d7f76f71b82) -
  Stop media viewer from closing when clicking on image

### Patch Changes

- Updated dependencies

## 1.9.5

### Patch Changes

- Updated dependencies

## 1.9.4

### Patch Changes

- [#82153](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/82153)
  [`480761cfea9c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/480761cfea9c) -
  Make the annotation plugin optional for media plugin.
- [#81852](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/81852)
  [`555dccbfa979`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/555dccbfa979) -
  React 18 types for editor-plugin-media
- [#82076](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/82076)
  [`614af0864121`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/614af0864121) -
  [ux] Remove seperator between edit and open link buttons on media floating toolbar
- Updated dependencies

## 1.9.3

### Patch Changes

- Updated dependencies

## 1.9.2

### Patch Changes

- [#80679](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/80679)
  [`104eb9443b7e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/104eb9443b7e) -
  ED-22553 Updating adf-schema version to 35.6.0
- Updated dependencies

## 1.9.1

### Patch Changes

- [#80123](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/80123)
  [`e235b04b9352`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e235b04b9352) -
  [ED-22387] Add css styling for comments on media node
- Updated dependencies

## 1.9.0

### Minor Changes

- [#80857](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/80857)
  [`ad7674680f2d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ad7674680f2d) -
  [ux] Changed spacing styles to use design token instead of static values

### Patch Changes

- Updated dependencies

## 1.8.2

### Patch Changes

- [#80518](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/80518)
  [`e0d5e8fd9495`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e0d5e8fd9495) -
  Migrates some style calls to a slightly different object syntax and other minor cleanup around
  eslint rules.
- Updated dependencies

## 1.8.1

### Patch Changes

- Updated dependencies

## 1.8.0

### Minor Changes

- [#77607](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/77607)
  [`78ab76808037`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/78ab76808037) -
  Fixed bug where save button state was not updated correctly for when media upload is in progress
  or finish uploading

### Patch Changes

- [#78508](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/78508)
  [`3459ec92fed3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3459ec92fed3) -
  [ux] When comment button in media floating toolbar is click, setInlineCommentDraftState from
  annotation plugin is evoked to apply draft docration and display inline comment create popup
- Updated dependencies

## 1.7.0

### Minor Changes

- [#63691](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/63691)
  [`02293e70771b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/02293e70771b) -
  add allowWidthDetector option to be used to skip width detector in renderer, to make media single
  works in inline extension like excerpt include

### Patch Changes

- Updated dependencies

## 1.6.2

### Patch Changes

- Updated dependencies

## 1.6.1

### Patch Changes

- [#78224](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/78224)
  [`6b4c9dd4ad34`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6b4c9dd4ad34) -
  ED-22219: adf-schema updated to 35.5.2
- Updated dependencies

## 1.6.0

### Minor Changes

- [#78166](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/78166)
  [`8055c8ca1c32`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8055c8ca1c32) -
  [ux] Add support for preview button in floating toolbar to mediaInline nodes

### Patch Changes

- [#78326](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/78326)
  [`4adb95539d29`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4adb95539d29) -
  Added logic to allow media single to access annotation state

## 1.5.1

### Patch Changes

- Updated dependencies

## 1.5.0

### Minor Changes

- [#76504](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/76504)
  [`35deb7a5d492`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/35deb7a5d492) -
  [ux] Add Media preview feature for full page Editor under FF

### Patch Changes

- Updated dependencies

## 1.4.1

### Patch Changes

- [#77601](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/77601)
  [`ee98d2aa7c8a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ee98d2aa7c8a) -
  [ED-22199] Update media card wrapper so that it applies comments styles according to comment
  status

## 1.4.0

### Minor Changes

- [#76770](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/76770)
  [`7eb1d4032d40`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7eb1d4032d40) -
  [ux] Select upladed image. In case there are mulitple image files being pasted or drag&dropped,
  select last image.

## 1.3.0

### Minor Changes

- [#75635](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/75635)
  [`af4972f3a9bb`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/af4972f3a9bb) -
  [ux] Added comment button for media single floating toolbar

### Patch Changes

- Updated dependencies

## 1.2.3

### Patch Changes

- Updated dependencies

## 1.2.2

### Patch Changes

- [#74284](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/74284)
  [`c88cf104546f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c88cf104546f) -
  fix copy paste issue in excel and numbers that paste table results in screenshot of table pasted
- Updated dependencies

## 1.2.1

### Patch Changes

- [#73653](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/73653)
  [`0cffdd968f1f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0cffdd968f1f) -
  Refactor media keymap announcer for translations

## 1.2.0

### Minor Changes

- [#72122](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/72122)
  [`c3186450404a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c3186450404a) -
  Breaking change:

  ## WHAT?:

  Removing feature flags:
  - singleLayout
  - newInsertionBehaviour
  - interactiveExpand
  - findReplace
  - findReplaceMatchCase
  - extendFloatingToolbar

  ## WHY?:

  Because the flags and props are unused/by default active. Removing them will reduce our
  maintenance burden

  ## HOW to update your code:
  - If you were using the feature flag - the behaviour is now default and you can remove the flags
  - If you were not using the feature flag - the behaviour is now default.
  - If you have opted out of using the feature flag - we have been careful to ensure no-one has
    opted out of the behaviours. If you do have an issue please reach out to #help-editor.

### Patch Changes

- Updated dependencies

## 1.1.0

### Minor Changes

- [#72258](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/72258)
  [`31cecb8f314b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/31cecb8f314b) -
  ECA11Y-78: removed feature flag

### Patch Changes

- Updated dependencies

## 1.0.0

### Major Changes

- [#72386](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/72386)
  [`0c52b0be40c1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0c52b0be40c1) -
  This changeset exists to bump all editor plugins that currently don't have a major version. This
  is to address an issue with Jira plugin consumption.

### Patch Changes

- Updated dependencies

## 0.12.8

### Patch Changes

- [#72081](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/72081)
  [`4487160917d2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4487160917d2) -
  [ux] ED-22052: adds button type attribute to non atlaskit button instances

## 0.12.7

### Patch Changes

- [#68572](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/68572)
  [`15d407fe5143`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/15d407fe5143) -
  Upgrading @atlaskit/editor-prosemirror dependency
- [#70460](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/70460)
  [`2f37600156ae`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2f37600156ae) -
  The internal composition of a component in this package has changed. There is no expected change
  in behaviour.

## 0.12.6

### Patch Changes

- [#71136](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/71136)
  [`c803fea1e6a4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c803fea1e6a4) -
  Move all plugin translations to editor-common
- Updated dependencies

## 0.12.5

### Patch Changes

- [#70152](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/70152)
  [`53ed3673df28`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/53ed3673df28) -
  Updating adf-schema version to 35.5.1

## 0.12.4

### Patch Changes

- [#68372](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/68372)
  [`17f42e77e826`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/17f42e77e826) -
  add allowMediaInlineImage media option to support new media inline image feature
- Updated dependencies

## 0.12.3

### Patch Changes

- [#70373](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/70373)
  [`fdcf1d5c6b11`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/fdcf1d5c6b11) -
  Fix duplicate I18N IDs for media toolbar

## 0.12.2

### Patch Changes

- [#68640](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/68640)
  [`6a3ea210641a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6a3ea210641a) -
  Create new context identifier plugin which contains the provider.

## 0.12.1

### Patch Changes

- [#66027](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/66027)
  [`9e0417874343`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9e0417874343) -
  [CXP-2867] Fix superfluous newline in inline-to-card conversion
- Updated dependencies

## 0.12.0

### Minor Changes

- [#69175](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/69175)
  [`1760b37895fd`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1760b37895fd) -
  Added support for copy&pasting inline images between pages

### Patch Changes

- [#69008](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/69008)
  [`dbf9e9255cea`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/dbf9e9255cea) -
  [ux] Show caption remove tooltip on media inline switcher in floating toolbar

## 0.11.11

### Patch Changes

- [#68724](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/68724)
  [`766fca9896cb`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/766fca9896cb) -
  [ux] ED-21615 Removing grid lines when resizing image inside panel.

## 0.11.10

### Patch Changes

- Updated dependencies

## 0.11.9

### Patch Changes

- [#67290](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/67290)
  [`3029264a82c3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3029264a82c3) -
  [ux] Fixes the bug where, adding media to empty panel replaces the panel

## 0.11.8

### Patch Changes

- Updated dependencies

## 0.11.7

### Patch Changes

- [#68380](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/68380)
  [`180e570d3332`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/180e570d3332) -
  Consolidate media grouped layout ff to inline image base ff

## 0.11.6

### Patch Changes

- [#67912](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/67912)
  [`d24fdd20c0de`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d24fdd20c0de) -
  [ux] ED-21869 auto populate alt attribute when inserting inline image
- [#67822](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/67822)
  [`2010719ccc04`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2010719ccc04) -
  [ux] ED-21870 Fix - divider is removed from document when switching between media single to image
  inline
- Updated dependencies

## 0.11.5

### Patch Changes

- [#67908](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/67908)
  [`68ecca634a3a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/68ecca634a3a) -
  [ux] Unify order of alt and link floating bar positions for mediaInline and mediaSingle

## 0.11.4

### Patch Changes

- [#67238](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/67238)
  [`40533849b2ec`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/40533849b2ec) -
  [ED-21835] Change EditorAPI type to always union with undefined

## 0.11.3

### Patch Changes

- [#66631](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/66631)
  [`c1d10d6c2013`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c1d10d6c2013) -
  Updated alt text analytics to log additional attributes
- [#67194](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/67194)
  [`37379761475c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/37379761475c) -
  [ED-21806] Skip changes from NCS and tinted transactions.

## 0.11.2

### Patch Changes

- [#66510](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/66510)
  [`de9aee7692ab`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/de9aee7692ab) -
  [ux] ED-21829 Hiding Inline and Original size floating toolbar buttons for external images
- Updated dependencies

## 0.11.1

### Patch Changes

- Updated dependencies

## 0.11.0

### Minor Changes

- [#61125](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/61125)
  [`9571e3502584`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9571e3502584) -
  ECA11Y-72 Update files toolbar to replace dropdown by buttons

## 0.10.4

### Patch Changes

- [#65825](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/65825)
  [`d08cdd1cb2aa`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d08cdd1cb2aa) -
  add extra attributes for media link

## 0.10.3

### Patch Changes

- [#65846](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/65846)
  [`aa24d3f38df0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/aa24d3f38df0) -
  Updated analytics for border mark
- Updated dependencies

## 0.10.2

### Patch Changes

- [#65194](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/65194)
  [`b17492206adc`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b17492206adc) -
  ED-21544 able to insert inline image in panel with empty paragraph.

## 0.10.1

### Patch Changes

- [#65562](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/65562)
  [`857a5d841564`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/857a5d841564) -
  add analytics to track media single to media inline convert
- Updated dependencies

## 0.10.0

### Minor Changes

- [#64354](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/64354)
  [`b07fcd05c2c9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b07fcd05c2c9) -
  [ux] Added border support for media inline node

### Patch Changes

- [#65031](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/65031)
  [`a00094111b5a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a00094111b5a) -
  ED-21609 Update adf-schema to 35.3.0
- Updated dependencies

## 0.9.1

### Patch Changes

- [#63950](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/63950)
  [`aa44815a0e60`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/aa44815a0e60) -
  [ux] changed color for instructions to add alt text
- Updated dependencies

## 0.9.0

### Minor Changes

- [#63809](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/63809)
  [`0a735e84c669`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0a735e84c669) -
  Added alt text support for inline images

## 0.8.1

### Patch Changes

- [#63388](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/63388)
  [`999a8302f404`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/999a8302f404) -
  add analytics for changing media inline to media single
- [#63608](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/63608)
  [`bfb98fe84eae`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/bfb98fe84eae) -
  [ux] EDF-93: Report and resolve existing duplicate i18n message descriptor keys/IDs in editor, as
  precursor work to adding CI check

## 0.8.0

### Minor Changes

- [#62560](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/62560)
  [`5ad72b247e6a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5ad72b247e6a) -
  [ux] ED-20895 Added linking support for inline images

### Patch Changes

- Updated dependencies

## 0.7.0

### Minor Changes

- [#61685](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/61685)
  [`ac1ec9ea4cd3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ac1ec9ea4cd3) -
  [ux] Add border mark support to mediaInline in Editor/Renderer

### Patch Changes

- Updated dependencies

## 0.6.12

### Patch Changes

- [#62165](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/62165)
  [`b44ac0968d79`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b44ac0968d79) -
  [ED-21562] Bump @atlaskit/adf-schema to 35.2.0 for border mark update

## 0.6.11

### Patch Changes

- Updated dependencies

## 0.6.10

### Patch Changes

- [#60678](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/60678)
  [`e68cb7c676df`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e68cb7c676df) -
  [ED-21042] Synchronously flush state update in Picker Facade Provider to get consistent behaviour
  in React 16 and 18

## 0.6.9

### Patch Changes

- [#60808](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/60808)
  [`f509a21be124`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f509a21be124) -
  ED-21506: @atlaskit/adf-schema upgraded to 35.1.1 to support renderer for MBE

## 0.6.8

### Patch Changes

- Updated dependencies

## 0.6.7

### Patch Changes

- [#58246](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/58246)
  [`a381b2599716`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a381b2599716) -
  ED-21371 Update adf-schema to 35.1.0

## 0.6.6

### Patch Changes

- [#60345](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/60345)
  [`0510fbeefadd`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0510fbeefadd) -
  [ux] [ED-21290] Add inline and floating switcher buttons to media single floating toolbar and
  implement onClick handler

## 0.6.5

### Patch Changes

- [#60047](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/60047)
  [`a1cc52ca9df3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a1cc52ca9df3) -
  Insert media as inlineImage

## 0.6.4

### Patch Changes

- [#60029](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/60029)
  [`b9826ea49c47`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b9826ea49c47) -
  Update dependencies that were impacted by HOT-106483 to latest.

## 0.6.3

### Patch Changes

- [#59409](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/59409)
  [`e37f95e368fd`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e37f95e368fd) -
  Refactor code to use allowInlineImages plugin state instead of FF check

## 0.6.2

### Patch Changes

- [#59086](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/59086)
  [`8b5cbc397cfd`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8b5cbc397cfd) -
  [ux] add convert media inline image to media single floating toolbar item

## 0.6.1

### Patch Changes

- Updated dependencies

## 0.6.0

### Minor Changes

- [#56827](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/56827)
  [`9966463429c6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9966463429c6) -
  ECA11Y-86: Added ability to resize media via keyboard and added announcer

## 0.5.1

### Patch Changes

- [#59047](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/59047)
  [`a792bec68ae3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a792bec68ae3) -
  [ED-21288] Populate width and height ADF attributes on insertion for mediaInline node of image
  type.

## 0.5.0

### Minor Changes

- [#58884](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/58884)
  [`a149612dc46d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a149612dc46d) -
  [ux] Added support for Media Inline Image Card in Editor and Renderer

### Patch Changes

- [#59147](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/59147)
  [`f12e489f23b0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f12e489f23b0) -
  Re-build and deploy packages to NPM to resolve React/Compiled not found error (HOT-106483).
- [#56822](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/56822)
  [`77f4fbf44e93`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/77f4fbf44e93) -
  ECA11Y-78: Added announce for the selected file

## 0.4.10

### Patch Changes

- [#58567](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/58567)
  [`5c0892098c84`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5c0892098c84) -
  add media inline image floating toolbar under FF
- Updated dependencies

## 0.4.9

### Patch Changes

- [#58763](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/58763)
  [`0fdbd64522bf`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0fdbd64522bf) -
  update ADF schema

## 0.4.8

### Patch Changes

- Updated dependencies

## 0.4.7

### Patch Changes

- [#56790](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/56790)
  [`ff577a7969d4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ff577a7969d4) -
  ED-21266: Updated @atlaskit/adf-schema to 34.0.1

## 0.4.6

### Patch Changes

- [#43825](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43825)
  [`b21c6c1caa8`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b21c6c1caa8) - [ux]
  [ED-20885] Group layout buttons in mediaSingle floating toolbar into a dropdown

## 0.4.5

### Patch Changes

- [#43646](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43646)
  [`d43f8e9402f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d43f8e9402f) - Make
  feature flags plugin optional in all plugins including:
  - analytics
  - base
  - card
  - code-block
  - expand
  - extension
  - floating-toolbar
  - hyperlink
  - insert-block
  - layout
  - layout
  - list
  - media
  - paste
  - rule
  - table
  - tasks-and-decisions

  We already treat it as optional in the plugins, so this is just ensuring that the plugin is not
  mandatory to be added to the preset.

## 0.4.4

### Patch Changes

- [#43417](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43417)
  [`3f3c17f0273`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3f3c17f0273) - ED-20971
  Upgrade adf-schema package to ^34.0.0

## 0.4.3

### Patch Changes

- Updated dependencies

## 0.4.2

### Patch Changes

- [#43436](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43436)
  [`6bf14e25965`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6bf14e25965) - Revert
  "Resize media for the keyboard users"

## 0.4.1

### Patch Changes

- [#43145](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43145)
  [`999af31b6ad`](https://bitbucket.org/atlassian/atlassian-frontend/commits/999af31b6ad) - [ux]
  [ED-20776] Change mediaInline node insertion logic behind
  'platform.editor.media.inline-image.base-support' feature flag. With the flag on, Adding an image
  to a non-empty paragraph and list node inserts an media inline node, instead of media single node.
- Updated dependencies

## 0.4.0

### Minor Changes

- [#43108](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43108)
  [`b779a47b799`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b779a47b799) -
  ECA11Y-86: Added ability to resize media via keyboard and added announcer

### Patch Changes

- [#43379](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43379)
  [`482c025520d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/482c025520d) - ED-20763
  Upgrade ADF schema version to 33.2.3 for MBE nodes.
- Updated dependencies

## 0.3.17

### Patch Changes

- Updated dependencies

## 0.3.16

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

## 0.3.15

### Patch Changes

- [#42995](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42995)
  [`a527682dee6`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a527682dee6) - add in
  missing dependencies for imported types
- Updated dependencies

## 0.3.14

### Patch Changes

- [#42899](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42899)
  [`4b3e40bff6f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4b3e40bff6f) - Added a
  new media plugin state `allowInlineImages` to support upcoming feature development.

## 0.3.13

### Patch Changes

- [#42834](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42834)
  [`a4695f1205a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a4695f1205a) - Fix TS
  errors for editor packages in AFM

## 0.3.12

### Patch Changes

- Updated dependencies

## 0.3.11

### Patch Changes

- [#42757](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42757)
  [`73c66d2c6db`](https://bitbucket.org/atlassian/atlassian-frontend/commits/73c66d2c6db) - remove
  media securedClipboard FF
- Updated dependencies

## 0.3.10

### Patch Changes

- Updated dependencies

## 0.3.9

### Patch Changes

- [#41659](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41659)
  [`a0c97a19dba`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a0c97a19dba) - Remove
  unused utils and depreciated exports in mediaClient.
- Updated dependencies

## 0.3.8

### Patch Changes

- Updated dependencies

## 0.3.7

### Patch Changes

- [#40916](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40916)
  [`0b80e2e68ea`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0b80e2e68ea) - [ux]
  media single node with external type media should not show migration ui. Update external image
  with natural dimensions accordingly, and fixed whitespace issue in external image.

## 0.3.6

### Patch Changes

- [#41747](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41747)
  [`8b2001e7bbe`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8b2001e7bbe) - Extend
  mediaSingle from Component as props were not causing PureComponent to rerender correctly

## 0.3.5

### Patch Changes

- [#40861](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40861)
  [`a7e65721b8b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a7e65721b8b) -
  ECA11Y-73: Add announcements for the screen reader users when the user types incorrect values in
  Alt text input field

## 0.3.4

### Patch Changes

- [#41343](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41343)
  [`243143e8007`](https://bitbucket.org/atlassian/atlassian-frontend/commits/243143e8007) - Improved
  media single performance by preventing unnecessary updates to collab service on every component
  update

## 0.3.3

### Patch Changes

- [#41425](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41425)
  [`130e8656e37`](https://bitbucket.org/atlassian/atlassian-frontend/commits/130e8656e37) - Fixed
  bug where media single node was shrinking unexpectedly inside table cell.

## 0.3.2

### Patch Changes

- [#41248](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41248)
  [`21fa5648746`](https://bitbucket.org/atlassian/atlassian-frontend/commits/21fa5648746) - Fix
  incorrect layout calculation for nested Media Single nodes resized via toolbar
- Updated dependencies

## 0.3.1

### Patch Changes

- [#40750](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40750)
  [`fc19a7b9edd`](https://bitbucket.org/atlassian/atlassian-frontend/commits/fc19a7b9edd) -
  [ED-19875] Extraction of Editor Core's Selection Plugin into independent package
  '@atlaskit/editor-plugin-selection'.
- Updated dependencies

## 0.3.0

### Minor Changes

- [#41187](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41187)
  [`c09b3a047f4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c09b3a047f4) - Extract
  media plugin from `@atlaskit/editor-core` to `@atlaskit/editor-plugin-media.

### Patch Changes

- Updated dependencies

## 0.2.0

### Minor Changes

- [#40755](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40755)
  [`c1cd5ba7d38`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c1cd5ba7d38) -
  [ED-16733] Extraction Media Plugin: Add new placeholder package for media types.
