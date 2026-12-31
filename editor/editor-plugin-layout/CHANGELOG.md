# @atlaskit/editor-plugin-layout

## 43.0.0

### Patch Changes

- Updated dependencies

## 42.0.2

### Patch Changes

- Updated dependencies

## 42.0.1

### Patch Changes

- Updated dependencies

## 42.0.0

### Patch Changes

- Updated dependencies

## 41.0.1

### Patch Changes

- [`7feb0500c84d1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7feb0500c84d1) -
  Resizing a layout column no longer reloads the embeds inside it. The column node view now applies
  the new width to its existing element instead of being rebuilt, so the column's content is not
  detached from the document. Behind the platform_editor_layout_column_update_in_place experiment.
- Updated dependencies

## 41.0.0

### Patch Changes

- Updated dependencies

## 40.1.0

### Minor Changes

- [`12e46590a4ce6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/12e46590a4ce6) -
  FFCLEANUP-175086: Remove the `single_column_layouts` experiment
  (`platform_editor_single_column_layout`) and add an `allowSingleColumnLayout` option to the layout
  plugin. It is off when not set, and only takes effect when advanced layouts are on. The Confluence
  presets turn it on, so Confluence keeps single column layouts, the resizer label, the breakout
  guidelines and the table full-width label. Other products stay as they are until they set the
  option.

  Migration: consumers that read `editorExperiment('single_column_layouts')` or use
  `eeTest('single_column_layouts', …)` should pass `allowSingleColumnLayout: true` to the layout
  plugin instead, and read `isSingleColumnLayoutEnabled(state)` from
  `@atlaskit/editor-common/advanced-layouts/is-single-column-layout-enabled`.
  `isSingleColumnLayoutAllowed(allowAdvancedLayouts)` now also takes the option as a second
  argument, `isSingleColumnLayoutAllowed(allowAdvancedLayouts, allowSingleColumnLayout = false)`, so
  calls that pass only `allowAdvancedLayouts` now return `false`.

### Patch Changes

- Updated dependencies

## 40.0.2

### Patch Changes

- Updated dependencies

## 40.0.1

### Patch Changes

- [`4574ee7e88483`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4574ee7e88483) -
  Enable noUncheckedIndexedAccess in 72 Editor workspaces.
- Updated dependencies

## 40.0.0

### Patch Changes

- Updated dependencies

## 39.1.5

### Patch Changes

- Updated dependencies

## 39.1.4

### Patch Changes

- [`30f79bd669477`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/30f79bd669477) -
  Single column layout behaviour now also requires advanced layouts, so editors that opt out of
  advanced layouts keep the standard behaviour whatever the `single_column_layouts` experiment
  returns for the product. No change when `platform_editor_advanced_layouts_opt_in` is off.
- Updated dependencies

## 39.1.3

### Patch Changes

- [`b0970cb34e5e8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b0970cb34e5e8) -
  Updated dropdown menus to use the ADS dropdown menu behind `platform-dst-new-menu`. Use the danger
  appearance for "Delete" items in the Code block, Layout, Native embed, Panel, Divider, Synced
  block, and composable table View more menus behind `platform-dst-new-menu`.

  Use radio menu items for image border color swatches in the ADS dropdown menu, open border
  submenus with Right Arrow, and restore focus to the trigger after selecting a border option.

  Use smaller icons and ADS shortcut hints in the embed card alignment menu behind
  `platform-dst-new-menu`.

- Updated dependencies

## 39.1.2

### Patch Changes

- [`c8161b22ebe12`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c8161b22ebe12) -
  Clean up the `platform_editor_improve_inp_batch_2` experiment, keeping the shipped INP
  improvements permanently enabled.
- Updated dependencies

## 39.1.1

### Patch Changes

- Updated dependencies

## 39.1.0

### Minor Changes

- [`a162035791a19`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a162035791a19) -
  Add the `allowAdvancedLayouts` layout plugin option so products opt in to advanced layouts. When
  unset, products get standard layouts. The Confluence and company hub presets opt in. Behind
  `platform_editor_advanced_layouts_opt_in`.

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

- Updated dependencies

## 39.0.1

### Patch Changes

- Updated dependencies

## 39.0.0

### Patch Changes

- [`02dd0df86b715`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/02dd0df86b715) -
  Clean up experiment `platform_editor_block_control_migration` (shipped). Block controls now always
  render through the UI control registry surfaces; the legacy decoration-based widgets are removed.

  `InitialPluginConfiguration.blockControlsPlugin.quickInsertButtonEnabled` in
  `@atlaskit/editor-core` is deprecated; use `quickInsertPlugin.blockControlButtonEnabled` instead.
  Behind `platform_editor_block_controls_registry_fixes`, `quickInsertButtonEnabled: false` maps to
  `blockControlButtonEnabled: false`. The registry fixes also correct the anchor positions used by
  the layout and remaining-height drop targets, and drop hover selectors for legacy controls that
  are no longer rendered.

  The Remix right-surface button is no longer registered in editors that turn off right-side
  controls (for example Jira), matching the removed legacy decoration path. Malleable UI reads this
  through the new `blockControls.actions.isRightSideControlsEnabled`.

- Updated dependencies

## 38.0.3

### Patch Changes

- Updated dependencies

## 38.0.2

### Patch Changes

- Updated dependencies

## 38.0.1

### Patch Changes

- Updated dependencies

## 38.0.0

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

- [`56019998d449b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/56019998d449b) -
  Clean up `platform_editor_vanilla_node_views_phase1` experiment: caption, unsupported content and
  layout section now always use the vanilla ProseMirror node views, and the React-based caption and
  layout section node views have been removed.
- Updated dependencies

## 37.0.1

### Patch Changes

- Updated dependencies

## 37.0.0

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

## 35.0.14

### Patch Changes

- Updated dependencies

## 35.0.13

### Patch Changes

- [`6cc98ae4c3b92`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6cc98ae4c3b92) -
  Use new ADS dropdown menu behind the `platform-dst-new-menu` feature gate.
- Updated dependencies

## 35.0.12

### Patch Changes

- Updated dependencies

## 35.0.11

### Patch Changes

- Updated dependencies

## 35.0.10

### Patch Changes

- Updated dependencies

## 35.0.9

### Patch Changes

- Updated dependencies

## 35.0.8

### Patch Changes

- Updated dependencies

## 35.0.7

### Patch Changes

- Updated dependencies

## 35.0.6

### Patch Changes

- [`7f9e08011498e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7f9e08011498e) -
  Clean up experiment `advanced_layouts` (`platform_editor_advanced_layouts`) in layout, editor-core
  and selection
- Updated dependencies

## 35.0.5

### Patch Changes

- Updated dependencies

## 35.0.4

### Patch Changes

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

- Updated dependencies

## 34.0.8

### Patch Changes

- Updated dependencies

## 34.0.7

### Patch Changes

- [`8bdae43216aac`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8bdae43216aac) -
  Set `registeredKey` on legacy quick insert items and toolbar `+` items: the key of the matching
  item in the registered quick insert menu, so analytics can name native items the same way in both
  menus.
- Updated dependencies

## 34.0.6

### Patch Changes

- Updated dependencies

## 34.0.5

### Patch Changes

- Updated dependencies

## 34.0.4

### Patch Changes

- Updated dependencies

## 34.0.3

### Patch Changes

- [`ab9740a9d921a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ab9740a9d921a) -
  Behind platform_editor_layout_blank_click_pos_guard: a blank-space click no longer throws
  "Position -1 out of range" when the clicked layout column is not owned by the editor, for example
  a column rendered inside a third-party macro in a Legacy Content Macro.

## 34.0.2

### Patch Changes

- Updated dependencies

## 34.0.1

### Patch Changes

- Updated dependencies

## 34.0.0

### Patch Changes

- [`cabf3c7e59b8d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cabf3c7e59b8d) -
  Remove internal uses of the always-true `areToolbarFlagsEnabled` helper and delete legacy toolbar
  code that only rendered when it returned false (`ScrollButtons`, `LinkToolbarAppearance`,
  `HyperlinkToolbarAppearance` and the media `LayoutGroup`).
- Updated dependencies

## 33.0.0

### Patch Changes

- Updated dependencies

## 32.0.1

### Patch Changes

- [`5d72d64c680a0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5d72d64c680a0) -
  Remove the `control` branches of experiment `platform_editor_controls`; the editor controls
  (`variant1`) experience is now permanent.
- Updated dependencies

## 32.0.0

### Patch Changes

- Updated dependencies

## 31.0.20

### Patch Changes

- Updated dependencies

## 31.0.19

### Patch Changes

- Updated dependencies

## 31.0.18

### Patch Changes

- Updated dependencies

## 31.0.17

### Patch Changes

- Updated dependencies

## 31.0.16

### Patch Changes

- Updated dependencies

## 31.0.15

### Patch Changes

- Updated dependencies

## 31.0.14

### Patch Changes

- Updated dependencies

## 31.0.13

### Patch Changes

- Updated dependencies

## 31.0.12

### Patch Changes

- Updated dependencies

## 31.0.11

### Patch Changes

- Updated dependencies

## 31.0.10

### Patch Changes

- Updated dependencies

## 31.0.9

### Patch Changes

