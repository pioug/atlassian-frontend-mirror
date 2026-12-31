# @atlaskit/media-viewer

## 54.15.6

### Patch Changes

- Updated dependencies

## 54.15.5

### Patch Changes

- Updated dependencies

## 54.15.4

### Patch Changes

- [`c46dfbfcc7bcd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c46dfbfcc7bcd) -
  Cleanup `feature_gate` `platform_media_viewer_remove_nav3`. Archive sidebar items now always use
  `@atlaskit/menu` button items, and the `@atlaskit/side-navigation` dependency is removed.

## 54.15.3

### Patch Changes

- Updated dependencies

## 54.15.2

### Patch Changes

- Updated dependencies

## 54.15.1

### Patch Changes

- [`ff2aa5a87cd15`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ff2aa5a87cd15) -
  Cleanup feature gate `platform_media_resume_video_on_token_expiry`. Videos now always resume from
  the same position with a refreshed source URL when playback is resumed or seeked after the media
  token has expired.
- Updated dependencies

## 54.15.0

### Minor Changes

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

### Patch Changes

- Updated dependencies

## 54.14.14

### Patch Changes

- [`6c55ce030f259`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6c55ce030f259) -
  Remove unused lint disable directives.
- Updated dependencies

## 54.14.13

### Patch Changes

- [`0c73d39e9b2b2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0c73d39e9b2b2) -
  Enable noUncheckedIndexedAccess in 125 Platform workspaces.
- Updated dependencies

## 54.14.12

### Patch Changes

- [`ff9dd398b310b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ff9dd398b310b) -
  While the Media Viewer code loads, the inset viewer shows its own blanket and frame with a
  spinner, instead of the full-screen overlay spinner, behind `cc_comments_inset_media_viewer`.

## 54.14.11

### Patch Changes

- Updated dependencies

## 54.14.10

### Patch Changes

- [`f047be1ce0c55`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f047be1ce0c55) -
  Hide the decorative file type icon beside the filename in the Media Viewer header from assistive
  technology behind `platform_media_a11y_header_decorative_icon`.

## 54.14.9

### Patch Changes

- Updated dependencies

## 54.14.8

### Patch Changes

- Updated dependencies

## 54.14.7

### Patch Changes

- [`2c5eb91a3a1ef`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2c5eb91a3a1ef) -
  Move the image viewer chunk loader into its own module so `ItemViewerBase` no longer imports the
  module that lazily loads the media viewer chunk containing it.
- Updated dependencies

## 54.14.6

### Patch Changes

- [`e259dd7a0e0d1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e259dd7a0e0d1) -
  Send a `mediaViewerSidebar` `opened` or `closed` UI event when the user opens or closes the Media
  Viewer's sidebar, and report `isInsetViewer` on the media analytics events fired in and by the
  Media Viewer.

## 54.14.5

### Patch Changes

- Updated dependencies

## 54.14.4

### Patch Changes

- Updated dependencies

## 54.14.3

### Patch Changes

- Updated dependencies

## 54.14.2

### Patch Changes

- Updated dependencies

## 54.14.1

### Patch Changes

- Updated dependencies

## 54.14.0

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

## 54.13.4

### Patch Changes

- Updated dependencies

## 54.13.3

### Patch Changes

- Updated dependencies

## 54.13.2

### Patch Changes

- Updated dependencies

## 54.13.1

### Patch Changes

- [`66ce0be1548b2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/66ce0be1548b2) -
  Fix inset Media Viewer details found in testing. The footer's zoom buttons are labelled "Zoom in"
  and "Zoom out", using the new `footer_zoom_in` and `footer_zoom_out` messages. The previous and
  next arrows sit 12px inside the media's frame. A zip file's list has 24px side padding, and its
  download buttons are the size of the header's buttons, so they line up with Close. A folder's name
  no longer moves when it becomes the Back row. Double-clicking audio no longer goes fullscreen.
  Only the inset viewer changes, which is behind the `cc_comments_inset_media_viewer` gate.
- Updated dependencies

## 54.13.0

### Minor Changes

- [`ca203e921a389`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ca203e921a389) -
  Add `shouldUseInsetViewer`, exported from `@atlaskit/media-viewer/should-use-inset-viewer`, which
  decides whether the Media Viewer renders as an inset card. An explicit `extensions.useInsetViewer`
  wins; otherwise it defaults to on in the `confluence_web`, `canvas_web` and `cc-databases_web`
  target apps while the `cc_comments_media_viewer_sidebar` experiment is on. It always needs the
  `cc_comments_inset_media_viewer` gate. The Media Viewer and the file card's inline player use it.

### Patch Changes

- Updated dependencies

## 54.12.56

### Patch Changes

- Updated dependencies

## 54.12.55

### Patch Changes

- Updated dependencies

## 54.12.54

### Patch Changes

- Updated dependencies

## 54.12.53

### Patch Changes

- Updated dependencies

## 54.12.52

### Patch Changes

- Updated dependencies

## 54.12.51

### Patch Changes

- Updated dependencies

## 54.12.50

### Patch Changes

- Updated dependencies

## 54.12.49

### Patch Changes

- Updated dependencies

## 54.12.48

### Patch Changes

- [`54485b40f3350`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/54485b40f3350) -
  Clean up the `download_event_for_jira_attachments` feature gate. The document and archive viewers
  now always report media displayed, and archive entry downloads always emit the `media-viewed`
  event when a file id is provided.

## 54.12.47

### Patch Changes

- Updated dependencies

## 54.12.46

### Patch Changes

- Updated dependencies

## 54.12.45

### Patch Changes

- Updated dependencies

## 54.12.44

### Patch Changes

- Updated dependencies

## 54.12.43

### Patch Changes

- Updated dependencies

## 54.12.42

### Patch Changes

- Updated dependencies

## 54.12.41

### Patch Changes

- Updated dependencies

## 54.12.40

### Patch Changes

- Updated dependencies

## 54.12.39

### Patch Changes

- Updated dependencies

## 54.12.38

### Patch Changes

- Updated dependencies

## 54.12.37

### Patch Changes

- Updated dependencies

## 54.12.36

### Patch Changes

- Updated dependencies

## 54.12.35

### Patch Changes

- Updated dependencies

## 54.12.34

### Patch Changes

- Updated dependencies

## 54.12.33

### Patch Changes

- Updated dependencies

## 54.12.32

### Patch Changes

- Updated dependencies

## 54.12.31

### Patch Changes

- Updated dependencies

## 54.12.30

### Patch Changes

- Updated dependencies

## 54.12.29

### Patch Changes

- Updated dependencies

## 54.12.28

### Patch Changes

- [`7d1777807f0b0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7d1777807f0b0) -
  Return keyboard focus to the element that opened the media viewer when it is closed, behind the
  platform_media_a11y_viewer_return_focus feature gate (A11Y-35419).

## 54.12.27

### Patch Changes

- Updated dependencies

## 54.12.26

### Patch Changes

- [`0bcf79cfaca1f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0bcf79cfaca1f) -
  Replace the archive sidebar's deprecated Nav 3 button item with the equivalent menu button item
  behind the `platform_media_viewer_remove_nav3` feature gate.

## 54.12.25

### Patch Changes

- Updated dependencies

## 54.12.24

### Patch Changes

- Updated dependencies

## 54.12.23

### Patch Changes

- Updated dependencies

## 54.12.22

### Patch Changes

- Updated dependencies

## 54.12.21

### Patch Changes

- Updated dependencies

## 54.12.20

### Patch Changes

- Updated dependencies

## 54.12.19

### Patch Changes

- Updated dependencies

## 54.12.18

### Patch Changes

- Updated dependencies

## 54.12.17

### Patch Changes

- [`fea7a6bd91c98`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fea7a6bd91c98) -
  In the inset Media Viewer, zip files now show their file list on the right of the stage, with an
  "Attachments in this zip file" heading, a "Choose an attachment to preview it" empty state and the
  picked file marked as selected. Video and audio inside a zip use the same players and layout as on
  their own, documents the browser can't show get the error view, and the error view offers a
  download. The previous and next arrows stay centred as you move between files. Applies when
  `useInsetViewer` is set and `cc_comments_inset_media_viewer` is on.

  `@atlaskit/media-ui` adds the `archive_attachments_heading` and `archive_choose_attachment`
  messages, and a `spacing` prop on `MediaTypeIcon`: `'none'` removes the padding around the large
  icon.

- Updated dependencies

## 54.12.16

### Patch Changes

- Updated dependencies

## 54.12.15

### Patch Changes

- Updated dependencies

## 54.12.14

### Patch Changes

- [`fb94245b198b4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fb94245b198b4) -
  [BMPT-8317] Show transparent images on a white background in media card and media viewer, so the
  dark background doesn't show through. Behind the `platform_media_white_bg_transparent_images`
  feature gate.
- Updated dependencies

## 54.12.13

### Patch Changes

- Updated dependencies

## 54.12.12

### Patch Changes

- Updated dependencies

## 54.12.11

### Patch Changes

- Updated dependencies

## 54.12.10

### Patch Changes

- Updated dependencies

## 54.12.9

### Patch Changes

- Updated dependencies

## 54.12.8

### Patch Changes

- Updated dependencies

## 54.12.7

### Patch Changes

- [`d9e0721578d45`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d9e0721578d45) -
  An item the consumer passes no `extensions.sidebar` for now shows no sidebar, column or sidebar
  gap while the sidebar is open for other items. The open state is kept, so the next item with a
  sidebar shows it again. Applies when `cc_comments_media_viewer_sidebar` is on.

## 54.12.6

### Patch Changes

- Updated dependencies

## 54.12.5

### Patch Changes

- Updated dependencies

## 54.12.4

### Patch Changes

- Updated dependencies

## 54.12.3

### Patch Changes

- Updated dependencies

## 54.12.2

### Patch Changes

- Updated dependencies

## 54.12.1

### Patch Changes

- Updated dependencies

## 54.12.0

### Minor Changes

- [`c570c6f9b75f7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c570c6f9b75f7) -
  Add a new `@atlaskit/media-viewer/preload` entry point exporting `preloadMediaViewer`, which warms
  what the viewer needs for a file before the user opens it: the lazily loaded viewer chunks, and
  the full resolution image binary.

  The image request is fetched with the exact params `ImageViewer` uses and is held with its
  `AbortController`. `ImageViewer` takes that request and awaits it rather than issuing a second
  one. This holds whether the warm-up has finished or is still downloading, which matters because a
  multi-megabyte image is usually still in flight when the user clicks. Once taken, the viewer owns
  the download, so closing the viewer aborts it.

  At most two untaken warm-ups are held, for up to 30 seconds each. Warm-ups that are evicted or
  expire are aborted. An image already being warmed is not requested again. The image is only warmed
  for non-SVG images. When the caller passes the file state, it is also skipped until the backend
  image representation exists, and skipped when the viewer would render a local preview. The image
  warm-up is skipped when the connection reports data saver or an effective type of 3g or slower.
  The chunks are still loaded.

  The warm-up makes one attempt with no retries, so a failing image endpoint gets no extra load from
  backoff. Pass `onAnalyticsEvent` to receive its operational events: `mediaFile` `preloadFailed` on
  any failure other than an abort, never sampled, and `mediaFile` `preloadEnded` for 10% of
  warm-ups, with whether the viewer took it or it expired, was evicted or failed.

  The warmed image store lives on `globalThis` under a versioned `Symbol.for` key, so copies of the
  module in different bundles share it. Warm-ups are keyed by the watermark version (`wmv`) of their
  request as well as the file, so a viewer opened after a watermark config change never takes a
  warm-up made before it.

  The `import()` calls for the lazily loaded media viewer and image viewer chunks are consolidated
  into a single call site each, so the warm-up cannot request a different chunk than the render
  path.

  Behind the `platform_media_viewer_preload_on_hover` experiment. `preloadMediaViewer` fires the
  exposure on hover or focus in both arms, before they differ, and takes a lazy `getMediaClient` so
  the control arm creates no client.

### Patch Changes

- Updated dependencies

## 54.11.28

### Patch Changes

- [`36a41f480cf20`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/36a41f480cf20) -
  Disambiguate canonical module suffixes while preserving existing public import paths. Share
  existing entrypoints where aliases normalize to the same name; preserve implementations and rename
  the less-used private file only where needed.

## 54.11.27

### Patch Changes

- Updated dependencies

## 54.11.26

### Patch Changes

- Updated dependencies

## 54.11.25

### Patch Changes

- Updated dependencies

## 54.11.24

### Patch Changes

- Updated dependencies

## 54.11.23

### Patch Changes

- [`11c2b18af98d1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/11c2b18af98d1) -
  In the inset Media Viewer:
  - Audio files match video: the controls sit in the media footer, the player fills the stage with
    the same gutters, and clicking it plays or pauses.
  - Text and code files follow the inset layout: no black bar above the text, the same side gutter
    and rounded corners as other media, and a footer with the language and, in the advanced text
    viewer, the line count. `@atlaskit/media-ui` adds the `line_count` and `plain_text` messages for
    it.
  - The error view uses theme colors for its text, so it reads in light mode, and its download
    button shows the "Download" text again instead of only an icon, as a themed primary button like
    the rest of the inset viewer's buttons.
  - The password prompt for protected documents uses theme colors for its heading, lock icon and
    wrong-password message, so it reads in light mode.
  - The previous and next arrows stay centred on the media column, including when the footer is
    taller because it holds player controls.
  - Loading spinners, including the media player's, follow the theme.

  Applies when `useInsetViewer` is set and `cc_comments_inset_media_viewer` is on.

- Updated dependencies

## 54.11.22

### Patch Changes

- Updated dependencies

## 54.11.21

### Patch Changes

- Updated dependencies

## 54.11.20

### Patch Changes

- Updated dependencies

## 54.11.19

### Patch Changes

- Updated dependencies

## 54.11.18

### Patch Changes

- Updated dependencies

## 54.11.17

### Patch Changes

- Updated dependencies

## 54.11.16

### Patch Changes

- Updated dependencies

## 54.11.15

### Patch Changes

- Updated dependencies

## 54.11.14

### Patch Changes

- Updated dependencies

## 54.11.13

### Patch Changes

- [`5412b7f1fe396`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5412b7f1fe396) -
  [ux] Refit images and SVGs while the inset Media Viewer's media area changes size, for example as
  the comments sidebar opens and closes or the window resizes, gated by the
  `cc_comments_inset_media_viewer` feature gate. In inset mode both viewers observe their wrapper
  with `ResizeObserver`, fit the media inside a rectangle that reserves 24px on each horizontal
  side, size the media as soon as the wrapper changes, and suppress scrollbars while the media is
  fitted. Media that was fitted stays fitted to the new size, and "fit to screen" fits to the
  current wrapper size. Media the user had zoomed keeps its zoom level, and the point that was at
  the center of the viewport is restored to the center after the resize. Inset SVGs now have the
  same rounded corners as images. The inset sidebar's content now slides with the column as it opens
  and closes, and its hide button is no longer shown as selected. With `useInsetViewer` absent or
  false, both viewers keep their existing window resize listener and fit behavior unchanged. The
  compiled custom media player's `TimeRangeWrapper` takes `variant: 'timeline' | 'volume'` instead
  of the internal `isVolumeRange` prop.
- Updated dependencies

## 54.11.12

### Patch Changes

- Updated dependencies

## 54.11.11

### Patch Changes

- Updated dependencies

## 54.11.10

### Patch Changes

- Updated dependencies

## 54.11.9

### Patch Changes

- Updated dependencies

## 54.11.8

### Patch Changes

- [`34d6cd041f793`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/34d6cd041f793) -
  Cleanup `feature_gate` `platform-dst-motion-uplift-custom-button`. The design system motion uplift
  for custom buttons and `Pressable` primitives is now permanently enabled: the gated motion styles
  are applied unconditionally and the pre-uplift transition styles have been removed.

## 54.11.7

### Patch Changes

- Updated dependencies

## 54.11.6

### Patch Changes

- Updated dependencies

## 54.11.5

### Patch Changes

- Updated dependencies

## 54.11.4

### Patch Changes

- Updated dependencies

## 54.11.3

### Patch Changes

- Updated dependencies

## 54.11.2

### Patch Changes

- [`09f2cc67f5d47`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/09f2cc67f5d47) -
  [ux] Add opt-in inset-viewer video behaviour. `@atlaskit/media-ui` adds two optional props to
  `CustomMediaPlayer` and `MediaPlayer` — `controlsPortalElement` and `onVideoElementChange`, plus
  an `InsetViewerProvider` export (`@atlaskit/media-ui/insetViewerProvider`). Inside an
  `InsetViewerProvider` with `isInsetViewer` set, the player portals its timeline and left/right
  control groups into `controlsPortalElement` instead of rendering them in `ControlsWrapper` over
  the video, and omits the fullscreen button; `onVideoElementChange` reports the `<video>` element
  so a host can measure it. `@atlaskit/media-viewer` uses these to fit video to the inset media
  stage by aspect ratio, refitting via a `ResizeObserver` as the comment sidebar changes the
  available width, and to move the playback controls into the shared media footer. Outside an
  `InsetViewerProvider`, or with `isInsetViewer` false, the player renders exactly as before —
  controls on the video, fullscreen button present, no `ResizeObserver` and no portal. Rollout of
  the inset Media Viewer is controlled by the consumer opting in through
  `MediaViewerExtensions.useInsetViewer`.
- Updated dependencies

## 54.11.1

### Patch Changes

- Updated dependencies

## 54.11.0

### Minor Changes

- [`f103450203050`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f103450203050) -
  [ux] Add the header, download button, footer zoom controls and sidebar column to the inset Media
  Viewer, gated by the `cc_comments_inset_media_viewer` feature gate and reached through the
  `useInsetViewer` field on `MediaViewerExtensions`. When both are on, the inset header shows the
  filename and size on one line with download, show or hide sidebar, and close buttons; those
  buttons move over the sidebar column, beside the `extensions.sidebar.title`, while the sidebar is
  open, and focus follows the sidebar toggle when it moves; the sidebar renders as a column that
  animates open and closed, and while closed is hidden from assistive technology with its content
  unmounted; the image, SVG and document zoom controls move into a footer bar below the media, where
  clicking the zoom percentage resets the zoom to the viewer's starting level (fit to screen for
  images and SVGs); and the overlay close button is not rendered. `ZoomControls` gains an optional
  `onResetZoom` prop. `@atlaskit/media-ui` adds the `zoom_to_fit`, `zoom_to_fit_with_level`,
  `hide_sidebar` and `show_sidebar` messages used by these controls. `@atlaskit/media-client` adds
  an `is-external-image-identifier` subpath export for `isExternalImageIdentifier`. Adds
  `@atlaskit/motion` as a dependency for the sidebar column animation and declares `react-dom` as a
  peer dependency for the footer portal. With the gate off, or `useInsetViewer` absent or false, the
  viewer renders unchanged.

### Patch Changes

- Updated dependencies

## 54.10.6

### Patch Changes

- Updated dependencies

## 54.10.5

### Patch Changes

- Updated dependencies

## 54.10.4

### Patch Changes

- Updated dependencies

## 54.10.3

### Patch Changes

- Updated dependencies

## 54.10.2

### Patch Changes

- Updated dependencies

## 54.10.1

### Patch Changes

- Updated dependencies

## 54.10.0

### Minor Changes

- [`f4b5f17c2d1c0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f4b5f17c2d1c0) -
  [ux] Add an opt-in inset Media Viewer presentation behind the new `useInsetViewer` field on
  `MediaViewerExtensions`, gated at runtime by the `cc_comments_inset_media_viewer` feature gate.
  When a consumer passes `useInsetViewer` and the feature gate is enabled, the viewer renders as a
  rounded card on a dimmed blanket instead of the full-bleed overlay: clicking the blanket closes
  the viewer, clicking the media itself no longer does, the overlay header is not rendered, and
  prev/next use circular icon buttons. With the feature gate disabled, or with `useInsetViewer`
  absent or false, the default full-bleed overlay renders unchanged.

## 54.9.9

### Patch Changes

- Updated dependencies

## 54.9.8

### Patch Changes

- Updated dependencies

## 54.9.7

### Patch Changes

- Updated dependencies

## 54.9.6

### Patch Changes

- Updated dependencies

## 54.9.5

### Patch Changes

- Updated dependencies

## 54.9.4

### Patch Changes

- Updated dependencies

## 54.9.3

### Patch Changes

- Updated dependencies

## 54.9.2

### Patch Changes

- Updated dependencies

## 54.9.1

### Patch Changes

- Updated dependencies

## 54.9.0

### Minor Changes

- [`a432278c5cb5c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a432278c5cb5c) -
  [ux] Add opt-in consumer extension points so a product can host its own sidebar content — such as
  Confluence comments — inside Media Viewer, and restore that viewer state across remounts. All of
  the new behaviour is gated behind the `cc_comments_media_viewer_sidebar` experiment; with the
  experiment off both packages behave exactly as before.

  `@atlaskit/media-viewer` adds nine optional fields to `MediaViewerExtensions` and exports the new
  `MediaViewerNavigationDirection` type. Consumers can intercept the close and navigate paths with
  `onPreviewClose`, `onSidebarClose` and `onNavigation` — each receives a `proceed()` callback, so a
  consumer can defer or swallow the action while, for example, prompting about an unsaved comment.
  Viewer state can be persisted and restored through `getMediaViewerSelectedItem`,
  `onSelectedItemChange`, `defaultSidebarVisible` and `onSidebarVisibilityChange`, and the existing
  `sidebar` extension accepts `label` and `title`. The previously shipped `sidebar` and
  `headerActions` fields are unchanged and are not gated.

  `@atlaskit/media-card` adds no new prop of its own, but `Card`/`FileCard` consumers can now pass
  `getMediaViewerSelectedItem` and `onSelectedItemChange` through the existing
  `mediaViewerExtensions` prop to seed the Media Viewer selected item on mount and be notified when
  it opens or closes — new remount-restore behaviour that also requires this release of
  `@atlaskit/media-viewer` to typecheck.

  Both packages add `@atlaskit/platform-feature-experiments` as a runtime dependency.

