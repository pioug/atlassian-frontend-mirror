# @atlaskit/icon-lab

## 7.17.0

### Minor Changes

- [`4f8435c634334`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4f8435c634334) -
  This release adds icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**

  - `software-access-extension`
  - `software-audit`
  - `software-procurement`
  - `software-reclaim`
  - `software-remove-access`
  - `software-renewal`
  - `software-report`
  - `software-request-access`
  - `software-request-app`
  - `software-retirement`
  - `software-upgrade`

## 7.16.0

### Minor Changes

- [`844027bad1655`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/844027bad1655) -
  Adds a `core-icon-loaders` entry point that maps each icon name to a lazy loader for use at
  runtime, including by `@atlaskit/icon-loader`. Deprecated icons can still be loaded until they are
  deleted. Use the static per-icon entry points when the icon is known at build time.

  Also adds a `core-icon-names` entry point that exports `labIconNames`, the non-deprecated names as
  a runtime list, for validating or listing names. It is separate so that `getIconLoader` consumers
  don't bundle the list.

### Patch Changes

- Updated dependencies

## 7.15.0

### Minor Changes

- [`001999c6d3a68`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/001999c6d3a68) -
  This release adds icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**

  - `certificate`
  - `inventory`
  - `software`

- [`88cbe0c79d5d0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/88cbe0c79d5d0) -
  This release updates icons in `@atlaskit/icon-lab`.

  ### Updated:

  **`@atlaskit/icon-lab/core`**

  - `pull-quote`

### Patch Changes

- Updated dependencies

## 7.14.0

### Minor Changes

- [`0715d60807a68`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0715d60807a68) -
  This release adds icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**

  - `ai-cursor`
  - `ai-selection-tool`
  - `mermaid-diagram`

## 7.13.0

### Minor Changes

- [`599f2b68ec3dd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/599f2b68ec3dd) -
  This release updates and deprecates icons in `@atlaskit/icon-lab`.

  ### Updated:

  **`@atlaskit/icon-lab/core`**

  - `ai-compute`
  - `ai-generative-audio-briefing`
  - `ai-generative-chapters`
  - `ai-generative-cleanup`
  - `ai-generative-fix`
  - `ai-generative-remove-silence`
  - `ai-generative-remove`
  - `ai-generative-text-title`
  - `ai-generative-text`
  - `ai-model`
  - `ai-search`
  - `align-content-bottom`
  - `align-content-center-horizontal`
  - `align-content-center-vertical`
  - `align-content-left`
  - `align-content-right`
  - `align-content-top`
  - `align-position-bottom`
  - `align-position-center-vertical`
  - `align-position-top`
  - `approval-start`
  - `arrows-diagonal-up-right-down-left`
  - `ask`
  - `assets-graph`
  - `atlassian`
  - `atom`
  - `audio-waveform`
  - `beach-umbrella`
  - `bluetooth`
  - `book-open`
  - `browser-extension`
  - `calculate`
  - `cart`
  - `chart-scatter-plot`
  - `cloud-fortified`
  - `coins`
  - `compass-hinged`
  - `continue-when`
  - `cross-octagon`
  - `cursor`
  - `data-app`
  - `data-visualization-heatmap`
  - `data-zero-fill`
  - `database-storage-cache`
  - `database-storage`
  - `diagram-architecture-map`
  - `diagram-arrowhead-zero-or-many-up-right`
  - `diagram-symbol-end`
  - `diagram-symbol-error`
  - `diagram-symbol-pin-left-filled`
  - `diagram-symbol-send`
  - `diagram-symbol-summing-junction`
  - `distribute-spacing-horizontal`
  - `distribute-spacing-vertical`
  - `divider-element`
  - `dock-toolbar-top`
  - `dock-window-bottom-left`
  - `dock-window-bottom-right`
  - `draw`
  - `drop-shadow`
  - `duplicate`
  - `expand-element`
  - `eyedropper`
  - `field-text`
  - `fire-alarm`
  - `fire`
  - `folder-shared`
  - `gift`
  - `globe-strikethrough`
  - `group-selection`
  - `group-ungroup-selection`
  - `guitar`
  - `hardware-defect`
  - `history`
  - `if-else`
  - `image-alt-text`
  - `image-crop`
  - `incognito`
  - `initiative`
  - `jira-add`
  - `jira-upload`
  - `jira`
  - `lasso`
  - `layout-five-columns`
  - `layout-four-columns`
  - `layout-three-columns-sidebars-left`
  - `layout-three-columns-sidebars-right`
  - `lozenge`
  - `milestone-overdue`
  - `modal`
  - `node-parallel-bottom-left`
  - `node-parallel-bottom-right`
  - `node-parallel-top-left`
  - `node-parallel-top-right`
  - `node-single-left`
  - `node-single-right`
  - `notepad`
  - `page-live-doc`
  - `paint-brush`
  - `paint-roller`
  - `panel`
  - `party-popper`
  - `pencil`
  - `person-lock-locked`
  - `playlist`
  - `plus-circle`
  - `power`
  - `qr-code`
  - `question-circle-filled`
  - `queue-pop-in`
  - `queue-pop-out`
  - `repeat`
  - `return`
  - `risk`
  - `roadmaps-plan`
  - `roadmaps-service`
  - `rovo`
  - `save`
  - `screen-record`
  - `section`
  - `service`
  - `shape-diamond`
  - `shape-ellipse`
  - `shape-parallelogram-skew-left`
  - `shape-parallelogram-skew-right`
  - `shape-rectangle-rounded`
  - `shape-rectangle`
  - `shape-triangle-inverted`
  - `shape-triangle`
  - `signature`
  - `sine-wave`
  - `skip-unskip`
  - `sort-options`
  - `spaces`
  - `speedometer-left-down`
  - `speedometer-left`
  - `speedometer-right-up`
  - `speedometer-right`
  - `speedometer-up`
  - `split-parallel`
  - `stamp`
  - `status-workflow-danger`
  - `status-workflow-stopped`
  - `status-workflow-success`
  - `sticker`
  - `stroke-curvature-curved`
  - `stroke-curvature-dynamic`
  - `stroke-curvature-straight`
  - `stroke-properties`
  - `stroke-style-dashed`
  - `stroke-style-dotted`
  - `stroke-style-solid`
  - `studio`
  - `suggested-edit`
  - `sunset`
  - `swap`
  - `switch-case`
  - `sync`
  - `tab`
  - `takeout-container`
  - `talent`
  - `text-audio-transcript`
  - `text-bold-italic-underline`
  - `text-bold-italic`
  - `text-bold-underline`
  - `text-conclusion-add`
  - `text-heading-five`
  - `text-heading-four`
  - `text-heading-one`
  - `text-heading-six`
  - `text-heading-three`
  - `text-heading-two`
  - `text-introduction-add`
  - `text-italic-underline`
  - `text-lengthen`
  - `text-letter-case`
  - `text-paragraph`
  - `ticket`
  - `tidy`
  - `variable`
  - `vehicle-airplane`
  - `vehicle-train`
  - `video-captions-stylized`
  - `video-clip`
  - `video-closed-captions-filled`
  - `video-closed-captions`
  - `video-fast-forward`
  - `video-hd-filled`
  - `video-hd`
  - `video-miniplayer`
  - `video-overlay-tools`
  - `video-play-circle`
  - `video-record`
  - `video-rewind`
  - `video-skip-backward-five`
  - `video-skip-forward-five`
  - `video-theater-mode`
  - `video-watch-later-remove`
  - `video-watch-later-saved`
  - `view-type-board-home`
  - `view-type-card-home`
  - `view-type-table-home`
  - `wallet`
  - `warning-outline`
  - `webhook`
  - `welcome-feed`
  - `workflow-controls`
  - `wrench`

  ### Deprecated:

  **`@atlaskit/icon-lab/core`**

  - `speedometer-left`
  - `speedometer-right`