- [`28de57991fc5b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/28de57991fc5b) -
  Clean up experiment `platform_editor_disable_view_layout_resize`
- Updated dependencies

## 31.0.8

### Patch Changes

- Updated dependencies

## 31.0.7

### Patch Changes

- [`fcfc49f88a0ef`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fcfc49f88a0ef) -
  Behind `platform_editor_improve_inp_batch_2`, replace the complex layout placeholder relational
  selector with targeted paragraph decorations while preserving focus-only placeholder visibility.
- Updated dependencies

## 31.0.6

### Patch Changes

- Updated dependencies

## 31.0.5

### Patch Changes

- Updated dependencies

## 31.0.4

### Patch Changes

- Updated dependencies

## 31.0.3

### Patch Changes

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

## 30.0.4

### Patch Changes

- [`afc1c40f08008`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/afc1c40f08008) -
  Remove the shipped media caption layout experiment and preserve caption editing.
- Updated dependencies

## 30.0.3

### Patch Changes

- Updated dependencies

## 30.0.2

### Patch Changes

- Updated dependencies

## 30.0.1

### Patch Changes

- Updated dependencies

## 30.0.0

### Patch Changes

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

- Updated dependencies

## 28.0.1

### Patch Changes

- Updated dependencies

## 28.0.0

### Patch Changes

- Updated dependencies

## 27.0.9

### Patch Changes

- [`d79264682f5bb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d79264682f5bb) -
  Clean up feature gate `platform_editor_column_count_analytics`. The `columnCount` attribute is now
  always included in layout insertion analytics events.
- Updated dependencies

## 27.0.8

### Patch Changes

- Updated dependencies

## 27.0.7

### Patch Changes

- Updated dependencies

## 27.0.6

### Patch Changes

- Updated dependencies

## 27.0.5

### Patch Changes

- [`1469d7073322c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1469d7073322c) -
  Clean up feature gate `platform_editor_vanilla_node_views_patch_1`

## 27.0.4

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

## 25.1.1

### Patch Changes

- [`0a81f6fa7cbf8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0a81f6fa7cbf8) -
  Clean up experiment `platform_editor_breakout_resizing`. Behind the
  `platform_editor_list_join_strip_breakout` experiment, strip the breakout mark from a code block
  before nesting it into a list item when joining from a gap cursor. Behind the
  `platform_editor_resizer_selector_jsdom_fix` experiment, make the panel and rule breakout resizer
  selectors parseable by jsdom (`> *[data-prosemirror-node-name=…]`).
- Updated dependencies

## 25.1.0

### Minor Changes

- [`1bc9c73990ed2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1bc9c73990ed2) -
  Add editor viewmode plugin to layout plugin dependencies

### Patch Changes

- [`76b3320456e72`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/76b3320456e72) -
  Clean up experiment `platform_editor_layout_column_selection_fix`
- Updated dependencies

## 25.0.2

### Patch Changes

- Updated dependencies

## 25.0.1

### Patch Changes

- [`6e187a17c0713`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6e187a17c0713) -
  Fix inner layout resize handles appearing when editor is in view mode despite not being able to
  resize anything. Behind experiment `platform_editor_disable_view_layout_resize`
- Updated dependencies

## 25.0.0

### Patch Changes

- Updated dependencies

## 24.0.1

### Patch Changes

- Updated dependencies

## 24.0.0

### Patch Changes

- Updated dependencies

## 23.0.10

### Patch Changes

- [`5655e3d4d88fc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5655e3d4d88fc) -
  Clean up experiment `platform_editor_reduce_event_listener_count`. The treatment behaviour is now
  permanent: node views that render nothing no longer mount a React portal, breakout resize tooltips
  mount on first hover, and layout column dividers are keyed by section ordinal and found via a
  scoped document walk.
- Updated dependencies

## 23.0.9

### Patch Changes

- Updated dependencies

## 23.0.8

### Patch Changes

- Updated dependencies

## 23.0.7

### Patch Changes

- Updated dependencies

## 23.0.6

### Patch Changes

- [`f1454b828555b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f1454b828555b) -
  Clean up experiment `platform_editor_breakout_interaction_rerender`
- Updated dependencies

## 23.0.5

### Patch Changes

- [`d7f1f4ebb1cd3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d7f1f4ebb1cd3) -
  Keep the shipped layout column delete shortcut behavior for explicitly selected columns. Remove
  the `platform_editor_layout_column_delete_shortcut_fix` and
  `platform_editor_layout_column_valign_rendering` experiment keys. Consumers of these keys must
  remove their experiment reads and use the shipped behavior directly.
- Updated dependencies

## 23.0.4

### Patch Changes

- [`a4fe8636fa0ec`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a4fe8636fa0ec) -
  Clean up the fully rolled out `platform_editor_layout_column_menu` experiment and the
  `platform_editor_layout_column_menu_kill_switch_1` feature gate, retaining their shipped behavior.
  Consumers must remove any direct `@atlaskit/tmp-editor-statsig` experiment override for
  `platform_editor_layout_column_menu`.
- Updated dependencies

## 23.0.3

### Patch Changes

- Updated dependencies

## 23.0.2

### Patch Changes

- Updated dependencies

## 23.0.1

### Patch Changes

- Updated dependencies

## 23.0.0

### Patch Changes

- Updated dependencies

## 22.0.4

### Patch Changes

- [`a034f535638cc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a034f535638cc) -
  Add structured Quick Insert previews with localised title, description and attribution under
  platform_editor_slash_command.

  Exclude footer and category navigation actions from previews. Left-align attribution, use subtle
  title and attribution text, and default description text.

  Show text previews even without preview metadata, and reserve a fixed image area while images load
  or when they fail. Keep previews within the viewport, flipping left when needed, with compact
  panel dimensions and typography.

  Replace baked panel screenshots with image-only assets. Remove image fields from text-only legacy
  previews while preserving their attribution.

  Let extension providers own their preview images and attribution. Pass preview metadata through
  the Company Hub manifest factory and remove Editor's fallback preview registry.

  Localize provider attribution names and display Confluence and Jira product icons instead of the
  attribution prefix when an icon is present. Allow the Dropbox manifest to receive the host's
  message formatter.

- Updated dependencies

## 22.0.3

### Patch Changes

- Updated dependencies

## 22.0.2

### Patch Changes

- Updated dependencies

## 22.0.1

### Patch Changes

- Updated dependencies

## 22.0.0

### Minor Changes

- [`5c5d7a5bbff74`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5c5d7a5bbff74) -
  Cleanup `feature_gate` `platform_editor_element_browser_analytic`. Insert analytics permanently
  report the caller's actual input method rather than always attributing the insertion to
  `quickInsert`.

### Patch Changes

- Updated dependencies

## 21.0.0

### Patch Changes

- Updated dependencies

## 20.0.7

### Patch Changes

- Updated dependencies

## 20.0.6

### Patch Changes

- Updated dependencies

## 20.0.5

### Patch Changes

- Updated dependencies

## 20.0.4

### Patch Changes

- Updated dependencies

## 20.0.3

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

## 20.0.2

### Patch Changes

- [`1e8d2aad8e882`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1e8d2aad8e882) -
  Remove the permanent `platform_editor_layout_typeahead_reorder` experiment and its temporary
  Editor Statsig registration.
- Updated dependencies

## 20.0.1

### Patch Changes

- [`8d37dc7e55d62`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8d37dc7e55d62) -
  Clean up shipped experiment `platform_editor_block_menu`
- Updated dependencies

## 20.0.0

### Patch Changes

- Updated dependencies

## 19.0.11

### Patch Changes

- [`88fb7a8d4013a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/88fb7a8d4013a) -
  [ux] Add optional light and dark preview URLs to slash-command menu items and pass theme-aware
  previews to supported commands when the `platform_editor_slash_command` experiment is enabled.
- Updated dependencies

## 19.0.10

### Patch Changes

- Updated dependencies

## 19.0.9

### Patch Changes

- Updated dependencies

## 19.0.8

### Patch Changes

- Updated dependencies

## 19.0.7

### Patch Changes

- Updated dependencies

## 19.0.6

### Patch Changes

- Updated dependencies

## 19.0.5

### Patch Changes

- Updated dependencies

## 19.0.4

### Patch Changes

- Updated dependencies

## 19.0.3

### Patch Changes

- Updated dependencies

## 19.0.2

### Patch Changes

- Updated dependencies

## 19.0.1

### Patch Changes

- Updated dependencies

## 19.0.0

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

- Updated dependencies

## 18.0.2

### Patch Changes

- [`848b5c3689131`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/848b5c3689131) -
  Cache `isEmptyLayout` on the vanilla `LayoutSectionView` behind
  `platform_editor_vanilla_node_views_patch_1` so `update()` does not walk the layout twice.
- Updated dependencies

## 18.0.1

### Patch Changes

- Updated dependencies

## 18.0.0

### Patch Changes

- Updated dependencies

## 17.2.10

### Patch Changes

- Updated dependencies

## 17.2.9

### Patch Changes

- Updated dependencies

## 17.2.8

### Patch Changes

- Updated dependencies

## 17.2.7

### Patch Changes

- Updated dependencies

## 17.2.6

### Patch Changes

- Updated dependencies

## 17.2.5

### Patch Changes

- Updated dependencies

## 17.2.4

### Patch Changes

- Updated dependencies

## 17.2.3

### Patch Changes

- Updated dependencies

## 17.2.2

### Patch Changes

- Updated dependencies

## 17.2.1

### Patch Changes

- Updated dependencies

## 17.2.0

### Minor Changes

- [`bd2c5b0112185`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bd2c5b0112185) -
  Remove stale API report artifacts from published Platform packages.

### Patch Changes

- Updated dependencies

## 17.1.5

### Patch Changes

- Updated dependencies

## 17.1.4

### Patch Changes

- [`4df90d6af7dc0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4df90d6af7dc0) -
  Clean up experiment `platform_editor_layout_keywords` and retain the launched layout search
  keywords.
- Updated dependencies

## 17.1.3

### Patch Changes

- Updated dependencies

## 17.1.2

### Patch Changes

- Updated dependencies

## 17.1.1

### Patch Changes

- Updated dependencies

## 17.1.0

### Minor Changes

- [`6f957d4e7bcb8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6f957d4e7bcb8) -
  Make layout column resizing generally available