### Patch Changes

- [`ae39a248bd118`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ae39a248bd118) -
  FFCLEANUP-147994 clean up fg relating to fallback media name fetcher
  platform_editor_media_name_fallback, platform_editor_media_file_rename_on_fallback,
  platform_editor_media_file_rename_on_fallback, platform_editor_media_name_fallback_viewer_card
- Updated dependencies

## 54.8.44

### Patch Changes

- Updated dependencies

## 54.8.43

### Patch Changes

- Updated dependencies

## 54.8.42

### Patch Changes

- Updated dependencies

## 54.8.41

### Patch Changes

- Updated dependencies

## 54.8.40

### Patch Changes

- Updated dependencies

## 54.8.39

### Patch Changes

- Updated dependencies

## 54.8.38

### Patch Changes

- Updated dependencies

## 54.8.37

### Patch Changes

- Updated dependencies

## 54.8.36

### Patch Changes

- Updated dependencies

## 54.8.35

### Patch Changes

- Updated dependencies

## 54.8.34

### Patch Changes

- Updated dependencies

## 54.8.33

### Patch Changes

- Updated dependencies

## 54.8.32

### Patch Changes

- Updated dependencies

## 54.8.31

### Patch Changes

- Updated dependencies

## 54.8.30

### Patch Changes

- Updated dependencies

## 54.8.29

### Patch Changes

- Updated dependencies

## 54.8.28

### Patch Changes

- Updated dependencies

## 54.8.27

### Patch Changes

- Updated dependencies

## 54.8.26

### Patch Changes

- Updated dependencies

## 54.8.25

### Patch Changes

- Updated dependencies

## 54.8.24

### Patch Changes

- Updated dependencies

## 54.8.23

### Patch Changes

- [`bffd2c37b0e17`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bffd2c37b0e17) -
  Apply the Volt one-export-per-file standard via `volt-migrate-package` to
  `@atlaskit/media-viewer`. The bump is **patch** because the public API is unchanged: the package
  `exports` map is **unchanged** — all 5 public subpaths (`.`, `./classnames`,
  `./media-viewer-loader`, `./types`, `./viewer-options`) keep their existing targets and expose
  exactly the same symbols as before. The split moved internal multi-export modules into one module
  per export; because none of the affected symbols were reachable through the `exports` map, no new
  re-export shims were needed.

  ### No public API was removed

  Every existing import keeps working:

  ```ts
  import { MediaViewer } from '@atlaskit/media-viewer';
  import AsyncMediaViewer from '@atlaskit/media-viewer/media-viewer-loader';
  import type { MediaViewerExtensions } from '@atlaskit/media-viewer/types';
  ```

  ### The root barrel is now marked `@deprecated`

  Everything the root entry point (`@atlaskit/media-viewer`) re-exports is also available from a
  dedicated subpath, so each of its three re-exports now carries a `@deprecated` marker pointing at
  that subpath. Nothing is removed and no behaviour changes — you will just see a deprecation hint
  in your editor. VOLTC-139 tracks removing the shims. Prefer:

  ```ts
  // instead of `import { MediaViewer } from '@atlaskit/media-viewer'`
  import MediaViewer from '@atlaskit/media-viewer/media-viewer-loader';
  // instead of `import type { MediaViewerProps } from '@atlaskit/media-viewer'`
  import type { MediaViewerProps } from '@atlaskit/media-viewer/types';
  // instead of `import type { ViewerOptionsProps } from '@atlaskit/media-viewer'`
  import type { ViewerOptionsProps } from '@atlaskit/media-viewer/viewer-options';
  ```

  ### Note for consumers that mock these modules

  The split deleted three private barrels and hollowed out several internal modules, so a
  `jest.mock()` or `jest.spyOn()` aimed at one of them will silently stop intercepting. None of
  these paths are reachable through the `exports` map, but deep-path mocks in downstream tests do
  reach them. Mock the module that now owns the export instead:
  - `src/domain/index.tsx` (deleted) — `Outcome` → `domain/outcome`.
  - `src/utils/index.ts` (deleted) — each helper now owns a module under `utils/`:
    `isSameIdentifier`, `getSelectedIndex`, `getMediaTypeFromFilename`, `getMimeTypeFromFilename`,
    `getFolderParent`, `extractArchiveFolderName`, `getFormattedFolderName`, `isMacPrivateFile`,
    `rejectAfter`.
  - `src/viewers/svg/utils.ts` (deleted) — `clientRectangle` → `viewers/svg/clientRectangle`,
    `naturalSizeRectangle` → `viewers/svg/naturalSizeRectangle`, `zoomLevelAfterResize` →
    `viewers/svg/zoomLevelAfterResize`.
  - `src/errors.ts` is now types-only (`PrimaryErrorReason`, `SecondaryErrorReason`). Its runtime
    exports moved out: `MediaViewerError` → `MediaViewerError`, `ArchiveViewerError` →
    `ArchiveViewerError`, `isMediaViewerError` / `isArchiveViewerError` / `getPrimaryErrorReason` /
    `getSecondaryErrorReason` / `getErrorDetail` / `getRequestMetadata` / `classifyFailedSrc` /
    `buildImgErrorDiagnostics` / `buildVideoErrorDiagnostics` → one module each.
  - `src/analytics/index.ts` is now types-only (`MediaViewerFailureAttributes`) — `fireAnalytics` →
    `analytics/fireAnalytics`, `getFileAttributes` → `analytics/getFileAttributes`.
  - `src/download.tsx` now only holds `DisabledToolbarDownloadButton` — `ToolbarDownloadButton` →
    `ToolbarDownloadButton`, `ErrorViewDownloadButton` → `ErrorViewDownloadButton`. The previously
    module-private `DownloadItem` and `DownloadButton` also each own a module now.
  - `src/components/media-viewer.tsx` (renamed, see below) — `MediaViewerWithMediaClient` →
    `components/media-viewer-with-media-client`, `MediaViewerBase` → `components/media-viewer-base`.

  ### Internal-only renames
  - `src/components/media-viewer.tsx` → `src/components/media-viewer-base.tsx`
  - `src/viewers/codeViewer/msg-parser.ts` → `src/viewers/codeViewer/msgToText.ts`

  None of these paths are reachable through the `exports` map. No behaviour change.

## 54.8.22

### Patch Changes

- Updated dependencies

## 54.8.21

### Patch Changes

- Updated dependencies

## 54.8.20

### Patch Changes

- Updated dependencies

## 54.8.19

### Patch Changes

- Updated dependencies

## 54.8.18

### Patch Changes

- Updated dependencies

## 54.8.17

### Patch Changes

- Updated dependencies

## 54.8.16

### Patch Changes

- Updated dependencies

## 54.8.15

### Patch Changes

- Updated dependencies

## 54.8.14

### Patch Changes

- Updated dependencies

## 54.8.13

### Patch Changes

- Updated dependencies

## 54.8.12

### Patch Changes

- Updated dependencies

## 54.8.11

### Patch Changes

- Updated dependencies

## 54.8.10

### Patch Changes

- Updated dependencies

## 54.8.9

### Patch Changes

- Updated dependencies

## 54.8.8

### Patch Changes

- Updated dependencies

## 54.8.7

### Patch Changes

- Updated dependencies

## 54.8.6

### Patch Changes

- Updated dependencies

## 54.8.5

### Patch Changes

- [`bcfe498b206d5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bcfe498b206d5) -
  Adopt button and list-item motion tokens behind the use-pressable-motion rollout.

## 54.8.4

### Patch Changes

- Updated dependencies

## 54.8.3

### Patch Changes

- Updated dependencies

## 54.8.2

### Patch Changes

- Updated dependencies

## 54.8.1

### Patch Changes

- Updated dependencies

## 54.8.0

### Minor Changes

- [`bd2c5b0112185`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bd2c5b0112185) -
  Remove stale API report artifacts from published Platform packages.

### Patch Changes

- Updated dependencies

## 54.7.5

### Patch Changes

- Updated dependencies

## 54.7.4

### Patch Changes

- Updated dependencies

## 54.7.3

### Patch Changes

- Updated dependencies

## 54.7.2

### Patch Changes

- Updated dependencies

## 54.7.1

### Patch Changes

- Updated dependencies

## 54.7.0

### Minor Changes

- [`143ebd1ce2710`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/143ebd1ce2710) -
  Show a dedicated "File is too large to preview" heading instead of the generic "Something went
  wrong" copy when a file exceeds the size limit supported by the browser-based viewer (currently:
  code/text files over the 10MB CodeViewer limit, both in the main viewer and inside ZIP archives).
  These failures are reported via the `previewTooLarge` analytics event rather than `loadFailed`,
  since they aren't load failures. Behind the `platform_media_too_large_preview_state` feature gate.

### Patch Changes

- Updated dependencies

## 54.6.6

### Patch Changes

- Updated dependencies

## 54.6.5

### Patch Changes

- Updated dependencies

## 54.6.4

### Patch Changes

- Updated dependencies

## 54.6.3

### Patch Changes

- Updated dependencies

## 54.6.2

### Patch Changes

- Updated dependencies

## 54.6.1

### Patch Changes

- Updated dependencies

## 54.6.0

### Minor Changes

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

## 54.5.50

### Patch Changes

- Updated dependencies

## 54.5.49

### Patch Changes

- Updated dependencies

## 54.5.48

### Patch Changes

- Updated dependencies

## 54.5.47

### Patch Changes

- Updated dependencies

## 54.5.46

### Patch Changes

- [`6098ef66f20ae`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6098ef66f20ae) -
  [BMPT-8184] Fix video viewer showing "Something went wrong" for videos that only have an SD
  (`video_640.mp4`) artifact. The viewer now prefers the HD (`video_1280.mp4`) artifact and falls
  back to the SD artifact when HD is unavailable, instead of failing when no HD rendition exists.
  Behind the `platform_media_video_sd_fallback` feature gate.

## 54.5.45

### Patch Changes

- Updated dependencies

## 54.5.44

### Patch Changes

- Updated dependencies

## 54.5.43

### Patch Changes

- Updated dependencies

## 54.5.42

### Patch Changes

- Updated dependencies

## 54.5.41

### Patch Changes

- Updated dependencies

## 54.5.40

### Patch Changes

- Updated dependencies

## 54.5.39

### Patch Changes

- Updated dependencies

## 54.5.38

### Patch Changes

- Updated dependencies

## 54.5.37

### Patch Changes

- Updated dependencies

## 54.5.36

### Patch Changes

- Updated dependencies

## 54.5.35

### Patch Changes

- Updated dependencies

## 54.5.34

### Patch Changes

- Updated dependencies

## 54.5.33

### Patch Changes

- [`be5f53435795e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/be5f53435795e) -
  Cleanup feature gate `platform_media_a11y_suppression_fixes`. The accessible wrapper behavior is
  now permanent in media card, viewer, and filmstrip.

## 54.5.32

### Patch Changes

- [`aa2113836d418`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/aa2113836d418) -
  [BMPT-8156] Image viewer now decides unsupported-MIME routing based on the MIME type of the actual
  fetched bytes (`Blob.type`) rather than the declared `mimeType` from the items call. This handles
  just-in-time (JIT) transformation correctly (e.g. a TIFF that is transcoded to JPEG on the fly, or
  left as TIFF when the transform fails). Behaviour is unchanged when the
  `platform_media_unsupported_mime_routing` feature gate is off.
- Updated dependencies

## 54.5.31

### Patch Changes

- Updated dependencies

## 54.5.30

### Patch Changes

- Updated dependencies

## 54.5.29

### Patch Changes

- Updated dependencies

## 54.5.28

### Patch Changes

- Updated dependencies

## 54.5.27

### Patch Changes

- Updated dependencies

## 54.5.26

### Patch Changes

- Updated dependencies

## 54.5.25

### Patch Changes

- Updated dependencies

## 54.5.24

### Patch Changes

- Updated dependencies

## 54.5.23

### Patch Changes

- Updated dependencies

## 54.5.22

### Patch Changes

- [`96d0a30ad758d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/96d0a30ad758d) -
  [ux] A11Y-35379: Give the media viewer previous/next navigation buttons more descriptive
  accessible names ("Previous attachment" / "Next attachment") so screen reader users can identify
  their purpose. Gated behind `platform_media_a11y_nav_button_labels`.

## 54.5.21

### Patch Changes

- [`e3550afc43327`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e3550afc43327) -
  [ux] EDITOR-7679 bug fix for media name fallback falling back to "download" when the media name
  was not being passed
- Updated dependencies

## 54.5.20

### Patch Changes

- Updated dependencies

## 54.5.19

### Patch Changes

- Updated dependencies

## 54.5.18

### Patch Changes

- Updated dependencies

## 54.5.17

### Patch Changes

- Updated dependencies

## 54.5.16

### Patch Changes

- Updated dependencies

## 54.5.15

### Patch Changes

- Updated dependencies

## 54.5.14

### Patch Changes

- Updated dependencies

## 54.5.13

### Patch Changes

- Updated dependencies

## 54.5.12

### Patch Changes

- [`fc42b7257d341`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fc42b7257d341) -
  Attach native MediaError diagnostics to videoviewer-playback failures so the existing
  error/errorDetail analytics fields report a real cause instead of unknown (observability-only, no
  behaviour change).
- Updated dependencies

## 54.5.11

### Patch Changes

- Updated dependencies

## 54.5.10

### Patch Changes

- Updated dependencies

## 54.5.9

### Patch Changes

- Updated dependencies

## 54.5.8

### Patch Changes

- Updated dependencies

## 54.5.7

### Patch Changes

- Updated dependencies

## 54.5.6

### Patch Changes

- Updated dependencies

## 54.5.5

### Patch Changes

- Updated dependencies

## 54.5.4

### Patch Changes

- [`dbc145df6b864`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dbc145df6b864) -
  Clean up feature gate `platform_media_package_react19_lifecycle_fix`. The React 19-safe lifecycle
  behaviour is now permanent: prop-change reactions run in `componentDidUpdate` and the legacy
  `UNSAFE_componentWillReceiveProps` paths have been removed.

## 54.5.3

### Patch Changes

- Updated dependencies

## 54.5.2

### Patch Changes

- Updated dependencies

## 54.5.1

### Patch Changes

- Updated dependencies

## 54.5.0

### Minor Changes

- [`2f56c78f969b8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2f56c78f969b8) -
  Update i18n NPM package versions for teamwork-graph (Group 16)

### Patch Changes

- Updated dependencies

## 54.4.0

### Minor Changes

- [`ecf905d329e42`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ecf905d329e42) -
  Add diagnostic context to the imageviewer-src-onerror failure (errorDetail now report mimeType,
  decode dimensions and failed source type instead of unknown)
- [`a654b7573d0a2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a654b7573d0a2) -
  Route image MIME types that the browser cannot natively decode (e.g. HEIC/HEIF, PSD, TIFF) to the
  unsupported/download preview view instead of a guaranteed-failing `<img>`. These are reported via
  the `previewUnsupported` analytics event rather than `loadFailed`. Behind the
  `platform_media_unsupported_mime_routing` feature gate.

### Patch Changes

- Updated dependencies

## 54.3.8

### Patch Changes

- [`bea4da79c297d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bea4da79c297d) -
  [ux] EDITOR-7679 use fallback media name for filename in download
- Updated dependencies

## 54.3.7

### Patch Changes

- Updated dependencies

## 54.3.6

### Patch Changes

- Updated dependencies

## 54.3.5

### Patch Changes

- Updated dependencies

## 54.3.4

### Patch Changes

- Updated dependencies

## 54.3.3

### Patch Changes

- Updated dependencies

## 54.3.2

### Patch Changes

- Updated dependencies

## 54.3.1

### Patch Changes

- Updated dependencies

## 54.3.0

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

## 54.2.5

### Patch Changes

- Updated dependencies

## 54.2.4

### Patch Changes

- Updated dependencies

## 54.2.3

### Patch Changes

- Updated dependencies

## 54.2.2

### Patch Changes

- Updated dependencies

## 54.2.1

### Patch Changes

- [`ee28cf33718b0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ee28cf33718b0) -
  Add @atlaskit/react-compiler-gating as a runtime dependency to enable React Compiler platform
  gating.
- Updated dependencies

## 54.2.0

### Minor Changes

- [`a56e76c8f33af`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a56e76c8f33af) -
  Add processingFailReason to media-viewer loadFailed analytics for failed-processing root-cause
  analysis (BMPT-8000)
- [`758e07b536b13`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/758e07b536b13) -
  [ux] Show a clear "Unsupported file format" message for non-ZIP archives (e.g. 7z, tar, gzip) in
  the media viewer instead of a generic error, and remove the empty sidebar gap. Behind feature gate
  platform_media_archive_zip_guard.

### Patch Changes

- Updated dependencies

## 54.1.1

### Patch Changes

- Updated dependencies

## 54.1.0

### Minor Changes

- [`19773530cd51c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/19773530cd51c) -
  Add fallbackMediaNameFetcher support to MediaCard (FileCard) and MediaViewer (header display),
  gated behind the platform_editor_media_name_fallback_viewer_card experiment

### Patch Changes

- Updated dependencies

## 54.0.0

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

## 53.2.5

### Patch Changes

- Updated dependencies

## 53.2.4

### Patch Changes

- Updated dependencies

## 53.2.3

### Patch Changes

- Updated dependencies

## 53.2.2

### Patch Changes

- Updated dependencies

## 53.2.1

### Patch Changes

- [`2fe9a9909d2ac`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2fe9a9909d2ac) -
  Enrol media packages into the React Compiler with platform gating via
  isReactCompilerActivePlatform
- Updated dependencies

## 53.2.0

### Minor Changes

- [`34c40eb233aa4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/34c40eb233aa4) -
  isUxChange: true

  Lazy-append document pages for MS Excel previews behind platform_media_excel_lazy_load gate to fix
  initial-render freeze on very large documents

### Patch Changes

- Updated dependencies

## 53.1.1

### Patch Changes

- Updated dependencies

## 53.1.0

### Minor Changes

- [`818d7e656a226`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/818d7e656a226) -
  Autofix: add explicit package exports (barrel removal)

### Patch Changes

- Updated dependencies

## 53.0.2

### Patch Changes

- [`87c390129e175`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/87c390129e175) -
  [ux] Fix accessibility suppression for media components behind feature gate
  `platform_media_a11y_suppression_fixes`. Replaces `role="presentation"` with `role="none"` and
  removes `tabIndex={-1}`, `onKeyDown`, and `onFocus` handlers from non-interactive media wrappers
  to prevent focus being stolen from the editor when media cards are clicked.

## 53.0.1

### Patch Changes

- [`e3d1ec1074c7e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e3d1ec1074c7e) -
  Removing UNSAFE_componentWillReceiveProps from media-picker, media-avatar-picker and media-viewer
  package to support React19 migration

## 53.0.0

### Major Changes

- [`770f036c93884`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/770f036c93884) -
  Removed `react-intl-next` alias and replaced all usages with `react-intl` directly.

  What changed: The `react-intl-next` npm alias (which resolved to `react-intl@^5`) has been
  removed. All imports now reference `react-intl` directly, and `peerDependencies` have been updated
  to `"^5.25.1 || ^6.0.0 || ^7.0.0"`.

  How consumer should update their code: Ensure `react-intl` is installed at a version satisfying
  `^5.25.1 || ^6.0.0 || ^7.0.0`. If your application was using `react-intl-next` as an npm alias, it
  can be safely removed. Replace any remaining `react-intl-next` imports with `react-intl`.

### Patch Changes

- Updated dependencies

## 52.9.6

### Patch Changes

- Updated dependencies

## 52.9.5

### Patch Changes

- Updated dependencies

## 52.9.4

### Patch Changes

- Updated dependencies

## 52.9.3

### Patch Changes

- [`9896ce8e69e57`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9896ce8e69e57) -
  Improve accessibility across media packages with semantic button elements and i18n support, all
  changes are behind feature flag
- Updated dependencies

## 52.9.2

### Patch Changes

- Updated dependencies

## 52.9.1

### Patch Changes

- [`715629fc18fc8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/715629fc18fc8) -
  Internal changes to remove unnecessary token fallbacks and imports from `@atlaskit/theme`
- Updated dependencies

## 52.9.0

### Minor Changes

- [`6e25e8bbb01c3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6e25e8bbb01c3) -
  [ux] Adds mediaViewerExtensions prop to media-viewer/src/header and threads it through parents.
  Allows callers to pass in additional buttons to the image / video preview'

## 52.8.5

### Patch Changes

- Updated dependencies

## 52.8.4

### Patch Changes

- Updated dependencies

## 52.8.3

### Patch Changes

- Updated dependencies

## 52.8.2

### Patch Changes

- Updated dependencies

## 52.8.1

### Patch Changes

- Updated dependencies

## 52.8.0

### Minor Changes

- [`c90ccf0c600ee`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c90ccf0c600ee) -
  Enable cross product/cross client copy and paste of Media files by including clientId during Copy
  operations.

### Patch Changes

- Updated dependencies

## 52.7.5

### Patch Changes

- [`5fb7e85e19555`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5fb7e85e19555) -
  Migrate tests from mountWithIntlContext (Enzyme) to renderWithIntl (RTL)
- Updated dependencies

## 52.7.4

### Patch Changes

- Updated dependencies

## 52.7.3

### Patch Changes