### Patch Changes

- Updated dependencies

## 7.12.0

### Minor Changes

- [`6464ddef890d4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6464ddef890d4) -
  This release adds icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**

  - `device-health`

## 7.11.0

### Minor Changes

- [`3fbc5931c675b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3fbc5931c675b) -
  This release adds and updates icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `ai-generative-fix`
  - `modal`

  ### Updated:

  **`@atlaskit/icon-lab/core`**
  - `dock-window-bottom-left`
  - `dock-window-bottom-right`

### Patch Changes

- Updated dependencies

## 7.10.0

### Minor Changes

- [`3648fe5f144ed`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3648fe5f144ed) -
  This release adds icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `conversation`

## 7.9.1

### Patch Changes

- Updated dependencies

## 7.9.0

### Minor Changes

- [`93685755a235e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/93685755a235e) -
  This release adds and updates icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `ai-filter`
  - `end-call`
  - `enterprise-certified`
  - `guitar`
  - `hand-wave`
  - `headset`
  - `piano`
  - `rovo-digest`
  - `sine-wave`

  ### Updated:

  **`@atlaskit/icon-lab/core`**
  - `assets-graph`
  - `capability`
  - `diagram-arrowhead-aggregation-up-right`
  - `diagram-arrowhead-association-left`
  - `diagram-arrowhead-association-right`
  - `diagram-arrowhead-association-up-right`
  - `diagram-arrowhead-circle-up-right`
  - `diagram-symbol-decision`
  - `diagram-symbol-manual-input`
  - `diagram-symbol-sort`
  - `hardware-ship`
  - `hardware-transfer`
  - `if-else`
  - `incognito`
  - `link-restricted-access`
  - `milestone-complete`
  - `milestone-incomplete`
  - `milestone-multiple`
  - `milestone-overdue`
  - `randomize`
  - `repeat`
  - `skip-unskip`
  - `spaces`
  - `step-through`
  - `stroke-curvature-straight`
  - `studio`
  - `tab`
  - `video-record`
  - `video-skip-backward-five`
  - `video-skip-forward-five`
  - `video-watch-later-saved`

### Patch Changes

- Updated dependencies

## 7.8.0

### Minor Changes

- [`7b6da1701c25a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7b6da1701c25a) -
  This release adds icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `hardware-insights`
  - `question-circle-filled`

## 7.7.2

### Patch Changes

- [`85a3e1ec4b6ff`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/85a3e1ec4b6ff) -
  Experimental React 19 peer dependency support. This patch widens the peer range; CI coverage is
  partial.

## 7.7.1

### Patch Changes

- [`4612437357f61`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4612437357f61) -
  Remove references to the unused @atlassian/icon-private package. Its value is dropped from the
  icon metadata location union, the ensure-icon-color lint rule no longer matches it, and the
  adoption scanner no longer scans its entrypoint.
- Updated dependencies

## 7.7.0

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

## 7.6.0

### Minor Changes

- [`19f67a13fde54`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/19f67a13fde54) -
  This release adds icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `block-quote`
  - `hardware-assignment`
  - `pull-quote`
  - `step-through`

### Patch Changes

- Updated dependencies

## 7.5.0

### Minor Changes

- [`9f6f84dd3db72`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9f6f84dd3db72) -
  This release adds icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `curve-ease-in`
  - `curve-ease-out`
  - `curve-linear`
  - `hardware-cleanse`

### Patch Changes

- Updated dependencies

## 7.4.1

### Patch Changes

- [`edeb4ec55e98c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/edeb4ec55e98c) -
  Remove `ts-node` dependency. Regenerate icon glypths.
- Updated dependencies

## 7.4.0

### Minor Changes

- [`1502a8099fc80`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1502a8099fc80) -
  This release adds and updates icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `calendar-unavailable`
  - `carousel`
  - `rovo-chat-dashed`
  - `table-of-content`

  ### Updated:

  **`@atlaskit/icon-lab/core`**
  - `text-review`

### Patch Changes

- Updated dependencies

## 7.3.1

### Patch Changes

- Updated dependencies

## 7.3.0

### Minor Changes

- [`220103ecf27a6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/220103ecf27a6) -
  This release updates icons in `@atlaskit/icon` and `@atlaskit/icon-lab`.

  ### Updated:

  **`@atlaskit/icon/core`**
  - `chart-pie`

  **`@atlaskit/icon-lab/core`**
  - `text-rephrase`
  - `text-review`

### Patch Changes

- Updated dependencies

## 7.2.0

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

## 7.1.0

### Minor Changes

- [`47fda51eceac5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/47fda51eceac5) -
  This release adds icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `text-review`

### Patch Changes

- [`ee28cf33718b0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ee28cf33718b0) -
  Add @atlaskit/react-compiler-gating as a runtime dependency to enable React Compiler platform
  gating.
- Updated dependencies

## 7.0.0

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

## 6.14.0

### Minor Changes

- [`1cf6739aac60c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1cf6739aac60c) -
  This release adds icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `loom`

## 6.13.0

### Minor Changes

- [`9c0155c00d835`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9c0155c00d835) -
  This release updates icons in `@atlaskit/icon-lab`.

  ### Updated:

  **`@atlaskit/icon-lab/core`**
  - `playlist-added`
  - `teamwork-graph`

### Patch Changes

- Updated dependencies

## 6.12.0

### Minor Changes

- [`16804116e2d36`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/16804116e2d36) -
  This release adds and updates icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `arrow-up-circle`
  - `cloud-fortified`

  ### Updated:

  **`@atlaskit/icon-lab/core`**
  - `tabs`

### Patch Changes

- Updated dependencies

## 6.11.0

### Minor Changes

- [`14dec73701a1e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/14dec73701a1e) -
  This release adds icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `atlassian`
  - `image-ratio-auto`
  - `image-ratio-narrow`
  - `image-ratio-portrait`
  - `image-ratio-wide`
  - `tabs`

### Patch Changes

- Updated dependencies

## 6.10.0

### Minor Changes