### Patch Changes

- Updated dependencies

## 17.0.4

### Patch Changes

- [`d82ea790b5c1c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d82ea790b5c1c) -
  Update registered slash-command menu icons, including the Jira datasource WorkItems icon, when the
  `platform_editor_slash_command` experiment is enabled.
- Updated dependencies

## 17.0.3

### Patch Changes

- [`e62dacf4416fd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e62dacf4416fd) -
  Add the shared popup-anchor contract, registry-backed drag handle, and menu integrations behind
  `platform_editor_block_control_migration`.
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

## 16.0.18

### Patch Changes

- Updated dependencies

## 16.0.17

### Patch Changes

- [`656801b9e097c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/656801b9e097c) -
  VOLTC-331 - Migrate updated package usage in platform/editor: rewrite barrel imports of
  voltCompliant provider packages to deep/subpath imports (consumer-side debarrel). No public API
  changes.
- Updated dependencies

## 16.0.16

### Patch Changes

- [`288e340380dbb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/288e340380dbb) -
  Behind experiment platform_editor_reduce_event_listener_count: cut the number of native DOM event
  listeners the editor registers per node. React 18 registers a bubble and a capture listener for
  every supported event type on each portal container (~130 listeners) and never removes them, so
  (1) node views whose render() returns null no longer mount a portal at all, and (2) the breakout
  resize handle tooltip portal is deferred until the pointer enters the node instead of being
  mounted for every resizable node up front.

  Also reduces the work the layout column divider decorations do on every `decorations(state)` read:
  the mousedown listener is unbound when the widget decoration is destroyed, the widget DOM is built
  lazily rather than once per call, the document walk no longer descends into node types that cannot
  contain a layout, and the decoration key is derived from the layout's ordinal rather than its
  position so an edit above a layout no longer invalidates and rebuilds every divider below it. The
  widget now resolves its own layout section and column index from its live position at mousedown.

- Updated dependencies

## 16.0.15

### Patch Changes

- Updated dependencies

## 16.0.14

### Patch Changes

- [`343c4a1cca800`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/343c4a1cca800) -
  Fix editing image captions in layout columns behind the
  `platform_editor_fix_edit_media_caption_in_layout` experiment.
- Updated dependencies

## 16.0.13

### Patch Changes

- Updated dependencies

## 16.0.12

### Patch Changes

- Updated dependencies

## 16.0.11

### Patch Changes

- Updated dependencies

## 16.0.10

### Patch Changes

- Updated dependencies

## 16.0.9

### Patch Changes

- [`ca2fd9cde15a4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ca2fd9cde15a4) -
  Add a vanilla `LayoutSectionView` behind the `platform_editor_vanilla_node_views_phase1`
  experiment.

  Replaces the `ReactNodeView`-based `LayoutSectionView` with a pure vanilla `NodeView`, eliminating
  the React portal mount (including `<ErrorBoundary>{null}</ErrorBoundary>`) per layout section
  node. It is used on both the client and during SSR streaming, where it also removes the
  `NodeViewContentHole` / `data-ssr-content-dom-ref` re-attach round trip. Requires
  `platform_editor_breakout_resizing` to be fully rolled out.

  Also extracts `isEmptyLayout` into a shared `nodeviews/utils.ts` (using `isEmptyParagraph` from
  `@atlaskit/editor-common/utils`) to avoid duplication between the two views.

- Updated dependencies

## 16.0.8

### Patch Changes

- Updated dependencies

## 16.0.7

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

- [`4273da2e1a648`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4273da2e1a648) -
  Register native Quick Insert items behind `platform_editor_slash_command`.
- Updated dependencies

## 16.0.0

### Patch Changes

- [`711b3354a8c2a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/711b3354a8c2a) -
  Clean up feature gate platform_editor_layout_resize_analytics
- Updated dependencies

## 15.1.0

### Minor Changes

- [`da5eaf0bc37da`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/da5eaf0bc37da) -
  Clean up the platform_editor_editor_ssr_streaming experiment. The SSR streaming code paths are now
  permanent and the isSSRStreaming() utility has been removed from
  @atlaskit/editor-common/core-utils.

### Patch Changes

- Updated dependencies

## 15.0.5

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

- [`72f7cec91a1d4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/72f7cec91a1d4) -
  Remove stale `platform-feature-flags` registrations for shipped block menu and blocks feature
  gates. No behaviour change.
- Updated dependencies

## 14.0.0

### Patch Changes

- Updated dependencies

## 13.5.2

### Patch Changes

- Updated dependencies

## 13.5.1

### Patch Changes

- Updated dependencies

## 13.5.0

### Minor Changes

- [`9425f3fa081e4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9425f3fa081e4) -
  Fix nested content selection inside layouts

### Patch Changes

- Updated dependencies

## 13.4.0

### Minor Changes

- [`51c33ef5349b6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/51c33ef5349b6) -
  Enable compatibility with React 19.2.0

### Patch Changes

- Updated dependencies

## 13.3.24

### Patch Changes

- Updated dependencies

## 13.3.23

### Patch Changes

- Updated dependencies

## 13.3.22

### Patch Changes

- [`b90bdc71cdf99`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b90bdc71cdf99) -
  Fix layout column delete shortcut deleting the whole column when the caret is a text selection
  inside a column (e.g. a table nested in a layout), gated behind
  platform_editor_layout_column_delete_shortcut_fix.

  Adds a new experiment key `platform_editor_layout_column_delete_shortcut_fix` to
  `@atlaskit/tmp-editor-statsig`. Usage:

  ```ts
  import { expValEquals } from '@atlaskit/tmp-editor-statsig/exp-val-equals';

  if (expValEquals('platform_editor_layout_column_delete_shortcut_fix', 'isEnabled', true)) {
  	// new behaviour: preserve the column when the caret is a text selection inside it
  }
  ```

- Updated dependencies

## 13.3.21

### Patch Changes

- Updated dependencies

## 13.3.20

### Patch Changes

- Updated dependencies

## 13.3.19

### Patch Changes

- Updated dependencies

## 13.3.18

### Patch Changes

- Updated dependencies

## 13.3.17

### Patch Changes

- Updated dependencies

## 13.3.16

### Patch Changes

- Updated dependencies

## 13.3.15

### Patch Changes

- Updated dependencies

## 13.3.14

### Patch Changes

- Updated dependencies

## 13.3.13

### Patch Changes

- Updated dependencies

## 13.3.12

### Patch Changes

- Updated dependencies

## 13.3.11

### Patch Changes

- Updated dependencies

## 13.3.10

### Patch Changes

- Updated dependencies

## 13.3.9

### Patch Changes

- Updated dependencies

## 13.3.8

### Patch Changes

- Updated dependencies

## 13.3.7

### Patch Changes

- Updated dependencies

## 13.3.6

### Patch Changes

- Updated dependencies

## 13.3.5

### Patch Changes

- Updated dependencies

## 13.3.4

### Patch Changes

- Updated dependencies

## 13.3.3

### Patch Changes

- Updated dependencies

## 13.3.2

### Patch Changes

- Updated dependencies

## 13.3.1

### Patch Changes

- Updated dependencies

## 13.3.0

### Minor Changes

- [`5b844f57bfad8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5b844f57bfad8) -
  [ED-7731] Preserve the editor selection when inserting, deleting, or resizing layout columns with
  the cursor inside a column, instead of moving it out of the layout. Gated behind
  platform_editor_layout_column_menu_kill_switch_1.

## 13.2.4

### Patch Changes

- Updated dependencies

## 13.2.3

### Patch Changes

- [`6827a39105ea0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6827a39105ea0) -
  EDITOR-7736: Fix left gap cursor before first image/expand in vertically-aligned layout column
- Updated dependencies

## 13.2.2

### Patch Changes

- Updated dependencies

## 13.2.1

### Patch Changes

- Updated dependencies

## 13.2.0

### Minor Changes

- [`bb48c26acb8ba`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bb48c26acb8ba) -
  Add platform_editor_layout_column_menu_kill_switch_1 kill switch and render the full block drag
  handle icon for layout columns when the new behaviour is enabled (gate OFF). When the new
  behaviour is enabled, re-clicking the layout column whose menu is already open now closes the
  menu, while clicking a different column switches the menu to that column. The layout column menu
  now opens below the drag handle with left-aligned edges (relying on the popup's built-in placement
  to invert horizontally or nudge up when space is tight) instead of the previous centred
  prefer-above behaviour. The layout column Delete hover/focus danger preview now matches the table
  delete affordance exactly, using the translucent color.blanket.danger fill and a 1px
  color.border.danger border instead of the previous low-alpha fill with a 2px border, and clears
  the concurrent blue selected blanket while the danger preview is active so the preview reads as
  pure red with no blue cast.

### Patch Changes

- Updated dependencies

## 13.1.0

### Minor Changes

- [`b483e293da76f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b483e293da76f) -
  Add a gated `isSuggested` attribute to block menu element transformed analytics events so
  suggested and non-suggested transform selections can be distinguished. The event attribute is
  gated behind the `platform_editor_blocks_patch_2` feature gate.

### Patch Changes

- Updated dependencies

## 13.0.6

### Patch Changes

- Updated dependencies

## 13.0.5

### Patch Changes

- Updated dependencies

## 13.0.4

### Patch Changes

- Updated dependencies

## 13.0.3

### Patch Changes

- Updated dependencies

## 13.0.2

### Patch Changes

- Updated dependencies

## 13.0.1

### Patch Changes

- Updated dependencies

## 13.0.0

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

## 12.0.4

### Patch Changes

- Updated dependencies

## 12.0.3