- [`4785b4823f2b6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4785b4823f2b6) -
  Removed platform_media_disable_video_640p_artifact_usage FG
- Updated dependencies

## 52.7.2

### Patch Changes

- Updated dependencies

## 52.7.1

### Patch Changes

- [`b46b74a9cc24e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b46b74a9cc24e) -
  Fixed heading styles in MediaViewer that were broken by increased Heading component specificity
  (commit 1791263fbda). Replaced Heading component usage with styled h1 elements to avoid
  specificity conflicts.

## 52.7.0

### Minor Changes

- [`4b1149e96b0e1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4b1149e96b0e1) -
  Add five new entry points (/command, /command-creator, /singleton, /client-types, /bridge-api) to
  enable granular imports for better tree-shaking and performance. Existing barrel imports continue
  to work; this is a foundational change that enables future debarreling work.

### Patch Changes

- Updated dependencies

## 52.6.3

### Patch Changes

- [`e4b717d8304e8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e4b717d8304e8) -
  Add @atlassian/a11y-jest-testing to devDependencies.
- Updated dependencies

## 52.6.2

### Patch Changes

- Updated dependencies

## 52.6.1

### Patch Changes

- Updated dependencies

## 52.6.0

### Minor Changes

- [`87b12e64ff750`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/87b12e64ff750) -
  Removed usages of LEGACY icon props

### Patch Changes

- Updated dependencies

## 52.5.6

### Patch Changes

- [`7b2a6c98563cb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7b2a6c98563cb) -
  Icon entry point migration update
- Updated dependencies

## 52.5.5

### Patch Changes

- [`324d924df5712`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/324d924df5712) -
  Emit media-viewed event for archive and document.

## 52.5.4

### Patch Changes

- [`5f53f075991b4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5f53f075991b4) -
  Updated archive viewer to emit media-viewed event on child file download
- Updated dependencies

## 52.5.3

### Patch Changes

- [`6a82d7964a37b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6a82d7964a37b) -
  Icon entrypoint migration
- Updated dependencies

## 52.5.2

### Patch Changes

- Updated dependencies

## 52.5.1

### Patch Changes

- Updated dependencies

## 52.5.0

### Minor Changes

- [`8e92f6c3d7e03`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8e92f6c3d7e03) -
  Removed PDF.js completely and switched the archive viewer to rely on <object>

## 52.4.37

### Patch Changes

- [`dee27fdf979fb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dee27fdf979fb) -
  Added statusCode at the top level of analytics failure events, for SignalFX compatibility.

## 52.4.36

### Patch Changes

- [`d9471960330dd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d9471960330dd) -
  Remove duplicated inert `aria-required` attribute from Field components.

## 52.4.35

### Patch Changes

- Updated dependencies

## 52.4.34

### Patch Changes

- Updated dependencies

## 52.4.33

### Patch Changes

- Updated dependencies

## 52.4.32

### Patch Changes

- Updated dependencies

## 52.4.31

### Patch Changes

- [`93e3d7d5724d0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/93e3d7d5724d0) -
  FG cleanup - platform_media_compiled
- Updated dependencies

## 52.4.30

### Patch Changes

- Updated dependencies

## 52.4.29

### Patch Changes

- Updated dependencies

## 52.4.28

### Patch Changes

- Updated dependencies

## 52.4.27

### Patch Changes

- Updated dependencies

## 52.4.26

### Patch Changes

- Updated dependencies

## 52.4.25

### Patch Changes

- Updated dependencies

## 52.4.24

### Patch Changes

- [`f3494b0a49dbc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f3494b0a49dbc) -
  Internal changes to use new shape tokens. No visual changes.
- Updated dependencies

## 52.4.23

### Patch Changes

- [`407e1dc11eeed`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/407e1dc11eeed) -
  Minor changes to border radius values.
- Updated dependencies

## 52.4.22

### Patch Changes

- Updated dependencies

## 52.4.21

### Patch Changes

- Updated dependencies

## 52.4.20

### Patch Changes

- Updated dependencies

## 52.4.19

### Patch Changes

- Updated dependencies

## 52.4.18

### Patch Changes

- [`beaa6ee463aa8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/beaa6ee463aa8) -
  Internal changes to how border radius is applied.
- Updated dependencies

## 52.4.17

### Patch Changes

- [`e5001e144b74e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e5001e144b74e) -
  Internal changes to how border radius is applied.
- Updated dependencies

## 52.4.16

### Patch Changes

- Updated dependencies

## 52.4.15

### Patch Changes

- Updated dependencies

## 52.4.14

### Patch Changes

- [`2af42ad93c3e0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2af42ad93c3e0) -
  Internal changes to use tokens for border radius.
- Updated dependencies

## 52.4.13

### Patch Changes