- [`28617d8f348d3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/28617d8f348d3) -
  This release adds icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `atlassian`
  - `image-ratio-auto`
  - `image-ratio-narrow`
  - `image-ratio-portrait`
  - `image-ratio-wide`
  - `tabs`

### Patch Changes

- Updated dependencies

## 6.9.1

### Patch Changes

- Updated dependencies

## 6.9.0

### Minor Changes

- [`3324f4e01c411`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3324f4e01c411) -
  This release adds icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `ai-agent-add`
  - `emoji-sad`

## 6.8.0

### Minor Changes

- [`2839666e3fb27`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2839666e3fb27) -
  This release updates icons in `@atlaskit/icon-lab`.

  ### Updated:

  **`@atlaskit/icon-lab/core`**
  - `hierarchy`
  - `speedometer-up`

### Patch Changes

- Updated dependencies

## 6.7.0

### Minor Changes

- [`0e2b29db61e0a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0e2b29db61e0a) -
  This release adds icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `bed`
  - `bird`
  - `clock-alarm`
  - `fire-alarm`
  - `fire`
  - `folder-add`
  - `keyboard`
  - `lasso`
  - `risk`
  - `speedometer-left-down`
  - `speedometer-left-up`
  - `speedometer-right-down`
  - `speedometer-right-up`

### Patch Changes

- Updated dependencies

## 6.6.0

### Minor Changes

- [`a8a1708dfe5e6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a8a1708dfe5e6) -
  This release adds and updates icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `data-lake`
  - `deployed-service`
  - `file-markdown`
  - `file-text`
  - `hierarchy`
  - `view-split`

  ### Updated:

  **`@atlaskit/icon-lab/core`**
  - `teamwork-graph`

### Patch Changes

- Updated dependencies

## 6.5.0

### Minor Changes

- [`a42fb7e88fcfa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a42fb7e88fcfa) -
  This release adds icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `text-normal`
  - `text-small`

### Patch Changes

- Updated dependencies

## 6.4.0

### Minor Changes

- [`bc0f40e9c0883`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bc0f40e9c0883) -
  This release updates icons in `@atlaskit/icon-lab`.

  ### Updated:

  **`@atlaskit/icon-lab/core`**
  - `video-timeline-clip-split`
  - `video-timeline-editor`

### Patch Changes

- [`02483200273ec`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/02483200273ec) -
  Enrol all Design System UI packages into the React Compiler with platform gating via
  isReactCompilerActivePlatform.
- Updated dependencies

## 6.3.0

### Minor Changes

- [`0df4c28466a02`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0df4c28466a02) -
  This release adds icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `person-assignee`
  - `video-timeline-clip-insert-end`
  - `video-timeline-clip-insert-playhead`
  - `video-timeline-clip-insert-start`

## 6.2.2

### Patch Changes

- [`22bf79dbdcdca`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/22bf79dbdcdca) -
  Internal changes to remove unnecessary token fallbacks and imports from `@atlaskit/theme`
- Updated dependencies

## 6.2.1

### Patch Changes

- Updated dependencies

## 6.2.0

### Minor Changes

- [`0daada0469ab8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0daada0469ab8) -
  Remove `@atlaskit/icon/migration-map` entry point, `IconMigrationMap` and
  `IconMigrationSizeGuidance` types from `@atlaskit/icon`, and `@atlaskit/icon-lab/migration-map`
  entry point. These were only needed to support the legacy glyph icon migration path which has now
  been fully completed. Remove the `no-legacy-icons` ESLint rule from
  `@atlaskit/eslint-plugin-design-system` as `@atlaskit/icon/glyph` and
  `@atlaskit/icon/core/migration` no longer exist.

### Patch Changes

- Updated dependencies

## 6.1.0

### Minor Changes

- [`f27204c42a94f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f27204c42a94f) -
  This release adds icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `ai-generative-remix`
  - `ai-generative-slides`

### Patch Changes

- [`c426ad3d11c7c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c426ad3d11c7c) -
  Fixes to icon build process
- Updated dependencies

## 6.0.0

### Major Changes

- [`f1ef2305b8862`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f1ef2305b8862) -
  Remove legacy icon glyphs and oldName prop support from metadata core.

### Patch Changes

- Updated dependencies

## 5.18.0

### Minor Changes

- [`99726ea06a76c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/99726ea06a76c) -
  This release adds and updates icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `approval-start`
  - `dock-toolbar-bottom`
  - `dock-window-bottom-left`
  - `dock-window-bottom-right`
  - `hardware-audit`
  - `hardware-configuration`
  - `hardware-defect`
  - `hardware-dispose`
  - `hardware-fulfil`
  - `hardware-new`
  - `hardware-procure`
  - `hardware-refresh`
  - `hardware-repair`
  - `hardware-return`
  - `hardware-ship`
  - `hardware-transfer`
  - `person-lock-locked`
  - `person-lock-unlocked`
  - `registry-service`

  ### Updated:

  **`@atlaskit/icon-lab/core`**
  - `person-voiceover`

### Patch Changes

- Updated dependencies

## 5.17.0

### Minor Changes

- [`f3af0f1353dd5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f3af0f1353dd5) -
  Remove legacy icon glyphs and oldName prop support from metadata core.

### Patch Changes

- Updated dependencies

## 5.16.1

### Patch Changes

- Updated dependencies

## 5.16.0

### Minor Changes

- [`ea7a01d023b36`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ea7a01d023b36) -
  This release adds and updates icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `ask`

  ### Updated:

  **`@atlaskit/icon-lab/core`**
  - `editions`

### Patch Changes

- Updated dependencies

## 5.15.1

### Patch Changes

- [`5217ed510493f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5217ed510493f) -
  Remove af:export
- Updated dependencies

## 5.15.0

### Minor Changes

- [`88301765253b1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/88301765253b1) -
  This release adds icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `ai-bot`
  - `ai-compute`
  - `ai-search`
  - `diagram-architecture-map`
  - `diagram-object-boundary`
  - `diagram-object-entity`
  - `flower`
  - `survey`

- [`88301765253b1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/88301765253b1) -
  This release adds icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `ai-bot`
  - `ai-compute`
  - `ai-search`
  - `diagram-architecture-map`
  - `diagram-object-boundary`
  - `diagram-object-entity`
  - `flower`
  - `survey`

## 5.14.1

### Patch Changes

- Updated dependencies

## 5.14.0

### Minor Changes