### Patch Changes

- Updated dependencies

## 12.0.2

### Patch Changes

- Updated dependencies

## 12.0.1

### Patch Changes

- Updated dependencies

## 12.0.0

### Major Changes

- [`19c2b7d1cbc13`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/19c2b7d1cbc13) -
  Add analytics for layout column menu interactions

### Minor Changes

- [`f95240aab2e55`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f95240aab2e55) -
  Promote layout column vertical alignment in ADF schema

### Patch Changes

- Updated dependencies

## 11.1.10

### Patch Changes

- Updated dependencies

## 11.1.9

### Patch Changes

- Updated dependencies

## 11.1.8

### Patch Changes

- Updated dependencies

## 11.1.7

### Patch Changes

- Updated dependencies

## 11.1.6

### Patch Changes

- Updated dependencies

## 11.1.5

### Patch Changes

- Updated dependencies

## 11.1.4

### Patch Changes

- Updated dependencies

## 11.1.3

### Patch Changes

- Updated dependencies

## 11.1.2

### Patch Changes

- [`7f12a2679677d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7f12a2679677d) -
  Open the layout column menu above the drag handle when space allows
- Updated dependencies

## 11.1.1

### Patch Changes

- Updated dependencies

## 11.1.0

### Minor Changes

- [`5182f0ffac22f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5182f0ffac22f) -
  Add keyboard shortcuts and danger preview to layout column menu actions.

  Fix keyboard navigation in the layout column menu.

### Patch Changes

- Updated dependencies

## 11.0.4

### Patch Changes

- [`1f5c61250d103`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1f5c61250d103) -
  Updating layout plugin to support ssr streaming

## 11.0.3

### Patch Changes

- [`795424ce08dae`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/795424ce08dae) -
  Add analytics for layout column resizing
- Updated dependencies

## 11.0.2

### Patch Changes

- Updated dependencies

## 11.0.1

### Patch Changes

- [`8bf2ab100a93d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8bf2ab100a93d) -
  Add col to layout keywords
- [`91c01182107f2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/91c01182107f2) -
  Preserve layout column selection after menu actions and delay editor-ai-dev Bitbucket credential
  checks until after CLI command validation.
- Updated dependencies

## 11.0.0

### Patch Changes

- Updated dependencies

## 10.9.3

### Patch Changes

- Updated dependencies

## 10.9.2

### Patch Changes

- Updated dependencies

## 10.9.1

### Patch Changes

- [`3b52ed6492f99`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3b52ed6492f99) -
  Fix layout column blank-space focus for vertical alignment
- [`523f77de83059`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/523f77de83059) -
  Suppress drag handle tooltip while layout column menu is open. Adds layoutColumnMenuPopupOpen user
  intent and wraps LayoutColumnMenu with UserIntentPopupWrapper.
- Updated dependencies

## 10.9.0

### Minor Changes

- [`10c5beb57bb0d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/10c5beb57bb0d) -
  [ux] Add Distribute columns to the layout floating toolbar

### Patch Changes

- Updated dependencies

## 10.8.1

### Patch Changes

- [`2ad681c18e86f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2ad681c18e86f) -
  Add layout column menu actions for inserting, deleting, distributing, and aligning columns.
- Updated dependencies

## 10.8.0

### Minor Changes

- [`1c86d46da6101`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1c86d46da6101) -
  Address layout column alignment follow-up review feedback

### Patch Changes

- Updated dependencies

## 10.7.1

### Patch Changes

- Updated dependencies

## 10.7.0

### Minor Changes

- [`6767563047c0e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6767563047c0e) -
  Add distributeLayoutColumns command that equalises widths of selected layout columns; wire into
  drag-handle column menu and floating toolbar

### Patch Changes

- Updated dependencies

## 10.6.1

### Patch Changes

- Updated dependencies

## 10.6.0

### Minor Changes

- [`71eaad00529a1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/71eaad00529a1) -
  Support multi-column layout column menu selections

### Patch Changes

- Updated dependencies

## 10.5.0

### Minor Changes

- [`bc59bccc2fc5c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bc59bccc2fc5c) -
  Reorder advanced layout quick insert suggestions

### Patch Changes

- Updated dependencies

## 10.4.0

### Minor Changes

- [`6d95dce3d9a86`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6d95dce3d9a86) -
  Add deleteLayoutColumn command to editor-plugin-layout with proportional width redistribution and
  analytics tracking (EDITOR-6669)

### Patch Changes

- Updated dependencies

## 10.3.5

### Patch Changes

- [`626fb6e8ce019`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/626fb6e8ce019) -
  Wire layout column menu insert actions with proportional width redistribution.
- Updated dependencies

## 10.3.4

### Patch Changes

- Updated dependencies

## 10.3.3

### Patch Changes

- [`0197bccd3d244`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0197bccd3d244) -
  Add vertical alignment options to layout column menus and rendering.
- Updated dependencies

## 10.3.2

### Patch Changes

- Updated dependencies

## 10.3.1

### Patch Changes

- [`4c22fe79f104e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4c22fe79f104e) -
  Guard against undefined plugin state when reading shared state in floating-toolbar handler
  (layout) and useEffect deps array (block-controls drag handle); fixes intermittent crash during
  editor reconfigure / partial-preset transitions.

## 10.3.0

### Minor Changes

- [`89a8af72aa2c9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/89a8af72aa2c9) -
  Add reusable toolbar menu container and render the layout column menu in a popup

### Patch Changes

- Updated dependencies

## 10.2.0

### Minor Changes

- [`a94a013546f69`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a94a013546f69) -
  Autofix: add explicit package exports (barrel removal)

### Patch Changes

- Updated dependencies

## 10.1.3

### Patch Changes

- Updated dependencies

## 10.1.2

### Patch Changes

- Updated dependencies

## 10.1.1

### Patch Changes

- Updated dependencies

## 10.1.0

### Minor Changes

- [`2023cac0fd36f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2023cac0fd36f) -
  Add column drag handle context menu placeholder, gated behind the
  platform_editor_layout_column_menu experiment flag.

### Patch Changes

- Updated dependencies

## 10.0.15

### Patch Changes

- Updated dependencies

## 10.0.14

### Patch Changes

- Updated dependencies

## 10.0.13

### Patch Changes

- Updated dependencies

## 10.0.12

### Patch Changes

- Updated dependencies

## 10.0.11

### Patch Changes

- Updated dependencies

## 10.0.10

### Patch Changes

- Updated dependencies

## 10.0.9

### Patch Changes

- Updated dependencies

## 10.0.8

### Patch Changes

- Updated dependencies

## 10.0.7

### Patch Changes

- Updated dependencies

## 10.0.6

### Patch Changes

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

## 9.0.0

### Patch Changes

- Updated dependencies

## 8.1.12

### Patch Changes

- [`1bd298ad0a152`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1bd298ad0a152) -
  [ux] EDITOR-6280 Clean up platform_editor_block_menu_v2_patch_3 to fix icon and copy in jira block
  menu
- Updated dependencies

## 8.1.11

### Patch Changes

- [`8ad443c7b22d0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8ad443c7b22d0) -
  Support 'max' editor appearance for layout column resize handle when
  platform_editor_layout_column_resize_handle experiment is enabled; guard column divider
  decorations behind layout resizing plugin availability check
- Updated dependencies

## 8.1.10

### Patch Changes

- Updated dependencies

## 8.1.9

### Patch Changes

- Updated dependencies

## 8.1.8

### Patch Changes

- Updated dependencies

## 8.1.7

### Patch Changes

- Updated dependencies

## 8.1.6

### Patch Changes

- Updated dependencies

## 8.1.5

### Patch Changes

- Updated dependencies

## 8.1.4

### Patch Changes

- Updated dependencies

## 8.1.3

### Patch Changes

- [`14803a836f641`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/14803a836f641) -
  Update README.md and 0-intro.tsx
- Updated dependencies

## 8.1.2

### Patch Changes

- Updated dependencies

## 8.1.1

### Patch Changes

- Updated dependencies

## 8.1.0

### Minor Changes

- [`fb96753c1753e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fb96753c1753e) -
  [ux] Introduce adjustable layout column drag handle and update logic behind
  platform_editor_layout_column_resize_handle experiment

### Patch Changes

- Updated dependencies

## 8.0.22

### Patch Changes

- Updated dependencies

## 8.0.21

### Patch Changes

- Updated dependencies

## 8.0.20

### Patch Changes

- Updated dependencies

## 8.0.19

### Patch Changes

- Updated dependencies

## 8.0.18

### Patch Changes

- Updated dependencies

## 8.0.17

### Patch Changes

- Updated dependencies

## 8.0.16

### Patch Changes

- [`88a7ee0806123`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/88a7ee0806123) -
  Mechanical type-import autofix for block, layout, and control packages.
- Updated dependencies

## 8.0.15

### Patch Changes

- Updated dependencies

## 8.0.14

### Patch Changes

- [`5892e575833a1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5892e575833a1) -
  Internal changes to remove unnecessary token fallbacks and imports from `@atlaskit/theme`
- Updated dependencies

## 8.0.13

### Patch Changes

- Updated dependencies

## 8.0.12

### Patch Changes

- Updated dependencies

## 8.0.11

### Patch Changes

- Updated dependencies

## 8.0.10

### Patch Changes

- [`9ed32aea2c1d3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9ed32aea2c1d3) -
  Replace feature experiment util with cross platform alternative for platform_editor_block_menu
- Updated dependencies

## 8.0.9

### Patch Changes

- Updated dependencies

## 8.0.8

### Patch Changes

- Updated dependencies

## 8.0.7

### Patch Changes

- Updated dependencies

## 8.0.6

### Patch Changes

- Updated dependencies

## 8.0.5