- [#199353](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/199353)
  [`f2d4ca35574b8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f2d4ca35574b8) -
  Internal changes to how border radius values are applied. No visual change.

## 52.4.12

### Patch Changes

- Updated dependencies

## 52.4.11

### Patch Changes

- [#192710](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/192710)
  [`b3b30f3bc4453`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b3b30f3bc4453) -
  Internal changes to how border radius and border width values are applied. No visual change.

## 52.4.10

### Patch Changes

- Updated dependencies

## 52.4.9

### Patch Changes

- [#188952](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/188952)
  [`1a88e6e2601ae`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1a88e6e2601ae) -
  Migrated usage of renamed/deprecated icons
- Updated dependencies

## 52.4.8

### Patch Changes

- [#187406](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/187406)
  [`849af586beb91`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/849af586beb91) -
  Added role for the media container to make screen reader virtual key navigation appropriate
- Updated dependencies

## 52.4.7

### Patch Changes

- [#185556](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/185556)
  [`8aa55d31f5ace`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8aa55d31f5ace) -
  Added featureFlags attribute to loadSucceded event to trace performance changes per feature flag
- Updated dependencies

## 52.4.6

### Patch Changes

- [#183808](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/183808)
  [`4436100210ca9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4436100210ca9) -
  Added spinner to document viewer
- Updated dependencies

## 52.4.5

### Patch Changes

- Updated dependencies

## 52.4.4

### Patch Changes

- [#180471](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/180471)
  [`c45881148e552`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c45881148e552) -
  Added image alt tags for a11y compliance

## 52.4.3

### Patch Changes

- Updated dependencies

## 52.4.2

### Patch Changes

- [#179532](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/179532)
  [`096312eadd358`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/096312eadd358) -
  Fixed success analytics and metrics for doc-next viewer
- Updated dependencies

## 52.4.1

### Patch Changes

- Updated dependencies

## 52.4.0

### Minor Changes

- [#177492](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/177492)
  [`e664197b0ca21`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e664197b0ca21) -
  Added support for Password protected PDFs for the new document viewer and added error handling

### Patch Changes

- Updated dependencies

## 52.3.3

### Patch Changes

- [#176481](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/176481)
  [`5d43410068866`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5d43410068866) -
  Only show attachment download blocking tooltip when downloads should be blocked

## 52.3.2

### Patch Changes

- Updated dependencies

## 52.3.1

### Patch Changes

- Updated dependencies

## 52.3.0

### Minor Changes

- [#172332](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/172332)
  [`4c6d176844a01`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4c6d176844a01) -
  Integrated media document viewer and to enable the new document viewing experience behind
  media_document_viewer feature gate

### Patch Changes

- Updated dependencies

## 52.2.5

### Patch Changes

- Updated dependencies

## 52.2.4

### Patch Changes

- [#169848](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/169848)
  [`0c2daefdb5712`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0c2daefdb5712) -
  Standardise generation of telemetry IDs across media packages.
- Updated dependencies

## 52.2.3

### Patch Changes

- Updated dependencies

## 52.2.2

### Patch Changes

- [#160530](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/160530)
  [`3d97095c489a5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3d97095c489a5) -
  Internal change to align styling solutions.
- Updated dependencies

## 52.2.1

### Patch Changes

- [#134528](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/134528)
  [`61165836daa36`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/61165836daa36) -
  [ux] Use latest media token on video resume or seek

  Previously when resuming a video after the current token had expired the video player would fail
  to load and would show an error boundary page.

  The same bug would occur when seeking to a new `currentTime` after the token expired.

  Now both the dedicated and inline player will update their `src` to a new URL with the latest
  cached token.

- Updated dependencies

## 52.2.0

### Minor Changes

- [#158891](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/158891)
  [`4c1ee82119da8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4c1ee82119da8) -
  Added a new code viewer experience based on codemirror to better handle larger text files

### Patch Changes

- Updated dependencies

## 52.1.1

### Patch Changes

- Updated dependencies

## 52.1.0

### Minor Changes

- [#153282](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/153282)
  [`b271b4820aef9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b271b4820aef9) -
  Added support for Video Captions (experimental)

### Patch Changes

- Updated dependencies

## 52.0.16

### Patch Changes

- Updated dependencies

## 52.0.15

### Patch Changes

- Updated dependencies

## 52.0.14

### Patch Changes

- [#149114](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/149114)
  [`3296813800110`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3296813800110) -
  Heading element for the file name instead of div element

## 52.0.13

### Patch Changes

- Updated dependencies

## 52.0.12

### Patch Changes

- [#148201](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/148201)
  [`8e811f1840de7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8e811f1840de7) -
  Either actively or pre-emptively fixes a bug with keyframe animations in CJS and ESM distribution
  targets for packages using Compiled CSS-in-JS. This may not affect this package, but the change
  was made so a future migration does not accidentally break it.
- Updated dependencies

## 52.0.11

### Patch Changes

- [#141631](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/141631)
  [`39f9ae5c433e6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/39f9ae5c433e6) -
  Refactored internal code to be compatible with the latest version of @atlaskit/menu using Compiled
  CSS-in-JS.
- Updated dependencies

## 52.0.10

### Patch Changes

- [#138829](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/138829)
  [`4838615c1e10f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4838615c1e10f) -
  Replaced HD icon for Images and Video
- Updated dependencies

## 52.0.9

### Patch Changes

- [#145195](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/145195)
  [`8fa3712b27618`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8fa3712b27618) -
  Internal change to move towards Compiled CSS-in-JS styling.

## 52.0.8

### Patch Changes

- Updated dependencies

## 52.0.7

### Patch Changes

- [#138209](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/138209)
  [`9d3e02824cbc9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9d3e02824cbc9) -
  Added compiled styles to media viewer behind feature flag

## 52.0.6

### Patch Changes

- Updated dependencies

## 52.0.5

### Patch Changes

- Updated dependencies

## 52.0.4

### Patch Changes

- Updated dependencies

## 52.0.3

### Patch Changes

- Updated dependencies

## 52.0.2

### Patch Changes

- Updated dependencies

## 52.0.1

### Patch Changes

- Updated dependencies

## 52.0.0

### Major Changes

- [#117537](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/117537)
  [`1aafb49d776e0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1aafb49d776e0) -
  Media Viewer is now rendered inside Atlaskit Portal. This change may bring unexpected behaviour if
  integrators are wrapping Media Viewer in other React or Atlaskit Portal. Integrators should test
  this new version thoroughly.

## 51.0.2

### Patch Changes

- [#120533](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/120533)
  [`f1bec731e278f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f1bec731e278f) -
  Adds a `sideEffects` field to ensure this package does not have Compiled styles tree-shaken in the
  future to avoid an accidental regression.

  This is related to
  https://community.developer.atlassian.com/t/rfc-73-migrating-our-components-to-compiled-css-in-js/85953

## 51.0.1

### Patch Changes

- Updated dependencies

## 51.0.0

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

## 50.1.8

### Patch Changes

- [#113412](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/113412)
  [`4873c0c88c2cd`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4873c0c88c2cd) -
  Fixed logging of request error data

## 50.1.7

### Patch Changes

- Updated dependencies

## 50.1.6

### Patch Changes

- Updated dependencies

## 50.1.5

### Patch Changes

- [#112360](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/112360)
  [`39bbbe14a6632`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/39bbbe14a6632) -
  Fixed styles for disabled download buttons

## 50.1.4

### Patch Changes

- [#108452](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/108452)
  [`47669ab510c09`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/47669ab510c09) -
  Handle errors from SVG blob to Dara URI conversion
- Updated dependencies

## 50.1.3

### Patch Changes

- Updated dependencies

## 50.1.2

### Patch Changes

- Updated dependencies

## 50.1.1

### Patch Changes

- [#108375](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/108375)
  [`e05498302a578`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e05498302a578) -
  Fixed endless loop caused by wrong DS portal Integration - HOT-114650

## 50.1.0

### Minor Changes

- [#109060](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/109060)
  [`4660ec858a305`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4660ec858a305) -
  Update `React` from v16 to v18

### Patch Changes

- Updated dependencies

## 50.0.0

### Major Changes

- [#107675](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/107675)
  [`163352dddbeb6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/163352dddbeb6) -
  Removed unnused export MediaViewerWithPortal

### Minor Changes

- [#107798](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/107798)
  [`8cd532d4f9206`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8cd532d4f9206) -
  Added support for DSP enforcement in Archive Downloads

### Patch Changes

- Updated dependencies

## 49.6.3

### Patch Changes

- Updated dependencies

## 49.6.2

### Patch Changes

- Updated dependencies

## 49.6.1

### Patch Changes

- Updated dependencies

## 49.6.0

### Minor Changes

- [#97492](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/97492)
  [`5195c4fd974a3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5195c4fd974a3) -
  Integrated warning modal dialog to prevent against abuse-classified file downloads.

  Exported MediaViewerWithPortal implementing internal DS Portal, for correct integration with DS
  Modal.

### Patch Changes

- Updated dependencies

## 49.5.3

### Patch Changes

- [#99959](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/99959)
  [`a5149539088c9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a5149539088c9) -
  Fixed media viewer failing to load PDF when embeded PDF macro is used due to re-use of pdf workers

## 49.5.2

### Patch Changes

- Updated dependencies

## 49.5.1

### Patch Changes

- Updated dependencies

## 49.5.0

### Minor Changes

- [#179931](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/179931)
  [`9ecf438a10ba5`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9ecf438a10ba5) -
  Disable Media downloads based on Product security policy. Option added to Media Client Config

### Patch Changes

- Updated dependencies

## 49.4.5

### Patch Changes

- [#178053](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/178053)
  [`cb318c8c28c26`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/cb318c8c28c26) -
  Internal changes to typography.

## 49.4.4

### Patch Changes

- [#171994](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/171994)
  [`be58e4bb2e387`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/be58e4bb2e387) -
  Migrating usages of UNSAFE types and entrypoints that have been renamed in `@atlaskit/icon` and
  `@atlaskit/icon-lab`.
- Updated dependencies

## 49.4.3

### Patch Changes

- [#169090](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/169090)
  [`060be8404fd11`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/060be8404fd11) -
  Pass collectioName in CustomViewer to the getFileBinary method.

## 49.4.2

### Patch Changes

- Updated dependencies

## 49.4.1

### Patch Changes

- Updated dependencies

## 49.4.0

### Minor Changes

- [#163838](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/163838)
  [`c3fcf9a7c2028`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c3fcf9a7c2028) -
  Logging good/bad events from file downloads

### Patch Changes

- Updated dependencies

## 49.3.0

### Minor Changes

- [`6099ac032dd30`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6099ac032dd30) -
  Added viewerOptions to override file preview renderer in media components

### Patch Changes

- Updated dependencies

## 49.2.7

### Patch Changes

- [#156911](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/156911)
  [`194066533e77e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/194066533e77e) -
  Overriding HDActive flag and using HDAvailable instead to request for 1280p video

## 49.2.6

### Patch Changes

- [#160376](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/160376)
  [`5eebcd17b41ce`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5eebcd17b41ce) -
  fix React 18 strict mode issue and clean-up examples

## 49.2.5

### Patch Changes

- [#158851](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/158851)
  [`f5c5983855cae`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f5c5983855cae) -
  Fixed logging of file state error events
- Updated dependencies

## 49.2.4

### Patch Changes

- Updated dependencies

## 49.2.3

### Patch Changes

- Updated dependencies

## 49.2.2

### Patch Changes

- [#154712](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/154712)
  [`9b74c0d52fcc1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9b74c0d52fcc1) -
  fix pdf viewer flicker issue
- Updated dependencies

## 49.2.1

### Patch Changes

- [#153881](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/153881)
  [`36ca6fc71c619`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/36ca6fc71c619) -
  [ux] patch pdf.js fliker issues due to refetch
- Updated dependencies

## 49.2.0

### Minor Changes

- [#152525](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/152525)
  [`137373a63e749`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/137373a63e749) -
  Implement `platform_media_disable_video_640p_artifact_usage` feature flag

### Patch Changes

- Updated dependencies

## 49.1.1

### Patch Changes

- [#152434](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/152434)
  [`9ee6e64e25508`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9ee6e64e25508) -
  [ux] fix media viewer navigation for archieve file

## 49.1.0

### Minor Changes

- [#148875](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/148875)
  [`e5fef6fc65331`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e5fef6fc65331) -
  [ux] Enable new icons behind a feature flag.

## 49.0.1

### Patch Changes

- [#150125](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/150125)
  [`8217cf9a2faac`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8217cf9a2faac) -
  fix withMediaClient usage in Media Viewer and unit tests

## 49.0.0

### Major Changes

- [#149704](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/149704)
  [`58dcd069492e5`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/58dcd069492e5) -
  remove mediaviewer v2 feature flag making the default experience the refactored one which may
  result in tests failing where consumers test the internals of media components

### Patch Changes

- Updated dependencies

## 48.10.1

### Patch Changes

- Updated dependencies

## 48.10.0

### Minor Changes

- [#141509](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/141509)
  [`60385582ed07f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/60385582ed07f) -
  [ux] Enable new icons behind a feature flag.

## 48.9.0

### Minor Changes

- [#140915](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/140915)
  [`36b5acc412af5`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/36b5acc412af5) -
  Design system typography uplift

### Patch Changes

- Updated dependencies

## 48.8.0

### Minor Changes

- [#139803](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/139803)
  [`573e2dccbc940`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/573e2dccbc940) -
  Render SVG Images natively (no longer behind a featue flag)

### Patch Changes

- Updated dependencies

## 48.7.3

### Patch Changes

- [#136440](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/136440)
  [`57f424ae5180e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/57f424ae5180e) -
  removed unused type
- Updated dependencies

## 48.7.2

### Patch Changes

- Updated dependencies

## 48.7.1

### Patch Changes

- Updated dependencies

## 48.7.0

### Minor Changes

- [#129071](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/129071)
  [`c7e94b317f480`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c7e94b317f480) -
  update media-viewer to support React 18

## 48.6.17

### Patch Changes

- Updated dependencies

## 48.6.16

### Patch Changes

- Updated dependencies

## 48.6.15

### Patch Changes

- [#128094](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/128094)
  [`02909d07d7b8d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/02909d07d7b8d) -
  Migrate media-viewer image component unit tests from enzyme to RTL for React 18

## 48.6.14

### Patch Changes

- Updated dependencies

## 48.6.13

### Patch Changes

- [#124060](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/124060)
  [`538d55e561f10`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/538d55e561f10) -
  Replaced Analytics Error Boundary with react-error-boundary. Replaced custom async bundle loader
  with React Lazy/Suspense
- [#123180](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/123180)
  [`82e0654a10976`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/82e0654a10976) -
  Fix non-pdf docs not rendering in Viewer (HOT-110664)

## 48.6.12

### Patch Changes

- Updated dependencies

## 48.6.11

### Patch Changes

- Updated dependencies

## 48.6.10

### Patch Changes

- [#116341](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/116341)
  [`d46cfd94ec3e5`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d46cfd94ec3e5) -
  Fized SVG zooming for Firefox and Safari

## 48.6.9

### Patch Changes

- Updated dependencies

## 48.6.8

### Patch Changes

- Updated dependencies

## 48.6.7

### Patch Changes

- Updated dependencies

## 48.6.6

### Patch Changes

- [#113008](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/113008)
  [`c8b9e56f27f6e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c8b9e56f27f6e) -
  Logs mimetype for SVG monitoring
- Updated dependencies

## 48.6.5

### Patch Changes

- Updated dependencies

## 48.6.4

### Patch Changes

- [#111464](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/111464)
  [`1a9f6f0977000`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1a9f6f0977000) -
  Added error handling to SVG
- Updated dependencies

## 48.6.3

### Patch Changes

- [#111350](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/111350)
  [`efcf89de4e9ab`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/efcf89de4e9ab) -
  Added missing metadata in some error events
- Updated dependencies

## 48.6.2

### Patch Changes

- [#108195](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/108195)
  [`5065917073163`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5065917073163) -
  [ux] Extended support for native SVG rendering. The previous release depended on 2 feature flags.
  This new release only depends on 1 flag.

## 48.6.1

### Patch Changes

- Updated dependencies

## 48.6.0

### Minor Changes

- [#101187](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/101187)
  [`fe55404af970`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/fe55404af970) -
  [ux] Added support for native SVG rendering (currently behind a feature flag)

### Patch Changes

- Updated dependencies

## 48.5.5

### Patch Changes

- [#103980](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/103980)
  [`5b82bf81f73f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5b82bf81f73f) -
  remove redundant export const for cmap async loader

## 48.5.4

### Patch Changes

- [#100865](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/100865)
  [`770273b1483c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/770273b1483c) -
  Implemented workaround to resolve VULN-1281089 — PDF.js arbitrary code injection by setting
  "isEvalSupported" to false

## 48.5.3

### Patch Changes

- Updated dependencies

## 48.5.2

### Patch Changes

- Updated dependencies

## 48.5.1

### Patch Changes

- Updated dependencies

## 48.5.0

### Minor Changes

- [#96557](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/96557)
  [`9964896fb9b3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9964896fb9b3) -
  remove password protected pdf FF

## 48.4.5

### Patch Changes

- [#92007](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/92007)
  [`85525725cb0d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/85525725cb0d) -
  Migrated to the new button component
- Updated dependencies

## 48.4.4

### Patch Changes

- [#88354](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/88354)
  [`4c87d9b4f0c2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4c87d9b4f0c2) -
  The internal composition of this component has changed. There is no expected change in behavior.
- Updated dependencies

## 48.4.3

### Patch Changes

- [#87533](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/87533)
  [`fd6518db29ae`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/fd6518db29ae) -
  Improve compatibility with React 18

## 48.4.2

### Patch Changes

- [#83116](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/83116)
  [`8d4e99057fe0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8d4e99057fe0) -
  Upgrade Typescript from `4.9.5` to `5.4.2`

## 48.4.1

### Patch Changes

- [#82120](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/82120)
  [`01e7ee25ba0d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/01e7ee25ba0d) -
  CXP-3108 Fix flicker issue on right key press on Media Viewer

## 48.4.0

### Minor Changes

- [#82250](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/82250)
  [`5d7f76f71b82`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5d7f76f71b82) -
  Stop media viewer from closing when clicking on image

## 48.3.9

### Patch Changes

- Updated dependencies

## 48.3.8

### Patch Changes

- [#80866](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/80866)
  [`5f63192be3ab`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5f63192be3ab) -
  Sanitise file id before logging to prevent PII/UGC leaks
- Updated dependencies

## 48.3.7

### Patch Changes

- [#80085](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/80085)
  [`7febfed958dd`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7febfed958dd) -
  Update usage of `React.FC` to explicity include `children`

## 48.3.6

### Patch Changes

- [#80150](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/80150)
  [`0a733b205b48`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0a733b205b48) -
  suppressed a console.warn in development, updated an import to not use media-test-helpers
- Updated dependencies

## 48.3.5

### Patch Changes

- [#79731](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/79731)
  [`f41d502dc466`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f41d502dc466) -
  fix missing password pdf support for media-viewer v2 fix a11y issue for password error message

## 48.3.4

### Patch Changes

- [#78896](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/78896)
  [`4c3953077863`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4c3953077863) -
  Updated styles to comply with spacing tokens policy

## 48.3.3

### Patch Changes

- [#78097](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/78097)
  [`85166d42ab97`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/85166d42ab97) -
  Update PDF password form UI styling and messages
- Updated dependencies

## 48.3.2

### Patch Changes

- [#78016](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/78016)
  [`dc83676a7490`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/dc83676a7490) -
  add integration test for password protected pdf

## 48.3.1

### Patch Changes

- Updated dependencies

## 48.3.0

### Minor Changes

- [#77668](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/77668)
  [`c8a08df51a9f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c8a08df51a9f) -
  Add password protected pdf support for media viewer

### Patch Changes

- Updated dependencies

## 48.2.15

### Patch Changes

- [#72472](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/72472)
  [`575bba0b9bbf`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/575bba0b9bbf) -
  Fixed issue where quickly switching between images in Media Viewer would result in broken preview.

## 48.2.14

### Patch Changes

- [#69045](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/69045)
  [`284fc8e26be1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/284fc8e26be1) -
  Fixed potential memory leak by checking for mounting before updating state
- Updated dependencies

## 48.2.13

### Patch Changes

- [#67727](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/67727)
  [`c8d355ea7dc0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c8d355ea7dc0) -
  fix incorrect data url fetch for pdf assets

## 48.2.12

### Patch Changes

- [#62989](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/62989)
  [`fc7dfc86e9d9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/fc7dfc86e9d9) -
  [ux] Filename in header is no longer displayed in "title case" format (capital first letter)

## 48.2.11

### Patch Changes

- Updated dependencies

## 48.2.10

### Patch Changes

- Updated dependencies

## 48.2.9

### Patch Changes

- [#57473](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/57473)
  [`100f90575744`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/100f90575744) -
  Remove legacy theming logic from @atlaskit/media-avatar-picker, @atlaskit/media-card,
  @atlaskit/media-ui and @atlaskit/media-viewer.

## 48.2.8

### Patch Changes

- [#59147](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/59147)
  [`f12e489f23b0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f12e489f23b0) -
  Re-build and deploy packages to NPM to resolve React/Compiled not found error (HOT-106483).

## 48.2.7

### Patch Changes

- Updated dependencies

## 48.2.6

### Patch Changes

- [#56641](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/56641)
  [`abc1714faf21`](https://bitbucket.org/atlassian/atlassian-frontend/commits/abc1714faf21) - Bug
  fix to ensure that PDFRenderer uses the latest version of the `onError` and `onSuccess` callbacks,
  and not just their initial values

## 48.2.5

### Patch Changes

- [#43120](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43120)
  [`bb652412109`](https://bitbucket.org/atlassian/atlassian-frontend/commits/bb652412109) - Removed
  use of unpkg for pdf rendering in Media Viewer

## 48.2.4

### Patch Changes

- Updated dependencies

## 48.2.3

### Patch Changes

- [#43370](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43370)
  [`27164a3be23`](https://bitbucket.org/atlassian/atlassian-frontend/commits/27164a3be23) - Fix
  imports for atlaskit buttons

## 48.2.2

### Patch Changes

- Updated dependencies

## 48.2.1

### Patch Changes

- Updated dependencies

## 48.2.0

### Minor Changes

- [#43014](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43014)
  [`761551f78ab`](https://bitbucket.org/atlassian/atlassian-frontend/commits/761551f78ab) -
  Implement useFileState hook on Media Viewer under Version 2

### Patch Changes

- [#43014](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43014)
  [`f021d31543e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f021d31543e) - create
  useFileState hook versions of header and itemviewer, create list-v2, refactor MediaFileStateError
  to media-client-react
- Updated dependencies

## 48.1.7

### Patch Changes

- Updated dependencies

## 48.1.6

### Patch Changes

- [#41370](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41370)
  [`9970a101183`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9970a101183) - Fix to
  media viewer navigation arrows positioning
- Updated dependencies

## 48.1.5

### Patch Changes

- [#41659](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41659)
  [`a0c97a19dba`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a0c97a19dba) - Remove
  unused utils and depreciated exports in mediaClient.
- Updated dependencies

## 48.1.4

### Patch Changes

- [#41932](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41932)
  [`756dd90f1a3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/756dd90f1a3) - 1.
  Deprecate withMediaClient HOC in media-client and migrated it to media-client-react 2. clean up
  deprecated imports from media-client

## 48.1.3

### Patch Changes

- [#41371](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41371)
  [`a5766038a35`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a5766038a35) - Fix TS
  errors in AFM
- Updated dependencies

## 48.1.2

### Patch Changes

- [#40767](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40767)
  [`8836e1fb91c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8836e1fb91c) - [ux]
  Upgraded pdfjs-dist from 2.0.943 to 2.16.105. This includes changes such as:
  - [MEX-2580] displaying digital signatures on MediaViewer
  - [MEX-2225] handling the 'Cannot read properties of undefined' error
  - [MEX-2162] showing non-latin characters on MediaViewer
  - ensuring bookmark links are working on MediaViewer

## 48.1.1

### Patch Changes

- [#40647](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40647)
  [`0de92f17021`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0de92f17021) - Bump
  react-focus-lock to latest version

## 48.1.0

### Minor Changes

- [#40057](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40057)
  [`be5adc1c861`](https://bitbucket.org/atlassian/atlassian-frontend/commits/be5adc1c861) - MEX-2566
  New feature: Enable cross-origin communication for when media viewer is opened and closed via a
  [MessageEvent](https://developer.mozilla.org/en-US/docs/Web/API/MessageEvent). The message data
  sent will be of type `MediaMessage`, which follows the below format.

  ```
  {
    source: 'media';
    event: 'mediaViewerOpened' | 'mediaViewerClosed';
  }
  ```

## 48.0.16

### Patch Changes

- [#40009](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40009)
  [`dcef48fcb56`](https://bitbucket.org/atlassian/atlassian-frontend/commits/dcef48fcb56) -
  Dependency for @types/enzyme set as static as the following patch version contains a breaking
  change

## 48.0.15

### Patch Changes

- Updated dependencies

## 48.0.14

### Patch Changes

- [#39787](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39787)
  [`6900f89eb0e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6900f89eb0e) - Internal
  changes to use space tokens. There is no expected visual or behaviour change.

## 48.0.13

### Patch Changes

- [#39693](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39693)
  [`d6081fc0e01`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d6081fc0e01) - [ux] Bug
  Fix: Prevent scrolling to the top of the page after closing MediaViewer. In doing so, MediaViewer
  will no longer return the focus to its initial position onced MediaViewer is closed.

## 48.0.12

### Patch Changes

- Updated dependencies

## 48.0.11

### Patch Changes

- [#39255](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39255)
  [`ede6ee7aaab`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ede6ee7aaab) - Updated
  tests, examples and moving towards /test-helper export in packages to prevent circular
  dependancies
- Updated dependencies

## 48.0.10

### Patch Changes

- Updated dependencies

## 48.0.9

### Patch Changes

- Updated dependencies

## 48.0.8

### Patch Changes

- [#37986](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37986)
  [`5953474fd5f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5953474fd5f) - [ux]
  [MEX-2514] Prevent the body (i.e. the background) from scrolling when Media Viewer is open to
  improve the user experience

## 48.0.7

### Patch Changes

- Updated dependencies

## 48.0.6

### Patch Changes

- [#35121](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/35121)
  [`8b9680efe08`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8b9680efe08) - Better
  logging of PDFjs errors
- Updated dependencies

## 48.0.5

### Patch Changes

- [#33728](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33728)
  [`48e4a655534`](https://bitbucket.org/atlassian/atlassian-frontend/commits/48e4a655534) - Internal
  change to enforce token usage for spacing properties. There is no expected visual or behaviour
  change.

## 48.0.4

### Patch Changes

- Updated dependencies

## 48.0.3

### Patch Changes

- Updated dependencies

## 48.0.2

### Patch Changes

- Updated dependencies

## 48.0.1

### Patch Changes

- [#33793](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33793)
  [`9d00501a414`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9d00501a414) - Ensure
  legacy types are published for TS 4.5-4.8

## 48.0.0

### Major Changes

- [#33771](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33771)
  [`8c6a6cf4bc4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8c6a6cf4bc4) - Media
  Viewer no longer accepts a collection name as a data source. Integrators should pass the full list
  of files to browse, instead.

### Patch Changes

- Updated dependencies

## 47.6.1

### Patch Changes

- [#33649](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33649)
  [`41fae2c6f68`](https://bitbucket.org/atlassian/atlassian-frontend/commits/41fae2c6f68) - Upgrade
  Typescript from `4.5.5` to `4.9.5`

## 47.6.0

### Minor Changes

- [#33258](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33258)
  [`56507598609`](https://bitbucket.org/atlassian/atlassian-frontend/commits/56507598609) - Skip
  minor dependency bump

### Patch Changes

- Updated dependencies

## 47.5.3

### Patch Changes

- [#32424](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32424)
  [`2e01c9c74b5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2e01c9c74b5) - DUMMY
  remove before merging to master; dupe adf-schema via adf-utils
- Updated dependencies

## 47.5.2

### Patch Changes

- [#31891](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/31891)
  [`ae5a7de77c8`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ae5a7de77c8) - Fixed
  exported component prop types

## 47.5.1

### Patch Changes

- [#31299](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/31299)
  [`b37723f2cfa`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b37723f2cfa) - The
  component now logs the full provided feature flags object
- Updated dependencies

## 47.5.0

### Minor Changes

- [#30248](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/30248)
  [`c3eba8c788d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c3eba8c788d) -
  Deprecation notice: Media Viewer no longer accepts a collection name as a data source. Integrators
  should pass the full list of files to browse through the new "items" property.

### Patch Changes

- Updated dependencies

## 47.4.3

### Patch Changes

- Updated dependencies

## 47.4.2

### Patch Changes

- [#30005](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/30005)
  [`35192e267e4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/35192e267e4) - Updates
  to support the new @atlaskit/tokens theming API.

## 47.4.1

### Patch Changes

- Updated dependencies

## 47.4.0

### Minor Changes

- [#28932](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/28932)
  [`2b3859896cc`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2b3859896cc) - Added
  new Feature Flag to control internal Media Client behaviour

### Patch Changes

- Updated dependencies

## 47.3.1

### Patch Changes

- Updated dependencies

## 47.3.0

### Minor Changes

- [#28090](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/28090)
  [`2168c4e0d81`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2168c4e0d81) -
  Implement traceContext in media-viewer
- [`0bccac57db6`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0bccac57db6) - remove
  mediaUploadApiV2 Feature flag

### Patch Changes

- Updated dependencies

## 47.2.2

### Patch Changes

- Updated dependencies

## 47.2.1

### Patch Changes

- Updated dependencies

## 47.2.0

### Minor Changes

- [#26712](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/26712)
  [`0213586e12e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0213586e12e) - [ux]
  Instrumented '@atlaskit/media-viewer' with the new theming package, `@atlaskit/tokens`, and
  updated the lightbox experience to use new colors from the new color palette.

  New tokens will be visible only in applications configured to use the new Tokens API (currently in
  alpha). These changes are intended to be interoperable with the legacy theme implementation.
  Legacy dark mode users should expect no visual or breaking changes.

### Patch Changes

- [`75a4a904bcb`](https://bitbucket.org/atlassian/atlassian-frontend/commits/75a4a904bcb) - fix
  archive sidebar content if some directory entries are missing
- Updated dependencies

## 47.1.2

### Patch Changes

- Updated dependencies

## 47.1.1

### Patch Changes

- [#24874](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24874)
  [`8cc2f888c83`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8cc2f888c83) - Upgrade
  Typescript from `4.3.5` to `4.5.5`

## 47.1.0

### Minor Changes

- [#24004](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24004)
  [`4733432ab0c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4733432ab0c) - [ux]
  Support rendering code files including txt less than 10MB. For better performance, render code
  files in plain html if line counts exceed 10k or file size exceeds 5MB.

### Patch Changes

- [`dcdf3560c5f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/dcdf3560c5f) -
  integrate CodeViewRenderer in archive media-viewer
- [`c81ee725277`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c81ee725277) - Add
  attribute fileMediaType into media viewer loadSucceeded event
- Updated dependencies

## 47.0.2

### Patch Changes

- [#24492](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24492)
  [`8d4228767b0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8d4228767b0) - Upgrade
  Typescript from `4.2.4` to `4.3.5`.

## 47.0.1

### Patch Changes

- [#23381](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/23381)
  [`a332288b5ea`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a332288b5ea) - Added
  analytics for media-card memoryCacheLogging and added relevant featureFlag keys for media-common
  package.
- Updated dependencies

## 47.0.0

### Major Changes

- [#22642](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/22642)
  [`910bb0dca94`](https://bitbucket.org/atlassian/atlassian-frontend/commits/910bb0dca94) - Migrated
  to emotion from styled-components

### Patch Changes

- [`4c82874f35c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4c82874f35c) - Wrap
  each line in a parent element in code viewer to fix call stack overflow issue.
- [`e3d4c39b20c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e3d4c39b20c) - Remove
  version.json file. Use injected package name and version from environment variable instead.
- Updated dependencies

## 46.5.0

### Minor Changes

- [#22029](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/22029)
  [`1a76e2839e6`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1a76e2839e6) - Default
  value for mediaUploadApiV2 Media feature flag set to true.

### Patch Changes

- Updated dependencies

## 46.4.0

### Minor Changes

- [#21570](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/21570)
  [`bfde909c9b4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/bfde909c9b4) - Add new
  feature flag mediaUploadApiV2
- [`35e43fcc798`](https://bitbucket.org/atlassian/atlassian-frontend/commits/35e43fcc798) - Add ufo
  feature flag logging
- [`31cf1fff440`](https://bitbucket.org/atlassian/atlassian-frontend/commits/31cf1fff440) - Flagged
  events with file states processing and uploading for UFO payload

### Patch Changes

- [`0ea419d2739`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0ea419d2739) - Enabled
  UFO logger for all the examples in Media-viewer
- [`c2ede50a80a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c2ede50a80a) - Add
  media region and environment returned from media API response into failed analytic events.
- Updated dependencies

## 46.3.0

### Minor Changes

- [#20721](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20721)
  [`d2e212a2676`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d2e212a2676) - Added
  media environment to UFO payload

### Patch Changes

- Updated dependencies

## 46.2.2

### Patch Changes

- [#20650](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20650)
  [`cb2392f6d33`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cb2392f6d33) - Upgrade
  to TypeScript 4.2.4
- Updated dependencies

## 46.2.1

### Patch Changes

- [#20033](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20033)
  [`a44c7c42fa7`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a44c7c42fa7) - Added
  payload publisher wrapper for logging ufo events in examples
- [`5a79ea6f7d6`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5a79ea6f7d6) - Add
  support for assessing the mimetype of a file when deciding what viewer to show
- [`065ae19cb44`](https://bitbucket.org/atlassian/atlassian-frontend/commits/065ae19cb44) - Enforced
  "up to date" logged feature flags via type checks
- Updated dependencies

## 46.2.0

### Minor Changes

- [#19618](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/19618)
  [`60136fd1e34`](https://bitbucket.org/atlassian/atlassian-frontend/commits/60136fd1e34) -
  Replicate Media Viewer Reliability Events using UFO client library
- [`f862d5ae7aa`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f862d5ae7aa) - remove
  RxJs peer dependency
- [`dea110be493`](https://bitbucket.org/atlassian/atlassian-frontend/commits/dea110be493) - [ux]
  MEX-1334 Implemented code splitting in media-viewer
- [`118f3af101f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/118f3af101f) - Media
  Client APIs has been updated to use MediaSubscribable which provides subscription functionality
  (similar to RxJs observables). It exposes subscribe method that is called with MediaObserver as an
  argument and returns MediaSubscription. MediaSubscription exposes unsubscribe method.

  getFileState: The returned type of this function has changed from RxJs ReplaySubject to
  MediaSubscribable.

  ```
  import { MediaClient, MediaObserver, MediaSubscribable, MediaSubscription } from '@atlaskit/media-client';

  const mediaClient = new MediaClient({ authProvider });

  const fileStateSubscribable: MediaSubscribable<FileState> = mediaClient.file.getFileState(id);

  const mediaObserver: MediaObserver<FileState> = {
    next: (fileState) => {
      nextCallback(fileState)
    },
    error: (error) => {
      errorCallback(error)
    },
  };

  const subscription: MediaSubscription = fileStateSubscribable.subscribe(mediaObserver);

  subscription.unsubscribe();
  ```

  upload: The returned type of this function has changed from RxJs ReplaySubject to
  MediaSubscribable.

  ```
  import { MediaClient, MediaObserver, MediaSubscribable, MediaSubscription } from '@atlaskit/media-client';

  const mediaClient = new MediaClient({ authProvider });

  const uploadFileSubscribable: MediaSubscribable<FileState> = mediaClient.file.upload(uploadableFile);

  const mediaObserver: MediaObserver<FileState> = {
    next: (fileState) => {
      nextCallback(fileState)
    },
    error: (error) => {
      errorCallback(error)
    },
  };

  const subscription: MediaSubscription = uploadFileSubscribable.subscribe(mediaObserver);

  subscription.unsubscribe();
  ```

  getItems: The returned type of this function has changed from RxJs ReplaySubject to
  MediaSubscribable.

  ```
  import { MediaClient, MediaObserver, MediaSubscribable, MediaSubscription } from '@atlaskit/media-client';

  const mediaClient = new MediaClient({ authProvider });

  const collectionItemsSubscribable: MediaSubscribable<MediaCollectionItem[]> = mediaClient.collection.getItems(collectionName);

  const mediaObserver: MediaObserver<MediaCollectionItem[]> = {
    next: (items) => {
      nextCallback(items)
    },
    error: (error) => {
      errorCallback(error)
    },
  };

  const subscription: MediaSubscription = collectionItemsSubscribable.subscribe(mediaObserver);

  subscription.unsubscribe();
  ```

### Patch Changes

- Updated dependencies

## 46.1.0

### Minor Changes

- [#19019](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/19019)
  [`30fffbfe4d6`](https://bitbucket.org/atlassian/atlassian-frontend/commits/30fffbfe4d6) - Replaced
  Deprecated dependency @atlaskit/navigation-next with @atlaskit/side-navigation and
  styled-components
- [`94539e589cc`](https://bitbucket.org/atlassian/atlassian-frontend/commits/94539e589cc) - MEX-1105
  Migrated @atlaskit/button to @atlaskit/button/standard-button

### Patch Changes

- [`3d9682b0377`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3d9682b0377) - add
  errorDetail logging for RequestError and MediaStoreError to getErrorDetail
- Updated dependencies

## 46.0.1

### Patch Changes

- [#18526](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/18526)
  [`52e0cd4922c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/52e0cd4922c) - [ux]
  There is no more flash of the an image at 100% when media viewer is opening
- Updated dependencies

## 46.0.0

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

## 45.8.11

### Patch Changes

- [#15998](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/15998)
  [`f124adcb18f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f124adcb18f) - Adding
  .md, .lock, .yaml, .yml, .tsx, .jsx as known extension types
- [`2b24fcc59f2`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2b24fcc59f2) - Removed
  Code Viewer and Zip Previews Feature Flags
- Updated dependencies

## 45.8.10

### Patch Changes

- [#14777](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/14777)
  [`fe9ced0cd70`](https://bitbucket.org/atlassian/atlassian-frontend/commits/fe9ced0cd70) - Removed
  feature flags for polling settings
- Updated dependencies

## 45.8.9

### Patch Changes

- Updated dependencies

## 45.8.8

### Patch Changes

- [#13864](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/13864)
  [`6947b4a26ca`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6947b4a26ca) - Remove
  newgen folder from media-viewer src, move files up a level
- [`4777a174e6d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4777a174e6d) - Added
  analytics support for customMediaPlayer + screen event + entrypoint for locales
- [`5fe6e21a9a0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5fe6e21a9a0) - [ux]
  Upgrade to the latest version of @atlaskit/modal-dialog. This change includes shifting the primary
  button in the footer of the modal to be on the right instead of the left.
- [`b90c0237824`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b90c0237824) - Update
  package.jsons to remove unused dependencies.
- Updated dependencies

## 45.8.7

### Patch Changes

- Updated dependencies

## 45.8.6

### Patch Changes

- [#12328](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/12328)
  [`ce9b9a7f44a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ce9b9a7f44a) - Fixed
  errorDetail on failures of type "archiveviewer-docviewer-onerror"
- [`10932f6ae07`](https://bitbucket.org/atlassian/atlassian-frontend/commits/10932f6ae07) -
  SPFE-561: Remove the URLSearchParams polyfill
- Updated dependencies

## 45.8.5

### Patch Changes

- [#11649](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/11649)
  [`8cba1694b5e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8cba1694b5e) - Remove
  pollingMaxFailuresExceeded error from implementation and feature flags
- Updated dependencies

## 45.8.4

### Patch Changes

- [#11113](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/11113)
  [`3cd9ee2d15b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3cd9ee2d15b) - Added
  RxJS compatiblity notice in Media docs
- Updated dependencies

## 45.8.3

### Patch Changes

- [#10569](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/10569)
  [`611e08796a4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/611e08796a4) - fix
  minor bugs with media-viewer::CodeViewer
- Updated dependencies

## 45.8.2

### Patch Changes

- [#10230](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/10230)
  [`277ed9667b2`](https://bitbucket.org/atlassian/atlassian-frontend/commits/277ed9667b2) - Fixed
  media bundle names following atlassian-frontend linting rules
- [`7ba7af04db8`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7ba7af04db8) - Type
  fixes related to consumption of `@atlaskit/code`
- Updated dependencies

## 45.8.1

### Patch Changes

- [#9510](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/9510)
  [`6e055f5d3c8`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6e055f5d3c8) - [ux]
  Fixing a UI bug where the header covered the first 3 lines of a text/codeviewer file for Jira
  specifically
- [`341311b4eb4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/341311b4eb4) - Fix
  double events firing for media-viewer when errorMessage is rendered twice
- [`abc38bc9990`](https://bitbucket.org/atlassian/atlassian-frontend/commits/abc38bc9990) - Added
  request metadata to failed frontend SLIs
- Updated dependencies

## 45.8.0

### Minor Changes

- [#9083](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/9083)
  [`0a8ad595765`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0a8ad595765) - Further
  restrict primary and secondary error reasons in media-viewer

### Patch Changes

- [`8a83bcb9db7`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8a83bcb9db7) - Ensure
  external image reports success/failure for media-viewer
- Updated dependencies

## 45.7.0

### Minor Changes

- [#8644](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/8644)
  [`1d09c9ed549`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1d09c9ed549) - refactor
  media-viewer for better analytics and error handling

### Patch Changes

- [`ae804618521`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ae804618521) - ensure
  media-viewer sends correct primary and secondary error details
- [`0e276537fe1`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0e276537fe1) - improve
  media-viewer primary fail reasons
- [`221f6b88d1d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/221f6b88d1d) - bump
  media-viewer to use @atlaskit/code@13.2.1
- [`e5413204ba8`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e5413204ba8) - Add
  optional errorDetail to FailAttributes for extra debugging context
- [`168cbf7cd32`](https://bitbucket.org/atlassian/atlassian-frontend/commits/168cbf7cd32) - Remove
  actionSubjectId from media-viewer analytics
- [`e62066560fb`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e62066560fb) - Removed
  fileSource attributes from operational SLIs
- Updated dependencies

## 45.6.0

### Minor Changes

- [#6930](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/6930)
  [`56693486a3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/56693486a3) - [ux] Rate
  Limited UI for the MediaViewer. Also moved a MediaCard function into MediaClient so that that
  functionality can be used across multiple packages

### Patch Changes

- Updated dependencies

## 45.5.3

### Patch Changes

- [#6571](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/6571)
  [`a67513394d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a67513394d) - Fixed
  media-viewer leaking JWT in Analytics
- Updated dependencies

## 45.5.2

### Patch Changes

- [#5857](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/5857)
  [`d3265f19be`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d3265f19be) - Transpile
  packages using babel rather than tsc

## 45.5.1

### Patch Changes

- [#6228](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/6228)
  [`b130ee1234`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b130ee1234) - handle
  non-200 responses for codeViewer
- Updated dependencies

## 45.5.0

### Minor Changes

- [#5860](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/5860)
  [`1e59fd65c5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1e59fd65c5) - ED-8720
  Add OnUnhandledClickHandler for Renderer

### Patch Changes

- [`1a446e580d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1a446e580d) - [ux]
  Transparent box on arrow buttons removed
- [`6689df691c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6689df691c) - [ux] fixed
  bugs where the unknown icon was rendered instead of the codeIcon
- Updated dependencies

## 45.4.0

### Minor Changes

- [#5516](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/5516)
  [`f2308ddb6d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f2308ddb6d) - COREX-2800
  Fixed sidebar opening
- [`73613210d4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/73613210d4) - Adding
  support for Code and Email files so that they are now able to be previewed in the viewer.

### Patch Changes

- Updated dependencies

## 45.3.2

### Patch Changes

- [#5497](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/5497)
  [`5f58283e1f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5f58283e1f) - Export
  types using Typescript's new "export type" syntax to satisfy Typescript's --isolatedModules
  compiler option. This requires version 3.8 of Typescript, read more about how we handle Typescript
  versions here: https://atlaskit.atlassian.com/get-started Also add `typescript` to
  `devDependencies` to denote version that the package was built with.

## 45.3.1

### Patch Changes

- Updated dependencies

## 45.3.0

### Minor Changes

- [#4749](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/4749)
  [`7d831363d9`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7d831363d9) - Migrated
  to declarative entry points

### Patch Changes

- Updated dependencies

## 45.2.1

### Patch Changes

- Updated dependencies

## 45.2.0

### Minor Changes

- [#4424](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/4424)
  [`f3ec9a3f14`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f3ec9a3f14) - Added
  analytics to zip previews
- [`8fc5fe20df`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8fc5fe20df) - Inline
  video player as part of the card and video player in media-viewer will now store last viewed
  position between sessions for given media id
- [`0837e7611b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0837e7611b) - Adding
  spinner to ArchiveViewer entry preview section

### Patch Changes

- Updated dependencies

## 45.1.2

### Patch Changes

- [#3885](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/3885)
  [`6c525a8229`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6c525a8229) - Upgraded
  to TypeScript 3.9.6 and tslib to 2.0.0

  Since tslib is a dependency for all our packages we recommend that products also follow this tslib
  upgrade to prevent duplicates of tslib being bundled.

## 45.1.1

### Patch Changes

- [#4393](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/4393)
  [`76165ad82f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/76165ad82f) - Bump
  required because of conflicts on wadmal release

## 45.1.0

### Minor Changes

- [#3823](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/3823)
  [`65652ba165`](https://bitbucket.org/atlassian/atlassian-frontend/commits/65652ba165) - Added 15
  new icons based on the mimetype (.sketch, .gif, ect). Previously, we only had 6 icons based on the
  mediaType (doc/audio/unknown/image/video). Also created a dedicated examples page for icons
- [`6faafb144c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6faafb144c) - Introduce
  MediaFeatureFlags. Refactor components to use.
- [`af4a8c4262`](https://bitbucket.org/atlassian/atlassian-frontend/commits/af4a8c4262) - Added
  custom error message for encrypted zip file previews
- [`8cfc88423a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8cfc88423a) - Added more
  zip examples and added error handling for zip previews
- [`2202870181`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2202870181) - Added
  support for zip previews in media viewer

### Patch Changes

- [`fa6fb5dfbb`](https://bitbucket.org/atlassian/atlassian-frontend/commits/fa6fb5dfbb) - Removing
  unused code to be published
- [`caf46c7c45`](https://bitbucket.org/atlassian/atlassian-frontend/commits/caf46c7c45) - Improved
  remote preview functionality for media-card redesign. Breaking change: renamed type of argument
  "SourceFile" to "CopySourceFile" in the method "copyFile" of media-client.
- [`b90eb38044`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b90eb38044) - Fix bug
  with MediaViewer when panning image in Firefox
- [`7742cd3db2`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7742cd3db2) - Fixing
  wrong import
- [`ff10574de9`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ff10574de9) - Centering
  error in zip preview
- [`8295b0648e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8295b0648e) - Fixing
  archive entry bug
- [`3a38fe4afd`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3a38fe4afd) - Fixing
  sidebar UI
- Updated dependencies

## 45.0.1

### Patch Changes

- [#3428](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/3428)
  [`9e63f0070f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9e63f0070f) - Fix HD
  Button (zooming on images bigger then 4K)
- [`6bcdf043ae`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6bcdf043ae) - Fixed
  flaky Media-Viewer integration tests

## 45.0.0

### Major Changes

- [#3335](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/3335)
  [`87f4720f27`](https://bitbucket.org/atlassian/atlassian-frontend/commits/87f4720f27) - Officially
  dropping IE11 support, from this version onwards there are no warranties of the package working in
  IE11. For more information see:
  https://community.developer.atlassian.com/t/atlaskit-to-drop-support-for-internet-explorer-11-from-1st-july-2020/39534

### Patch Changes

- Updated dependencies

## 44.4.4

### Patch Changes

- [#2763](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/2763)
  [`b8b8a16490`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b8b8a16490) - added
  action and actionSubject to mediaViewerModal event, so that it won't be filtered out and will fire
- Updated dependencies

## 44.4.3

### Patch Changes

- [#2443](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/2443)
  [`51aa5587ef`](https://bitbucket.org/atlassian/atlassian-frontend/commits/51aa5587ef) - bump
  media-client: Remove stack traces from media analytic events
- Updated dependencies

## 44.4.2

### Patch Changes

- [#2137](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/2137)
  [`a2ffde361d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a2ffde361d) - MPT-131:
  fetch remote preview for files not supported by the browser
- [`cc5935bf4f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cc5935bf4f) - Use
  MediaTypeIcon from media-ui
- [`54d82b49f0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/54d82b49f0) - Remove
  unused dependencies
- [`98f462e2aa`](https://bitbucket.org/atlassian/atlassian-frontend/commits/98f462e2aa) - Bumping
  use the latest version of @atlaskit/spinner
- Updated dependencies

## 44.4.1

### Patch Changes

- Updated dependencies

## 44.4.0

### Minor Changes

- [minor][4aca202534](https://bitbucket.org/atlassian/atlassian-frontend/commits/4aca202534):

  New data-testid added: [data-testid="custom-media-player"] - Wrapper around custom media player

### Patch Changes

- [patch][51ddfebb45](https://bitbucket.org/atlassian/atlassian-frontend/commits/51ddfebb45):

  add dedicated empty file example for testing to media-viewer examples- Updated dependencies
  [f459d99f15](https://bitbucket.org/atlassian/atlassian-frontend/commits/f459d99f15):

- Updated dependencies
  [17cc5dde5d](https://bitbucket.org/atlassian/atlassian-frontend/commits/17cc5dde5d):
- Updated dependencies
  [6a6a991904](https://bitbucket.org/atlassian/atlassian-frontend/commits/6a6a991904):
- Updated dependencies
  [84f82f7015](https://bitbucket.org/atlassian/atlassian-frontend/commits/84f82f7015):
- Updated dependencies
  [168b5f90e5](https://bitbucket.org/atlassian/atlassian-frontend/commits/168b5f90e5):
- Updated dependencies
  [3aedaac8c7](https://bitbucket.org/atlassian/atlassian-frontend/commits/3aedaac8c7):
- Updated dependencies
  [f061ed6c98](https://bitbucket.org/atlassian/atlassian-frontend/commits/f061ed6c98):
- Updated dependencies
  [f5b654c328](https://bitbucket.org/atlassian/atlassian-frontend/commits/f5b654c328):
- Updated dependencies
  [49dbcfa64c](https://bitbucket.org/atlassian/atlassian-frontend/commits/49dbcfa64c):
- Updated dependencies
  [e9d555132d](https://bitbucket.org/atlassian/atlassian-frontend/commits/e9d555132d):
- Updated dependencies
  [0c270847cb](https://bitbucket.org/atlassian/atlassian-frontend/commits/0c270847cb):
- Updated dependencies
  [5f8e3caf72](https://bitbucket.org/atlassian/atlassian-frontend/commits/5f8e3caf72):
- Updated dependencies
  [d7b07a9ca4](https://bitbucket.org/atlassian/atlassian-frontend/commits/d7b07a9ca4):
- Updated dependencies
  [318a1a0f2f](https://bitbucket.org/atlassian/atlassian-frontend/commits/318a1a0f2f):
- Updated dependencies
  [fd4b237ffe](https://bitbucket.org/atlassian/atlassian-frontend/commits/fd4b237ffe):
- Updated dependencies
  [9691bb8eb9](https://bitbucket.org/atlassian/atlassian-frontend/commits/9691bb8eb9):
- Updated dependencies
  [11ff95c0f0](https://bitbucket.org/atlassian/atlassian-frontend/commits/11ff95c0f0):
- Updated dependencies
  [692692ba24](https://bitbucket.org/atlassian/atlassian-frontend/commits/692692ba24):
- Updated dependencies
  [5550919b98](https://bitbucket.org/atlassian/atlassian-frontend/commits/5550919b98):
- Updated dependencies
  [b5f17f0751](https://bitbucket.org/atlassian/atlassian-frontend/commits/b5f17f0751):
- Updated dependencies
  [109004a98e](https://bitbucket.org/atlassian/atlassian-frontend/commits/109004a98e):
- Updated dependencies
  [b9903e773a](https://bitbucket.org/atlassian/atlassian-frontend/commits/b9903e773a):
- Updated dependencies
  [e5c869ee31](https://bitbucket.org/atlassian/atlassian-frontend/commits/e5c869ee31):
- Updated dependencies
  [69b678b38c](https://bitbucket.org/atlassian/atlassian-frontend/commits/69b678b38c):
- Updated dependencies
  [e9044fbfa6](https://bitbucket.org/atlassian/atlassian-frontend/commits/e9044fbfa6):
- Updated dependencies
  [fd782b0705](https://bitbucket.org/atlassian/atlassian-frontend/commits/fd782b0705):
- Updated dependencies
  [050781f257](https://bitbucket.org/atlassian/atlassian-frontend/commits/050781f257):
- Updated dependencies
  [4635f8107b](https://bitbucket.org/atlassian/atlassian-frontend/commits/4635f8107b):
- Updated dependencies
  [d80b8e8fdb](https://bitbucket.org/atlassian/atlassian-frontend/commits/d80b8e8fdb):
- Updated dependencies
  [b2402fc3a2](https://bitbucket.org/atlassian/atlassian-frontend/commits/b2402fc3a2):
- Updated dependencies
  [d38212e1be](https://bitbucket.org/atlassian/atlassian-frontend/commits/d38212e1be):
- Updated dependencies
  [ba8c2c4129](https://bitbucket.org/atlassian/atlassian-frontend/commits/ba8c2c4129):
- Updated dependencies
  [d3547279dd](https://bitbucket.org/atlassian/atlassian-frontend/commits/d3547279dd):
- Updated dependencies
  [67bc25bc3f](https://bitbucket.org/atlassian/atlassian-frontend/commits/67bc25bc3f):
- Updated dependencies
  [89bf723567](https://bitbucket.org/atlassian/atlassian-frontend/commits/89bf723567):
- Updated dependencies
  [4aca202534](https://bitbucket.org/atlassian/atlassian-frontend/commits/4aca202534):
- Updated dependencies
  [f3587bae11](https://bitbucket.org/atlassian/atlassian-frontend/commits/f3587bae11):
- Updated dependencies
  [8c8f0099d8](https://bitbucket.org/atlassian/atlassian-frontend/commits/8c8f0099d8):
- Updated dependencies
  [c28ff17fbd](https://bitbucket.org/atlassian/atlassian-frontend/commits/c28ff17fbd):
- Updated dependencies
  [7e363d5aba](https://bitbucket.org/atlassian/atlassian-frontend/commits/7e363d5aba):
  - @atlaskit/media-ui@12.1.0
  - @atlaskit/media-test-helpers@27.2.0
  - @atlaskit/docs@8.5.1
  - @atlaskit/modal-dialog@10.5.6
  - @atlaskit/theme@9.5.3
  - @atlaskit/media-client@6.1.0
  - @atlaskit/analytics-next@6.3.6
  - @atlaskit/button@13.3.10
  - @atlaskit/media-card@67.2.0

## 44.3.0

### Minor Changes

- [minor][ac70ced922](https://bitbucket.org/atlassian/atlassian-frontend/commits/ac70ced922):

  Original image (if bigger then 4096px in size) is loaded automatically when zoomed in media
  viewer.

### Patch Changes

- Updated dependencies
  [eb962d2c36](https://bitbucket.org/atlassian/atlassian-frontend/commits/eb962d2c36):
- Updated dependencies
  [9d2da865dd](https://bitbucket.org/atlassian/atlassian-frontend/commits/9d2da865dd):
- Updated dependencies
  [4d3749c9e6](https://bitbucket.org/atlassian/atlassian-frontend/commits/4d3749c9e6):
- Updated dependencies
  [dae900bf82](https://bitbucket.org/atlassian/atlassian-frontend/commits/dae900bf82):
- Updated dependencies
  [f83b67a761](https://bitbucket.org/atlassian/atlassian-frontend/commits/f83b67a761):
- Updated dependencies
  [70b68943d1](https://bitbucket.org/atlassian/atlassian-frontend/commits/70b68943d1):
- Updated dependencies
  [9a93eff8e6](https://bitbucket.org/atlassian/atlassian-frontend/commits/9a93eff8e6):
- Updated dependencies
  [d49ebd7c7a](https://bitbucket.org/atlassian/atlassian-frontend/commits/d49ebd7c7a):
- Updated dependencies
  [6dcad31e41](https://bitbucket.org/atlassian/atlassian-frontend/commits/6dcad31e41):
- Updated dependencies
  [8c9e4f1ec6](https://bitbucket.org/atlassian/atlassian-frontend/commits/8c9e4f1ec6):
- Updated dependencies
  [4955ff3d36](https://bitbucket.org/atlassian/atlassian-frontend/commits/4955ff3d36):
- Updated dependencies
  [3cbc8a49a2](https://bitbucket.org/atlassian/atlassian-frontend/commits/3cbc8a49a2):
  - @atlaskit/media-client@6.0.0
  - @atlaskit/media-card@67.1.1
  - @atlaskit/modal-dialog@10.5.5
  - @atlaskit/build-utils@2.6.4
  - @atlaskit/media-ui@12.0.1
  - @atlaskit/media-test-helpers@27.1.0
  - @atlaskit/media-core@31.1.0
  - @atlaskit/docs@8.5.0
  - @atlaskit/media-integration-test-helpers@1.1.1

## 44.2.0

### Minor Changes

- [minor][ef105eb49f](https://bitbucket.org/atlassian/atlassian-frontend/commits/ef105eb49f):

  Expose contextId prop and use it for copy/paste.

  ```
  contextId?: string
  ```

  You can use it like:

  ```
  import {MediaViewer} from '@atlaskit/media-viewer'

  <MediaViewer contextId="jira-ticket-1234" />
  ```

### Patch Changes

- [patch][d7ed7b1513](https://bitbucket.org/atlassian/atlassian-frontend/commits/d7ed7b1513):

  Remove export \* from media components- Updated dependencies
  [b408e050ab](https://bitbucket.org/atlassian/atlassian-frontend/commits/b408e050ab):

- Updated dependencies
  [66dcced7a0](https://bitbucket.org/atlassian/atlassian-frontend/commits/66dcced7a0):
- Updated dependencies
  [dda84ee26d](https://bitbucket.org/atlassian/atlassian-frontend/commits/dda84ee26d):
- Updated dependencies
  [fd5292fd5a](https://bitbucket.org/atlassian/atlassian-frontend/commits/fd5292fd5a):
- Updated dependencies
  [196500df34](https://bitbucket.org/atlassian/atlassian-frontend/commits/196500df34):
- Updated dependencies
  [64fb94fb1e](https://bitbucket.org/atlassian/atlassian-frontend/commits/64fb94fb1e):
- Updated dependencies
  [77474b6821](https://bitbucket.org/atlassian/atlassian-frontend/commits/77474b6821):
- Updated dependencies
  [be57ca3829](https://bitbucket.org/atlassian/atlassian-frontend/commits/be57ca3829):
- Updated dependencies
  [d7ed7b1513](https://bitbucket.org/atlassian/atlassian-frontend/commits/d7ed7b1513):
- Updated dependencies
  [41a2496393](https://bitbucket.org/atlassian/atlassian-frontend/commits/41a2496393):
- Updated dependencies
  [39ee28797d](https://bitbucket.org/atlassian/atlassian-frontend/commits/39ee28797d):
- Updated dependencies
  [4dbce7330c](https://bitbucket.org/atlassian/atlassian-frontend/commits/4dbce7330c):
- Updated dependencies
  [fd5292fd5a](https://bitbucket.org/atlassian/atlassian-frontend/commits/fd5292fd5a):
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
  [109c1a2c0a](https://bitbucket.org/atlassian/atlassian-frontend/commits/109c1a2c0a):
- Updated dependencies
  [c57bb32f6d](https://bitbucket.org/atlassian/atlassian-frontend/commits/c57bb32f6d):
- Updated dependencies
  [8b34c7371d](https://bitbucket.org/atlassian/atlassian-frontend/commits/8b34c7371d):
  - @atlaskit/media-client@5.0.2
  - @atlaskit/docs@8.4.0
  - @atlaskit/media-ui@12.0.0
  - @atlaskit/icon@20.1.0
  - @atlaskit/media-test-helpers@27.0.0
  - @atlaskit/webdriver-runner@0.3.0
  - @atlaskit/media-card@67.1.0
  - @atlaskit/media-integration-test-helpers@1.1.0
  - @atlaskit/field-range@8.0.2
  - @atlaskit/media-core@31.0.5
  - @atlaskit/button@13.3.9
  - @atlaskit/modal-dialog@10.5.4
  - @atlaskit/spinner@12.1.6

## 44.1.5

### Patch Changes

- Updated dependencies
  [e3f01787dd](https://bitbucket.org/atlassian/atlassian-frontend/commits/e3f01787dd):
  - @atlaskit/webdriver-runner@0.2.0
  - @atlaskit/button@13.3.8
  - @atlaskit/modal-dialog@10.5.3
  - @atlaskit/spinner@12.1.5
  - @atlaskit/media-card@67.0.5

## 44.1.4

### Patch Changes

- [patch][6548261c9a](https://bitbucket.org/atlassian/atlassian-frontend/commits/6548261c9a):

  Remove namespace imports from React, ReactDom, and PropTypes- Updated dependencies
  [6548261c9a](https://bitbucket.org/atlassian/atlassian-frontend/commits/6548261c9a):
  - @atlaskit/docs@8.3.2
  - @atlaskit/visual-regression@0.1.9
  - @atlaskit/analytics-next@6.3.5
  - @atlaskit/button@13.3.7
  - @atlaskit/field-range@8.0.1
  - @atlaskit/icon@20.0.1
  - @atlaskit/modal-dialog@10.5.2
  - @atlaskit/spinner@12.1.4
  - @atlaskit/theme@9.5.1
  - @atlaskit/analytics-gas-types@4.0.13
  - @atlaskit/media-card@67.0.3
  - @atlaskit/media-client@5.0.1
  - @atlaskit/media-core@31.0.4
  - @atlaskit/media-test-helpers@26.1.1
  - @atlaskit/media-ui@11.8.3

## 44.1.3

### Patch Changes

- Updated dependencies
  [fe4eaf06fc](https://bitbucket.org/atlassian/atlassian-frontend/commits/fe4eaf06fc):
- Updated dependencies
  [c0102a3ea2](https://bitbucket.org/atlassian/atlassian-frontend/commits/c0102a3ea2):
- Updated dependencies
  [555818c33a](https://bitbucket.org/atlassian/atlassian-frontend/commits/555818c33a):
  - @atlaskit/media-test-helpers@26.1.0
  - @atlaskit/field-range@8.0.0
  - @atlaskit/icon@20.0.0
  - @atlaskit/media-ui@11.8.2
  - @atlaskit/modal-dialog@10.5.1
  - @atlaskit/media-card@67.0.2
  - @atlaskit/docs@8.3.1
  - @atlaskit/button@13.3.6

## 44.1.2

### Patch Changes

- [patch][966622bd45](https://bitbucket.org/atlassian/atlassian-frontend/commits/966622bd45):

  Stop (large) document load on modal close-
  [patch][723c67cab5](https://bitbucket.org/atlassian/atlassian-frontend/commits/723c67cab5):

  Update MediaViewer sidebar fixed width and overflow-y rule-
  [patch][6ee177aeb4](https://bitbucket.org/atlassian/atlassian-frontend/commits/6ee177aeb4):

  Stream caches in media-client now use ReplaySubjects instead of Observables. For the most part,
  this is just the interface that's being updated, as under the hood ReplaySubject was already
  getting used. ReplaySubjects better suit our use case because they track 1 version of history of
  the file state. As a consumer, there shouldn't be any necessary code changes. ReplaySubjects
  extend Observable, so the current usage should continue to work.- Updated dependencies
  [5504a7da8c](https://bitbucket.org/atlassian/atlassian-frontend/commits/5504a7da8c):

- Updated dependencies
  [966622bd45](https://bitbucket.org/atlassian/atlassian-frontend/commits/966622bd45):
- Updated dependencies
  [d2b8166208](https://bitbucket.org/atlassian/atlassian-frontend/commits/d2b8166208):
- Updated dependencies
  [6ee177aeb4](https://bitbucket.org/atlassian/atlassian-frontend/commits/6ee177aeb4):
  - @atlaskit/media-card@67.0.1
  - @atlaskit/media-test-helpers@26.0.0
  - @atlaskit/docs@8.3.0
  - @atlaskit/media-client@5.0.0
  - @atlaskit/media-core@31.0.3
  - @atlaskit/media-ui@11.8.1

## 44.1.1

### Patch Changes

- Updated dependencies
  [28f8f0e089](https://bitbucket.org/atlassian/atlassian-frontend/commits/28f8f0e089):
- Updated dependencies
  [82747f2922](https://bitbucket.org/atlassian/atlassian-frontend/commits/82747f2922):
- Updated dependencies
  [486a5aec29](https://bitbucket.org/atlassian/atlassian-frontend/commits/486a5aec29):
- Updated dependencies
  [03c917044e](https://bitbucket.org/atlassian/atlassian-frontend/commits/03c917044e):
- Updated dependencies
  [d3f4c97f6a](https://bitbucket.org/atlassian/atlassian-frontend/commits/d3f4c97f6a):
- Updated dependencies
  [149560f012](https://bitbucket.org/atlassian/atlassian-frontend/commits/149560f012):
- Updated dependencies
  [4a223473c5](https://bitbucket.org/atlassian/atlassian-frontend/commits/4a223473c5):
  - @atlaskit/icon@19.1.0
  - @atlaskit/theme@9.5.0
  - @atlaskit/media-card@67.0.0
  - @atlaskit/media-ui@11.8.0
  - @atlaskit/button@13.3.5
  - @atlaskit/spinner@12.1.3
  - @atlaskit/media-client@4.2.2
  - @atlaskit/media-core@31.0.2
  - @atlaskit/media-test-helpers@25.2.6

## 44.1.0

### Minor Changes

- [minor][24865cfaff](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/24865cfaff):

  Expose new property: extensions.sidebar.renderer to allow Sidebar integration

  > MediaViewer will call sidebarRenderer each time a navigation happens, and will provide the
  > selected identifier.

  **New api**

  The new addition has been the, extensions field, which looks like:

  ```typescript
  interface MediaViewerExtensions {
  	sidebar?: {
  		icon: ReactNode;
  		renderer: (selectedIdentifier: Identifier) => ReactNode;
  	};
  }
  ```

  **Usage**

  ```typescript
  import { MediaViewer } from '@atlaskit/media-viewer';
  import { Identifier } from '@atlaskit/media-client';
  import EditorPanelIcon from '@atlaskit/icon/glyph/editor/panel';

  const sidebarRenderer = (selectedIdentifier: Identifier) => {
    return <div>{selectedIdentifier.id}</div>;
  };

  <MediaViewer
    extensions={{
      sidebar: {
        icon: <EditorPanelIcon />,
        renderer: sidebarRenderer,
      },
    }}
  />;
  ```

### Patch Changes

- [patch][24865cfaff](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/24865cfaff):

  Fix testid properties on Media Viewer's components

- [patch][24865cfaff](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/24865cfaff):

  fixed media client retrying aborted request-
  [patch][24865cfaff](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/24865cfaff):

  update pdfjs-dist to 2.2.228- Updated dependencies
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
  - @atlaskit/analytics-next@6.3.3
  - @atlaskit/media-client@4.2.0
  - @atlaskit/modal-dialog@10.5.0
  - @atlaskit/media-card@66.1.2
  - @atlaskit/media-ui@11.7.2

## 44.0.3

### Patch Changes

- [patch][2e711adfa9](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/2e711adfa9):

  bumping perf-marks to 1.5.0

- Updated dependencies
  [c1d4898af5](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c1d4898af5):
- Updated dependencies
  [579779f5aa](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/579779f5aa):
- Updated dependencies
  [3c0f6feee5](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3c0f6feee5):
- Updated dependencies
  [f9c291923c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f9c291923c):
  - @atlaskit/icon@19.0.11
  - @atlaskit/media-client@4.1.1
  - @atlaskit/theme@9.3.0

## 44.0.2

### Patch Changes

- [patch][a4517c2de6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a4517c2de6):

  Pin perf-marks package, as it contains invalid es5 in latest release

- [patch][b967e41a6b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b967e41a6b):

  Add empty file example to media-viewer

- [patch][82b76468de](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/82b76468de):

  Rename all data-test-id attributes to data-testid

## 44.0.1

### Patch Changes

- [patch][39291ce416](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/39291ce416):

  Removing unnecessary `preventRaceCondition` method in MVNG-
  [patch][1e4b33e998](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1e4b33e998):

  Fix analytic error reporting for aborted requests in MV-
  [patch][bae3b3e06d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/bae3b3e06d):

  Add analytic events to DocViewer in MediaViewer-
  [patch][e35dfc7b5f](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e35dfc7b5f):

  adding user timing api to get operations spent time

- Updated dependencies
  [24b8ea2667](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/24b8ea2667):
  - @atlaskit/media-client@4.0.0
  - @atlaskit/media-test-helpers@25.2.2
  - @atlaskit/media-card@66.0.1
  - @atlaskit/media-core@31.0.0

## 44.0.0

### Major Changes

- [major][c3e65f1b9e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c3e65f1b9e):

  ## Breaking change

  > remove deprecated "context" property from media components in favor of "mediaClientConfig"

  This affects all public media UI components:
  - Card
  - Filmstrip
  - SmartMediaEditor
  - MediaImage
  - Dropzone
  - Clipboard
  - Browser
  - MediaPicker
  - MediaViewer

  **Before**:

  ```
  import {ContextFactory} from '@atlaskit/media-core';
  import {Card} from '@atlaskit/media-card'
  import {SmartMediaEditor} from '@atlaskit/media-editor'
  import {Filmstrip} from '@atlaskit/media-filmstrip'
  import {MediaImage} from '@atlaskit/media-image'
  import {MediaViewer} from '@atlaskit/media-viewer'
  import {Dropzone, Clipboard, Browser, MediaPicker} from '@atlaskit/media-picker';

  const context = ContextFactory.creat({
    authProvider: () => Promise.resolve({})
  })

  const mediaPicker = MediaPicker(context);

  <Card context={context}>
  <SmartMediaEditor context={context}>
  <Filmstrip context={context}>
  <MediaImage context={context}>
  <Dropzone context={context}>
  <Clipboard context={context}>
  <Browser context={context}>
  <MediaViewer context={context}>
  ```

  **Now**:

  ```
  import {MediaClientConfig} from '@atlaskit/media-core';
  import {Card} from '@atlaskit/media-card'
  import {SmartMediaEditor} from '@atlaskit/media-editor'
  import {Filmstrip} from '@atlaskit/media-filmstrip'
  import {MediaImage} from '@atlaskit/media-image'
  import {MediaViewer} from '@atlaskit/media-viewer'
  import {Dropzone, Clipboard, Browser, MediaPicker} from '@atlaskit/media-picker';
  ```

const mediaClientConfig: MediaClientConfig = { authProvider: () => Promise.resolve({}) }

const mediaPicker = MediaPicker(mediaClientConfig);

  <Card mediaClientConfig={mediaClientConfig}>
  <SmartMediaEditor mediaClientConfig={mediaClientConfig}>
  <Filmstrip mediaClientConfig={mediaClientConfig}>
  <MediaImage mediaClientConfig={mediaClientConfig}>
  <Dropzone mediaClientConfig={mediaClientConfig}>
  <Clipboard mediaClientConfig={mediaClientConfig}>
  <Browser mediaClientConfig={mediaClientConfig}>
  <MediaViewer mediaClientConfig={mediaClientConfig}>
  ```

- [major][ae4f336a3a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ae4f336a3a):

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

- [minor][eeb47666dd](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/eeb47666dd):

Emit `media-viewed` event through `globalMediaEventEmitter` when media is viewed, played or
downloaded via media card or media viewer.

### Patch Changes

- [patch][38e5144a42](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/38e5144a42):

Add failedProcessing error event + fix passing file attributes to mediaPreviewFailedEvent

- Updated dependencies
  [e7b5c917de](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e7b5c917de):
- @atlaskit/media-card@66.0.0
- @atlaskit/media-core@30.0.17
- @atlaskit/media-store@12.0.14
- @atlaskit/media-test-helpers@25.2.0
- @atlaskit/media-client@3.0.0

## 43.4.5

### Patch Changes

- [patch][35d2229b2a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/35d2229b2a):

Adding missing license to packages and update to Copyright 2019 Atlassian Pty Ltd.

## 43.4.4

### Patch Changes

- [patch][a2d0043716](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a2d0043716):

Updated version of analytics-next to fix potential incompatibilities with TS 3.6

## 43.4.3

### Patch Changes

- [patch][b3d01a57df](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b3d01a57df):

Download max res image and prioritise existing preview over representations

## 43.4.2

### Patch Changes

- [patch][fc79969f86](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/fc79969f86):

Update all the theme imports in media to use multi entry points

## 43.4.1

- Updated dependencies
  [af72468517](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/af72468517):
- @atlaskit/media-client@2.1.2
- @atlaskit/media-core@30.0.14
- @atlaskit/media-store@12.0.12
- @atlaskit/media-test-helpers@25.1.1
- @atlaskit/media-card@65.0.0

## 43.4.0

### Minor Changes

- [minor][c6efb2f5b6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c6efb2f5b6):

Prefix the legacy lifecycle methods with UNSAFE\_\* to avoid warning in React 16.9+

More information about the deprecation of lifecycles methods can be found here:
https://reactjs.org/blog/2018/03/29/react-v-16-3.html#component-lifecycle-changes

## 43.3.4

### Patch Changes

- [patch][097b696613](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/097b696613):

Components now depend on TS 3.6 internally, in order to fix an issue with TS resolving non-relative
imports as relative imports

## 43.3.3

### Patch Changes

- [patch][ecca4d1dbb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ecca4d1dbb):

Upgraded Typescript to 3.3.x

## 43.3.2

- Updated dependencies
  [3624730f44](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3624730f44):
- @atlaskit/media-client@2.0.2
- @atlaskit/media-core@30.0.11
- @atlaskit/media-store@12.0.9
- @atlaskit/media-test-helpers@25.0.2
- @atlaskit/media-card@64.0.0

## 43.3.1

### Patch Changes

- [patch][adeb756c78](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/adeb756c78):

Changing async import to check for AnalyticsErrorBoundary integration

## 43.3.0

### Minor Changes

- [minor][97768e61e2](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/97768e61e2):

Adding Error Boundary for MediaViewer component

## 43.2.11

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
- Type `WithAnalyticsEventProps` has been renamed to `WithAnalyticsEventsProps` to match source code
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

## 43.2.10

- Updated dependencies
  [69586b5353](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/69586b5353):
- @atlaskit/media-card@63.3.11
- @atlaskit/media-client@2.0.1
- @atlaskit/media-core@30.0.10
- @atlaskit/media-store@12.0.8
- @atlaskit/media-ui@11.5.2
- @atlaskit/media-test-helpers@25.0.0

## 43.2.9

### Patch Changes

- [patch][6ad542fe85](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6ad542fe85):

Adding try/catch in async imports for @atlaskit/media-avatar-picker, @atlaskit/media-card,
@atlaskit/media-editor, @atlaskit/media-viewer

## 43.2.8

- Updated dependencies
  [ee804f3eeb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ee804f3eeb):
- @atlaskit/media-card@63.3.9
- @atlaskit/media-core@30.0.9
- @atlaskit/media-store@12.0.6
- @atlaskit/media-test-helpers@24.3.5
- @atlaskit/media-client@2.0.0

## 43.2.7

### Patch Changes

- [patch][e5acd6d0d5](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e5acd6d0d5):

Hardcode color in MediaViewer loader to reduce initial bundle size

## 43.2.6

### Patch Changes

- [patch][82a76462a4](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/82a76462a4):

Pinning pdfjs version to known good

## 43.2.5

### Patch Changes

- [patch][0b662ba2e0](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0b662ba2e0):

Use Inactivity Detector component for hiding controls

## 43.2.4

### Patch Changes

- [patch][9f8ab1084b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9f8ab1084b):

Consume analytics-next ts type definitions as an ambient declaration.

## 43.2.3

### Patch Changes

- [patch][6742fbf2cc](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6742fbf2cc):

bugfix, fixes missing version.json file-
[patch][bbff8a7d87](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/bbff8a7d87):

Fixes bug, missing version.json file

## 43.2.2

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

## 43.2.1

### Patch Changes

- [patch][d0db01b410](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d0db01b410):

TypeScript users of withAnalyticsEvents and withAnalyticsContext are now required to provide props
as a generic type. This is so that TypeScript can correctly calculate the props and defaultProps of
the returned component.

Before:

```typescript
withAnalyticsEvents()(Button) as ComponentClass<Props>;
```

After:

```typescript
withAnalyticsEvents<Props>()(Button);
```

## 43.2.0

### Minor Changes

- [minor][a552f93596](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a552f93596):

  Increase image preview max height and width to 4096px

## 43.1.4

### Patch Changes

- [patch][79d79bf098](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/79d79bf098):

  Remove constructAuthTokenURL and replace with mediaClient

## 43.1.3

- Updated dependencies
  [06326ef3f7](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/06326ef3f7):
  - @atlaskit/docs@8.1.3
  - @atlaskit/button@13.0.9
  - @atlaskit/modal-dialog@10.0.7
  - @atlaskit/media-card@63.3.1
  - @atlaskit/media-test-helpers@24.1.2
  - @atlaskit/media-ui@11.4.1
  - @atlaskit/icon@19.0.0

## 43.1.2

### Patch Changes

- [patch][4a9ea62c07](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4a9ea62c07):

  Fix selected state on arrow navigation buttons in MV

## 43.1.1

- Updated dependencies
  [cfc3c8adb3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/cfc3c8adb3):
  - @atlaskit/docs@8.1.2
  - @atlaskit/button@13.0.8
  - @atlaskit/modal-dialog@10.0.4
  - @atlaskit/media-card@63.1.5
  - @atlaskit/media-test-helpers@24.0.3
  - @atlaskit/media-ui@11.2.8
  - @atlaskit/field-range@7.0.4
  - @atlaskit/icon@18.0.0

## 43.1.0

### Minor Changes

- [minor][7b48b319a3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7b48b319a3):
  - Remove media-core dependency and allow to pass mediaClientConfig as part of public api

## 43.0.3

- [patch][b0ef06c685](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b0ef06c685):
  - This is just a safety release in case anything strange happened in in the previous one. See Pull
    Request #5942 for details

## 43.0.2

- Updated dependencies
  [215688984e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/215688984e):
- Updated dependencies
  [06c5cccf9d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/06c5cccf9d):
- Updated dependencies
  [9ecfef12ac](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9ecfef12ac):
  - @atlaskit/button@13.0.4
  - @atlaskit/media-card@63.1.0
  - @atlaskit/media-ui@11.2.5
  - @atlaskit/spinner@12.0.0
  - @atlaskit/icon@17.1.2
  - @atlaskit/modal-dialog@10.0.0
  - @atlaskit/media-core@30.0.3
  - @atlaskit/media-store@12.0.2
  - @atlaskit/media-test-helpers@24.0.0

## 43.0.1

- Updated dependencies
  [ed3f034232](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ed3f034232):
  - @atlaskit/media-card@63.0.2
  - @atlaskit/media-core@30.0.1
  - @atlaskit/media-store@12.0.1
  - @atlaskit/media-ui@11.1.1
  - @atlaskit/media-test-helpers@23.0.0

## 43.0.0

- [major][7c17b35107](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7c17b35107):
  - Updates react and react-dom peer dependencies to react@^16.8.0 and react-dom@^16.8.0. To use
    this package, please ensure you use at least this version of react and react-dom.

- Updated dependencies
  [7c17b35107](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7c17b35107):
  - @atlaskit/analytics-gas-types@4.0.4
  - @atlaskit/media-card@63.0.0
  - @atlaskit/docs@8.0.0
  - @atlaskit/analytics-next@5.0.0
  - @atlaskit/button@13.0.0
  - @atlaskit/field-range@7.0.0
  - @atlaskit/icon@17.0.0
  - @atlaskit/modal-dialog@9.0.0
  - @atlaskit/spinner@11.0.0
  - @atlaskit/theme@9.0.0
  - @atlaskit/media-core@30.0.0
  - @atlaskit/media-store@12.0.0
  - @atlaskit/media-test-helpers@22.0.0
  - @atlaskit/media-ui@11.0.0

## 42.0.0

- Updated dependencies
  [a1192ef860](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a1192ef860):
  - @atlaskit/media-card@62.0.0
  - @atlaskit/media-store@11.1.1
  - @atlaskit/media-test-helpers@21.4.0
  - @atlaskit/media-core@29.3.0

## 41.0.0

- Updated dependencies
  [e7292ab444](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e7292ab444):
  - @atlaskit/media-card@61.0.0
  - @atlaskit/media-store@11.1.0
  - @atlaskit/media-test-helpers@21.3.0
  - @atlaskit/media-core@29.2.0

## 40.1.11

- [patch][0a4ccaafae](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0a4ccaafae):
  - Bump tslib

## 40.1.10

- Updated dependencies
  [9c0b4744be](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9c0b4744be):
  - @atlaskit/docs@7.0.3
  - @atlaskit/button@12.0.3
  - @atlaskit/field-range@6.0.4
  - @atlaskit/icon@16.0.9
  - @atlaskit/modal-dialog@8.0.7
  - @atlaskit/spinner@10.0.7
  - @atlaskit/media-card@60.0.3
  - @atlaskit/media-ui@10.1.5
  - @atlaskit/theme@8.1.7

## 40.1.9

- [patch][3f28e6443c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3f28e6443c):
  - @atlaskit/analytics-next-types is deprecated. Now you can use types for @atlaskit/analytics-next
    supplied from itself.

## 40.1.8

- [patch][8bdebe02f1](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8bdebe02f1):
  - Remove tests from MediaViewer dist

## 40.1.7

- [patch][bee4101a63](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/bee4101a63):
  - instrument analytics for audio and video play and error events

## 40.1.6

- [patch][caf134141e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/caf134141e):
  - Fix incorrect MediaButton imports

## 40.1.5

- Updated dependencies
  [1e826b2966](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1e826b2966):
  - @atlaskit/docs@7.0.2
  - @atlaskit/analytics-next@4.0.3
  - @atlaskit/icon@16.0.8
  - @atlaskit/modal-dialog@8.0.6
  - @atlaskit/spinner@10.0.5
  - @atlaskit/theme@8.1.6
  - @atlaskit/media-card@60.0.1
  - @atlaskit/media-core@29.1.4
  - @atlaskit/media-store@11.0.7
  - @atlaskit/media-ui@10.1.3
  - @atlaskit/field-range@6.0.3
  - @atlaskit/button@12.0.0

## 40.1.4

- [patch][4e1138a13a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4e1138a13a):
  - add close event to MVNG

## 40.1.3

- [patch][32317ff8f3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/32317ff8f3):
  - MS-1633 Renderer passes a list of files and external images to a Card to be opened with Media
    Viewer

## 40.1.2

- Updated dependencies
  [0ff405bd0f](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0ff405bd0f):
  - @atlaskit/media-core@29.1.2
  - @atlaskit/media-store@11.0.5
  - @atlaskit/media-test-helpers@21.2.2
  - @atlaskit/media-card@60.0.0

## 40.1.1

- [patch][d13fad66df](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d13fad66df):
  - Enable esModuleInterop for typescript, this allows correct use of default exports

## 40.1.0

- [minor][e1c1fa454a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e1c1fa454a):
  - Support external image identifier in MediaViewer

## 40.0.0

- Updated dependencies
  [c2c36de22b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c2c36de22b):
  - @atlaskit/media-card@59.0.0
  - @atlaskit/media-store@11.0.3
  - @atlaskit/media-test-helpers@21.1.0
  - @atlaskit/media-core@29.1.0

## 39.0.2

- Updated dependencies
  [9c316bd8aa](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9c316bd8aa):
  - @atlaskit/media-core@29.0.2
  - @atlaskit/media-store@11.0.2
  - @atlaskit/media-test-helpers@21.0.3
  - @atlaskit/media-card@58.0.0

## 39.0.1

- [patch][1bcaa1b991](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1bcaa1b991):
  - Add npmignore for index.ts to prevent some jest tests from resolving that instead of index.js

## 39.0.0

- [major][9d5cc39394](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9d5cc39394):
  - Dropped ES5 distributables from the typescript packages

- Updated dependencies
  [9d5cc39394](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9d5cc39394):
  - @atlaskit/docs@7.0.1
  - @atlaskit/analytics-next@4.0.1
  - @atlaskit/icon@16.0.5
  - @atlaskit/modal-dialog@8.0.2
  - @atlaskit/spinner@10.0.1
  - @atlaskit/theme@8.0.1
  - @atlaskit/media-card@57.0.0
  - @atlaskit/field-range@6.0.1
  - @atlaskit/button@11.0.0
  - @atlaskit/analytics-gas-types@4.0.0
  - @atlaskit/analytics-next-types@4.0.0
  - @atlaskit/media-core@29.0.0
  - @atlaskit/media-store@11.0.0
  - @atlaskit/media-test-helpers@21.0.0
  - @atlaskit/media-ui@10.0.0

## 38.0.0

- Updated dependencies
  [7ab3e93996](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7ab3e93996):
  - @atlaskit/media-card@56.0.0
  - @atlaskit/media-test-helpers@20.1.8
  - @atlaskit/media-core@28.0.0
  - @atlaskit/media-store@10.0.0

## 37.0.1

- Updated dependencies
  [76299208e6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/76299208e6):
  - @atlaskit/button@10.1.3
  - @atlaskit/icon@16.0.4
  - @atlaskit/analytics-gas-types@3.2.5
  - @atlaskit/media-card@55.0.2
  - @atlaskit/media-core@27.2.3
  - @atlaskit/media-store@9.2.1
  - @atlaskit/media-ui@9.2.1
  - @atlaskit/media-test-helpers@20.1.7
  - @atlaskit/docs@7.0.0
  - @atlaskit/analytics-next@4.0.0
  - @atlaskit/field-range@6.0.0
  - @atlaskit/modal-dialog@8.0.0
  - @atlaskit/spinner@10.0.0
  - @atlaskit/theme@8.0.0

## 37.0.0

- [patch][6bd4c428e2](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6bd4c428e2):
  - load image preview as soon representation is present instead of waiting for file status to be
    processed

- Updated dependencies
  [4aee5f3cec](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4aee5f3cec):
  - @atlaskit/media-card@55.0.0
  - @atlaskit/media-test-helpers@20.1.6
  - @atlaskit/media-core@27.2.0
  - @atlaskit/media-store@9.2.0

## 36.1.0

- [minor][f1b46bcb42](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f1b46bcb42):
  - ED-6259 Enable stricter types for media packages

## 36.0.0

- [major][6e49c7c418](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6e49c7c418):
  - Remove custom MediaViewerItem + Identifier types and use the one from media-core as part of
    public api

- Updated dependencies
  [fc6164c8c2](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/fc6164c8c2):
- Updated dependencies
  [190c4b7bd3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/190c4b7bd3):
  - @atlaskit/media-card@54.0.0
  - @atlaskit/media-store@9.1.7
  - @atlaskit/media-test-helpers@20.1.5
  - @atlaskit/media-core@27.1.0

## 35.2.1

- Updated dependencies
  [46dfcfbeca](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/46dfcfbeca):
  - @atlaskit/media-core@27.0.2
  - @atlaskit/media-store@9.1.6
  - @atlaskit/media-test-helpers@20.1.4
  - @atlaskit/media-card@53.0.0

## 35.2.0

- [minor][fde1cf51e0](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/fde1cf51e0):
  - Code split component

- Updated dependencies
  [d5bce1ea15](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d5bce1ea15):
  - @atlaskit/media-card@52.0.4
  - @atlaskit/media-test-helpers@20.1.2
  - @atlaskit/media-ui@9.0.0

## 35.1.2

- [patch][05d5d28e5d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/05d5d28e5d):
  - cleanup MVNG analytics as part of MS-1184

## 35.1.1

- [patch][ef469cbb0b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ef469cbb0b):
  - MS-357 replaced @atlaskit/util-shared-styles from media components by @atlaskit/theme

## 35.1.0

- [minor][a74d635f1c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a74d635f1c):
  - Remove feedback button

## 35.0.0

- Updated dependencies
  [69c8d0c19c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/69c8d0c19c):
  - @atlaskit/media-card@52.0.0
  - @atlaskit/media-test-helpers@20.1.0
  - @atlaskit/media-store@9.1.5
  - @atlaskit/media-core@27.0.0

## 34.0.2

- Updated dependencies
  [07a187bb30](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/07a187bb30):
  - @atlaskit/media-card@51.0.2
  - @atlaskit/media-core@26.2.1
  - @atlaskit/media-store@9.1.4
  - @atlaskit/media-ui@8.2.6
  - @atlaskit/media-test-helpers@20.0.0

## 34.0.1

- Updated dependencies
  [d7ef59d432](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d7ef59d432):
  - @atlaskit/docs@6.0.1
  - @atlaskit/button@10.1.2
  - @atlaskit/modal-dialog@7.2.1
  - @atlaskit/media-card@51.0.1
  - @atlaskit/media-test-helpers@19.1.1
  - @atlaskit/media-ui@8.2.5
  - @atlaskit/field-range@5.0.14
  - @atlaskit/icon@16.0.0

## 34.0.0

- Updated dependencies
  [85d5d168fd](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/85d5d168fd):
  - @atlaskit/media-card@51.0.0
  - @atlaskit/media-store@9.1.3
  - @atlaskit/media-test-helpers@19.1.0
  - @atlaskit/media-core@26.2.0

## 33.0.0

- Updated dependencies [dadef80](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/dadef80):
- Updated dependencies [3ad16f3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3ad16f3):
  - @atlaskit/media-card@50.0.0
  - @atlaskit/media-store@9.1.2
  - @atlaskit/media-test-helpers@19.0.0
  - @atlaskit/media-core@26.1.0
  - @atlaskit/media-ui@8.2.4

## 32.1.0

- [minor][2dc7a74](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/2dc7a74):
  - Remember video quality in video player in MediaViewer

## 32.0.1

- [patch][3cc69de](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3cc69de):
  - only apply css pixelation to zoomed in images

## 32.0.0

- [major][c91adfe](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c91adfe):
  - remove customVideoPlayer featureFlag prop and enable by default

## 31.0.0

- Updated dependencies [cbb8cb5](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/cbb8cb5):
  - @atlaskit/media-card@49.0.0
  - @atlaskit/media-test-helpers@18.9.1
  - @atlaskit/media-store@9.1.1
  - @atlaskit/media-core@26.0.0

## 30.0.0

- [patch][72d37fb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/72d37fb):
  - Remove deprecated methods from media-core
  - Use context.collection methods in MediaViewer
  - Remove link support from media-card
  - Remove legacy services + providers from media-core
  - Remove link related methods from media-core
  - Remove axios dependency
  - Make context.getImage cancelable

- Updated dependencies [72d37fb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/72d37fb):
  - @atlaskit/media-card@48.0.0
  - @atlaskit/media-core@25.0.0
  - @atlaskit/media-store@9.1.0
  - @atlaskit/media-test-helpers@18.9.0

## 29.2.0

- [minor][8314694](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8314694):
  - Support uploading + processing files in MediaViewer

## 29.1.0

- [minor][6bc785d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6bc785d):
  - default to HD video if available in video viewer

## 29.0.2

- Updated dependencies [135ed00](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/135ed00):
  - @atlaskit/media-core@24.7.2
  - @atlaskit/media-store@9.0.2
  - @atlaskit/media-test-helpers@18.7.2
  - @atlaskit/media-card@47.0.0

## 29.0.1

- [patch][ca16fa9](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ca16fa9):
  - Add SSR support to media components

## 29.0.0

- Updated dependencies [b3738ea](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b3738ea):
- Updated dependencies [096f898](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/096f898):
  - @atlaskit/media-card@46.0.0
  - @atlaskit/media-store@9.0.0
  - @atlaskit/media-test-helpers@18.7.0
  - @atlaskit/media-core@24.7.0

## 28.0.0

- Updated dependencies [80f765b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/80f765b):
  - @atlaskit/media-card@45.0.0
  - @atlaskit/media-store@8.5.1
  - @atlaskit/media-test-helpers@18.6.2
  - @atlaskit/media-core@24.6.0

## 27.1.1

- Updated dependencies [58b84fa](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/58b84fa):
  - @atlaskit/analytics-next@3.1.2
  - @atlaskit/button@10.1.1
  - @atlaskit/field-range@5.0.12
  - @atlaskit/icon@15.0.2
  - @atlaskit/modal-dialog@7.1.1
  - @atlaskit/spinner@9.0.13
  - @atlaskit/theme@7.0.1
  - @atlaskit/analytics-gas-types@3.2.3
  - @atlaskit/media-card@44.1.3
  - @atlaskit/media-core@24.5.2
  - @atlaskit/media-ui@8.1.2
  - @atlaskit/docs@6.0.0

## 27.1.0

- [minor][5de3574](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/5de3574):
  - CustomVideoPlayer is now CustomMediaPlayer and supports audio through type property. Media
    Viewer now uses custom audio player for audio everywhere except IE11.

## 27.0.6

- [patch][01697a6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/01697a6):
  - CustomVideoPlayer improvements: fix currentTime origin + apply custom theme

## 27.0.5

- [patch][c1ea81c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c1ea81c):
  - use custom video player for inline video in media-card

## 27.0.4

- Updated dependencies [d13242d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d13242d):
  - @atlaskit/docs@5.2.3
  - @atlaskit/button@10.0.4
  - @atlaskit/field-range@5.0.11
  - @atlaskit/icon@15.0.1
  - @atlaskit/modal-dialog@7.0.14
  - @atlaskit/spinner@9.0.12
  - @atlaskit/media-ui@7.8.2
  - @atlaskit/theme@7.0.0

## 27.0.3

- [patch][5a6de24](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/5a6de24):
  - translate component properties in media components

## 27.0.2

- Updated dependencies [ab9b69c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ab9b69c):
  - @atlaskit/docs@5.2.2
  - @atlaskit/button@10.0.1
  - @atlaskit/modal-dialog@7.0.13
  - @atlaskit/media-card@44.0.2
  - @atlaskit/media-test-helpers@18.3.1
  - @atlaskit/media-ui@7.6.2
  - @atlaskit/icon@15.0.0

## 27.0.1

- Updated dependencies [6998f11](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6998f11):
  - @atlaskit/docs@5.2.1
  - @atlaskit/analytics-next@3.1.1
  - @atlaskit/icon@14.6.1
  - @atlaskit/modal-dialog@7.0.12
  - @atlaskit/spinner@9.0.11
  - @atlaskit/theme@6.2.1
  - @atlaskit/media-card@44.0.1
  - @atlaskit/media-core@24.5.1
  - @atlaskit/media-ui@7.6.1
  - @atlaskit/field-range@5.0.9
  - @atlaskit/button@10.0.0
  - @atlaskit/analytics-next-types@3.1.2

## 27.0.0

- Updated dependencies [7e8b4b9](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7e8b4b9):
  - @atlaskit/media-card@44.0.0
  - @atlaskit/media-test-helpers@18.3.0
  - @atlaskit/media-core@24.5.0

## 26.0.1

- [patch][8584c5a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8584c5a):
  - Fix zoom not sorting numerical values correctly

## 26.0.0

- Updated dependencies [2c21466](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/2c21466):
  - @atlaskit/media-card@43.0.0
  - @atlaskit/media-test-helpers@18.2.12
  - @atlaskit/media-core@24.4.0
  - @atlaskit/media-store@8.3.0

## 25.0.3

- Updated dependencies [04c7192](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/04c7192):
  - @atlaskit/media-core@24.3.1
  - @atlaskit/media-test-helpers@18.2.11
  - @atlaskit/media-card@42.0.0

## 25.0.2

- [patch][714f6ba](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/714f6ba):
  - Add analytics for navigation events in MediaViewer

## 25.0.1

- [patch][74c9cd1](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/74c9cd1):
  - Add analytics for zoom controls

## 25.0.0

- [major][023cb45](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/023cb45" d):
  - Add i18n support to MediaViewer

## 24.1.11

- [patch][12afe80](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/12afe80" d):
  - Move mocks directory structure to fix dist build issues

## 24.1.10

- [patch][4b84e8b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4b84e8b" d):
  - Avoid unnecessary render cycle in ItemViewer

## 24.1.9

- [patch][a787ee9](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a787ee9):

  Add analytics for downloads

## 24.1.8

- [patch] Make DocViewer inherit from BaseViewer
  [a2ee570](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a2ee570)

## 24.1.7

- [patch] Make VideoViewer inherit from BaseViewer
  [2faedda](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/2faedda)

## 24.1.6

- [patch] Make AudioViewer inherit from BaseViewer
  [5f7e58b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/5f7e58b)

## 24.1.5

- [patch] Add analytics for the header download button
  [4e8cacc](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4e8cacc)

## 24.1.4

- [patch] MS-1032: get rid of risky lifecycle hooks in ImageViewer
  [0795871](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0795871)

## 24.1.3

- [patch] Updated dependencies
  [ced32d0](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ced32d0)
  - @atlaskit/media-card@41.1.2
  - @atlaskit/media-test-helpers@18.2.10
  - @atlaskit/media-ui@7.0.0

## 24.1.2

- [patch] use latest onLoad prop in ImageViewer init
  [de72be8](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/de72be8)

## 24.1.1

- [patch] Pass the proper context object when reinitializing the BaseViewer"
  [215ea6c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/215ea6c)

## 24.1.0

- [minor] Add analytics to MVNG (and reset ImageViewer when collectionName changes)
  [d60bf6d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d60bf6d)

## 24.0.1

- [patch] Fix MediaViewer showing the spinner when it should show the error view
  [914bdb2](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/914bdb2)

## 24.0.0

- [major] Updated dependencies
  [b1ce691](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b1ce691)
  - @atlaskit/media-card@41.0.0
  - @atlaskit/media-core@24.3.0
  - @atlaskit/media-store@8.2.0
  - @atlaskit/media-test-helpers@18.2.8

## 23.0.2

- [patch] Updated dependencies
  [6e510d8](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6e510d8)
  - @atlaskit/media-core@24.2.2
  - @atlaskit/media-test-helpers@18.2.7
  - @atlaskit/media-card@40.0.0

## 23.0.1

- [patch] Prevent images from being smoothed when scaled up
  [5f1a429](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/5f1a429)

## 23.0.0

- [patch] Media-card: allow to download binary when processing failed, add failed-processing to
  CardStatus; Media-core: add context.file.downloadBinary, add failed-processing to FileStatus;
  Media-store: add getFileBinaryURL;
  [2afa60d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/2afa60d)
- [major] Updated dependencies
  [2afa60d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/2afa60d)
  - @atlaskit/media-card@39.0.0
  - @atlaskit/media-test-helpers@18.2.5
  - @atlaskit/media-core@24.2.0
  - @atlaskit/media-store@8.1.0

## 22.0.0

- [patch] Deprecate context.uploadFile & context.getFile. Instead context.file.upload &
  context.file.getFileState should be used; media-store's uploadFile function now takes MediaStore
  as a second argument, not MediaApiConfig
  [8b2c4d3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8b2c4d3)
- [patch] Deprecate context.uploadFile & context.getFile. Instead context.file.upload &
  context.file.getFileState should be used; media-store's uploadFile function now takes MediaStore
  as a second argument, not MediaApiConfig
  [3302d51](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3302d51)
- [major] Updated dependencies
  [8b2c4d3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8b2c4d3)
- [major] Updated dependencies
  [3302d51](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3302d51)
  - @atlaskit/media-card@38.0.0
  - @atlaskit/media-core@24.1.0
  - @atlaskit/media-store@8.0.0
  - @atlaskit/media-test-helpers@18.2.3

## 21.0.5

- [patch] Bumping dependency on media-store
  [f28fb3e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f28fb3e)

## 21.0.4

- [patch] Use context.getFile in MediaViewer NG
  [0056ef8](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0056ef8)

## 21.0.3

- [patch] Updated dependencies
  [65c6514](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/65c6514)
  - @atlaskit/docs@5.0.8
  - @atlaskit/button@9.0.13
  - @atlaskit/modal-dialog@7.0.2
  - @atlaskit/media-test-helpers@18.2.1
  - @atlaskit/media-ui@6.0.1
  - @atlaskit/icon@14.0.0

## 21.0.2

- [patch] Updated dependencies
  [dae7792](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/dae7792)
  - @atlaskit/media-core@24.0.2
  - @atlaskit/media-test-helpers@18.2.0
  - @atlaskit/media-ui@6.0.0

## 21.0.1

- [patch] Fix rxjs imports to only import what's needed
  [2e0ce2b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/2e0ce2b)

## 21.0.0

- [major] Update RXJS dependency to ^5.5.0
  [927ae63](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/927ae63)
- [major] Updated dependencies
  [927ae63](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/927ae63)
  - @atlaskit/media-core@24.0.0
  - @atlaskit/media-test-helpers@18.0.0

## 20.0.0

- [major] Updated dependencies
  [6e1d642](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6e1d642)
  - @atlaskit/media-core@23.2.0
  - @atlaskit/media-test-helpers@17.1.0

## 19.0.1

- [patch] Update TS to 3.0 [f68d367](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f68d367)
- [none] Updated dependencies
  [f68d367](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f68d367)
  - @atlaskit/media-test-helpers@17.0.2
  - @atlaskit/media-core@23.1.1

## 19.0.0

- [major] remove jquery dep and mediaviewer classic support
  [02dee16](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/02dee16)

## 18.0.2

- [patch] Updated dependencies
  [d5a043a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d5a043a)
  - @atlaskit/icon@13.8.1
  - @atlaskit/modal-dialog@7.0.0

## 18.0.1

- [patch] Fix feedback button in MVNG
  [44bfc3a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/44bfc3a)

## 18.0.0

- [major] Updated dependencies
  [7545979](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7545979)
  - @atlaskit/media-core@23.1.0

## 17.0.8

- [patch] Updated dependencies
  [911a570](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/911a570)
  - @atlaskit/media-test-helpers@17.0.0
  - @atlaskit/media-core@23.0.2

## 17.0.7

- [patch] List datasource takes priority to be consistent with the old behaviour MS-410
  [31fafe6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/31fafe6)

## 17.0.6

- [patch] Updated dependencies
  [b12f7e6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b12f7e6)
  - @atlaskit/media-ui@5.1.2

## 17.0.5

- [patch] Updated dependencies
  [df22ad8](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/df22ad8)
  - @atlaskit/theme@6.0.0
  - @atlaskit/media-ui@5.1.1
  - @atlaskit/spinner@9.0.6
  - @atlaskit/modal-dialog@6.0.9
  - @atlaskit/icon@13.2.5
  - @atlaskit/field-range@5.0.4
  - @atlaskit/button@9.0.6
  - @atlaskit/docs@5.0.6

## 17.0.4

- [patch] Use Camera class in avatar picker
  [335ab1e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/335ab1e)
- [patch] Updated dependencies
  [335ab1e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/335ab1e)
  - @atlaskit/media-ui@5.1.0

## 17.0.3

- [patch] Chore: improve the Outcome data type
  [1feeedb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1feeedb)

## 17.0.2

- [patch] MSW-885 : add dragging to image viewer
  [989801b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/989801b)

## 17.0.1

- [patch] MSW-880: resize fitted images when window resizes
  [4d1f5b6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4d1f5b6)

## 17.0.0

- [major] Bumping to latest version of of media-core
  [5811ed4](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/5811ed4)
- [minor] Synchronous property "serviceHost" as part of many Interfaces in media components (like
  MediaApiConfig) is removed and replaced with asynchronous "baseUrl" as part of Auth object.
  [d02746f](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d02746f)
- [minor] Updated dependencies
  [d02746f](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d02746f)
  - @atlaskit/media-test-helpers@16.0.0
  - @atlaskit/media-core@23.0.0

## 16.1.4

- [patch] Fixes MSW-767 and MSW-895
  [8102852](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8102852)

## 16.1.3

- [patch] Upgrade to webpack 4
  [ea8a4bb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ea8a4bb)
- [none] Updated dependencies
  [ea8a4bb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ea8a4bb)

## 16.1.2

- [patch] Updated dependencies
  [acd86a1](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/acd86a1)
  - @atlaskit/media-ui@5.0.2
  - @atlaskit/icon@13.2.2
  - @atlaskit/button@9.0.4
  - @atlaskit/media-core@22.2.1
  - @atlaskit/media-test-helpers@15.2.1
  - @atlaskit/theme@5.1.2
  - @atlaskit/field-range@5.0.2
  - @atlaskit/spinner@9.0.4
  - @atlaskit/docs@5.0.2
  - @atlaskit/modal-dialog@6.0.5

## 16.1.1

- [patch] MSW-701: zoom into viewport center, not image center
  [c2c8fdd](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c2c8fdd)

## 16.1.0

- [patch] Updated dependencies
  [fa6f865](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/fa6f865)
  - @atlaskit/media-ui@5.0.0
  - @atlaskit/media-test-helpers@15.1.0
- [patch] Updated dependencies
  [fdd03d8](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/fdd03d8)
  - @atlaskit/media-ui@5.0.0
  - @atlaskit/media-test-helpers@15.1.0
- [patch] Updated dependencies
  [49c8425](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/49c8425)
  - @atlaskit/media-ui@5.0.0
  - @atlaskit/media-test-helpers@15.1.0
- [minor] Updated dependencies
  [3476e01](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3476e01)
  - @atlaskit/media-ui@5.0.0

## 16.0.8

- [patch] MSW-799: Implement zooming and panning without transforms
  [974c89a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/974c89a)

## 16.0.7

- [patch] Smaller chores and cleanup work for MVNG
  [3a91267](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3a91267)

## 16.0.6

- [patch] Add ellipsis and truncate main and sub text if needed
  [06bee17](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/06bee17)

## 16.0.5

- [patch] Handle the case where no audio or video artifacts were found
  [c83dda5](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c83dda5)

## 16.0.4

- [patch] Fix navigation buttons style
  [2deabc2](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/2deabc2)

## 16.0.3

- [patch] Open MediaViewer in top of the modal dialog
  [49683a6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/49683a6)

## 16.0.2

- [patch] Prevent image from being selectable
  [63650bc](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/63650bc)

## 16.0.1

- [patch] Fix constructAuthTokenUrl
  [f435228](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f435228)

## 16.0.0

- [major] Updates to React ^16.4.0
  [7edb866](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7edb866)
- [major] Updated dependencies
  [563a7eb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/563a7eb)
  - @atlaskit/button@9.0.0
  - @atlaskit/media-ui@4.0.0
  - @atlaskit/media-core@22.0.0
  - @atlaskit/media-test-helpers@15.0.0
  - @atlaskit/theme@5.0.0
  - @atlaskit/field-range@5.0.0
  - @atlaskit/spinner@9.0.0
  - @atlaskit/docs@5.0.0
  - @atlaskit/icon@13.0.0
- [major] Updated dependencies
  [7edb866](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7edb866)
  - @atlaskit/media-ui@4.0.0
  - @atlaskit/media-test-helpers@15.0.0
  - @atlaskit/media-core@22.0.0
  - @atlaskit/button@9.0.0
  - @atlaskit/theme@5.0.0
  - @atlaskit/field-range@5.0.0
  - @atlaskit/spinner@9.0.0
  - @atlaskit/docs@5.0.0
  - @atlaskit/icon@13.0.0

## 15.1.15

- [patch] Add error views to MediaViewer NG
  [66ac5d4](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/66ac5d4)

## 15.1.14

- [patch] Fancy video player improvements 3.0
  [bb2b947](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/bb2b947)

## 15.1.13

- [patch] allow dev override to override feature flag
  [468bbfe](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/468bbfe)

## 15.1.12

- [patch] Use media.tsconfig in MediaViewer
  [42ee1ea](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/42ee1ea)
- [patch] Updated dependencies
  [42ee1ea](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/42ee1ea)
  - @atlaskit/media-test-helpers@14.0.6
  - @atlaskit/media-core@21.0.0

## 15.1.11

- [patch] Fix passing feature flags down the List component
  [ae107ed](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ae107ed)

## 15.1.10

- [patch] Autoplay video and audio files when they are the selected media items
  [99c6b85](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/99c6b85)

## 15.1.9

- [patch] CHANGESET: Use theme/layers's z-index for the Blanket component
  [186ff55](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/186ff55)

- [none] Updated dependencies
  [216b20d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/216b20d)
  - @atlaskit/icon@12.5.1

## 15.1.8

- [patch] Updated dependencies
  [c57e9c1](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c57e9c1)
  - @atlaskit/media-test-helpers@14.0.4
  - @atlaskit/media-core@20.0.0

## 15.1.7

- [patch] MSW-776: allow selection of top and bottom of documents
  [d62c079](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d62c079)

## 15.1.6

- [patch] MSW-777: position navigation arrows differently, so that they no longer overlap the
  content area [0334e5c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0334e5c)

## 15.1.5

- [patch] Updated dependencies
  [cdba8b3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/cdba8b3)
  - @atlaskit/spinner@8.0.0
  - @atlaskit/button@8.2.3

## 15.1.4

- [patch] MSW-774 : adjust zoom levels
  [a6369ce](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a6369ce)

## 15.1.3

- [patch] Better toolbar UX for MediaViewer NG
  [66abc9a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/66abc9a)

## 15.1.2

- [patch] Clean Changelogs - remove duplicates and empty entries
  [e7756cd](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e7756cd)
- [none] Updated dependencies
  [e7756cd](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e7756cd)
  - @atlaskit/media-ui@3.1.2
  - @atlaskit/media-test-helpers@14.0.3
  - @atlaskit/media-core@19.1.3
  - @atlaskit/button@8.1.2
  - @atlaskit/theme@4.0.4
  - @atlaskit/spinner@7.0.2
  - @atlaskit/icon@12.1.2

## 15.1.1

- [patch] Update changelogs to remove duplicate
  [cc58e17](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/cc58e17)
- [none] Updated dependencies
  [cc58e17](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/cc58e17)
  - @atlaskit/media-ui@3.1.1
  - @atlaskit/media-test-helpers@14.0.2
  - @atlaskit/media-core@19.1.2
  - @atlaskit/theme@4.0.3
  - @atlaskit/spinner@7.0.1
  - @atlaskit/icon@12.1.1
  - @atlaskit/button@8.1.1
  - @atlaskit/docs@4.1.1

## 15.1.0

- [patch] Updated dependencies
  [9d20f54](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9d20f54)
  - @atlaskit/spinner@7.0.0
  - @atlaskit/icon@12.1.0
  - @atlaskit/media-ui@3.1.0
  - @atlaskit/docs@4.1.0
  - @atlaskit/media-core@19.1.1
  - @atlaskit/media-test-helpers@14.0.1
  - @atlaskit/theme@4.0.2
  - @atlaskit/button@8.1.0

## 15.0.10

- [patch] MSW-710 : add shadow to footer component
  [ea0ab01](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ea0ab01)

## 15.0.9

- [patch] introduce zoom level domain
  [29dcff3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/29dcff3)

## 15.0.8

- [patch] MSW-630: properly render PDF annotations and text layer
  [0682c53](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0682c53)

## 15.0.7

- [patch] MSW-744 : let header background disappear together with controls
  [f4cda94](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f4cda94)

## 15.0.6

- [patch] Add document loading spinner
  [ff372e1](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ff372e1)

## 15.0.5

- [patch] Chores for document viewer
  [fefa35c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/fefa35c)

## 15.0.4

- [patch] More consistent zoom experience
  [905f1b0](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/905f1b0)

## 15.0.3

- [patch] MSW-700 : Clicking on the background of the MVNG ImageViewer should close it
  [a57a058](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a57a058)

## 15.0.2

- [patch] Better image resizing in MediaViewer NG
  [29f6f90](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/29f6f90)

## 15.0.1

- [patch] Filter links from collections in MediaViewer NG
  [2ac8912](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/2ac8912)

## 15.0.0

- [major] makes styled-components a peer dependency and upgrades version range from 1.4.6 - 3 to
  ^3.2.6 [1e80619](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1e80619)
- [patch] Updated dependencies
  [1e80619](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1e80619)
  - @atlaskit/media-ui@3.0.0
  - @atlaskit/media-test-helpers@14.0.0
  - @atlaskit/media-core@19.0.0
  - @atlaskit/icon@12.0.0
  - @atlaskit/button@8.0.0
  - @atlaskit/theme@4.0.0
  - @atlaskit/spinner@6.0.0
  - @atlaskit/docs@4.0.0

## 14.6.2

- [patch] MSW-741 : handle unexpected media types without crashes
  [0353017](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0353017)
- [none] Updated dependencies
  [0353017](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0353017)
  - @atlaskit/media-test-helpers@13.3.1

## 14.6.1

- [patch] Updated dependencies
  [5ee48c4](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/5ee48c4)
  - @atlaskit/media-core@18.1.2

## 14.6.0

- [minor] improve VideoViewer experience
  [50475df](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/50475df)

- [none] Updated dependencies
  [602c46e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/602c46e)
  - @atlaskit/media-test-helpers@13.3.0

## 14.5.1

- [patch] Add issue collector to MVNG
  [15e0ced](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/15e0ced)

## 14.5.0

- [minor] add custom video player under feature flag
  [9041109](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9041109)
- [none] Updated dependencies
  [9041109](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9041109)
  - @atlaskit/media-test-helpers@13.2.0

## 14.4.1

- [patch] Centering navigation arrows vertically in MVNG
  [d506235](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d506235)

## 14.4.0

- [patch] Fix pageSize in MediaViewer NG
  [4eac436](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4eac436)
- [minor] show controls when navigation happen in MediaViewer
  [3917aa6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3917aa6)

## 14.3.1

- [patch] MSW-720 : pass collectionName to all the places for correct auth
  [f7fa512](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f7fa512)

## 14.3.0

- [minor] Add zoom level for image and document viewer
  [856dfae](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/856dfae)

## 14.2.0

- [minor] Add keyboard shortcuts to MediaViewer NG
  [52c56c1](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/52c56c1)

## 14.1.0

- [minor] dont hide controls if user is hovering them
  [f9c7a29](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f9c7a29)

## 14.0.2

- [patch] remove TS casting from MediaViewer
  [df4da61](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/df4da61)

## 14.0.1

- [patch] Updated dependencies
  [bd26d3c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/bd26d3c)
  - @atlaskit/media-core@18.1.1
  - @atlaskit/media-test-helpers@13.0.1

## 14.0.0

- [major] Updated dependencies
  [84f6f91](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/84f6f91)
  - @atlaskit/media-test-helpers@13.0.0
  - @atlaskit/media-core@18.1.0
- [patch] Updated dependencies
  [9041d71](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9041d71)
  - @atlaskit/media-test-helpers@13.0.0
  - @atlaskit/media-core@18.1.0

## 13.8.4

- [patch] Adjust default audio cover
  [2f37539](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/2f37539)

## 13.8.3

- [patch] Add zooming to document viewer
  [f76e5d3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f76e5d3)

## 13.8.2

- [patch] Fix new case of SC component interpolation
  [accec74](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/accec74)

## 13.8.1

- [patch] Updated dependencies
  [d662caa](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d662caa)
  - @atlaskit/icon@11.3.0
  - @atlaskit/media-test-helpers@12.0.4
  - @atlaskit/media-core@18.0.3
  - @atlaskit/button@7.2.5
  - @atlaskit/theme@3.2.2
  - @atlaskit/spinner@5.0.2
  - @atlaskit/docs@3.0.4

## 13.8.0

- [minor] show cover for audio files
  [f830d51](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f830d51)

## 13.7.1

- [patch] Remove component interpolation to be able to integrate with an older version of SC
  [401db67](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/401db67)

## 13.7.0

- [minor] Add basic zooming to MV
  [6bd0af4](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6bd0af4)

## 13.6.1

- [patch] Use SC style() instead of extend
  [cc35663](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/cc35663)

## 13.6.0

- [minor] add download button to MediaViewer
  [ed4ad47](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ed4ad47)

## 13.5.2

- [patch] Fix media-ui dependency version
  [60f61c5](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/60f61c5)

## 13.5.1

- [patch] Add media type metadata to audio in MVNG
  [8dec6fb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8dec6fb)

## 13.5.0

- [minor] Add header metadata to MVNG
  [8aa7812](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8aa7812)

## 13.4.0

- [minor] MediaViewer: toggle UI controls on mouse move
  [36ec198](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/36ec198)

## 13.3.2

- [patch] Always show MediaViewer close button
  [9ddeec0](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9ddeec0)

## 13.3.1

- [patch] use proper collectionName property in MVNG
  [7815256](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7815256)

## 13.3.0

- [minor] Add collection support to Media Viewer NGwq
  [6baa5d0](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6baa5d0)

## 13.2.2

- [patch] Bump z-index of MVNG
  [7d1f8fb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7d1f8fb)

## 13.2.1

- [patch] Fix issues with "selectedItem" not being part of the list.
  [f542262](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f542262)

## 13.2.0

- [minor] General fixes and improvements on MVNG (internal)
  [117cfc6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/117cfc6)

## 13.1.3

- [patch] update Media Viewer UI to reflect latest designs
  [fd284c9](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/fd284c9)

## 13.1.2

- [patch] Fix dynamic import in PDF viewer (next gen)
  [2e37250](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/2e37250)

## 13.1.0

- [minor] Add PDF viewer to MVNG
  [f4dbaa0](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f4dbaa0)

## 12.0.0

- [major] Bump to React 16.3.
  [4251858](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4251858)

## 11.0.7

- [patch] Show upload button during recents load in media picker. + Inprove caching for auth
  provider used in examples [929731a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/929731a)

## 11.0.6

- [patch] Release first version of image viewer for Media Viewer Next Generation
  [dd1893a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/dd1893a)

- [patch] Add "sideEffects: false" to AKM2 packages to allow consumer's to tree-shake
  [c3b018a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c3b018a)

## 11.0.1

- [patch] Wire up MVNG with Media Providers
  [d80c743](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d80c743)

## 10.1.0

- [minor] Add Media Viewer Next Gen Feature Flag
  [5ecb889](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/5ecb889)

## 10.0.4

- [patch] updated the repository url to https://bitbucket.org/atlassian/atlaskit-mk-2
  [1e57e5a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1e57e5a)

## 10.0.2

- [patch] Expose analyticsBackend in Media Viewer configuration
  [3984d91](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3984d91)

- [patch] Make MediaListViewer resilient to errors and provide proper view for processing items
  MSW-25 MSW-348 [1d102d1](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1d102d1)

## 9.1.1

- [patch] Fixes being unable to close Media Viewer when we open a file that is processing
  [5f63f6c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/5f63f6c)

## 9.1.0

- [minor] Add React 16 support.
  [12ea6e4](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/12ea6e4)

## 9.0.6

- [patch] Use media-test-helpers instead of hardcoded values
  [f2b92f8](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f2b92f8)

## 9.0.5

- [patch] Add max-age parameter to media queries in Media Viewer - MSW-328
  [4ad5d09](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4ad5d09)

## 9.0.3

- [patch] pass pageSize property down from MediaViewer to MediaCollectionViewer
  [6fd7dae](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6fd7dae)

## 9.0.2

- [patch] media-core version has changed
  [9865149](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9865149)

## 9.0.1

- [patch] Migrate MediaViewer to new AK repo
  [a0bc467](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a0bc467)

## 9.0.0 (2017-11-23)

- breaking; New component introduced: MediaViewer.
  ([f080bf1](https://bitbucket.org/atlassian/atlaskit/commits/f080bf1))
- breaking; MSW-289 - unify API and exposing a single MediaViewer component (issues closed: msw-289)
  ([f080bf1](https://bitbucket.org/atlassian/atlaskit/commits/f080bf1))

## 8.1.0 (2017-11-17)

- feature; expand media-viewer peer dependencies range on media-core
  ([075b97f](https://bitbucket.org/atlassian/atlaskit/commits/075b97f))
- feature; upgrade version of mediapicker to 11.1.6 and media-core to 11.0.0 across packages
  ([aaa7aa0](https://bitbucket.org/atlassian/atlaskit/commits/aaa7aa0))

## 8.0.0 (2017-09-18)

- breaking; media-core peer dependency has changed to strictly v 10
  ([ba73022](https://bitbucket.org/atlassian/atlaskit/commits/ba73022))
- breaking; update media-core and media-test-helpers version
  ([ba73022](https://bitbucket.org/atlassian/atlaskit/commits/ba73022))

## 7.0.0 (2017-09-18)

- breaking; media-core peer dependency has changed to strictly v 10
  ([ba73022](https://bitbucket.org/atlassian/atlaskit/commits/ba73022))
- breaking; update media-core and media-test-helpers version
  ([ba73022](https://bitbucket.org/atlassian/atlaskit/commits/ba73022))

## 6.1.1 (2017-09-05)

- bug fix; correctly publish type declaration files
  ([85a5ad2](https://bitbucket.org/atlassian/atlaskit/commits/85a5ad2))

## 6.1.0 (2017-08-11)

- feature; bump :allthethings: ([f4b1375](https://bitbucket.org/atlassian/atlaskit/commits/f4b1375))

## 6.0.1 (2017-07-25)

- fix; use class transform in loose mode in babel to improve load performance in apps
  ([fde719a](https://bitbucket.org/atlassian/atlaskit/commits/fde719a))

## 6.0.0 (2017-05-26)

- fix; fix typo in API: 'occurrenceKey'
  ([bf68d9a](https://bitbucket.org/atlassian/atlaskit/commits/bf68d9a))
- breaking; 'occurenceKey' renamed to 'occurrenceKey'

## 5.1.0 (2017-05-25)

- feature; add custom configuration to media-viewer
  ([4a1ad37](https://bitbucket.org/atlassian/atlaskit/commits/4a1ad37))

## 5.0.0 (2017-05-22)

- fix; fix tests ([9d80311](https://bitbucket.org/atlassian/atlaskit/commits/9d80311))
- feature; use media-core 8.0.0
  ([0387a76](https://bitbucket.org/atlassian/atlaskit/commits/0387a76))
- breaking; Bump media-core to 8.0.0

## 4.3.1 (2017-04-27)

- fix; update legal copy to be more clear. Not all modules include ADG license.
  ([f3a945e](https://bitbucket.org/atlassian/atlaskit/commits/f3a945e))

## 4.3.0 (2017-04-26)

- fix; update legal copy and fix broken links for component README on npm. New contribution and
  ([0b3e454](https://bitbucket.org/atlassian/atlaskit/commits/0b3e454))
- fix; updated media packages key words and maintainers
  ([01bcbc5](https://bitbucket.org/atlassian/atlaskit/commits/01bcbc5))
- feature; use /image endpoint for images
  ([c4fdea5](https://bitbucket.org/atlassian/atlaskit/commits/c4fdea5))

## 4.2.0 (2017-04-13)

- feature; add media file list viewer
  ([c6185c8](https://bitbucket.org/atlassian/atlaskit/commits/c6185c8))

## 4.1.0 (2017-04-12)

- feature; add lazy loading to media collection viewer
  ([9394310](https://bitbucket.org/atlassian/atlaskit/commits/9394310))

## 4.0.0 (2017-04-11)

- feature; move media-core to peerDependency
  ([00de0dc](https://bitbucket.org/atlassian/atlaskit/commits/00de0dc))
- breaking; Move media-core to peerDependency in media-viewer

## 3.0.0 (2017-04-10)

- fix; refreshing token in query string no longer modifies other params
  ([a2d5030](https://bitbucket.org/atlassian/atlaskit/commits/a2d5030))
- refactor media viewer adapters to inject media viewer constructor instead of us
  ([7b578a8](https://bitbucket.org/atlassian/atlaskit/commits/7b578a8))
- feature; integrate media collection viewer with artifact mapper
  ([27e2580](https://bitbucket.org/atlassian/atlaskit/commits/27e2580))
- breaking; MediaViewer adapter API changes: now requires MediaViewerConstructor.

## 2.1.0 (2017-04-06)

- fix; fix media file attributes download url
  ([6012fc3](https://bitbucket.org/atlassian/atlaskit/commits/6012fc3))
- feature; add id to media file model
  ([b606427](https://bitbucket.org/atlassian/atlaskit/commits/b606427))
- feature; add media viewer artifact format media item mapping
  ([adad23b](https://bitbucket.org/atlassian/atlaskit/commits/adad23b))
- feature; add media viewer file artifact mapping
  ([104abe1](https://bitbucket.org/atlassian/atlaskit/commits/104abe1))
- feature; use file attribute mapper inside MediaFileViewer
  ([5a0e3cd](https://bitbucket.org/atlassian/atlaskit/commits/5a0e3cd))

## 1.0.0 (2017-04-04)

- feature; add media-viewer adapters
  ([5aee637](https://bitbucket.org/atlassian/atlaskit/commits/5aee637))
