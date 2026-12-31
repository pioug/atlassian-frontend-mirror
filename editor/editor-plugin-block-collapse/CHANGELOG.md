# @atlaskit/editor-plugin-block-collapse

## 28.0.0

### Patch Changes

- Updated dependencies

## 27.0.0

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

- [`6eb19f753b0d3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6eb19f753b0d3) -
  Enable noUncheckedIndexedAccess in 15 Editor workspaces.
- Updated dependencies

## 25.0.0

### Patch Changes

- Updated dependencies

## 24.0.1

### Patch Changes

- [`304ac7b4e41ea`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/304ac7b4e41ea) -
  Clean up the `platform_editor_empty_section_toggle` experiment. Empty heading sections are now
  always collapsible in the Editor and Renderer, and the collapse toggle always uses the animated
  chevron.
- Updated dependencies

## 24.0.0

### Patch Changes

- Updated dependencies

## 23.0.0

### Patch Changes

- Updated dependencies

## 22.0.0

### Patch Changes

- Updated dependencies

## 21.0.0

### Patch Changes

- Updated dependencies

## 20.2.0

### Minor Changes

- [`415b112e56345`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/415b112e56345) -
  [ux] Match the collapsible heading toggle chevron easing to the Expand toggle (behind
  `platform_editor_empty_section_toggle`).

### Patch Changes

- Updated dependencies

## 20.1.0

### Minor Changes

- [`b29f76ddc3f5c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b29f76ddc3f5c) -
  Fire a `heading toggled` track event when users collapse or expand a heading section in the editor
  (collapse button, or Enter on a collapsed heading). Behind the
  `platform_editor_collapsible_headings_analytics` experiment. The editor and renderer events now
  include `mode` and `platform` attributes, matching expand toggle analytics.

### Patch Changes

- Updated dependencies

## 20.0.1

### Patch Changes

- [`234a684400948`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/234a684400948) -
  Restore editor focus after pointer clicks on collapsible heading toggles and preserve toggle focus
  on keyboard activation, behind platform_editor_heading_toggle_focus. Block controls keep one
  stable wrapper per control and pass its persistence through the shared renderer's componentProps,
  so focused controls are not remounted.
- Updated dependencies

## 20.0.0

### Patch Changes

- Updated dependencies

## 19.0.0

### Patch Changes

- Updated dependencies

## 18.0.0

### Patch Changes

- Updated dependencies

## 17.0.0

### Patch Changes

- Updated dependencies

## 16.1.2

### Patch Changes

- [`95058aa9ec848`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/95058aa9ec848) -
  Keep nested heading collapse toggles synchronized with their current document positions after
  Enter expands a parent heading, under platform_editor_collapsible_headings.

## 16.1.1

### Patch Changes

- [`c4fae75f85b97`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c4fae75f85b97) -
  Expand a collapsed heading when Enter is pressed at its end so the new paragraph is visible. Uses
  the existing platform_editor_collapsible_headings experiment.
- Updated dependencies

## 16.1.0

### Minor Changes

- [`fdf171f4096cb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fdf171f4096cb) -
  EDITOR-10055: Enable empty-section chevrons to toggle and animate consistently in Editor and
  Renderer behind platform_editor_empty_section_toggle.

### Patch Changes

- Updated dependencies

## 16.0.2

### Patch Changes

- [`7efec208f3bb4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7efec208f3bb4) -
  Remove unused runtime dependencies
- Updated dependencies

## 16.0.1

### Patch Changes

- Updated dependencies

## 16.0.0

### Patch Changes

- Updated dependencies

## 15.0.0

### Patch Changes

- Updated dependencies

## 14.0.0

### Patch Changes

- Updated dependencies

## 13.0.0

### Patch Changes

- Updated dependencies

## 12.0.0

### Patch Changes

- Updated dependencies

## 11.0.0

### Patch Changes

- Updated dependencies

## 10.0.0

### Patch Changes

- Updated dependencies

## 9.0.0

### Patch Changes

- Updated dependencies

## 8.0.0

### Patch Changes

- Updated dependencies

## 7.0.0

### Patch Changes

- Updated dependencies

## 6.0.0

### Patch Changes

- Updated dependencies

## 5.0.1

### Patch Changes

- [`fc26bfc51dd5c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fc26bfc51dd5c) -
  Add sparse block-control surface anchors, intersection-driven candidates, and explicit visibility
  invalidation for registry-backed block controls. Expose registration change subscriptions from the
  UI control registry model, and refresh cached visibility from suggestion and collapse transaction
  metadata. Under `platform_editor_block_control_migration`, use native node-anchor identity across
  Editor and Block Controls, and route expand keyboard focus through the shared Block Controls
  command. Preserve Show Diff visibility checks in both migration cohorts so block controls stay
  hidden while a diff is displayed. Keep the block menu closed when a migrated layout-column handle
  opens the layout menu, and close the layout menu when the selection moves away from its selected
  columns.
- Updated dependencies

## 5.0.0

### Patch Changes

- Updated dependencies

## 4.0.0

### Patch Changes

- Updated dependencies

## 3.1.1

### Patch Changes

- [`031f2b4eddd7b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/031f2b4eddd7b) -
  Fix code blocks remaining visible in collapsed heading sections under
  platform_editor_collapsible_headings by overriding CodeMirror display priority. Simplify collapse
  reconciliation by deriving section content from document positions instead of maintaining mutable
  content flags, and separate decoration creation from section traversal.

  Preserve collapsed heading state when unchanged content is rebuilt with a fresh schema instance
  under platform_renderer_collapsible_headings.

- Updated dependencies

## 3.1.0

### Minor Changes

- [`00fc2f11bb42e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/00fc2f11bb42e) -
  [ux] Support dragging and changing the format of complete collapsed heading sections under
  `platform_editor_collapsible_headings`.

### Patch Changes

- [`834dc6bee730b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/834dc6bee730b) -
  [ux] Keep collapsed heading controls visible under `platform_editor_collapsible_headings` when
  another editor node is active.
- Updated dependencies

## 3.0.0

### Patch Changes

- Updated dependencies

## 2.2.0

### Minor Changes

- [`5d007e10ca06f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5d007e10ca06f) -
  Add collapsible heading behavior, tooltip messaging, and controls behind the
  `platform_editor_collapsible_headings` experiment.

### Patch Changes

- Updated dependencies

## 2.1.0

### Minor Changes

- [`0841b102bfe4a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0841b102bfe4a) -
  Add a PM-state-backed multi-location left block-controls surface and register the display-only
  heading collapse button behind `platform_editor_block_control_migration` and
  `platform_editor_collapsible_headings`.

### Patch Changes

- Updated dependencies

## 2.0.0

### Patch Changes

- Updated dependencies

## 1.0.0

### Patch Changes

- Updated dependencies

## 0.2.0

### Minor Changes

- [`f733dfcc089c7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f733dfcc089c7) -
  Enable React 19 compatibility for additional Editor packages.

### Patch Changes

- Updated dependencies

## 0.1.0

### Minor Changes

- [`e8deaf0aa0506`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e8deaf0aa0506) -
  Add the block collapse editor plugin package scaffold.