### Patch Changes

- Updated dependencies

## 8.0.4

### Patch Changes

- Updated dependencies

## 8.0.3

### Patch Changes

- Updated dependencies

## 8.0.2

### Patch Changes

- Updated dependencies

## 8.0.1

### Patch Changes

- Updated dependencies

## 8.0.0

### Patch Changes

- Updated dependencies

## 7.0.29

### Patch Changes

- Updated dependencies

## 7.0.28

### Patch Changes

- Updated dependencies

## 7.0.27

### Patch Changes

- Updated dependencies

## 7.0.26

### Patch Changes

- [`47211917d90fc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/47211917d90fc) -
  Editor 5281 fix block menu icon cut off when zoom

## 7.0.25

### Patch Changes

- Updated dependencies

## 7.0.24

### Patch Changes

- Updated dependencies

## 7.0.23

### Patch Changes

- Updated dependencies

## 7.0.22

### Patch Changes

- Updated dependencies

## 7.0.21

### Patch Changes

- Updated dependencies

## 7.0.20

### Patch Changes

- [`7ea2e225c0abb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7ea2e225c0abb) -
  [ux] Minor styling, wording changes for block menu and sync blocks
- Updated dependencies

## 7.0.19

### Patch Changes

- Updated dependencies

## 7.0.18

### Patch Changes

- Updated dependencies

## 7.0.17

### Patch Changes

- Updated dependencies

## 7.0.16

### Patch Changes

- Updated dependencies

## 7.0.15

### Patch Changes

- Updated dependencies

## 7.0.14

### Patch Changes

- Updated dependencies

## 7.0.13

### Patch Changes

- Updated dependencies

## 7.0.12

### Patch Changes

- Updated dependencies

## 7.0.11

### Patch Changes

- Updated dependencies

## 7.0.10

### Patch Changes

- Updated dependencies

## 7.0.9

### Patch Changes

- Updated dependencies

## 7.0.8

### Patch Changes

- Updated dependencies

## 7.0.7

### Patch Changes

- Updated dependencies

## 7.0.6

### Patch Changes

- Updated dependencies

## 7.0.5

### Patch Changes

- Updated dependencies

## 7.0.4

### Patch Changes

- Updated dependencies

## 7.0.3

### Patch Changes

- Updated dependencies

## 7.0.2

### Patch Changes

- [`b909e5f47ea91`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b909e5f47ea91) -
  EDITOR-4159 Make sure block-menu-item type component return null when tranform disabled
- Updated dependencies

## 7.0.1

### Patch Changes

- Updated dependencies

## 7.0.0

### Patch Changes

- Updated dependencies

## 6.2.21

### Patch Changes

- [`9cb0ce7857313`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9cb0ce7857313) -
  Fix const name.
- Updated dependencies

## 6.2.20

### Patch Changes

- [`b5d004bf834f8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b5d004bf834f8) -
  [ux] Adds block menu action to check if 'Turn into' item should be rendered or not.
- Updated dependencies

## 6.2.19

### Patch Changes

- Updated dependencies

## 6.2.18

### Patch Changes

- Updated dependencies

## 6.2.17

### Patch Changes

- [`9f03725ffb7b8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9f03725ffb7b8) -
  Removing feature flag with changing internal use of custom icons.
- Updated dependencies

## 6.2.16

### Patch Changes

- [`90abe9b926a6f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/90abe9b926a6f) -
  Icon entrypoint migration
- Updated dependencies

## 6.2.15

### Patch Changes

- Updated dependencies

## 6.2.14

### Patch Changes

- [`840338033507a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/840338033507a) -
  Migrating custom icons behind feature flag.

## 6.2.13

### Patch Changes

- [`e3779b75fdeca`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e3779b75fdeca) -
  EDITOR-1643 Promote syncBlock and bodiedSyncBlock to full schema
- Updated dependencies

## 6.2.12

### Patch Changes

- [`55920a92e882a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/55920a92e882a) -
  tsignores added for help-center local consumpton removed
- Updated dependencies

## 6.2.11

### Patch Changes

- [`bd911d5eca1cb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bd911d5eca1cb) -
  Use new transfromNode command in existing block menu items. Update transformNode analytics type.
- Updated dependencies

## 6.2.10

### Patch Changes

- Updated dependencies

## 6.2.9

### Patch Changes

- Updated dependencies

## 6.2.8

### Patch Changes

- [`56c0427b2ab20`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/56c0427b2ab20) -
  [ux] Use new IA for block menu items.
- Updated dependencies

## 6.2.7

### Patch Changes

- [`43d1dfc88c1de`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/43d1dfc88c1de) -
  Clean up platform_editor_block_menu_format_rank_revised
- Updated dependencies

## 6.2.6

### Patch Changes

- [`4d676bbdb3ce6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4d676bbdb3ce6) -
  ts-ignore added temporarily to unblock local consumption for help-center, will be removed once
  project refs are setup
- Updated dependencies

## 6.2.5

### Patch Changes

- [`a05464ea42678`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a05464ea42678) -
  EDITOR-2791 bump adf-schema
- Updated dependencies

## 6.2.4

### Patch Changes

- Updated dependencies

## 6.2.3

### Patch Changes

- [`0d661119b4293`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0d661119b4293) -
  Clean up platform_editor_insertion experiment by shipping control variant. Remove modern TypeAhead
  components and experiment infrastructure while preserving all existing functionality.
- Updated dependencies

## 6.2.2

### Patch Changes

- Updated dependencies

## 6.2.1

### Patch Changes

- [`21fe79119fe74`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/21fe79119fe74) -
  EDITOR-2447 Bump adf-schema to 51.3.2
- Updated dependencies

## 6.2.0

### Minor Changes

- [`50292b8ecd09e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/50292b8ecd09e) -
  Add @atlaskit/editor-toolbar-plugin as an optional dependency and enable overflow menu

## 6.1.4

### Patch Changes

- [`c28cd65d12c24`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c28cd65d12c24) -
  EDITOR-2447 Bump adf-schema to 51.3.1
- Updated dependencies

## 6.1.3

### Patch Changes

- [`5df1f9fc61bdd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5df1f9fc61bdd) -
  Cleans up experiment platform_editor_layout_node_view_early_exit
- Updated dependencies

## 6.1.2

### Patch Changes

- Updated dependencies

## 6.1.1

### Patch Changes

- Updated dependencies

## 6.1.0

### Minor Changes

- [`5167552fe1a93`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5167552fe1a93) -
  [EDITOR-2339] Bump @atlaskit/adf-schema to 51.3.0

### Patch Changes

- Updated dependencies

## 6.0.10

### Patch Changes

- Updated dependencies

## 6.0.9

### Patch Changes

- Updated dependencies

## 6.0.8

### Patch Changes

- [`26917199e153a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/26917199e153a) -
  ED-29473 Add inputMethod attribute for block menu opened and switch inputMethod and triggeredFrom
  attributes for element converted event
- Updated dependencies

## 6.0.7

### Patch Changes

- Updated dependencies

## 6.0.6

### Patch Changes

- Updated dependencies

## 6.0.5

### Patch Changes

- Updated dependencies

## 6.0.4

### Patch Changes

- Updated dependencies

## 6.0.3

### Patch Changes

- Updated dependencies

## 6.0.2

### Patch Changes

- [`51d46145cda56`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/51d46145cda56) -
  Adds additional attributes to Element Converted event and fires the event for the empty line
  transforms
- Updated dependencies

## 6.0.1

### Patch Changes

- Updated dependencies

## 6.0.0

### Patch Changes

- Updated dependencies

## 5.3.0

### Minor Changes

- [`687c1b8fa7801`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/687c1b8fa7801) -
  EDITOR-1566 bump adf-schema + update validator

### Patch Changes

- Updated dependencies

## 5.2.2

### Patch Changes

- [`b878645133984`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b878645133984) -
  [ux] Adds revised ranks to use in Turn into menu. It will group the headings together at the top
  of the menu.
- Updated dependencies

## 5.2.1

### Patch Changes

- Updated dependencies

## 5.2.0

### Minor Changes

- [`b367661ba720e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b367661ba720e) -
  EDITOR-1562 bump adf-schema for afm

### Patch Changes

- Updated dependencies

## 5.1.0

### Minor Changes

- [`64ec65231b4cf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/64ec65231b4cf) -
  EDITOR-1568 bump adf-schema for afm

### Patch Changes

- Updated dependencies

## 5.0.2

### Patch Changes

- [`599faf4ddf537`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/599faf4ddf537) -
  [ED-29230] Fixes the VC offender div.layout-section-container from unnecessarily mutating the DOM
  by returning null instead of a div
- Updated dependencies

## 5.0.1

### Patch Changes

- Updated dependencies

## 5.0.0

### Patch Changes

- Updated dependencies

## 4.0.3

### Patch Changes

- [`b76a419d23d3d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b76a419d23d3d) -
  [ux] ED-29143 Transform nodes into layout
- Updated dependencies

## 4.0.2

### Patch Changes

- Updated dependencies

## 4.0.1

### Patch Changes

- Updated dependencies

## 4.0.0

### Patch Changes

- [`e882e86092666`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e882e86092666) -
  [ux] Register expand, layout and code block itmes in block menu. Update panel item.
- Updated dependencies

## 3.2.2

### Patch Changes

- [`a024ea6d25dc1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a024ea6d25dc1) -
  [ED-29106] cleans up usages of sharedPluginStateHookMigratorFactory
- Updated dependencies

## 3.2.1

### Patch Changes

- [`fb67102acfc05`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fb67102acfc05) -
  EDITOR-1443 Use layoutSectionWithLocalId behind fg('platform_editor_adf_with_localid')