- [`c1f2bb9e2437d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c1f2bb9e2437d) -
  This release adds icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `journeys`

## 5.13.0

### Minor Changes

- [`792573921f7ec`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/792573921f7ec) -
  This release adds and updates icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `ai-model`
  - `capability`
  - `cart`
  - `cloud`
  - `corner-radius-rounded`
  - `corner-radius-squared`
  - `data-app`
  - `diagram-arrowhead-aggregation-left`
  - `diagram-arrowhead-aggregation-right`
  - `diagram-arrowhead-aggregation-up-right`
  - `diagram-arrowhead-association-left`
  - `diagram-arrowhead-association-right`
  - `diagram-arrowhead-association-up-right`
  - `diagram-arrowhead-circle-left`
  - `diagram-arrowhead-circle-right`
  - `diagram-arrowhead-circle-up-right`
  - `diagram-arrowhead-composition-left`
  - `diagram-arrowhead-composition-right`
  - `diagram-arrowhead-composition-up-right`
  - `diagram-arrowhead-default-flow-left`
  - `diagram-arrowhead-default-flow-right`
  - `diagram-arrowhead-default-flow-up-right`
  - `diagram-arrowhead-inheritance-left`
  - `diagram-arrowhead-inheritance-right`
  - `diagram-arrowhead-inheritance-up-right`
  - `diagram-arrowhead-many-left`
  - `diagram-arrowhead-many-right`
  - `diagram-arrowhead-many-up-right`
  - `diagram-arrowhead-one-left`
  - `diagram-arrowhead-one-or-many-left`
  - `diagram-arrowhead-one-or-many-right`
  - `diagram-arrowhead-one-or-many-up-right`
  - `diagram-arrowhead-one-right`
  - `diagram-arrowhead-one-up-right`
  - `diagram-arrowhead-only-one-left`
  - `diagram-arrowhead-only-one-right`
  - `diagram-arrowhead-only-one-up-right`
  - `diagram-arrowhead-sequence-left`
  - `diagram-arrowhead-sequence-right`
  - `diagram-arrowhead-sequence-up-right`
  - `diagram-arrowhead-zero-or-many-left`
  - `diagram-arrowhead-zero-or-many-right`
  - `diagram-arrowhead-zero-or-many-up-right`
  - `diagram-arrowhead-zero-or-one-left`
  - `diagram-arrowhead-zero-or-one-right`
  - `diagram-arrowhead-zero-or-one-up-right`
  - `diagram-symbol-activation`
  - `diagram-symbol-actor`
  - `diagram-symbol-ad-hoc`
  - `diagram-symbol-arrow-left-filled`
  - `diagram-symbol-arrow-left`
  - `diagram-symbol-arrow-right-filled`
  - `diagram-symbol-arrow-right`
  - `diagram-symbol-assembly`
  - `diagram-symbol-browser`
  - `diagram-symbol-class`
  - `diagram-symbol-cloud`
  - `diagram-symbol-collaboration`
  - `diagram-symbol-complex`
  - `diagram-symbol-component-box`
  - `diagram-symbol-component`
  - `diagram-symbol-compute`
  - `diagram-symbol-container`
  - `diagram-symbol-database-source`
  - `diagram-symbol-end`
  - `diagram-symbol-error-filled`
  - `diagram-symbol-error`
  - `diagram-symbol-event-based-filled`
  - `diagram-symbol-event-based`
  - `diagram-symbol-exclusive-filled`
  - `diagram-symbol-exclusive`
  - `diagram-symbol-file`
  - `diagram-symbol-fork-horizontal`
  - `diagram-symbol-fork-vertical`
  - `diagram-symbol-frame`
  - `diagram-symbol-frontend`
  - `diagram-symbol-history`
  - `diagram-symbol-interface-attributes`
  - `diagram-symbol-manual`
  - `diagram-symbol-node`
  - `diagram-symbol-note`
  - `diagram-symbol-package`
  - `diagram-symbol-parallel-even-based-filled`
  - `diagram-symbol-parallel-even-based`
  - `diagram-symbol-parallel-mi`
  - `diagram-symbol-pin-left-filled`
  - `diagram-symbol-pin-left`
  - `diagram-symbol-pin-right-filled`
  - `diagram-symbol-pin-right`
  - `diagram-symbol-pool-horizontal`
  - `diagram-symbol-pool-vertical`
  - `diagram-symbol-provided-interface`
  - `diagram-symbol-receive-signal`
  - `diagram-symbol-required-interface`
  - `diagram-symbol-send-signal`
  - `diagram-symbol-send`
  - `diagram-symbol-shield`
  - `diagram-symbol-signal-filled`
  - `diagram-symbol-signal`
  - `diagram-symbol-start`
  - `diagram-symbol-swimlanes-horizontal`
  - `diagram-symbol-swimlanes-vertical`
  - `diagram-symbol-switch`
  - `diagram-symbol-template`
  - `diagram-symbol-use-case`
  - `field-select`
  - `video-fast-forward-overlay`
  - `video-fast-forward`
  - `video-rewind`

  ### Updated:

  **`@atlaskit/icon-lab/core`**
  - `diagram-symbol-connector-off-page`
  - `diagram-symbol-input-output`
  - `diagram-symbol-internal-storage`
  - `diagram-symbol-predefined-process`
  - `editions`
  - `folder-shared`
  - `history`
  - `plus-circle`
  - `teamwork-graph`
  - `vehicle-airplane`
  - `video-play-circle`
  - `video-rewind-overlay`
  - `video-timeline-clip-split`

### Patch Changes

- Updated dependencies

## 5.12.2

### Patch Changes

- [`a60a82196851a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a60a82196851a) -
  Internal refactors to remove unused variables. No functional or public changes.
- Updated dependencies

## 5.12.1

### Patch Changes

- [`f0d92beae2f40`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f0d92beae2f40) -
  Removes utility icons entrypoints from the '@atlaskit/icon' package. Migrates related packages to
  update their imports.
- Updated dependencies

## 5.12.0

### Minor Changes

- [`35c97ff8e4633`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/35c97ff8e4633) -
  This release deprecates icons in `@atlaskit/icon-lab`.

  ### Deprecated:

  **`@atlaskit/icon-lab/core`**
  - `roadmaps-plan`
  - `roadmaps-service`

- [`35c97ff8e4633`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/35c97ff8e4633) -
  This release adds icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `pipeline`
  - `plan`
  - `playlist-add`
  - `playlist-added`
  - `playlist-remove`
  - `playlist`
  - `service`
  - `status-workflow-cancelled`
  - `status-workflow-danger`
  - `status-workflow-in-progress`
  - `status-workflow-in-review`
  - `status-workflow-inactive`
  - `status-workflow-incomplete`
  - `status-workflow-paused`
  - `status-workflow-returned`
  - `status-workflow-scheduled`
  - `status-workflow-stopped`
  - `status-workflow-success`
  - `status-workflow-warning`

## 5.11.0

### Minor Changes

- [`9e825008e94fe`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9e825008e94fe) -
  This release adds icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `block-synced`

## 5.10.0

### Minor Changes

- [`ad4aa556627d5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ad4aa556627d5) -
  This release adds icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `arrow-end`
  - `arrow-start`
  - `dash-double`
  - `directory`
  - `skill`
  - `skip-unskip`
  - `skip`

- [`ad4aa556627d5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ad4aa556627d5) -
  This release updates icons in `@atlaskit/icon-lab`.

  ### Updated:

  **`@atlaskit/icon-lab/core`**
  - `assets-data-manager`
  - `assets-graph`