- [`a2cd8c46a3e94`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a2cd8c46a3e94) -
  EDITOR-1442 Bump adf-schema
- Updated dependencies

## 3.2.0

### Minor Changes

- [`bcc580d5e4bb9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bcc580d5e4bb9) -
  Debounced layout rendering

### Patch Changes

- Updated dependencies

## 3.1.11

### Patch Changes

- [`265c1bf0cefa4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/265c1bf0cefa4) -
  Sorted type and interface props to improve Atlaskit docs
- Updated dependencies

## 3.1.10

### Patch Changes

- Updated dependencies

## 3.1.9

### Patch Changes

- [`57b19274b9fdd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/57b19274b9fdd) -
  EDITOR-1373 Bump adf-schema version
- Updated dependencies

## 3.1.8

### Patch Changes

- [`20d3223b57972`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/20d3223b57972) -
  Opted out of debounced portal provider
- Updated dependencies

## 3.1.7

### Patch Changes

- Updated dependencies

## 3.1.6

### Patch Changes

- Updated dependencies

## 3.1.5

### Patch Changes

- [#195965](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/195965)
  [`3a58e5cf3f7c4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3a58e5cf3f7c4) -
  EDITOR-1104 Add localId attribute to layout nodes behind platform_editor_adf_with_localid
- Updated dependencies

## 3.1.4

### Patch Changes

- [#195649](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/195649)
  [`231bb33e06dfe`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/231bb33e06dfe) -
  EDITOR-1131 Bump adf-schema version to 50.2.0
- Updated dependencies

## 3.1.3

### Patch Changes

- Updated dependencies

## 3.1.2

### Patch Changes

- [#193468](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/193468)
  [`e626b68cc9c4c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e626b68cc9c4c) -
  [ux] [CONFCLOUD-82368] Hide layout resize handles until interaction instead of unrendering to
  prevent rerenders of content inside layouts
- Updated dependencies

## 3.1.1

### Patch Changes

- [#191913](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/191913)
  [`6d1e56695e91d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6d1e56695e91d) -
  EDITOR-1131 Bump adf-schema package to 50.0.0
- Updated dependencies

## 3.1.0

### Minor Changes

- [#189314](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/189314)
  [`22c6251496010`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/22c6251496010) -
  Exported missing types that were already being inferred from existing exports

## 3.0.3

### Patch Changes

- [#187144](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/187144)
  [`a16147d8fbdfe`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a16147d8fbdfe) -
  Bump @atlaskit/adf-schema to v49.0.5
- Updated dependencies

## 3.0.2

### Patch Changes

- [#182839](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/182839)
  [`81f1c3383bdab`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/81f1c3383bdab) -
  refactor: use useSharedPluginStateWithSelector instead of useSharedPluginStateSelector
- Updated dependencies

## 3.0.1

### Patch Changes

- Updated dependencies

## 3.0.0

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

## 2.9.11

### Patch Changes

- [#176058](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/176058)
  [`38c6611bdd480`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/38c6611bdd480) -
  ED-28085 Clean up platform_editor_hide_expand_selection_states

## 2.9.10

### Patch Changes

- Updated dependencies

## 2.9.9

### Patch Changes

- Updated dependencies

## 2.9.8

### Patch Changes

- Updated dependencies

## 2.9.7

### Patch Changes

- Updated dependencies

## 2.9.6

### Patch Changes

- [#171530](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/171530)
  [`d76bccd99e797`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d76bccd99e797) -
  ED-26662: make platform_editor_convert_multiple_columns_to_single dependent on
  platform_editor_single_column_layout
- Updated dependencies

## 2.9.5

### Patch Changes

- Updated dependencies

## 2.9.4

### Patch Changes

- Updated dependencies

## 2.9.3

### Patch Changes

- [#165113](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/165113)
  [`867bcb05452bf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/867bcb05452bf) -
  Cleaned up platform_editor_controls_patch_analytics and platform_editor_controls_patch_analytics_2
- Updated dependencies

## 2.9.2

### Patch Changes

- Updated dependencies

## 2.9.1

### Patch Changes

- [#162718](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/162718)
  [`0258f5ac08bf9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0258f5ac08bf9) -
  ED-26960 Add logic so that layout column option dropdown shows icons like single_column_layouts
- Updated dependencies

## 2.9.0

### Minor Changes

- [#162136](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/162136)
  [`356ae4cb21dae`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/356ae4cb21dae) -
  ED-28129 Fix multiple activation point for the full-width guideline

### Patch Changes

- Updated dependencies

## 2.8.2

### Patch Changes

- Updated dependencies

## 2.8.1

### Patch Changes

- [#161565](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/161565)
  [`78560d0f96f90`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/78560d0f96f90) -
  Disable layout resizer when platform_editor_breakout_resizer is enabled
- Updated dependencies

## 2.8.0

### Minor Changes

- [#160582](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/160582)
  [`63a34f82a6b4c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/63a34f82a6b4c) -
  ED-25466 add icons to layout dropdown

### Patch Changes

- Updated dependencies

## 2.7.6

### Patch Changes

- [#159070](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/159070)
  [`9857b771c1da1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9857b771c1da1) -
  [ux] [ED-27778] Fix selection state hiding for tables, breakout buttons and layout
- Updated dependencies

## 2.7.5

### Patch Changes

- Updated dependencies

## 2.7.4

### Patch Changes

- [#158601](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/158601)
  [`7dfac59b4421f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7dfac59b4421f) -
  ED-27401: Updated layout guidelines
- Updated dependencies

## 2.7.3

### Patch Changes

- [#153256](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/153256)
  [`3644fbe36073d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3644fbe36073d) -
  [ux] When ViewAll dropdown closes via ESC key press or submenus close via ESC or Enter, the focus
  is set on ViewAll button.
- [#152768](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/152768)
  [`2e80bc703b181`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2e80bc703b181) -
  [ED-27555] Migrate to useSharedPluginStateSelector for insert-block, layout, loom plugins
- Updated dependencies

## 2.7.2

### Patch Changes

- Updated dependencies

## 2.7.1

### Patch Changes

- [#149482](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/149482)
  [`1f1f73876c3c8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1f1f73876c3c8) -
  ED-27860 Add analytics for copy and delete button in floating toolbars
- Updated dependencies

## 2.7.0

### Minor Changes

- [#146198](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/146198)
  [`86a786e83342d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/86a786e83342d) -
  ED-27730 update layout analytics to include layout column count

### Patch Changes

- Updated dependencies

## 2.6.1

### Patch Changes

- [#145340](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/145340)
  [`21717a29553b2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/21717a29553b2) -
  Switching from 5, 4, 3 empty columns layout to 1 column should work
- Updated dependencies

## 2.6.0

### Minor Changes

- [#144082](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/144082)
  [`583a67e0b8ee7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/583a67e0b8ee7) -
  ED-27146 improve layout insertion behaivour, now will select into the layout after insertion.

## 2.5.1

### Patch Changes

- [#142936](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/142936)
  [`9d1e16eaadf95`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9d1e16eaadf95) -
  ED-26662: Delete layout column can create a single column layout
- Updated dependencies

## 2.5.0

### Minor Changes

- [#137973](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/137973)
  [`5cc195689bfb2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5cc195689bfb2) -
  ED-27400 add resize layout to single column layout

### Patch Changes

- Updated dependencies

## 2.4.4

### Patch Changes

- [#139216](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/139216)
  [`e8f596d2b1910`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e8f596d2b1910) -
  [ux] Cleaned up platform_editor_controls_patch_1 FG
- Updated dependencies

## 2.4.3

### Patch Changes

- Updated dependencies

## 2.4.2

### Patch Changes

- [#135586](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/135586)
  [`3aeba66081612`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3aeba66081612) -
  ED-26593 Add missing i18n for editor control
- Updated dependencies

## 2.4.1

### Patch Changes

- [#134468](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/134468)
  [`e312ec529d05a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e312ec529d05a) -
  [ux] Apply hover decoration when hovering on copy/delete button on overflow menu
- Updated dependencies

## 2.4.0

### Minor Changes

- [#132381](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/132381)
  [`19e52e77d3cfc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/19e52e77d3cfc) -
  ED-27195 enable guildeline for breakout resizer

### Patch Changes

- Updated dependencies

## 2.3.2

### Patch Changes

- [#128309](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/128309)
  [`5668591816f6a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5668591816f6a) -
  Clean up platform_editor_advanced_layouts_dnd_remove_layout
- Updated dependencies

## 2.3.1

### Patch Changes

- [#128179](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/128179)
  [`1ce5182d1a35f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1ce5182d1a35f) -
  Clean up feature flag platform_editor_advanced_layouts_post_fix_patch_3
- Updated dependencies

## 2.3.0

### Minor Changes

- [#128788](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/128788)
  [`83a4d1ba203b0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/83a4d1ba203b0) -
  [ux] update icons

## 2.2.1

### Patch Changes

- [#127914](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/127914)
  [`1240912e13dd0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1240912e13dd0) -
  [ux] ED-27097 Hide layout placeholder when editor is not focussed
- Updated dependencies

## 2.2.0

### Minor Changes

- [#115815](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/115815)
  [`ad7c517ed3b47`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ad7c517ed3b47) -
  ED-26661 add option enables single column layout

### Patch Changes

- Updated dependencies

## 2.1.5

### Patch Changes

- Updated dependencies

## 2.1.4

### Patch Changes

- Updated dependencies

## 2.1.3

### Patch Changes

- Updated dependencies

## 2.1.2

### Patch Changes

- [#123010](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/123010)
  [`de55801631775`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/de55801631775) -
  [ux] Move copy/delete to overflow menu on editor floating toolbar

## 2.1.1

### Patch Changes

- Updated dependencies

## 2.1.0

### Minor Changes

- [#120472](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/120472)
  [`73c800ab5f2fc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/73c800ab5f2fc) -
  ED-26766 update adf-schema from 47.2.1 to 47.6.0 and adf-schema-json from 1.27.0 to 1.31.0

### Patch Changes

- [#120007](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/120007)
  [`e87df0a8c73c6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e87df0a8c73c6) -
  [ux] Do not add headings, lists, layouts, panels in the new QuickInsert menu
- Updated dependencies

## 2.0.1

### Patch Changes

- [#120533](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/120533)
  [`f1bec731e278f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f1bec731e278f) -
  Adds a `sideEffects` field to ensure this package does not have Compiled styles tree-shaken in the
  future to avoid an accidental regression.

  This is related to
  https://community.developer.atlassian.com/t/rfc-73-migrating-our-components-to-compiled-css-in-js/85953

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

## 1.15.1

### Patch Changes

- [#112186](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/112186)
  [`9462d8ca2405a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9462d8ca2405a) -
  Bump adf-schema to 47.2.1

## 1.15.0

### Minor Changes

- [#105322](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/105322)
  [`8876083532adc`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8876083532adc) -
  Bumped editor-prosemirror version to 7.0.0

### Patch Changes

- Updated dependencies

## 1.14.0

### Minor Changes

- [#109549](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/109549)
  [`d6907dac2c08d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d6907dac2c08d) -
  ED-26300 Delete a layout section by delete the 2nd last column from the layout

### Patch Changes

- Updated dependencies

## 1.13.1

### Patch Changes

- Updated dependencies

## 1.13.0

### Minor Changes

- [#102136](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/102136)
  [`0d56e554b5633`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0d56e554b5633) -
  ED-26000 add support for layout without breakout

## 1.12.21

### Patch Changes

- Updated dependencies

## 1.12.20

### Patch Changes

- Updated dependencies

## 1.12.19

### Patch Changes

- [#98381](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/98381)
  [`3e23b2a14109d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3e23b2a14109d) -
  ED-26121 fix single column layout change layout

## 1.12.18

### Patch Changes

- Updated dependencies

## 1.12.17

### Patch Changes

- Updated dependencies

## 1.12.16

### Patch Changes

- [#179199](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/179199)
  [`4182e53f13c87`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4182e53f13c87) -
  ED-26051 add analytics when inserting layouts ED-26010 fix firefox placeholder selection

## 1.12.15

### Patch Changes

- [#177517](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/177517)
  [`aeb14b8b4eab8`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/aeb14b8b4eab8) -
  ED-26010 fix firefox placeholder selection issue

## 1.12.14

### Patch Changes

- [#176299](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/176299)
  [`798c7904ad3ff`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/798c7904ad3ff) -
  ED-25926 improve placeholder and seperator apperance
- Updated dependencies

## 1.12.13

### Patch Changes

- [#171783](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/171783)
  [`ec56ec65d9dae`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ec56ec65d9dae) -
  [ux] ED-25929: Layout option quick insert improvements
- Updated dependencies

## 1.12.12

### Patch Changes

- Updated dependencies

## 1.12.11

### Patch Changes

- [#171974](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/171974)
  [`bc888f2b9c449`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/bc888f2b9c449) -
  Fire analytics event from BreakoutResizer component when breakout is resized
- [#171077](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/171077)
  [`0a92cf56671ac`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0a92cf56671ac) -
  ED-25867 always show drag handler for layout columns
- Updated dependencies

## 1.12.10

### Patch Changes

- [#171014](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/171014)
  [`6163248356c63`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6163248356c63) -
  [ED-25833] Replace the following FGs with experiment `platform_editor_advanced_layouts`
  - platform_editor_advanced_layouts_breakout_resizing
  - platform_editor_advanced_layouts_pre_release_1
  - platform_editor_advanced_layouts_pre_release_2

## 1.12.9

### Patch Changes

- [#170473](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/170473)
  [`2c463f9682286`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2c463f9682286) -
  ED-25813: refactors plugins to meet folder standards
- Updated dependencies

## 1.12.8

### Patch Changes

- [#169277](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/169277)
  [`4d8433c0b731a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4d8433c0b731a) -
  ED-25872 improve placeholder usability for layout
- Updated dependencies

## 1.12.7

### Patch Changes

- [#169585](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/169585)
  [`3b4997f849243`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3b4997f849243) -
  Use correct icons for 3 column layout distributions for new visual refresh

## 1.12.6

### Patch Changes

- [#169290](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/169290)
  [`128ec4e2667bc`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/128ec4e2667bc) -
  ED-25824 fix invalid layout after undo or other operations.

## 1.12.5

### Patch Changes

- [#165765](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/165765)
  [`3f441f30e6507`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3f441f30e6507) -
  Bump adf-schema to 46.0.0
- [#168790](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/168790)
  [`e08e221fb797c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e08e221fb797c) -
  Add new distributions for 3 column layouts for advanced layouts
- Updated dependencies

## 1.12.4

### Patch Changes

- Updated dependencies

## 1.12.3

### Patch Changes

- [#165840](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/165840)
  [`02a637ba38316`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/02a637ba38316) -
  [ux] Update layout drop target using anchor position to work in stack layout
- [#166078](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/166078)
  [`73109f934d566`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/73109f934d566) -
  [ux] [ED-25773] Hide layout floating toolbar when layout column is selected

## 1.12.2

### Patch Changes

- [#165350](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/165350)
  [`195b3c26851ed`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/195b3c26851ed) -
  [ED-25777] Fix a live page bug where when cursor is within the table in a layout, switching from
  view to edit, breaks the table

## 1.12.1

### Patch Changes

- [#162554](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/162554)
  [`bb0f938202ca0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/bb0f938202ca0) -
  [ux] Advanced layout responsiveness in Editor

## 1.12.0

### Minor Changes

- [#162388](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/162388)
  [`ac57b50211fdc`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ac57b50211fdc) -
  add 'clamped' option to resizer prop HandleSize which uses CSS to alter height of handle, add
  logic to ensure handles are visible when selection is inside node

### Patch Changes

- Updated dependencies

## 1.11.1

### Patch Changes

- [#161230](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/161230)
  [`70a438baa282b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/70a438baa282b) -
  [ux] Add equal distribution button on layout toolbar

## 1.11.0

### Minor Changes

- [#159018](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/159018)
  [`14d5e189df870`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/14d5e189df870) -
  [ux] ED-25367-remove-copy-button-from-view-mode-when-its-the-only-item

### Patch Changes

- Updated dependencies

## 1.10.0

### Minor Changes

- [#159777](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/159777)
  [`64dae465493a4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/64dae465493a4) -
  Add Breakout Resizing component to editor-common, add support in Layout plugin

### Patch Changes

- Updated dependencies

## 1.9.10

### Patch Changes

- [#159826](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/159826)
  [`f60aee4fc057e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f60aee4fc057e) -
  [ux] Show toolbar distribution options based on layout columnsnumber
- Updated dependencies

## 1.9.9

### Patch Changes

- [#159176](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/159176)
  [`8f1d77592a9dc`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8f1d77592a9dc) -
  Bump adf-schema to 44.2.0

## 1.9.8

### Patch Changes

- [#158827](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/158827)
  [`6696a5d9665c7`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6696a5d9665c7) -
  Refactor forceColumnStructure so it works for 2-5 columns layout under advanced_layout experiment

## 1.9.7

### Patch Changes

- [#156974](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/156974)
  [`e23605a60e753`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e23605a60e753) -
  Add four and five column support for layout sections
- Updated dependencies

## 1.9.6

### Patch Changes

- [#155293](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/155293)
  [`28161e3c04419`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/28161e3c04419) -
  [ux] Implement toolbar options on layout for setting number of columns
- [#156078](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/156078)
  [`2b70196727715`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2b70196727715) -
  [ux] Update text for inserting multi column layout
- [#156137](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/156137)
  [`485e094b29aa9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/485e094b29aa9) -
  Use stage0 layout node spec behind adv layout experiment
- Updated dependencies

## 1.9.5

### Patch Changes

- [#155345](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/155345)
  [`9f00717c4915b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9f00717c4915b) -
  [ux] Add layout placeholder behind feature gate
- Updated dependencies

## 1.9.4

### Patch Changes

- [#154186](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/154186)
  [`5c316170d29dd`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5c316170d29dd) -
  Bump @atlaskit/adf-schema to 42.3.1
- Updated dependencies

## 1.9.3

### Patch Changes

- [#153024](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/153024)
  [`0200c770ddcb2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0200c770ddcb2) -
  [ux] Add multiple column layout via quick insert
- Updated dependencies

## 1.9.2

### Patch Changes

- [#152510](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/152510)
  [`dcf9edde7ac7b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/dcf9edde7ac7b) -
  bump adf-schema to 42.0.1
- Updated dependencies

## 1.9.1

### Patch Changes

- [#151707](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/151707)
  [`b6edd84148f5e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b6edd84148f5e) -
  [ux] ED-25089: Migrated layout toolbar icons
- Updated dependencies

## 1.9.0

### Minor Changes

- [#151190](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/151190)
  [`a3723b1cdede2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a3723b1cdede2) -
  [ux] [ED-25037] this change bumps @atlaskit/adf-schema from 40.9.0 to 40.9.4 which makes the
  blockquote selectable, adds missing marks to the PM node spec and fixes a bug that converted
  pasted external images to media groups.

### Patch Changes

- Updated dependencies

## 1.8.4

### Patch Changes

- Updated dependencies

## 1.8.3

### Patch Changes

- Updated dependencies

## 1.8.2

### Patch Changes

- Updated dependencies

## 1.8.1

### Patch Changes

- Updated dependencies

## 1.8.0

### Minor Changes

- [#141652](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/141652)
  [`1cbce9d217a8e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1cbce9d217a8e) -
  [ux] EDF-1549 AI button added in floating toolbar of panel, table, layout and expand behind
  experiment.

## 1.7.5

### Patch Changes

- [#139334](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/139334)
  [`30793649657c0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/30793649657c0) -
  [HOT-111629] We had an incident where the last character disappears when hitting the enter key on
  windows OS for Korean characters. Bumping to prosemirror-view@1.34.2 for the fix.

## 1.7.4

### Patch Changes

- Updated dependencies

## 1.7.3

### Patch Changes

- [#138118](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/138118)
  [`5e4d9eb1aefe4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5e4d9eb1aefe4) -
  NOISSUE: Upgrades editor React peer dependencies to v18
- Updated dependencies

## 1.7.2

### Patch Changes

- [#134213](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/134213)
  [`93bd7032842ec`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/93bd7032842ec) -
  [ux] [ED-24636] Bump ADF Schema package

## 1.7.1

### Patch Changes

- Updated dependencies

## 1.7.0

### Minor Changes

- [#128347](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/128347)
  [`e33566cebd5d1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e33566cebd5d1) -
  [ED-24175] bump @atlaskit/adf-schema to 40.8.1 and @atlassian/adf-schema-json to 1.22.0 to
  promotecodeblocks & media in quotes, and nested expands in expands to full schema, and allow
  quotes in panels and decisions in lists in stage0 schema, and a validator spec change

### Patch Changes

- Updated dependencies

## 1.6.1

### Patch Changes

- Updated dependencies

## 1.6.0

### Minor Changes

- [#124209](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/124209)
  [`8aa1792f12ed3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8aa1792f12ed3) -
  bump @atlaskit/editor-prosemirror to 5.0.0, bump @atlaskit/adf-schema to 40.1.0

### Patch Changes

- Updated dependencies

## 1.5.0

### Minor Changes

- [#122895](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/122895)
  [`49b8c7658f3b5`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/49b8c7658f3b5) -
  [ED-24173] bump @atlaskit/adf-schema to 40.3.0 and @atlassian/adf-schema-json to 1.18.0

### Patch Changes

- Updated dependencies

## 1.4.4

### Patch Changes

- Updated dependencies

## 1.4.3

### Patch Changes

- Updated dependencies

## 1.4.2

### Patch Changes

- Updated dependencies

## 1.4.1

### Patch Changes

- [#114548](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/114548)
  [`8b2d47bffb50e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8b2d47bffb50e) -
  bump adf-schema version
- Updated dependencies

## 1.4.0

### Minor Changes

- [#115247](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/115247)
  [`251d23ff9e6c8`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/251d23ff9e6c8) -
  upgrade adf-schema version to 38.0.0

### Patch Changes

- Updated dependencies

## 1.3.1

### Patch Changes

- Updated dependencies

## 1.3.0

### Minor Changes

- [#114156](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/114156)
  [`bc6a63af2d1d0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/bc6a63af2d1d0) -
  Bump adf-schema to 37.0.0 and adf-schema-json to 1.16.0

### Patch Changes

- Updated dependencies

## 1.2.3

### Patch Changes

- Updated dependencies

## 1.2.2

### Patch Changes

- [#102478](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/102478)
  [`3378951608b0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3378951608b0) -
  [ED-23332] Update adf-schema package to 36.10.1
- Updated dependencies

## 1.2.1

### Patch Changes

- [#101524](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/101524)
  [`4821570088e6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4821570088e6) -
  ED-23362 Bump ADF schema to version 36.8.1 and add support for adf validation and transformation

## 1.2.0

### Minor Changes

- [#99579](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/99579)
  [`f222af5687e9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f222af5687e9) -
  Bump adf-schema to 36.3.0 and adf-schema-json to 1.14.0

### Patch Changes

- Updated dependencies

## 1.1.8

### Patch Changes

- Updated dependencies

## 1.1.7

### Patch Changes

- [#98080](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/98080)
  [`23c03580e38c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/23c03580e38c) -
  [ux] [ED-23247] Allow floating toolbar copy buttons in live pages view mode.

## 1.1.6

### Patch Changes

- [#97599](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/97599)
  [`32c3130b08fe`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/32c3130b08fe) -
  [ED-22282] Bump adf-schema to 36.1.0

## 1.1.5

### Patch Changes

- [#97698](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/97698)
  [`1c7b378c0d3b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1c7b378c0d3b) -
  [HOT-108999] We had an incident where the cursor jumps back a character in table headers for any
  language triggering composition on an empty line.This was fixed in a patch bump of
  prosemirror-view. https://github.com/ProseMirror/prosemirror-view/compare/1.33.4...1.33.5

## 1.1.4

### Patch Changes

- Updated dependencies

## 1.1.3

### Patch Changes

- [#96237](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/96237)
  [`0401e7b5a88e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0401e7b5a88e) -
  [ED-23102] Bump ADF schema to version 35.12.2

## 1.1.2

### Patch Changes

- [#94901](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/94901)
  [`da964fcdc828`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/da964fcdc828) -
  [ED-23097] Bump ADF schema to version 35.12.1

## 1.1.1

### Patch Changes

- [#93689](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/93689)
  [`5ba5d2b4a9ac`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5ba5d2b4a9ac) -
  Updating adf-schema version to 35.10.0

## 1.1.0

### Minor Changes

- [#91934](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/91934)
  [`b76a78c6a199`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b76a78c6a199) -
  bumped editor-prosemirror version to 4.0.0

### Patch Changes

- Updated dependencies

## 1.0.8

### Patch Changes

- [#92426](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/92426)
  [`32c76c7c225c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/32c76c7c225c) -
  Bump adf-schema to 35.9.2 to support table alignment options

## 1.0.7

### Patch Changes

- [#91106](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/91106)
  [`b6ffa30186b9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b6ffa30186b9) -
  Bump ADF-schema package to version 35.0.0
- Updated dependencies

## 1.0.6

### Patch Changes

- [#86724](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/86724)
  [`718a9aa2424d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/718a9aa2424d) -
  [ED-22607] Remove references to maxFrames for multi bodied extensions and bump adf-schema from
  35.7.0 to 35.8.0

## 1.0.5

### Patch Changes

- [#81777](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/81777)
  [`c6d7a5378751`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c6d7a5378751) -
  Bump adf-schema to 35.7.0

## 1.0.4

### Patch Changes

- [#83116](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/83116)
  [`8d4e99057fe0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8d4e99057fe0) -
  Upgrade Typescript from `4.9.5` to `5.4.2`

## 1.0.3

### Patch Changes

- [#80679](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/80679)
  [`104eb9443b7e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/104eb9443b7e) -
  ED-22553 Updating adf-schema version to 35.6.0

## 1.0.2

### Patch Changes

- [#78224](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/78224)
  [`6b4c9dd4ad34`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6b4c9dd4ad34) -
  ED-22219: adf-schema updated to 35.5.2
- Updated dependencies

## 1.0.1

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

## 0.1.17

### Patch Changes

- [#68572](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/68572)
  [`15d407fe5143`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/15d407fe5143) -
  Upgrading @atlaskit/editor-prosemirror dependency

## 0.1.16

### Patch Changes

- [#70152](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/70152)
  [`53ed3673df28`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/53ed3673df28) -
  Updating adf-schema version to 35.5.1

## 0.1.15

### Patch Changes

- Updated dependencies

## 0.1.14

### Patch Changes

- [#65802](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/65802)
  [`438ead060875`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/438ead060875) -
  Ensure all editor plugins are marked as singletons

## 0.1.13

### Patch Changes

- [#65031](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/65031)
  [`a00094111b5a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a00094111b5a) -
  ED-21609 Update adf-schema to 35.3.0
- Updated dependencies

## 0.1.12

### Patch Changes

- [#62165](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/62165)
  [`b44ac0968d79`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b44ac0968d79) -
  [ED-21562] Bump @atlaskit/adf-schema to 35.2.0 for border mark update

## 0.1.11

### Patch Changes

- [#60808](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/60808)
  [`f509a21be124`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f509a21be124) -
  ED-21506: @atlaskit/adf-schema upgraded to 35.1.1 to support renderer for MBE

## 0.1.10

### Patch Changes

- [#58246](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/58246)
  [`a381b2599716`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a381b2599716) -
  ED-21371 Update adf-schema to 35.1.0

## 0.1.9

### Patch Changes

- Updated dependencies

## 0.1.8

### Patch Changes

- [#59147](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/59147)
  [`f12e489f23b0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f12e489f23b0) -
  Re-build and deploy packages to NPM to resolve React/Compiled not found error (HOT-106483).

## 0.1.7

### Patch Changes

- [#58763](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/58763)
  [`0fdbd64522bf`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0fdbd64522bf) -
  update ADF schema

## 0.1.6

### Patch Changes

- [#56790](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/56790)
  [`ff577a7969d4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ff577a7969d4) -
  ED-21266: Updated @atlaskit/adf-schema to 34.0.1

## 0.1.5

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

## 0.1.4

### Patch Changes

- [#43417](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43417)
  [`3f3c17f0273`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3f3c17f0273) - ED-20971
  Upgrade adf-schema package to ^34.0.0

## 0.1.3

### Patch Changes

- Updated dependencies

## 0.1.2

### Patch Changes

- [#43379](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43379)
  [`482c025520d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/482c025520d) - ED-20763
  Upgrade ADF schema version to 33.2.3 for MBE nodes.
- Updated dependencies

## 0.1.1

### Patch Changes

- [#42754](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42754)
  [`b2396966987`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b2396966987) - use 'as'
  type assertion rather than angle brackets