### Patch Changes

- Updated dependencies

## 5.9.0

### Minor Changes

- [`0a012007605a2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0a012007605a2) -
  This release adds and updates icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `assets-object-type`
  - `assets-object`
  - `blast-radius`
  - `chart-bullet`
  - `chart-extrapolate`
  - `chart-funnel`
  - `data-bucket`
  - `data-formula`
  - `data-function`
  - `data-pivot`
  - `data-transpose`
  - `data-unpivot`
  - `data-visualization-heatmap`
  - `data-visualization-metric`
  - `data-zero-fill`
  - `key`
  - `power-cable`
  - `table-row-limit`
  - `template-sync`
  - `text-cursor`
  - `world`

  ### Updated:

  **`@atlaskit/icon-lab/core`**
  - `ai-generative-text`
  - `assets-schema`
  - `template`

### Patch Changes

- Updated dependencies

## 5.8.0

### Minor Changes

- [`d7d90d3926711`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d7d90d3926711) -
  This release adds icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `merge-queue`
  - `missed-call`
  - `text-density-compress`
  - `text-density-expand`
  - `views`

## 5.7.1

### Patch Changes

- [`74c2f420ee49b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/74c2f420ee49b) -
  Internal changes to how border radius is applied.
- Updated dependencies

## 5.7.0

### Minor Changes

- [`b3e26b962b5c7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b3e26b962b5c7) -
  Icon's `size` prop now also accepts a function, to determine icon size by the name of the icon.

### Patch Changes

- Updated dependencies

## 5.6.1

### Patch Changes

- Updated dependencies

## 5.6.0

### Minor Changes

- [#200547](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/200547)
  [`360e37c87dfdd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/360e37c87dfdd) -
  This release adds icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `arrow-curved-down-left`
  - `arrow-curved-down-right`
  - `arrow-curved-left-down`
  - `arrow-curved-left-up`
  - `arrow-curved-right-down`
  - `arrow-curved-right-up`
  - `arrow-curved-up-left`
  - `arrow-curved-up-right`
  - `group`

## 5.5.0

### Minor Changes

- [`1fa0bae860bbc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1fa0bae860bbc) -
  This release updates icons in `@atlaskit/icon-lab`.

  ### Updated:

  **`@atlaskit/icon-lab/core`**
  - `reply-left`
  - `reply-right`

### Patch Changes

- Updated dependencies

## 5.4.0

### Minor Changes

- [#197573](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/197573)
  [`9abe8b207a748`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9abe8b207a748) -
  This release updates icons in `@atlaskit/icon-lab`.

  ### Updated:

  **`@atlaskit/icon-lab/core`**
  - `atom`
  - `diagram-symbol-display`
  - `diagram-symbol-manual-operation`
  - `diagram-symbol-preparation`
  - `teamwork-graph`
  - `telescope`

- [#197573](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/197573)
  [`9abe8b207a748`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9abe8b207a748) -
  This release adds icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `rovo`
  - `rss-feed`

### Patch Changes

- Updated dependencies

## 5.3.1

### Patch Changes

- [#196046](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/196046)
  [`ae7d1b0c33757`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ae7d1b0c33757) -
  Removed core and utility keywords from the icon metadata
- Updated dependencies

## 5.3.0

### Minor Changes

- [#194121](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/194121)
  [`7ae4095151c9a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7ae4095151c9a) -
  This release adds icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `chart-area`
  - `chart-bar-line`
  - `chart-box-plot`
  - `chart-scatter-plot`
  - `signpost`
  - `terminal`

### Patch Changes

- Updated dependencies

## 5.2.0

### Minor Changes

- [#187880](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/187880)
  [`4683d36b12b0e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4683d36b12b0e) -
  This release adds icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `boolean`

## 5.1.0

### Minor Changes

- [#176867](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/176867)
  [`b1b1f4e8ece98`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b1b1f4e8ece98) -
  This release adds icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `ai-generative-audio-briefing`
  - `teamwork-graph`

### Patch Changes

- Updated dependencies

## 5.0.1

### Patch Changes

- [#175398](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/175398)
  [`28c7d87f8d2e0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/28c7d87f8d2e0) -
  Updated dev dependencies.

## 5.0.0

### Major Changes

- [#171534](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/171534)
  [`7a6465c5735e5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7a6465c5735e5) -
  This release removes icons in `@atlaskit/icon-lab`.

  ### Removed:

  **`@atlaskit/icon-lab/core`**
  - `hand-clenched`
  - `hand`
  - `recur`
  - `shape-comment-left`
  - `shape-comment-right`
  - `shape-database`
  - `shape-delay`
  - `shape-display`
  - `shape-document-symbol`
  - `shape-hard-disk`
  - `shape-internal-storage`
  - `shape-manual-input`
  - `shape-manual-operation-symbol`
  - `shape-mindmap`
  - `shape-multiple-documents`
  - `shape-off-page`
  - `shape-predefined-process`
  - `shape-preparation-symbol`
  - `shape-start-end`
  - `shape-stored-data`
  - `shape-summing-junction-cross`
  - `shape-summing-junction-plus`
  - `space`
  - `speedometer`

### Patch Changes

- Updated dependencies

## 4.19.0

### Minor Changes

- [#169883](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/169883)
  [`e287517926b5e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e287517926b5e) -
  This release updates and deprecates icons in `@atlaskit/icon-lab`.

  ### Updated:

  **`@atlaskit/icon-lab/core`**
  - `incognito`
  - `milestone-complete`
  - `shape-triangle-inverted`
  - `space`

  ### Deprecated:

  **`@atlaskit/icon-lab/core`**
  - `hand`

## 4.18.0

### Minor Changes

- [#166301](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/166301)
  [`b6532ecf439a8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b6532ecf439a8) -
  This release adds and deprecates icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `diagram-symbol-action`
  - `diagram-symbol-alternate-process`
  - `diagram-symbol-collate`
  - `diagram-symbol-comment-left`
  - `diagram-symbol-comment-right`
  - `diagram-symbol-connector-off-page`
  - `diagram-symbol-connector-on-page`
  - `diagram-symbol-database`
  - `diagram-symbol-decision`
  - `diagram-symbol-delay`
  - `diagram-symbol-display`
  - `diagram-symbol-document`
  - `diagram-symbol-documents`
  - `diagram-symbol-hard-disk`
  - `diagram-symbol-input-output`
  - `diagram-symbol-internal-storage`
  - `diagram-symbol-loop-limit`
  - `diagram-symbol-manual-input`
  - `diagram-symbol-manual-operation`
  - `diagram-symbol-merge`
  - `diagram-symbol-mind-map`
  - `diagram-symbol-or`
  - `diagram-symbol-predefined-process`
  - `diagram-symbol-preparation`
  - `diagram-symbol-sort`
  - `diagram-symbol-stored-data`
  - `diagram-symbol-summing-junction`
  - `diagram-symbol-terminator`
  - `hand-closed`
  - `hand-open`
  - `hand-raised`
  - `randomize`
  - `text-adjust-length`

  ### Deprecated:

  **`@atlaskit/icon-lab/core`**
  - `hand-clenched`
  - `shape-comment-left`
  - `shape-comment-right`
  - `shape-database`
  - `shape-delay`
  - `shape-display`
  - `shape-document-symbol`
  - `shape-hard-disk`
  - `shape-internal-storage`
  - `shape-manual-input`
  - `shape-manual-operation-symbol`
  - `shape-mindmap`
  - `shape-multiple-documents`
  - `shape-off-page`
  - `shape-predefined-process`
  - `shape-preparation-symbol`
  - `shape-start-end`
  - `shape-stored-data`
  - `shape-summing-junction-cross`
  - `shape-summing-junction-plus`

## 4.17.0

### Minor Changes

- [#161328](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/161328)
  [`76f53eb3bc586`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/76f53eb3bc586) -
  This release deprecates icons in `@atlaskit/icon-lab`.

  ### Deprecated:

  **`@atlaskit/icon-lab/core`**
  - `space`

### Patch Changes

- Updated dependencies

## 4.16.0

### Minor Changes

- [#160927](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/160927)
  [`70494296070b5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/70494296070b5) -
  This release adds icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `compare`
  - `generative-date`
  - `generative-indicator`
  - `image-strikethrough`
  - `milestone-complete`
  - `milestone-incomplete`
  - `milestone-multiple`
  - `milestone-overdue`

### Patch Changes

- Updated dependencies

## 4.15.0

### Minor Changes

- [#160457](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/160457)
  [`9b2c186eb964f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9b2c186eb964f) -
  This release updates icons in `@atlaskit/icon-lab`.

  ### Updated:

  **`@atlaskit/icon-lab/core`**
  - `initiative`
  - `space`
  - `speedometer-up`
  - `work-item-add`

### Patch Changes

- Updated dependencies

## 4.14.0

### Minor Changes

- [#158911](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/158911)
  [`1f9bc8b04ac0a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1f9bc8b04ac0a) -
  This release adds icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `spaces`

## 4.13.0

### Minor Changes

- [#149822](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/149822)
  [`f9ab0e846ae21`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f9ab0e846ae21) -
  Updated to support `size` prop for new icons from `@atlaskit/icon`.

### Patch Changes

- Updated dependencies

## 4.12.1

### Patch Changes

- Updated dependencies

## 4.12.0

### Minor Changes

- [#151550](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/151550)
  [`8aaa23d8f2d84`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8aaa23d8f2d84) -
  This release adds icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `hand-clenched`
  - `shape-comment-left`
  - `shape-comment-right`
  - `shape-database`
  - `shape-delay`
  - `shape-display`
  - `shape-document-symbol`
  - `shape-hard-disk`
  - `shape-internal-storage`
  - `shape-manual-input`
  - `shape-manual-operation-symbol`
  - `shape-mindmap`
  - `shape-multiple-documents`
  - `shape-off-page`
  - `shape-predefined-process`
  - `shape-preparation-symbol`
  - `shape-start-end`
  - `shape-stored-data`
  - `shape-summing-junction-cross`
  - `shape-summing-junction-plus`

- [#148166](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/148166)
  [`06a7435a03c28`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/06a7435a03c28) -
  This release updates icons in `@atlaskit/icon-lab`.

  ### Updated:

  **`@atlaskit/icon-lab/core`**
  - `book-open`
  - `cloud-saved`
  - `speedometer-up`

### Patch Changes

- Updated dependencies

## 4.11.0

### Minor Changes

- [#150689](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/150689)
  [`35118f49ae5c3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/35118f49ae5c3) -
  This release adds icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `hourglass`
  - `text-subscript`
  - `text-superscript`

### Patch Changes

- Updated dependencies

## 4.10.0

### Minor Changes

- [#148003](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/148003)
  [`5e3708b3c4c7f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5e3708b3c4c7f) -
  This release adds icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `ai-generative-cleanup`
  - `atom`
  - `bluetooth`
  - `compass-hinged`
  - `draw`
  - `eyedropper`
  - `kanban`
  - `save`
  - `text-letter-case`

## 4.9.0

### Minor Changes

- [#141669](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/141669)
  [`9834d79a5cece`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9834d79a5cece) -
  This release adds icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `layout-three-columns-sidebars-left`
  - `layout-three-columns-sidebars-right`
  - `studio`
  - `telescope`

### Patch Changes

- Updated dependencies

## 4.8.0

### Minor Changes

- [#138291](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/138291)
  [`12b2a21a4da5a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/12b2a21a4da5a) -
  This release updates and deprecates icons in `@atlaskit/icon-lab`.

  ### Updated:

  **`@atlaskit/icon-lab/core`**
  - `cloud-offline`
  - `colour-none`
  - `cursor-strikethrough`
  - `incognito`
  - `page-live-doc`
  - `text-bold-italic-strikethrough`
  - `text-bold-italic-underline-strikethrough`
  - `text-bold-strikethrough`
  - `text-bold-underline-strikethrough`
  - `text-italic-strikethrough`
  - `text-italic-underline-strikethrough`
  - `text-paragraph`
  - `text-underline-strikethrough`

  ### Deprecated:

  **`@atlaskit/icon-lab/core`**
  - `recur`
  - `speedometer`

### Patch Changes

- Updated dependencies

## 4.7.0

### Minor Changes

- [#140189](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/140189)
  [`35293f19b2022`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/35293f19b2022) -
  This release updates icons in `@atlaskit/icon-lab`.

  ### Updated:

  **`@atlaskit/icon-lab/core`**
  - `page-live-doc`

## 4.6.0

### Minor Changes

- [#135884](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/135884)
  [`1d090b89cdb44`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1d090b89cdb44) -
  This release adds icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon/core`**
  - `ai-generative-chapters`
  - `ai-generative-remove`
  - `ai-generative-remove-silence`
  - `ai-generative-text`
  - `ai-generative-text-title`
  - `audio-waveform`
  - `blur`
  - `browser-extension`
  - `folder-shared`
  - `globe-strikethrough`
  - `history`
  - `link-restricted-access`
  - `microphone-strikethrough`
  - `pencil`
  - `person-voiceover`
  - `plus-circle`
  - `power`
  - `repeat`
  - `reply-left`
  - `reply-right`
  - `return`
  - `screen-record`
  - `space`
  - `speedometer-left`
  - `speedometer-right`
  - `speedometer-up`
  - `tab`
  - `text-audio-transcript`
  - `text-heading-five`
  - `text-heading-four`
  - `text-heading-one`
  - `text-heading-six`
  - `text-heading-three`
  - `text-heading-two`
  - `variable`
  - `video-captions-stylized`
  - `video-clip`
  - `video-closed-captions`
  - `video-closed-captions-filled`
  - `video-miniplayer`
  - `video-overlay-tools`
  - `video-play-circle`
  - `video-record`
  - `video-rewind-overlay`
  - `video-skip-backward-five`
  - `video-skip-forward-five`
  - `video-strikethrough`
  - `video-theater-mode`
  - `video-timeline-clip-split`
  - `video-timeline-editor`
  - `video-watch-later-remove`
  - `video-watch-later-saved`

### Patch Changes

- Updated dependencies

## 4.5.1

### Patch Changes

- [#130237](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/130237)
  [`2648b1745d092`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2648b1745d092) -
  Added status information in icon metadata
- Updated dependencies

## 4.5.0

### Minor Changes

- [#132394](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/132394)
  [`8c4b7d72f9c69`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8c4b7d72f9c69) -
  This release updates icons in `@atlaskit/icon-lab`.

  ### Updated:

  **`@atlaskit/icon-lab/core`**
  - `calculate`
  - `colour-none`
  - `sort-options`
  - `view-type-board-home`
  - `view-type-card-home`
  - `view-type-table-home`

### Patch Changes

- Updated dependencies

## 4.4.0

### Minor Changes

- [#131966](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/131966)
  [`bb527c6817e2b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bb527c6817e2b) -
  This release adds icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `arrows-diagonal-up-right-down-left`
  - `assets-graph`
  - `image-alt-text`
  - `image-crop`
  - `layout-five-columns`
  - `layout-four-columns`
  - `notepad`
  - `panel`
  - `recur`
  - `suggested-edit`
  - `talent`
  - `text-conclusion-add`
  - `text-introduction-add`
  - `text-lengthen`
  - `text-paragraph`
  - `text-rephrase`
  - `video-hd-filled`
  - `video-hd`
  - `warning-outline`
  - `work-item-add`

### Patch Changes

- Updated dependencies

## 4.3.0

### Minor Changes

- [#129602](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/129602)
  [`eab9a7d9a3b61`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/eab9a7d9a3b61) -
  This release adds and updates icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `colour-none`
  - `distribute-spacing-horizontal`
  - `distribute-spacing-vertical`
  - `jira-add`
  - `jira-upload`
  - `node-parallel-bottom-left`
  - `node-parallel-bottom-right`
  - `node-parallel-top-left`
  - `node-parallel-top-right`
  - `node-single-left`
  - `node-single-right`
  - `text-bold-italic-strikethrough`
  - `text-bold-italic-underline-strikethrough`
  - `text-bold-italic-underline`
  - `text-bold-italic`
  - `text-bold-strikethrough`
  - `text-bold-underline-strikethrough`
  - `text-bold-underline`
  - `text-italic-strikethrough`
  - `text-italic-underline-strikethrough`
  - `text-italic-underline`
  - `text-underline-strikethrough`

  ### Updated:

  **`@atlaskit/icon-lab/core`**
  - `tidy`

## 4.2.1

### Patch Changes

- [#129972](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/129972)
  [`b2d69a39e6687`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b2d69a39e6687) -
  Update `@compiled/react` dependency for improved type checking support.
- Updated dependencies

## 4.2.0

### Minor Changes

- [#128651](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/128651)
  [`c4f1582cdbfc4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c4f1582cdbfc4) -
  This release adds and updates icons in `@atlaskit/icon-lab`

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `dock-toolbar-top`

## 4.1.0

### Minor Changes

- [#123914](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/123914)
  [`5c63d1779fdbf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5c63d1779fdbf) -
  [ux] This release adds icons in `@atlaskit/icon-lab`.

  **`@atlaskit/icon-lab/core`**
  - `calculate`
  - `sort-options`

- [#123914](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/123914)
  [`742b8b3cf643e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/742b8b3cf643e) -
  This release adds icons in `@atlaskit/icon-lab`.

  **`@atlaskit/icon-lab/core`**
  - `view-type-board-home`
  - `view-type-card-home`
  - `view-type-table-home`

## 4.0.0

### Major Changes

- [#124742](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/124742)
  [`ca9cea0dadcce`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ca9cea0dadcce) -
  Icons have been updated to use paths instead of strokes. This results in some very minor
  anti-aliasing differences, imperceptable to the eye, yet may cuase VR tests to break.

### Patch Changes

- Updated dependencies

## 3.5.0

### Minor Changes

- [#123889](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/123889)
  [`ecce5b811acb9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ecce5b811acb9) -
  This release adds icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `beach-umbrella`
  - `gift`
  - `party-popper`
  - `vehicle-airplane`

## 3.4.1

### Patch Changes

- [#123148](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/123148)
  [`cc1e03ba8571e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cc1e03ba8571e) -
  Removes 'Experimental' tag from the description of icons.
- Updated dependencies

## 3.4.0

### Minor Changes

- [#119848](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/119848)
  [`7663324edf87e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7663324edf87e) -
  This release adds icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `queue-pop-in`
  - `queue-pop-out`

## 3.3.0

### Minor Changes

- [#120135](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/120135)
  [`be3eb3ea91920`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/be3eb3ea91920) -
  This release adds icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `continue-when`
  - `split-parallel`
  - `switch-case`
  - `workflow-controls`

## 3.2.0

### Minor Changes

- [#118803](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/118803)
  [`57557d8b393d1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/57557d8b393d1) -
  This release adds two new icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `if-else`
  - `webhook`

## 3.1.0

### Minor Changes

- [#117980](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/117980)
  [`445574ca2bf8c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/445574ca2bf8c) -
  This release adds and updates icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `divider-element`
  - `expand-element`

  ### Updated:

  **`@atlaskit/icon/core`**
  - `cloud-offline`
  - `cloud-saved`
  - `cursor-strikethrough`
  - `database-storage-cache`

### Patch Changes

- Updated dependencies

## 3.0.0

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

## 2.8.0

### Minor Changes

- [#114599](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/114599)
  [`bea386785f6f4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/bea386785f6f4) -
  This release updates icons in `@atlaskit/icon-lab`. Minor metadata changes and includes small
  internal updates to masked icons.

  ### Updated:

  **`@atlaskit/icon-lab/core`**
  - `cloud-offline`
  - `cloud-saved`
  - `cursor-strikethrough`
  - `database-storage-cache`

### Patch Changes

- Updated dependencies

## 2.7.0

### Minor Changes

- [#116138](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/116138)
  [`b50c5d5d65ae2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b50c5d5d65ae2) -
  Bump to the latest version of @compiled/react

### Patch Changes

- Updated dependencies

## 2.6.1

### Patch Changes

- [#113917](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/113917)
  [`70dbe7ccc0f8e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/70dbe7ccc0f8e) -
  Rebuilt assets with original mask IDs in tact in order to prevent clashes.

## 2.6.0

### Minor Changes

- [#113397](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/113397)
  [`bca2efd4b2902`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/bca2efd4b2902) -
  This release adds a `svgs/core` entry point to allow use of the svgs for the new icons.

### Patch Changes

- Updated dependencies

## 2.5.0

### Minor Changes

- [#111393](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/111393)
  [`cbcdf9cbfacf7`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/cbcdf9cbfacf7) -
  This release adds and updates icons in `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `align-content-bottom`
  - `align-content-center-horizontal`
  - `align-content-center-vertical`
  - `align-content-left`
  - `align-content-right`
  - `align-content-top`
  - `align-position-bottom`
  - `align-position-center-vertical`
  - `align-position-top`
  - `cursor-strikethrough`
  - `cursor`
  - `drop-shadow`
  - `group-selection`
  - `group-ungroup-selection`
  - `hand`
  - `incognito`
  - `jira`
  - `section`
  - `shape-diamond`
  - `shape-ellipse`
  - `shape-parallelogram-skew-left`
  - `shape-parallelogram-skew-right`
  - `shape-rectangle-rounded`
  - `shape-rectangle`
  - `shape-triangle-inverted`
  - `shape-triangle`
  - `signature`
  - `stamp`
  - `sticker`
  - `stroke-curvature-curved`
  - `stroke-curvature-dynamic`
  - `stroke-curvature-straight`
  - `stroke-properties`
  - `stroke-style-dashed`
  - `stroke-style-dotted`
  - `stroke-style-solid`
  - `swap`
  - `template`
  - `tidy`

  ### Updated:

  **`@atlaskit/icon-lab/core`**
  - `cloud-offline`
  - `cloud-saved`
  - `database-storage-cache`

### Patch Changes

- Updated dependencies

## 2.4.0

### Minor Changes

- [#108250](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/108250)
  [`4e8deb5b0b126`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4e8deb5b0b126) -
  [ux] This adds and modifies icons in `@atlaskit/icons` and `@atlaskit/icon-lab`

  ### Updated:

  **`@atlaskit/icon-lab/core`**
  - `page-live-doc`: Updated usage guidance

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `cloud-offline`
  - `cloud-saved`
  - `database-storage-cache`
  - `database-storage`
  - `sunset`
  - `sync`
  - `welcome-feed`

### Patch Changes

- Updated dependencies

## 2.3.1

### Patch Changes

- [#108665](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/108665)
  [`7fd6c6ed799fa`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7fd6c6ed799fa) -
  Update dev dependencies.

## 2.3.0

### Minor Changes

- [#109060](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/109060)
  [`4660ec858a305`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4660ec858a305) -
  Update `React` from v16 to v18

### Patch Changes

- Updated dependencies

## 2.2.0

### Minor Changes

- [#106661](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/106661)
  [`ae05cafecb0fa`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ae05cafecb0fa) -
  [ux] This release adds icons in `@atlaskit/icon-lab`.

  **`@atlaskit/icon-lab/core`**
  - `page-live-doc`

## 2.1.1

### Patch Changes

- [#103999](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/103999)
  [`9f62ecec4d422`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9f62ecec4d422) -
  Update dependencies.

## 2.1.0

### Minor Changes

- [#100878](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/100878)
  [`46c4545aa5d77`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/46c4545aa5d77) -
  This release updates icons in `@atlaskit/icon-lab`.

  **`@atlaskit/icon-lab/core`**
  - 'initiative'
  - 'qr-code'

### Patch Changes

- Updated dependencies

## 2.0.0

### Major Changes

- [#171994](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/171994)
  [`be58e4bb2e387`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/be58e4bb2e387) -
  This release renames the UNSAFE migration map entrypoint. Also includes re-building the icons due
  to UNSAFE types and entrypoints being renamed in the `@atlaskit/icon` package.

  ### Renamed entrypoints:
  - `@atlaskit/icon-lab/UNSAFE_migration-map` → `@atlaskit/icon-lab/migration-map`

### Patch Changes

- Updated dependencies

## 1.2.0

### Minor Changes

- [#168599](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/168599)
  [`48b86e5124c23`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/48b86e5124c23) -
  This release adds a supplementary set of icons to `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `assets-data-manager`
  - `assets-schema`
  - `initiative`
  - `qr-code`

  ### Updated:

  **`@atlaskit/icon-lab/core`**
  - `vulnerability`

### Patch Changes

- Updated dependencies

## 1.1.0

### Minor Changes

- [#162725](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/162725)
  [`b2449424247a3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b2449424247a3) -
  New deprecation endpoint to identify icons that have been deprecated. Used with the
  `no-deprecated-imports` lint rule to assist with displaying errors and auto-fixing those icons
  with a defined replacement.

### Patch Changes

- Updated dependencies

## 1.0.2

### Patch Changes

- [#166026](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/166026)
  [`962b5e77810fb`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/962b5e77810fb) -
  Adds side-effect config to support Compiled css extraction in third-party apps

## 1.0.1

### Patch Changes

- [#149469](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/149469)
  [`c75edf6df890b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c75edf6df890b) -
  Re-generated icons to explicitly set either `NewCoreIconProps` or `NewUtilityIconProps`.
- Updated dependencies

## 1.0.0

### Major Changes

- [#147410](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/147410)
  [`7300bd8281c70`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7300bd8281c70) -
  This release adds a supplementary set of icons to `@atlaskit/icon-lab` and removes a few icons.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `book-open`
  - `lozenge`
  - `vulnerability`

  ### Renamed:
  - `status → lozenge`

  ### Removed entrypoints:

  **`@atlaskit/icon-lab/core`**
  - `highlight`

### Patch Changes

- [#147477](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/147477)
  [`2d3fe080da9cf`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2d3fe080da9cf) -
  Re-generated icon-lab icons after dependencies were updated
- Updated dependencies

## 0.2.0

### Minor Changes

- [#140548](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/140548)
  [`c66b92f724af1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c66b92f724af1) - ###
  Summary:
  - Fixes issue where icons with arrows sometimes rendered incorrectly.
  - Adds `status` icon.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `status`

  ### Updated:

  **`@atlaskit/icon-lab/core`**
  - `highlight`: now feature smaller icon with room for a color indicator underneath.
  - Icons containing arrows have corrected paths

### Patch Changes

- Updated dependencies

## 0.1.0

### Minor Changes

- [#137821](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/137821)
  [`bcca6c1789a37`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/bcca6c1789a37) - ###
  Summary

  This release renames `@atlassian/icon-lab` to `@atlaskit/icon-lab` and adds a supplementary set of
  icons to `@atlaskit/icon-lab`.

  ### Added:

  **`@atlaskit/icon-lab/core`**
  - `coins`
  - `cross-octagon`
  - `editions`
  - `field-text`
  - `highlight`
  - `paint-brush`
  - `paint-roller`
  - `speedometer`
  - `takeout-container`
  - `ticket`
  - `vehicle-train`
  - `wallet`
  - `wrench`

  ### Renamed:

  **`@atlaskit/icon-lab/core`**
  - `roadmaps-code → roadmaps-plan`

  ### Removed entrypoints:

  **`@atlaskit/icon-lab/core`**
  - `flag-filled`
  - `headphones`
  - `library`
  - `pulse`
