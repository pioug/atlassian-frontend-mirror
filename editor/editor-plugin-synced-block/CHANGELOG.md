# @atlaskit/editor-plugin-synced-block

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

- Updated dependencies

## 39.0.1

### Patch Changes

- Updated dependencies

## 39.0.0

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

- [`e00beb960c566`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e00beb960c566) -
  Clean up experiment `platform_editor_synced_block_remove_new_tag`: the "New" lozenge is no longer
  shown on synced block entry points (block menu, quick insert).
- Updated dependencies

## 37.0.3

### Patch Changes

- Updated dependencies

## 37.0.2

### Patch Changes

- Updated dependencies

## 37.0.1

### Patch Changes

- [`4574ee7e88483`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4574ee7e88483) -
  Enable noUncheckedIndexedAccess in 72 Editor workspaces.
- Updated dependencies

## 37.0.0

### Patch Changes

- Updated dependencies

## 36.0.17

### Patch Changes

- [`12b208fe95c64`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/12b208fe95c64) -
  Add the `toggleBlockMenu` command to the block menu plugin and use it in place of the block
  controls command
- Updated dependencies

## 36.0.16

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

- Updated dependencies

## 36.0.12

### Patch Changes

- Updated dependencies

## 36.0.11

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

- [`a28eb8a93526f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a28eb8a93526f) -
  Clean up the fully rolled out platform_editor_blocks_patch_11 experiment.

  Remove the unused `syncBlockMessages.syncedLocationDropdownRequestAccess` descriptor. Consumers of
  the old label should use `syncedLocationDropdownRestrictedContent` for inaccessible synced
  locations.

- Updated dependencies

## 34.0.6

### Patch Changes

- Updated dependencies

## 34.0.5

### Patch Changes

- Updated dependencies

## 34.0.4

### Patch Changes

- [`639588b7e8e07`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/639588b7e8e07) -
  EDITOR-10539: always restore the original content when undoing a source synced block creation. The
  EDITOR-8863 fix (replay the undo after the confirmed backend delete, unwrap instead of delete on
  redo, and close the block menu once the confirmed change lands) was gated on the
  `platform_editor_blocks_exp_patch_10` experiment, which has since been archived, so the legacy
  path that deleted the whole block (e.g. a table) ran again. The gate is removed and the fixed path
  now always runs.
- Updated dependencies

## 34.0.3

### Patch Changes

- Updated dependencies

## 34.0.2

### Patch Changes

- Updated dependencies

## 34.0.1

### Patch Changes

- Updated dependencies

## 34.0.0

### Patch Changes

- Updated dependencies

## 33.1.2

### Patch Changes

- Updated dependencies

## 33.1.1

### Patch Changes

- Updated dependencies

## 33.1.0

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

- Updated dependencies

## 33.0.1

### Patch Changes

- Updated dependencies

## 33.0.0

### Patch Changes

- Updated dependencies

## 32.0.17

### Patch Changes

- Updated dependencies

## 32.0.16

### Patch Changes

- Updated dependencies

## 32.0.15

### Patch Changes

- Updated dependencies

## 32.0.14

### Patch Changes

- Updated dependencies

## 32.0.13

### Patch Changes

- Updated dependencies

## 32.0.12

### Patch Changes

- Updated dependencies

## 32.0.11

### Patch Changes

- Updated dependencies

## 32.0.10

### Patch Changes

- Updated dependencies

## 32.0.9

### Patch Changes

- Updated dependencies

## 32.0.8

### Patch Changes

- Updated dependencies

## 32.0.7

### Patch Changes

- Updated dependencies

## 32.0.6

### Patch Changes

- Updated dependencies

## 32.0.5

### Patch Changes

- Updated dependencies

## 32.0.4

### Patch Changes

- Updated dependencies

## 32.0.3

### Patch Changes

- Updated dependencies

## 32.0.2

### Patch Changes

- Updated dependencies

## 32.0.1

### Patch Changes

- Updated dependencies

## 32.0.0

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

- [`8bdae43216aac`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8bdae43216aac) -
  Set `registeredKey` on legacy quick insert items and toolbar `+` items: the key of the matching
  item in the registered quick insert menu, so analytics can name native items the same way in both
  menus.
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

- Updated dependencies

## 31.0.8

### Patch Changes

- Updated dependencies

## 31.0.7

### Patch Changes

- Updated dependencies

## 31.0.6

### Patch Changes

- [`dfec6b03306db`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dfec6b03306db) -
  Clean up experiment `editor-synced-block-same-page-sync`
- Updated dependencies

## 31.0.5

### Patch Changes

- [`046ad3e81b014`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/046ad3e81b014) -
  Remove the shipped platform_editor_blocks_patch_12 experiment and retain the enabled synced block
  behavior.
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

- [`cabf3c7e59b8d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cabf3c7e59b8d) -
  Remove internal uses of the always-true `areToolbarFlagsEnabled` helper and delete legacy toolbar
  code that only rendered when it returned false (`ScrollButtons`, `LinkToolbarAppearance`,
  `HyperlinkToolbarAppearance` and the media `LayoutGroup`).
- Updated dependencies

## 30.0.0

### Patch Changes

- Updated dependencies

## 29.1.0

### Minor Changes

- [`c13b574ab38d2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c13b574ab38d2) -
  Declare the workspace dependencies used by package source and emitted types so isolated
  installations can resolve them.

### Patch Changes

- Updated dependencies

## 29.0.0

### Patch Changes

- Updated dependencies

## 28.0.34

### Patch Changes

- Updated dependencies

## 28.0.33

### Patch Changes

- Updated dependencies

## 28.0.32

### Patch Changes

- Updated dependencies

## 28.0.31

### Patch Changes

- Updated dependencies

## 28.0.30

### Patch Changes

- Updated dependencies

## 28.0.29

### Patch Changes

- Updated dependencies

## 28.0.28

### Patch Changes

- Updated dependencies

## 28.0.27

### Patch Changes

- Updated dependencies

## 28.0.26

### Patch Changes

- [`e0fb460e4c662`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e0fb460e4c662) -
  Use named dropdown menu component imports from their dedicated export paths.
- Updated dependencies

## 28.0.25

### Patch Changes

- Updated dependencies

## 28.0.24

### Patch Changes

- [`c17aea7934635`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c17aea7934635) -
  Use named dropdown-menu imports.
- Updated dependencies

## 28.0.23

### Patch Changes

- Updated dependencies

## 28.0.22

### Patch Changes

- Updated dependencies

## 28.0.21

### Patch Changes

- Updated dependencies

## 28.0.20

### Patch Changes

- Updated dependencies

## 28.0.19

### Patch Changes

- Updated dependencies

## 28.0.18

### Patch Changes

- Updated dependencies

## 28.0.17

### Patch Changes

- Updated dependencies

## 28.0.16

### Patch Changes

- Updated dependencies

## 28.0.15

### Patch Changes

- Updated dependencies

## 28.0.14

### Patch Changes

- Updated dependencies

## 28.0.13

### Patch Changes

- Updated dependencies

## 28.0.12

### Patch Changes

- Updated dependencies

## 28.0.11

### Patch Changes

- [`6e0fa99ec8f01`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6e0fa99ec8f01) -
  Delete unreachable source files
- Updated dependencies

## 28.0.10

### Patch Changes

- Updated dependencies

## 28.0.9

### Patch Changes

- Updated dependencies

## 28.0.8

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

- Updated dependencies

## 28.0.1

### Patch Changes

- Updated dependencies

## 28.0.0

### Patch Changes

- [`7e91f3141329d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7e91f3141329d) -
  Decouple Quick Insert menu rendering and interaction from typeahead under the existing
  `platform_editor_slash_command` experiment.
- Updated dependencies

## 27.0.9

### Patch Changes

- [`61a54182e0115`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/61a54182e0115) -
  Hide synced block New badges across insertion and block menus behind the
  platform_editor_synced_block_remove_new_tag experiment.
- Updated dependencies

## 27.0.8

### Patch Changes

- Updated dependencies

## 27.0.7

### Patch Changes

- [`bb942625d4990`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bb942625d4990) -
  Clean up the shipped synced block node types experiment, retaining node type collection for
  content conversions.
- Updated dependencies

## 27.0.6

### Patch Changes

- Updated dependencies

## 27.0.5

### Patch Changes

- Updated dependencies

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

- [`ab1712cdf840c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ab1712cdf840c) -
  Select reference synced blocks when clicking anywhere in the block under
  platform_editor_blocks_patch_11.
- Updated dependencies

## 27.0.0

### Patch Changes

- Updated dependencies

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

## 25.0.10

### Patch Changes

- Updated dependencies

## 25.0.9

### Patch Changes

- Updated dependencies

## 25.0.8

### Patch Changes

- [`72b41803e7b84`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/72b41803e7b84) -
  Quick insert menu: render lozenges for extension items, restore the New lozenge on Synced block,
  and add a New lozenge, preview image and By Atlassian attribution to Block Template Gallery

## 25.0.7

### Patch Changes

- [`3268110f0c1c7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3268110f0c1c7) -
  Measure the synced locations dropdown once per opening so it can flip above the toolbar, behind
  platform_editor_blocks_patch_12.
- Updated dependencies

## 25.0.6

### Patch Changes

- Updated dependencies

## 25.0.5

### Patch Changes

- Updated dependencies

## 25.0.4

### Patch Changes

- Updated dependencies

## 25.0.3

### Patch Changes

- Updated dependencies

## 25.0.2

### Patch Changes

- Updated dependencies

## 25.0.1

### Patch Changes

- Updated dependencies

## 25.0.0

### Patch Changes

- Updated dependencies

## 24.0.10

### Patch Changes

- Updated dependencies

## 24.0.9

### Patch Changes

- Updated dependencies

## 24.0.8

### Patch Changes

- Updated dependencies

## 24.0.7

### Patch Changes

- [`63c2a47db7f66`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/63c2a47db7f66) -
  Pass the current editor document into the lookup for synced locations behind
  platform_editor_blocks_patch_12, including references added, removed, or unsynced before saving.
  Reconcile saved references with the current document, preserving locations on other documents.
- Updated dependencies

## 24.0.6

### Patch Changes

- Updated dependencies

## 24.0.5

### Patch Changes

- Updated dependencies

## 24.0.4

### Patch Changes

- Updated dependencies

## 24.0.3

### Patch Changes

- [`f53a04e7c8b40`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f53a04e7c8b40) -
  Restore the editor-synced-block-same-page-sync experiment guards to prevent Jira fetch-only
  renderers from entering the same-document write-provider path.
- Updated dependencies

## 24.0.2

### Patch Changes

- Updated dependencies

## 24.0.1

### Patch Changes

- Updated dependencies

## 24.0.0

### Patch Changes

- [`8de064ccdb113`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8de064ccdb113) -
  Prevent native editing of reference synced block content and error messages and synchronize native
  reference text selection with ProseMirror so normal editor deletion handles the containing
  reference and preserving text selection and link interactions behind the
  platform_editor_blocks_patch_11 experiment.
- Updated dependencies

## 23.0.4

### Patch Changes

- [`59547e8338ae0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/59547e8338ae0) -
  Clean up feature gate `platform_editor_blocks_patch_8`
- Updated dependencies

## 23.0.3

### Patch Changes

- Updated dependencies

## 23.0.2

### Patch Changes

- Updated dependencies

## 23.0.1

### Patch Changes

- [`44a5b8ace2ac3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/44a5b8ace2ac3) -
  Clean up experiment `editor-synced-block-same-page-sync`
- Updated dependencies

## 23.0.0

### Patch Changes

- Updated dependencies

## 22.0.5

### Patch Changes

- Updated dependencies

## 22.0.4

### Patch Changes

- Updated dependencies

## 22.0.3

### Patch Changes

- Updated dependencies

## 22.0.2

### Patch Changes

- Updated dependencies

## 22.0.1

### Patch Changes

- [`a5e4fa298e7ad`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a5e4fa298e7ad) -
  [EDITOR-8408] Synced locations that the viewer cannot access now show as 'Restricted content' with
  a lock icon, link to the restricted page, and never expose the current page's title. They still
  count in the synced locations total and the delete warning. Behind the
  platform_editor_blocks_patch_11 experiment.
- Updated dependencies

## 22.0.0

### Patch Changes

- Updated dependencies

## 21.0.2

### Patch Changes

- [`21140f5f58c3f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/21140f5f58c3f) -
  EDITOR-9292: Synced locations show the Jira work item avatar for every issue type, matching smart
  links and breadcrumbs, behind the platform_editor_blocks_patch_11 experiment.
- Updated dependencies

## 21.0.1

### Patch Changes

- Updated dependencies

## 21.0.0

### Patch Changes

- [`55e90d4321606`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/55e90d4321606) -
  Clean up experiment platform_editor_sync_block_activation.
- Updated dependencies

## 20.1.5

### Patch Changes

- Updated dependencies

## 20.1.4

### Patch Changes

- [`feeef61c773db`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/feeef61c773db) -
  Clean up feature gate `platform_editor_blocks_patch_7`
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

- [`70b2bc3a11027`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/70b2bc3a11027) -
  [ux] EDITOR-9295 Link the unsaved Jira source from the "Pasted from unsaved item" flag, behind
  `editor_synced_blocks_jira_custom_rich_text`. Adds optional `resourceId` to `ActiveFlag`.

### Patch Changes

- Updated dependencies

## 20.0.11

### Patch Changes

- Updated dependencies

## 20.0.10

### Patch Changes

- Updated dependencies

## 20.0.9

### Patch Changes

- Updated dependencies

## 20.0.8

### Patch Changes

- Updated dependencies

## 20.0.7

### Patch Changes

- Updated dependencies

## 20.0.6

### Patch Changes

- [`8013afd2c90d0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8013afd2c90d0) -
  Add Jira synced block copy guidance behind the platform_editor_blocks_patch_11 experiment.
- Updated dependencies

## 20.0.5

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

## 19.0.4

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

## 18.0.0

### Patch Changes

- Updated dependencies

## 17.0.10

### Patch Changes

- Updated dependencies

## 17.0.9

### Patch Changes

- [`ef5742162c47b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ef5742162c47b) -
  EDITOR-9184: Make the synced locations dropdown field-aware for Jira work items, behind the
  `editor_synced_blocks_jira_custom_rich_text` experiment. Each Jira location's title and tooltip
  name the work item field holding the block, a location in the field being viewed reads "This work
  item field" and one in another field of the same work item reads "This work item"; `editor-common`
  gains the three `syncBlockMessages` descriptors this uses. With the experiment off the dropdown
  renders as before.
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

## 16.0.16

### Patch Changes

- Updated dependencies

## 16.0.15

### Patch Changes

- Updated dependencies

## 16.0.14

### Patch Changes

- [`88fb7a8d4013a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/88fb7a8d4013a) -
  [ux] Add optional light and dark preview URLs to slash-command menu items and pass theme-aware
  previews to supported commands when the `platform_editor_slash_command` experiment is enabled.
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

- [`0165bd2a039d1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0165bd2a039d1) -
  Clean up feature gate `platform_editor_blocks_patch_9`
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

- [`db3dc405020c5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/db3dc405020c5) -
  Fix undo of a source synced block creation deleting the converted content (e.g. a table). Behind
  the `platform_editor_blocks_exp_patch_10` experiment, once the deletion is confirmed and persisted
  the undo is replayed against the live editor state instead of recomputing a whole-node delete, and
  a redo of the creation unwraps the block instead of deleting its content.
  `@atlaskit/editor-plugin-history` gains an `undo` `EditorCommand` that builds the next history
  undo onto a given transaction. EDITOR-8863

### Patch Changes

- [`abbc0c11100c8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/abbc0c11100c8) -
  EDITOR-8863: replace platform_editor_blocks_patch_10 feature gate with
  platform_editor_blocks_exp_patch_10 experiment for block menu close on confirmed sync block
  deletion
- [`b12eed2cd2633`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b12eed2cd2633) -
  Add node type analytics for non-empty synced block conversions behind the
  platform_editor_sync_block_node_types experiment.
- Updated dependencies

## 15.0.10

### Patch Changes

- Updated dependencies

## 15.0.9

### Patch Changes

- Updated dependencies

## 15.0.8

### Patch Changes

- Updated dependencies

## 15.0.7

### Patch Changes

- Updated dependencies

## 15.0.6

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

### Minor Changes

- [`149408be91016`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/149408be91016) -
  Thread the reference node's `localId` through the editor synced-block rendering path so products
  can namespace heading ids inside synced block content.

  `SyncedBlockRendererProps` gains an optional `localId`, which `SyncBlockRendererWrapper` now
  forwards to the product-supplied `syncedBlockRenderer`. `SyncedBlockRenderer` accepts a matching
  `localId` prop and passes it to `renderSyncedBlockContent` as `headingIdPrefix`.

  This mirrors the existing view-page node component behaviour. Heading ids are still only emitted
  when a prefix is supplied alongside `allowHeadingAnchorLinks`, so there is no change for consumers
  that do not pass `localId`.

  Confluence enables the new Table of Contents and heading-anchor behavior behind the
  `confluence_toc_synced_block_exp` experiment.

### Patch Changes

- Updated dependencies

## 14.0.27

### Patch Changes

- Updated dependencies

## 14.0.26

### Patch Changes

- Updated dependencies

## 14.0.25

### Patch Changes

- Updated dependencies

## 14.0.24

### Patch Changes

- Updated dependencies

## 14.0.23

### Patch Changes

- Updated dependencies

## 14.0.22

### Patch Changes

- Updated dependencies

## 14.0.21

### Patch Changes

- [`83985c2dddc58`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/83985c2dddc58) -
  Fix the block menu staying open after deleting a source synced block via its delete button. The
  delete now closes the block menu once the confirmed deletion lands, behind the
  platform_editor_blocks_patch_10 gate.
- Updated dependencies

## 14.0.20

### Patch Changes

- Updated dependencies

## 14.0.19

### Patch Changes

- [`167dc88b2c79c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/167dc88b2c79c) -
  Show unpublished state in synced-block labels and open the publish tooltip from the whole label,
  behind the `editor-synced-block-same-page-sync` experiment
- Updated dependencies

## 14.0.18

### Patch Changes

- Updated dependencies

## 14.0.17

### Patch Changes

- Updated dependencies

## 14.0.16

### Patch Changes

- Updated dependencies

## 14.0.15

### Patch Changes

- [`ec66928dbdbeb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ec66928dbdbeb) -
  For the platform_editor_slash_command experiment, reorder Structure items, update slash-command
  icons, move Jira work items to Data & Charts, and move Create Jira work item and Mention to
  Structure. Use BlockSyncedIcon for the Synced block command.
- Updated dependencies

## 14.0.14

### Patch Changes

- Updated dependencies

## 14.0.13

### Patch Changes

- Updated dependencies

## 14.0.12

### Patch Changes

- [`90712d67e0e35`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/90712d67e0e35) -
  Show local unpublished synced block content and publication guidance behind
  editor-synced-block-same-page-sync.
- Updated dependencies

## 14.0.11

### Patch Changes

- Updated dependencies

## 14.0.10

### Patch Changes

- Updated dependencies

## 14.0.9

### Patch Changes

- Updated dependencies

## 14.0.8

### Patch Changes

- Updated dependencies

## 14.0.7

### Patch Changes

- Updated dependencies

## 14.0.6

### Patch Changes

- Updated dependencies

## 14.0.5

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

- Updated dependencies

## 14.0.0

### Patch Changes

- Updated dependencies

## 13.0.21

### Patch Changes

- Updated dependencies

## 13.0.20

### Patch Changes

- Updated dependencies

## 13.0.19

### Patch Changes

- [`656801b9e097c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/656801b9e097c) -
  VOLTC-331 - Migrate updated package usage in platform/editor: rewrite barrel imports of
  voltCompliant provider packages to deep/subpath imports (consumer-side debarrel). No public API
  changes.
- Updated dependencies

## 13.0.18

### Patch Changes

- Updated dependencies

## 13.0.17

### Patch Changes

- Updated dependencies

## 13.0.16

### Patch Changes

- [`ec69e45a298f2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ec69e45a298f2) -
  [ux] Preserve synced block breakout width behind `platform_editor_blocks_patch_8`.
- Updated dependencies

## 13.0.15

### Patch Changes

- Updated dependencies

## 13.0.14

### Patch Changes

- [`9a3a071d7fcce`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9a3a071d7fcce) -
  Fix Safari synced block copying when `platform_editor_blocks_patch_9` is enabled.
  `copyDomNodeWithResult` exposes synchronous Patch 9 failures while `copyDomNode` retains its
  existing void API.
- Updated dependencies

## 13.0.13

### Patch Changes

- Updated dependencies

## 13.0.12

### Patch Changes

- Updated dependencies

## 13.0.11

### Patch Changes

- Updated dependencies

## 13.0.10

### Patch Changes

- Updated dependencies

## 13.0.9

### Patch Changes

- Updated dependencies

## 13.0.8

### Patch Changes

- Updated dependencies

## 13.0.7

### Patch Changes

- Updated dependencies

## 13.0.6

### Patch Changes

- Updated dependencies

## 13.0.5

### Patch Changes

- [`da4407c437f48`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/da4407c437f48) -
  Always register synced-block quick insert when enabled by the current slash-command and
  source-creation controls.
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

- [`4273da2e1a648`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4273da2e1a648) -
  Register native Quick Insert items behind `platform_editor_slash_command`.
- Updated dependencies

## 13.0.0

### Patch Changes

- Updated dependencies

## 12.1.0

### Minor Changes

- [`da5eaf0bc37da`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/da5eaf0bc37da) -
  Clean up the platform_editor_editor_ssr_streaming experiment. The SSR streaming code paths are now
  permanent and the isSSRStreaming() utility has been removed from
  @atlaskit/editor-common/core-utils.

### Patch Changes

- Updated dependencies

## 12.0.12

### Patch Changes

- Updated dependencies

## 12.0.11

### Patch Changes

- Updated dependencies

## 12.0.10

### Patch Changes

- Updated dependencies

## 12.0.9

### Patch Changes

- [`0d9249f213c55`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0d9249f213c55) -
  Preserve source block content when unsyncing

## 12.0.8

### Patch Changes

- [`1f0dab65b6efd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1f0dab65b6efd) -
  Remove unreachable cut-handling branch and duplicated synced block node view setup left over from
  feature gate cleanup
- Updated dependencies

## 12.0.7

### Patch Changes

- Updated dependencies

## 12.0.6

### Patch Changes

- [`0b4753c0a8c07`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0b4753c0a8c07) -
  Clean up feature gates from completed rollout
- Updated dependencies

## 12.0.5

### Patch Changes

- Updated dependencies

## 12.0.4

### Patch Changes

- [`b0b3eb20766c7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b0b3eb20766c7) -
  [ux] Align the activation synced locations dropdown with the floating toolbar.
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

### Patch Changes

- Updated dependencies

## 11.0.11

### Patch Changes

- [`2716a922a3300`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2716a922a3300) -
  Align the synced locations empty-state illustration with light and dark theme tokens.
- Updated dependencies

## 11.0.10

### Patch Changes

- Updated dependencies

## 11.0.9

### Patch Changes

- Updated dependencies

## 11.0.8

### Patch Changes

- [`c32d495837a60`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c32d495837a60) -
  [ux] Clear the red destructive highlight on a synced block when the delete confirmation is
  cancelled
- Updated dependencies

## 11.0.7

### Patch Changes

- Updated dependencies

## 11.0.6

### Patch Changes

- Updated dependencies

## 11.0.5

### Patch Changes

- [`918ee54b672aa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/918ee54b672aa) -
  Fix synced block delete modal reference counts
- Updated dependencies

## 11.0.4

### Patch Changes

- Updated dependencies

## 11.0.3

### Patch Changes

- [`7167e21d35f98`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7167e21d35f98) -
  Include the source block in synced location toolbar counts and explain the empty state in a
  tooltip
- Updated dependencies

## 11.0.2

### Patch Changes

- Updated dependencies

## 11.0.1

### Patch Changes

- [`72f7cec91a1d4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/72f7cec91a1d4) -
  Remove the `editor_synced_block_perf` experiment. The lazy node-view init and cached
  status-decoration apply path are now always on, and the legacy full-document `descendants()`
  decoration walk has been removed.
- [`72f7cec91a1d4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/72f7cec91a1d4) -
  Remove the `platform_synced_block_use_new_source_nodeview` experiment. The new source node view is
  now always used and the superseded implementation has been deleted.
- Updated dependencies

## 11.0.0

### Patch Changes

- Updated dependencies

## 10.8.5

### Patch Changes

- Updated dependencies

## 10.8.4

### Patch Changes

- [`956983518bdcb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/956983518bdcb) -
  Fix synced locations empty state colors in dark mode

## 10.8.3

### Patch Changes

- [`2bba789b40ef3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2bba789b40ef3) -
  [EDITOR-8406] Behind the `platform_editor_sync_block_activation` experiment, rename the synced
  block block-menu copy action from "Copy synced block" to "Copy to sync". Existing terminology and
  behaviour remain unchanged outside the experiment.

## 10.8.2

### Patch Changes

- Updated dependencies

## 10.8.1

### Patch Changes

- Updated dependencies

## 10.8.0

### Minor Changes

- [`ff72ee885c82b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ff72ee885c82b) -
  [ux] Prompt users with a feedback flag after undoing or deleting a synced block, and open the
  product feedback collector only when they choose Give feedback. Keep the prompt UI and scoped
  action alignment in the synced block plugin while preserving Flag's built-in action buttons.

  Products check and persist the prompt allowance around the shared flag lifecycle:

  ```ts
  {
  	shouldShowFeedbackPrompt: () => !feedbackStorage.has('prompt-shown'),
  	onFeedbackPromptShown: () => feedbackStorage.set('prompt-shown', true),
  	onGiveFeedback: (context) => openFeedbackCollector(context),
  }
  ```

### Patch Changes

- [`17014b0e91a7f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/17014b0e91a7f) -
  Update the synced locations activation empty state
- [`b4e3664f1eb3c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b4e3664f1eb3c) -
  Keep the source sync block placeholder within narrow containers
- [`04f47b1369740`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/04f47b1369740) -
  Clarify source synced block labels and show more of referenced titles
- Updated dependencies

## 10.7.3

### Patch Changes

- [`472c37e82078b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/472c37e82078b) -
  [ux] Fixed the source synced block placeholder disappearing after placing the cursor inside an
  empty block and then clicking away from the editor.
- Updated dependencies

## 10.7.2

### Patch Changes

- Updated dependencies

## 10.7.1

### Patch Changes

- Updated dependencies

## 10.7.0

### Minor Changes

- [`51c33ef5349b6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/51c33ef5349b6) -
  Enable compatibility with React 19.2.0

### Patch Changes

- Updated dependencies

## 10.6.2

### Patch Changes

- [`1207d5bc1e287`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1207d5bc1e287) -
  Show zero synced locations immediately for newly inserted source blocks
- Updated dependencies

## 10.6.1

### Patch Changes

- Updated dependencies

## 10.6.0

### Minor Changes

- [`564443b22eeeb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/564443b22eeeb) -
  Fix source synced block unsync deleting the entire block and its content instead of unwrapping it
  when the cursor is inside the block (behind `platform_editor_blocks_patch_6`).

  This release also adds a new `./types` subpath export so consumers can import the `SyncBlockAttrs`
  type without reaching into the package internals:

  ```ts
  import type { SyncBlockAttrs } from '@atlaskit/editor-plugin-synced-block/types';
  ```

### Patch Changes

- Updated dependencies

## 10.5.0

### Minor Changes

- [`3d4d7717366f7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3d4d7717366f7) -
  Prompt for feedback after eligible synced block deletion or undo

### Patch Changes

- Updated dependencies

## 10.4.7

### Patch Changes

- [`d9e8a63a60b63`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d9e8a63a60b63) -
  Keep the placeholder visible in empty source synced blocks for the sync block activation treatment
  while preserving the existing placeholder behavior in the control.

## 10.4.6

### Patch Changes

- Updated dependencies

## 10.4.5

### Patch Changes

- Updated dependencies

## 10.4.4

### Patch Changes

- Updated dependencies

## 10.4.3

### Patch Changes

- [`8b49fc1fd582e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8b49fc1fd582e) -
  Show the number of synced block references in the floating toolbar when the sync block activation
  experiment is enabled.
- Updated dependencies

## 10.4.2

### Patch Changes

- Updated dependencies

## 10.4.1

### Patch Changes

- [`67ae1e14e8090`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/67ae1e14e8090) -
  Revert persistent placeholder decorations for empty source synced blocks while retaining the sync
  block activation experiment setup.

## 10.4.0

### Minor Changes

- [`b0cecd4d5b970`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b0cecd4d5b970) -
  Add a product feedback trigger to synced block overflow actions.

### Patch Changes

- Updated dependencies

## 10.3.9

### Patch Changes

- Updated dependencies

## 10.3.8

### Patch Changes

- Updated dependencies

## 10.3.7

### Patch Changes

- Updated dependencies

## 10.3.6

### Patch Changes

- Updated dependencies

## 10.3.5

### Patch Changes

- [`ead18351c8a3c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ead18351c8a3c) -
  Add educational guidance to synced block copy confirmation flags in the activation experiment.
- Updated dependencies

## 10.3.4

### Patch Changes

- Updated dependencies

## 10.3.3

### Patch Changes

- Updated dependencies

## 10.3.2

### Patch Changes

- Updated dependencies

## 10.3.1

### Patch Changes

- Updated dependencies

## 10.3.0

### Minor Changes

- [`550cda5b8889d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/550cda5b8889d) -
  Add a stable selector for the Copy to sync action

  ```ts
  SYNCED_BLOCK_BUTTON_TEST_ID.syncedBlockToolbarCopy; // 'synced-block-copy-btn'
  ```

## 10.2.16

### Patch Changes

- Updated dependencies

## 10.2.15

### Patch Changes

- Updated dependencies

## 10.2.14

### Patch Changes

- Updated dependencies

## 10.2.13

### Patch Changes

- [`3574c94470487`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3574c94470487) -
  Add `blockTypeMessages.syncedBlockQuickInsertTitle` for noun-form synced block labels, for example
  `formatMessage(blockTypeMessages.syncedBlockQuickInsertTitle)`, and use it in quick insert under
  the activation experiment.
- [`abf715708f186`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/abf715708f186) -
  Move synced block Delete into an overflow menu for activation experiment users
- Updated dependencies

## 10.2.12

### Patch Changes

- Updated dependencies

## 10.2.11

### Patch Changes

- [`a3bbfab896310`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a3bbfab896310) -
  Replace feature gate `confluence_frontend_native_tabs_extension` with experiment
  `confluence_native_tabs_experiment` using `expValEquals` from
  `@atlaskit/tmp-editor-statsig/exp-val-equals`. Usage:
  `expValEquals('confluence_native_tabs_experiment', 'isEnabled', true)`.
- Updated dependencies

## 10.2.10

### Patch Changes

- [`abfc496602dcb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/abfc496602dcb) -
  [ux] Fix the "when the page is published" link in the unpublished synced block reference error
  card. Links rendered inside the reference sync block's contentEditable island did not navigate on
  click (the browser placed the caret instead); anchor navigation is now re-triggered on click, and
  interactive elements show the pointer cursor rather than the text cursor. Both behaviours are
  gated behind the `platform_editor_sync_block_activation` experiment.
- Updated dependencies

## 10.2.9

### Patch Changes

- Updated dependencies

## 10.2.8

### Patch Changes

- [`c1e8426f607ad`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c1e8426f607ad) -
  [EDITOR-8060] Behind the `platform_editor_sync_block_activation` experiment, the synced block
  floating toolbar copy button is now the primary action: it shows a visible "Copy to sync" label
  and is moved to the first position, ahead of the informational synced-location dropdown. Existing
  behaviour is unchanged for users outside the experiment.
- Updated dependencies

## 10.2.7

### Patch Changes

- Updated dependencies

## 10.2.6

### Patch Changes

- Updated dependencies

## 10.2.5

### Patch Changes

- [`12355710b809c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/12355710b809c) -
  Add the `platform_editor_sync_block_activation` boolean experiment API to
  `@atlaskit/tmp-editor-statsig` for Confluence sync block activation checks. Consumers can gate
  sync block activation behavior with
  `expValEquals('platform_editor_sync_block_activation', 'isEnabled', true)`, for example to keep
  source synced block placeholders visible only while the activation experiment is enabled.

  Decoration-based placeholders now remain visible for empty source synced blocks while activation
  is enabled.

  The bodied synced block source nodeview now keeps its existing SSR streaming label-container fix
  and only applies the non-SSR separate label container behavior when
  `platform_synced_block_patch_14` is enabled.

- Updated dependencies

## 10.2.4

### Patch Changes

- Updated dependencies

## 10.2.3

### Patch Changes

- [`95370844dfbda`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/95370844dfbda) -
  Hide the Sync block block-menu action for Native Tabs.

## 10.2.2

### Patch Changes

- Updated dependencies

## 10.2.1

### Patch Changes

- Updated dependencies

## 10.2.0

### Minor Changes

- [`c0b0b98789f7a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c0b0b98789f7a) -
  Add analytics for synced block source creation: record the creation input method and whether the
  block was created empty, and emit a one-off event the first time an empty source block gains
  content.

### Patch Changes

- Updated dependencies

## 10.1.10

### Patch Changes

- Updated dependencies

## 10.1.9

### Patch Changes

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

- Updated dependencies

## 10.1.3

### Patch Changes

- Updated dependencies

## 10.1.2

### Patch Changes

- [`70c2b083643f1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/70c2b083643f1) -
  [ux] Fix creating a synced block from the block menu or toolbar so the caret is placed inside the
  new block and the editor is re-focused, matching the slash-command behaviour. Previously the
  cursor was left outside the newly created synced block.
- Updated dependencies

## 10.1.1

### Patch Changes

- Updated dependencies

## 10.1.0

### Minor Changes

- [`ecafba7c81b7d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ecafba7c81b7d) -
  Enrich synced block deletion analytics so source-block deletions can be explained rather than just
  counted. The source `syncedBlockDelete` operational event now carries `deletionReason` and a
  `mechanism` dimension (undo/redo/deleteButton/keyboardDelete/selectionReplaced/other), and
  repeated emissions for the same removal are de-duplicated. A real operational `syncedBlockCreate`
  success event is now emitted, and the source bare-uuid join key is added to the copy event so
  create/copy/delete can be correlated. All new attributes and events are gated behind
  `platform_editor_blocks_patch_4`; gate-off behaviour is unchanged.

### Patch Changes

- Updated dependencies

## 10.0.21

### Patch Changes

- [`845de90a5f39e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/845de90a5f39e) -
  [ux] Fix source synced block deletion intermittently failing when the document changes (from your
  own edits or a collaborator's) while the delete confirmation dialog is open. The delete is now
  recomputed from the current document on confirm, instead of replaying a stale transaction captured
  when the dialog opened. Gated behind `platform_editor_blocks_patch_4`.

## 10.0.20

### Patch Changes

- Updated dependencies

## 10.0.19

### Patch Changes

- Updated dependencies

## 10.0.18

### Patch Changes

- Updated dependencies

## 10.0.17

### Patch Changes

- Updated dependencies

## 10.0.16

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

- [`d034aa0575c89`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d034aa0575c89) -
  Add same-document analytics for synced block edit source and always evaluate the scroll gate.
- Updated dependencies

## 10.0.3

### Patch Changes

- Updated dependencies

## 10.0.2

### Patch Changes

- Updated dependencies

## 10.0.1

### Patch Changes

- [`e7ba9d5fba7d0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e7ba9d5fba7d0) -
  Scroll to same-page synced block source when editing source behind platform_editor_blocks_patch_2.
- Updated dependencies

## 10.0.0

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

## 9.1.21

### Patch Changes

- Updated dependencies

## 9.1.20

### Patch Changes

- Updated dependencies

## 9.1.19

### Patch Changes

- Updated dependencies

## 9.1.18

### Patch Changes

- Updated dependencies

## 9.1.17

### Patch Changes

- Updated dependencies

## 9.1.16

### Patch Changes

- Updated dependencies

## 9.1.15

### Patch Changes

- Updated dependencies

## 9.1.14

### Patch Changes

- Updated dependencies

## 9.1.13

### Patch Changes

- Updated dependencies

## 9.1.12

### Patch Changes

- Updated dependencies

## 9.1.11

### Patch Changes

- Updated dependencies

## 9.1.10

### Patch Changes

- Updated dependencies

## 9.1.9

### Patch Changes

- [`5dd8cc218e393`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5dd8cc218e393) -
  Release packages affected by an issue blocking you from installing <@compiled>/react due to a yarn
  patch.
- Updated dependencies

## 9.1.8

### Patch Changes

- Updated dependencies

## 9.1.7

### Patch Changes

- Updated dependencies

## 9.1.6

### Patch Changes

- Updated dependencies

## 9.1.5

### Patch Changes

- Updated dependencies

## 9.1.4

### Patch Changes

- Updated dependencies

## 9.1.3

### Patch Changes

- Updated dependencies

## 9.1.2

### Patch Changes

- Updated dependencies

## 9.1.1

### Patch Changes

- Updated dependencies

## 9.1.0

### Minor Changes

- [`6e3b4e2317b34`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6e3b4e2317b34) -
  [EDITOR-7476](https://hello.jira.atlassian.cloud/browse/EDITOR-7476) - centralize SSR streaming
  checks behind `isSSRStreaming()` so SSR eligibility is checked before emitting exposure for the
  `platform_editor_editor_ssr_streaming` experiment.

### Patch Changes

- Updated dependencies

## 9.0.3

### Patch Changes

- Updated dependencies

## 9.0.2

### Patch Changes

- [`ed89ab85318b9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ed89ab85318b9) -
  [ux] Allow text selection and copying within reference synced blocks in the editor

## 9.0.1

### Patch Changes

- Updated dependencies

## 9.0.0

### Patch Changes

- Updated dependencies

## 8.5.2

### Patch Changes

- Updated dependencies

## 8.5.1

### Patch Changes

- Updated dependencies

## 8.5.0

### Minor Changes

- [`608189fcbdca7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/608189fcbdca7) -
  Harden synced block cache deletion lifecycle: replace the legacy 1-second eager deletion with a
  guard-checked 30-second grace period that protects against premature cache invalidation when
  blocks unmount/remount during editor open, block moves, or other React subscribe/unsubscribe
  churn. Fixes an intermittent issue where the 'Edit at source' button could become disabled and the
  source link could disappear from the synced locations dropdown. Gated behind
  platform_synced_block_patch_14.

### Patch Changes

- Updated dependencies

## 8.4.14

### Patch Changes

- Updated dependencies

## 8.4.13

### Patch Changes

- [`c4ae9a3284485`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c4ae9a3284485) -
  Add extra space after 'Last edited:' and bold 'Synced from' heading in synced block tooltip
- [`02e2dd6d73009`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/02e2dd6d73009) -
  Move delete button out of overflow menu into direct toolbar button in synced block toolbar
- Updated dependencies

## 8.4.12

### Patch Changes

- Updated dependencies

## 8.4.11

### Patch Changes

- [`3b124b51740be`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3b124b51740be) -
  Remove fully rolled out feature gates platform_synced_block_patch_12 and
  platform_synced_blocks_dogfooding
- Updated dependencies

## 8.4.10

### Patch Changes

- Updated dependencies

## 8.4.9

### Patch Changes

- [`d1de671baa2aa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d1de671baa2aa) -
  Restore the synced locations dropdown trigger test id when `platform_synced_block_patch_13` is
  enabled.
- Updated dependencies

## 8.4.8

### Patch Changes

- Updated dependencies

## 8.4.7

### Patch Changes

- Updated dependencies

## 8.4.6

### Patch Changes

- Updated dependencies

## 8.4.5

### Patch Changes

- Updated dependencies

## 8.4.4

### Patch Changes

- [`0805dc02ccee3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0805dc02ccee3) -
  Fix partial cut handling for source synced blocks behind platform_synced_block_patch_13.
- Updated dependencies

## 8.4.3

### Patch Changes

- [`085a281306c03`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/085a281306c03) -
  Add defensive mechanisms for synced block EntityNotFound errors:
  - Add retry with exponential backoff when fetching synced block references returns EntityNotFound
    (up to 3 retries with 2s/4s/8s delays)
  - Add transformPasted handler to convert any bodiedSyncBlock nodes arriving via paste into
    syncBlock references, preventing createBlock from being called with the wrong parentId

  Both changes are gated behind `platform_synced_block_patch_13`.

- Updated dependencies

## 8.4.2

### Patch Changes

- Updated dependencies

## 8.4.1

### Patch Changes

- Updated dependencies

## 8.4.0

### Minor Changes

- [`6644994a61d9c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6644994a61d9c) -
  Add editor-positioned dropdown support for custom floating toolbar items

### Patch Changes

- Updated dependencies

## 8.3.15

### Patch Changes

- [`1c77cce42b15b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1c77cce42b15b) -
  Updated sync blocks to support ssr streaming
- Updated dependencies

## 8.3.14

### Patch Changes

- Updated dependencies

## 8.3.13

### Patch Changes

- Updated dependencies

## 8.3.12

### Patch Changes

- [`6ce6728b2191c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6ce6728b2191c) -
  Adds separate testId for overflow menu to differenciate between reference and source sync block
  button.

## 8.3.11

### Patch Changes

- [`2cef675d24c75`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2cef675d24c75) -
  Performance: short-circuit synced block plugin state updates for no-op editor transactions when
  the perf experiment is enabled.
- Updated dependencies

## 8.3.10

### Patch Changes

- Updated dependencies

## 8.3.9

### Patch Changes

- [`7ddc63dca3716`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7ddc63dca3716) -
  Fix synced block reference showing unpublished error when created from existing content on a live
  page without further edits
- Updated dependencies

## 8.3.8

### Patch Changes

- Updated dependencies

## 8.3.7

### Patch Changes

- [`cec76b6d3aeaa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cec76b6d3aeaa) -
  Cleanup feature gate `platform_synced_block_patch_11`. Jira work-item issue-type icons,
  product-specific copy, and Relay environment initialisation are now permanently enabled.
- Updated dependencies

## 8.3.6

### Patch Changes

- [`81682ab6c4a7f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/81682ab6c4a7f) -
  EDITOR-7104: Update editor block menu copy behind feature gates.
  - Update synced block quick insert and toolbar copy to "Sync block" behind
    `platform_synced_block_patch_12`
  - Update block menu "Turn into" copy to "Change format" behind
    `platform_editor_block_menu_v2_patch_2`

- Updated dependencies

## 8.3.5

### Patch Changes

- Updated dependencies

## 8.3.4

### Patch Changes

- [`4c459a2718b67`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4c459a2718b67) -
  Clean up synced block feature gates
- Updated dependencies

## 8.3.3

### Patch Changes

- [`434b508cc2368`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/434b508cc2368) -
  EDITOR-7104: Add `featured-section` placement to block menu selection extension API
  - Add `featured-section` to `BlockMenuPlacement` type which registers a top-level section with a
    separator
  - Add `BLOCK_ACTIONS_TEMPLATE_SECTION` and `BLOCK_ACTIONS_FEATURED_EXTENSION_SECTION_KEYS`
    constants to `editor-common`
  - Render lozenge inline next to label text (not pushed to far right) for dropdown and nested
    dropdown items
  - Move "New" lozenge next to label for synced block dropdown items
  - Block template/menu behaviour gated behind `platform_editor_block_menu_v2_patch_2`; synced-block
    lozenge placement behaviour gated behind `platform_synced_block_patch_12`

- Updated dependencies

## 8.3.2

### Patch Changes

- [`13169b42740a8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/13169b42740a8) -
  Cache experiment value at plugin creation to avoid redundant Statsig SDK evaluations on every
  editor transaction
- Updated dependencies

## 8.3.1

### Patch Changes

- Updated dependencies

## 8.3.0

### Minor Changes

- [`ebab8f80bfc40`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ebab8f80bfc40) -
  Autofix: add explicit package exports (barrel removal)

### Patch Changes

- Updated dependencies

## 8.2.17

### Patch Changes

- [`9784984097a8a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9784984097a8a) -
  [ux] Improves synced block support for Jira work items, including product-specific copy,
  issue-type icons, and enhanced analytics.
- Updated dependencies

## 8.2.16

### Patch Changes

- Updated dependencies

## 8.2.15

### Patch Changes

- Updated dependencies

## 8.2.14

### Patch Changes

- [`f3286bd234240`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f3286bd234240) -
  Only iterate top-level nodes in buildStatusDecorations for improved performance
- [`4b21ea1a7170f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4b21ea1a7170f) -
  Performance improvements behind an experiment.
- Updated dependencies

## 8.2.13

### Patch Changes

- Updated dependencies

## 8.2.12

### Patch Changes

- Updated dependencies

## 8.2.11

### Patch Changes

- [`a160344820ea5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a160344820ea5) -
  EDITOR-6929: Fix React re-render cascade by (1) returning same plugin state reference from apply()
  when nothing changed, (2) memoizing getSharedState to return a stable reference, and (3) guarding
  contentComponent to skip rendering when hasSyncedBlocks is false. All gated behind
  editor_synced_block_perf experiment.
- Updated dependencies

## 8.2.10

### Patch Changes

- [`0a702a2b251d1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0a702a2b251d1) -
  Guard menuAndToolbarExperiencesPlugin DOM listeners and floatingToolbar config behind
  hasSyncedBlocks to avoid unnecessary work on pages without synced blocks
- Updated dependencies

## 8.2.9

### Patch Changes

- Updated dependencies

## 8.2.8

### Patch Changes

- [`27f53bba7e425`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/27f53bba7e425) -
  EDITOR-6930: Refactor decorations prop to map status decorations in apply() instead of rebuilding
  via doc.descendants() every transaction. Behind editor_synced_block_perf experiment.
- Updated dependencies

## 8.2.7

### Patch Changes

- Updated dependencies

## 8.2.6

### Patch Changes

- Updated dependencies

## 8.2.5

### Patch Changes

- Updated dependencies

## 8.2.4

### Patch Changes

- [`ca8aefc573cc5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ca8aefc573cc5) -
  Clean up feature gates `platform_editor_block_menu_divider_patch` and
  `platform_editor_block_menu_copy_section` (both rolled out as true).
- [`826bc966b7b64`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/826bc966b7b64) -
  ED-6586: Lazy init sync block
- Updated dependencies

## 8.2.3

### Patch Changes

- Updated dependencies

## 8.2.2

### Patch Changes

- Updated dependencies

## 8.2.1

### Patch Changes

- Updated dependencies

## 8.2.0

### Minor Changes

- [`c5fc2c5fb9fd1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c5fc2c5fb9fd1) -
  Add discardUnpublishedSyncBlocks action to clean up orphaned synced blocks when user cancels
  editing. Fetches block statuses from the backend on editor init and deletes all blocks with
  'unpublished' status on cancel.

### Patch Changes

- Updated dependencies

## 8.1.2

### Patch Changes

- Updated dependencies

## 8.1.1

### Patch Changes

- Updated dependencies

## 8.1.0

### Minor Changes

- [`943c90327ad3b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/943c90327ad3b) -
  Add discardUnpublishedSyncBlocks action to clean up orphaned synced blocks when user cancels
  editing. Fetches block statuses from the backend on editor init and deletes all blocks with
  'unpublished' status on cancel.

### Patch Changes

- Updated dependencies

## 8.0.14

### Patch Changes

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

- Updated dependencies

## 8.0.9

### Patch Changes

- [`c9d88dc997d4a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c9d88dc997d4a) -
  Improve quick insert ranking for synced block when searching 'create'
  (platform_synced_block_patch_10)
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

- [`720144a6aaf86`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/720144a6aaf86) -
  [ux] Do not show confirm modal when source sync block without references is deleted.

## 8.0.1

### Patch Changes

- Updated dependencies

## 8.0.0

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

## 7.0.0

### Patch Changes

- Updated dependencies

## 6.1.13

### Patch Changes

- [`1bd298ad0a152`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1bd298ad0a152) -
  [ux] EDITOR-6280 Clean up platform_editor_block_menu_v2_patch_3 to fix icon and copy in jira block
  menu
- Updated dependencies

## 6.1.12

### Patch Changes

- Updated dependencies

## 6.1.11

### Patch Changes

- Updated dependencies

## 6.1.10

### Patch Changes

- Updated dependencies

## 6.1.9

### Patch Changes

- Updated dependencies

## 6.1.8

### Patch Changes

- [`fa146e17e08d6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fa146e17e08d6) -
  Update README.md and 0-intro.tsx
- Updated dependencies

## 6.1.7

### Patch Changes

- Updated dependencies

## 6.1.6

### Patch Changes

- Updated dependencies

## 6.1.5

### Patch Changes

- Updated dependencies

## 6.1.4

### Patch Changes

- Updated dependencies

## 6.1.3

### Patch Changes

- Updated dependencies

## 6.1.2

### Patch Changes

- Updated dependencies

## 6.1.1

### Patch Changes

- Updated dependencies

## 6.1.0

### Minor Changes

- [`dd9c0778c3832`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dd9c0778c3832) -
  Add \_\_livePage option to syncedBlock plugin and store managers. Add isReferenceBlock/isSyncBlock
  methods. Use predicate functions instead of hardcoded node type names. Fix isDirty logic for
  remote transactions. Fix flush() view-mode return value.

### Patch Changes

- Updated dependencies

## 6.0.50

### Patch Changes

- Updated dependencies

## 6.0.49

### Patch Changes

- Updated dependencies

## 6.0.48

### Patch Changes

- [`ef5f5792a6aaf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ef5f5792a6aaf) -
  Clean up platform_synced_block_patch_7 feature gate
- Updated dependencies

## 6.0.47

### Patch Changes

- Updated dependencies

## 6.0.46

### Patch Changes

- [`20b51bc2e61a4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/20b51bc2e61a4) -
  Remove duplicate source synced blocks when inserting block templates with existing resourceIds and
  show error flag
- [`15deee785151b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/15deee785151b) -
  EDITOR-6174 Pass node to createBodiedSyncBlockNode to cache content on creation, preventing false
  unsaved changes on page refresh
- Updated dependencies

## 6.0.45

### Patch Changes

- Updated dependencies

## 6.0.44

### Patch Changes

- [`38e89dd6515da`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/38e89dd6515da) -
  Read viewMode from the editorViewMode plugin and pass it to SyncBlockStoreManager so that synced
  block side effects are suppressed when the editor is in view mode (e.g. Version History).
- Updated dependencies

## 6.0.43

### Patch Changes

- [`c120ecfaba934`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c120ecfaba934) -
  [ux] Update delete and unsync modal text for source with multiple references.
- Updated dependencies

## 6.0.42

### Patch Changes

- Updated dependencies

## 6.0.41

### Patch Changes

- [`5421779d09855`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5421779d09855) -
  [ux] Fix error state shown in the locations dropdown on a reference sync block when no references
  are registered yet. When the block hasn't been saved, the dropdown now shows the source page and
  the current page instead of an error. An 'Untitled' placeholder is shown when a page has no title.
- Updated dependencies

## 6.0.40

### Patch Changes

- Updated dependencies

## 6.0.39

### Patch Changes

- Updated dependencies

## 6.0.38

### Patch Changes

- Updated dependencies

## 6.0.37

### Patch Changes

- Updated dependencies

## 6.0.36

### Patch Changes

- Updated dependencies

## 6.0.35

### Patch Changes

- [`827be3d512390`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/827be3d512390) -
  Refactor source synced block cache update to use appendTransaction instead of nodeview update.
  Behind fg('platform_synced_block_update_refactor'):
  - Moves cache update from nodeview update() to PM plugin appendTransaction hook, filtering out
    non-user changes (remote collab, table auto-scale, dirty transactions)
  - Moves initial cache population from nodeview constructor to PM plugin state.init()
  - Optimises updateSyncBlockData with Fragment.eq() for O(1) comparison instead of toJSON() +
    lodash/isEqual
- Updated dependencies

## 6.0.34

### Patch Changes

- Updated dependencies

## 6.0.33

### Patch Changes

- [`28b7faffe727d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/28b7faffe727d) -
  [ux] Disables 'Unsync' button in the floating toolbar when source block is added on an unpublished
  page.

## 6.0.32

### Patch Changes

- Updated dependencies

## 6.0.31

### Patch Changes

- Updated dependencies

## 6.0.30

### Patch Changes

- Updated dependencies

## 6.0.29

### Patch Changes

- Updated dependencies

## 6.0.28

### Patch Changes

- Updated dependencies

## 6.0.27

### Patch Changes

- Updated dependencies

## 6.0.26

### Patch Changes

- [`5221db0d676ef`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5221db0d676ef) -
  Mechanical type-import autofix for tables, collab, and synchrony packages.
- Updated dependencies

## 6.0.25

### Patch Changes

- Updated dependencies

## 6.0.24

### Patch Changes

- Updated dependencies

## 6.0.23

### Patch Changes

- [`a9d6a5531d4ba`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a9d6a5531d4ba) -
  [ux] Ensures hasUnsavedBodiedSyncBlockChanges state is updated when page is being published.
- Updated dependencies

## 6.0.22

### Patch Changes

- Updated dependencies

## 6.0.21

### Patch Changes

- Updated dependencies

## 6.0.20

### Patch Changes

- [`0f4a08b633f6e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0f4a08b633f6e) -
  Internal changes to remove unnecessary token fallbacks and imports from `@atlaskit/theme`
- Updated dependencies

## 6.0.19

### Patch Changes

- Updated dependencies

## 6.0.18

### Patch Changes

- Updated dependencies

## 6.0.17

### Patch Changes

- [`3895f6d32cc49`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3895f6d32cc49) -
  Set hasReceivedContentChange on successful sync block creation to ensure unsaved changes are
  flushed
- Updated dependencies

## 6.0.16

### Patch Changes

- Updated dependencies

## 6.0.15

### Patch Changes

- Updated dependencies

## 6.0.14

### Patch Changes

- [`7428d9bf3aa13`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7428d9bf3aa13) -
  Clean up platform_synced_block_patch_5 feature gate
- Updated dependencies

## 6.0.13

### Patch Changes

- Updated dependencies

## 6.0.12

### Patch Changes

- [`10827e937e450`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/10827e937e450) -
  [EDITOR-5750] Fix instrumentation issues with sync block experience tracking
- Updated dependencies

## 6.0.11

### Patch Changes

- [`b8082ae893289`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b8082ae893289) -
  Account for new deletionReason: source-block-unpublished
- Updated dependencies

## 6.0.10

### Patch Changes

- Updated dependencies

## 6.0.9

### Patch Changes

- Updated dependencies

## 6.0.8

### Patch Changes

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

- Updated dependencies

## 6.0.1

### Patch Changes

- Updated dependencies

## 6.0.0

### Patch Changes

- Updated dependencies

## 5.4.11

### Patch Changes

- Updated dependencies

## 5.4.10

### Patch Changes

- Updated dependencies

## 5.4.9

### Patch Changes

- Updated dependencies

## 5.4.8

### Patch Changes

- [`ef315dbd33cd4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ef315dbd33cd4) -
  EDITOR-5603 update lozenge and tag usage in editor for Team 26 ADS changes
- Updated dependencies

## 5.4.7

### Patch Changes

- [`dc717554783a6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dc717554783a6) -
  [ux] EDITOR-5556 show warning flag when extensions are added inside synced blocks
- Updated dependencies

## 5.4.6

### Patch Changes

- [`2e6129d5b39bc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2e6129d5b39bc) -
  EDITOR-5529 clean up platform_synced_block_patch_3 and platform_synced_block_patch_4
- [`b853527230a60`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b853527230a60) -
  [EDITOR-5520] Fix reference sync block shows old page data when transitioning between live pages
- Updated dependencies

## 5.4.5

### Patch Changes

- [`1a05924d64777`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1a05924d64777) -
  [EDITOR-5528] Fix bodiedSyncBlock mutation
- Updated dependencies

## 5.4.4

### Patch Changes

- [`29d9d25ebe53a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/29d9d25ebe53a) -
  [ux] EDITOR-5009 show sync block border when dragging
- Updated dependencies

## 5.4.3

### Patch Changes

- [`514037bd94288`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/514037bd94288) -
  [ux] EDITOR-5588 pass content mode setting to reference sync block

## 5.4.2

### Patch Changes

- Updated dependencies

## 5.4.1

### Patch Changes

- [`3b290b31e9ad1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3b290b31e9ad1) -
  Update menu button text for sync blocks
- Updated dependencies

## 5.4.0

### Minor Changes

- [`e9b20ca59c789`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e9b20ca59c789) -
  EDITOR-5666 fix first node bodied synced block selection

### Patch Changes

- Updated dependencies

## 5.3.37

### Patch Changes

- Updated dependencies

## 5.3.36

### Patch Changes

- [`432dbdcd07917`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/432dbdcd07917) -
  EDITOR-5500 add hasUnsavedBodiedSyncBlocks state to synced block plugin to allow confluence to
  check whether changes have been saved yet before leaving the page
- Updated dependencies

## 5.3.35

### Patch Changes

- [`d144f08676a16`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d144f08676a16) -
  [EDITOR-5528] Remove lazy loading for bodiedSyncBlock node

## 5.3.34

### Patch Changes

- [`6424f86f6390a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6424f86f6390a) -
  Improve Synced Blocks robustness
- Updated dependencies

## 5.3.33

### Patch Changes

- Updated dependencies

## 5.3.32

### Patch Changes

- Updated dependencies

## 5.3.31

### Patch Changes

- [`469aa2343e484`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/469aa2343e484) -
  Misc fixes for synced blocks
- Updated dependencies

## 5.3.30

### Patch Changes

- Updated dependencies

## 5.3.29

### Patch Changes

- [`0356685770e37`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0356685770e37) -
  Update Synced Block support doc url

## 5.3.28

### Patch Changes

- Updated dependencies

## 5.3.27

### Patch Changes

- [`7ea2e225c0abb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7ea2e225c0abb) -
  [ux] Minor styling, wording changes for block menu and sync blocks
- Updated dependencies

## 5.3.26

### Patch Changes

- [`85444e8a5672a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/85444e8a5672a) -
  EDITOR-5526 clean up platform_synced_block_patch_2
- Updated dependencies

## 5.3.25

### Patch Changes

- Updated dependencies

## 5.3.24

### Patch Changes

- [`3a0ebffbfb871`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3a0ebffbfb871) -
  [ux] Add flag message for when inline extensions added to synced block
- Updated dependencies

## 5.3.23

### Patch Changes

- [`e4b932a41725c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e4b932a41725c) -
  [ux] EDITOR-5459 fix merging logic for subtype in resolve sync block instance
- Updated dependencies

## 5.3.22

### Patch Changes

- [`8806992b3642c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8806992b3642c) -
  EDITOR-5454 update synced block insert success event to use document inserted event
- [`2b9f36bb91309`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2b9f36bb91309) -
  Improve robustness
- [`0f351c68adbac`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0f351c68adbac) -
  Improve robustness
- [`bf779fa373faa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bf779fa373faa) -
  [ux] EDITOR-5016 fix synced locations dropdown showing blogpost instead of page
- Updated dependencies

## 5.3.21

### Patch Changes

- [`d7566e0dff5c9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d7566e0dff5c9) -
  [ux] EDITOR-5273 fix sync block layout shift in ssr by adding class name to toDom
- Updated dependencies

## 5.3.20

### Patch Changes

- [`fa62876ed1943`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fa62876ed1943) -
  EDITOR-5134 Clean up platform_synced_block_patch_1
- Updated dependencies

## 5.3.19

### Patch Changes

- Updated dependencies

## 5.3.18

### Patch Changes

- Updated dependencies

## 5.3.17

### Patch Changes

- [`daa7b80542389`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/daa7b80542389) -
  Do not truncate lozenge in macro view
- Updated dependencies

## 5.3.16

### Patch Changes

- Updated dependencies

## 5.3.15

### Patch Changes

- [`f24892f905e1a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f24892f905e1a) -
  [ux] EDITOR-5002 update delete and unsync synced block modal messages
- Updated dependencies

## 5.3.14

### Patch Changes

- [`ab4e4e442ad49`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ab4e4e442ad49) -
  [ux] [EDITOR-3694] Add loading state to bodiedSyncBlock for when saving new block to BE
- Updated dependencies

## 5.3.13

### Patch Changes

- [`7ba3979b92b42`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7ba3979b92b42) -
  Remove platform_synced_block_dogfooding feature gate
- Updated dependencies

## 5.3.12

### Patch Changes

- [`011b84236ffaa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/011b84236ffaa) -
  EDITOR-4175 add analytics events for the synced block toolbar buttons
- Updated dependencies

## 5.3.11

### Patch Changes

- Updated dependencies

## 5.3.10

### Patch Changes

- Updated dependencies

## 5.3.9

### Patch Changes

- [`8782c30447091`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8782c30447091) -
  [ux] EDITOR-4756 Fix convert to synced block logic by expanding selection to block range before
  conversion
- Updated dependencies

## 5.3.8

### Patch Changes

- [`f11ff647ea458`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f11ff647ea458) -
  [ux] [EDITOR-4521] Implement source deleted reference UI, update block deleted/unsynced reference
  UI to add delete button, unsynced label and source title/url
- Updated dependencies

## 5.3.7

### Patch Changes

- [`dac15aa628811`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dac15aa628811) -
  [ux] fix wrapped media/embed link is displayed out of border in synced block
- [`aa5302b457078`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/aa5302b457078) -
  [ux] EDITOR-4763 Ensure initial source sync block data are always registered
- Updated dependencies

## 5.3.6

### Patch Changes

- [`e2542bcabe129`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e2542bcabe129) -
  [ux] EDITOR-4753 fix sync block label styles and border styles when it is in error state

## 5.3.5

### Patch Changes

- [`81230b670d02c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/81230b670d02c) -
  ED-29744 camel case experience attributes
- [`7702ea47c5329`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7702ea47c5329) -
  [ux] Show editor flag when unpublished sync block is pasted
- [`515026ad93e46`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/515026ad93e46) -
  [ux] EDITOR-4772 fix synced block label tooltip not showing
- [`acc0b8da50cdc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/acc0b8da50cdc) -
  [ux] EDITOR-4708 fix sync block step tracking to consider doc at that step rather than previous
  doc step
- Updated dependencies

## 5.3.4

### Patch Changes

- [`2d1d47b369e5a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2d1d47b369e5a) -
  [ux] EDITOR-4766 Use correct selection when transforming to synced block
- [`3d0b3f8b4d802`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3d0b3f8b4d802) -
  Remove platform_editor_toolbar_aifc_responsive experiment
- Updated dependencies

## 5.3.3

### Patch Changes

- [`9068b92adf796`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9068b92adf796) -
  [ux] EDITOR-4439 Implement option to raise warn flag on paste for unsupported content
- Updated dependencies

## 5.3.2

### Patch Changes

- [`41d5a8796f3e1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/41d5a8796f3e1) -
  [EDITOR-4472] Update content copy for sync block
- [`28434cbe03f1e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/28434cbe03f1e) -
  [ux] [EDITOR-2851]
  - Implement unsync feature for source sync block
  - Update deletion confirmation modal and reference block UI after source deletion

- Updated dependencies

## 5.3.1

### Patch Changes

- [`87abc5dda86fe`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/87abc5dda86fe) -
  [ux] Show last edited time in sync block tooltip
- Updated dependencies

## 5.3.0

### Minor Changes

- [`870c3baec758b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/870c3baec758b) -
  Enable consumers to use GraphQL subscription for fetching the block data when the block changes

### Patch Changes

- [`5c522f81f181e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5c522f81f181e) -
  [ux] EDITOR-4369 Support synced location for references on Jira in source and reference synced
  block
- [`058065aadf69f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/058065aadf69f) -
  [ux] [EDITOR-2851] Support reference sync block unsyc
- Updated dependencies

## 5.2.2

### Patch Changes

- [`7f41011a1b0ff`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7f41011a1b0ff) -
  EDITOR-1665 update sync block experience events to use general experience ids, keep existing error
  events and add success events
- Updated dependencies

## 5.2.1

### Patch Changes

- Updated dependencies

## 5.2.0

### Minor Changes

- [`52bc7d7cbabcb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/52bc7d7cbabcb) -
  Stop flickering of reference block title

### Patch Changes

- Updated dependencies

## 5.1.14

### Patch Changes

- Updated dependencies

## 5.1.13

### Patch Changes

- [`7b1f7ff1a2235`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7b1f7ff1a2235) -
  [ux] [EDITOR-4536] Update synced location dropdown UI
- Updated dependencies

## 5.1.12

### Patch Changes

- [`f0124a523d8f1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f0124a523d8f1) -
  [ux] [EDITOR-2845] Implement synced location for source and reference sync block
- Updated dependencies

## 5.1.11

### Patch Changes

- [`1f4c761b661e1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1f4c761b661e1) -
  [ux] EDITOR-4174 wrap synced block and bodied sync block with sentry error boundaries
- Updated dependencies

## 5.1.10

### Patch Changes

- [`c975226c67ed8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c975226c67ed8) -
  [ux] [EDITOR-4472] Update tooltip copy for copy sync block button
- [`98a4415c99228`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/98a4415c99228) -
  [ux] Set selection to the start of the previous selection when creating new synced block
- [`fff45a651440a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fff45a651440a) -
  EDITOR-1665 add experience tracking analytics for sync block save, fetch and delete
- [`e3856219900ac`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e3856219900ac) -
  Revert removal of 'copy synced block' from block menu
- Updated dependencies

## 5.1.9

### Patch Changes

- Updated dependencies

## 5.1.8

### Patch Changes

- [`2f2aca53f492c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2f2aca53f492c) -
  [ux] Remove 'copy synced block' from block menu
- Updated dependencies

## 5.1.7

### Patch Changes

- [`38c83ce57623b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/38c83ce57623b) -
  [ux] [EDITOR-3853] Update copy for sync block placeholder and copy flag
- [`8b821f7771cc4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8b821f7771cc4) -
  [ux] Only show delete option when reference sync block unsynced
- Updated dependencies

## 5.1.6

### Patch Changes

- Updated dependencies

## 5.1.5

### Patch Changes

- Updated dependencies

## 5.1.4

### Patch Changes

- Updated dependencies

## 5.1.3

### Patch Changes

- Updated dependencies

## 5.1.2

### Patch Changes

- Updated dependencies

## 5.1.1

### Patch Changes

- [`656adaeec9d0b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/656adaeec9d0b) -
  [ux] EDITOR-1665 add experience tracking for create sync block
- Updated dependencies

## 5.1.0

### Minor Changes

- [`bf49041938d1a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bf49041938d1a) -
  EDITOR-2257 editor synced blocks ssr part 1

### Patch Changes

- Updated dependencies

## 5.0.0

### Patch Changes

- Updated dependencies

## 4.8.3

### Patch Changes

- Updated dependencies

## 4.8.2

### Patch Changes

- [`98568bfc82648`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/98568bfc82648) -
  EDITOR-3594 Synced Block creation to be prop driven
- Updated dependencies

## 4.8.1

### Patch Changes

- [`36f3146f35457`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/36f3146f35457) -
  Early return on transformCopied when action is not copy

## 4.8.0

### Minor Changes

- [`f68624ad1f930`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f68624ad1f930) -
  Do not show copied flag on drag and drop

### Patch Changes

- Updated dependencies

## 4.7.1

### Patch Changes

- Updated dependencies

## 4.7.0

### Minor Changes

- [`82d57d01a0f61`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/82d57d01a0f61) -
  Distinguish between collab offline and internet offline cases for connectivity mode

### Patch Changes

- Updated dependencies

## 4.6.4

### Patch Changes

- Updated dependencies

## 4.6.3

### Patch Changes

- [`8289826cdcae0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8289826cdcae0) -
  [ux] EDITOR-3998 fix sync block copy when copying content inside the bodied sync block
- Updated dependencies

## 4.6.2

### Patch Changes

- Updated dependencies

## 4.6.1

### Patch Changes

- Updated dependencies

## 4.6.0

### Minor Changes

- [`a436afb117ae3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a436afb117ae3) -
  Update edit at source icon/tooltip

### Patch Changes

- [`7e1f5e6e54c20`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7e1f5e6e54c20) -
  Add scrollIntoView after a bodiedSyncBlock node is inserted
- Updated dependencies

## 4.5.6

### Patch Changes

- [`50cf7cca6bb76`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/50cf7cca6bb76) -
  [ux] EDITOR-3896 update sync block border styles
- [`f5c8ad92df993`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f5c8ad92df993) -
  [EDITOR-3950] Fix a bug where bodiedSyncBlock does not get inserted properly when cursor is within
  the bodiedSyncBlock and inbetween content
- Updated dependencies

## 4.5.5

### Patch Changes

- [`851c90fb91330`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/851c90fb91330) -
  [EDITOR-3951] Fix sync block flag shows up unexpectedly
- Updated dependencies

## 4.5.4

### Patch Changes

- Updated dependencies

## 4.5.3

### Patch Changes

- Updated dependencies

## 4.5.2

### Patch Changes

- [`f14e76661c943`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f14e76661c943) -
  [EDITOR-2844] Save reference synced block on document to BE when a page is saved
- Updated dependencies

## 4.5.1

### Patch Changes

- [`ccab9e988fb9e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ccab9e988fb9e) -
  EDITOR-3852 show a flag on synced block reference copy
- [`f2ec7c28a69da`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f2ec7c28a69da) -
  Remove Synced Block button from selection toolbar and update position in pinned toolbar
- Updated dependencies

## 4.5.0

### Minor Changes

- [`4daaa6358e6fb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4daaa6358e6fb) -
  Update resourceId generation for create reference from browser copy + pasting source block

### Patch Changes

- [`dcc6a3e73f414`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dcc6a3e73f414) -
  [ux] EDITOR-3304 add offline error state for sync blocks and update other error UI to match new
  designs
- Updated dependencies

## 4.4.1

### Patch Changes

- [`433b512284284`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/433b512284284) -
  [EDITOR-2558] Update bodiedSyncBlock deletion failure flow
- Updated dependencies

## 4.4.0

### Minor Changes

- [`676d28a61e356`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/676d28a61e356) -
  Add runtime blockAri generation for endpoint calls, update resourceId generation for create
  reference from toolbar

### Patch Changes

- Updated dependencies

## 4.3.15

### Patch Changes

- Updated dependencies

## 4.3.14

### Patch Changes

- Updated dependencies

## 4.3.13

### Patch Changes

- [`e3779b75fdeca`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e3779b75fdeca) -
  EDITOR-1643 Promote syncBlock and bodiedSyncBlock to full schema
- Updated dependencies

## 4.3.12

### Patch Changes

- [`48a3dd84c602b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/48a3dd84c602b) -
  [EDITOR-3394] Decouple editorView from source manager
- Updated dependencies

## 4.3.11

### Patch Changes

- [`55920a92e882a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/55920a92e882a) -
  tsignores added for help-center local consumpton removed
- Updated dependencies

## 4.3.10

### Patch Changes

- [`99387f7d6303b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/99387f7d6303b) -
  [ux] [EDITOR-2767] Implement bodiedSyncBlock creation/deletion undo/redo
- Updated dependencies

## 4.3.9

### Patch Changes

- Updated dependencies

## 4.3.8

### Patch Changes

- [`0cc1855e9071d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0cc1855e9071d) -
  EDITOR-1921 add analytics for sync block provider failures
- Updated dependencies

## 4.3.7

### Patch Changes

- [`5d1e8c97b1f19`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5d1e8c97b1f19) -
  [ux] EDITOR-3505 remove create synced block from live doc view mode toolbar
- Updated dependencies

## 4.3.6

### Patch Changes

- [`56c0427b2ab20`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/56c0427b2ab20) -
  [ux] Use new IA for block menu items.
- Updated dependencies

## 4.3.5

### Patch Changes

- [`a4c7ffb45fe77`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a4c7ffb45fe77) -
  Revert PR 258977

## 4.3.4

### Patch Changes

- Updated dependencies

## 4.3.3

### Patch Changes

- [`3a76fffa63310`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3a76fffa63310) -
  Revert EDITOR-2913

## 4.3.2

### Patch Changes

- [`4d676bbdb3ce6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4d676bbdb3ce6) -
  ts-ignore added temporarily to unblock local consumption for help-center, will be removed once
  project refs are setup
- Updated dependencies

## 4.3.1

### Patch Changes

- Updated dependencies

## 4.3.0

### Minor Changes

- [`1f699b87203c4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1f699b87203c4) -
  EDITOR-2881 improve track sync blocks function

### Patch Changes

- Updated dependencies

## 4.2.15

### Patch Changes

- [`a9159bf9608a8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a9159bf9608a8) -
  [ux] Fix edit link disabled on reference sync block by setting syncBlockStore in nodeview from
  plugin state

## 4.2.14

### Patch Changes

- [`964b980644f9d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/964b980644f9d) -
  EDITOR-3348 Refactor Synced Block Store Manager
- Updated dependencies

## 4.2.13

### Patch Changes

- Updated dependencies

## 4.2.12

### Patch Changes

- [`21110d2ba4a71`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/21110d2ba4a71) -
  EDITOR-2893 disable editing sync block in live doc view mode
- Updated dependencies

## 4.2.11

### Patch Changes

- [`a05464ea42678`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a05464ea42678) -
  EDITOR-2791 bump adf-schema
- Updated dependencies

## 4.2.10

### Patch Changes

- [`f727550ca4b3d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f727550ca4b3d) -
  [ux] [EDITOR-2738] Disable creation/deletion/data fetching of reference sync block in offline mode
- Updated dependencies

## 4.2.9

### Patch Changes

- [`b7d44770ef1bf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b7d44770ef1bf) -
  EDITOR-2913 fix error nodetype create cannot create text nodes by filtering out text nodes

## 4.2.8

### Patch Changes

- [`63628e69e52e7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/63628e69e52e7) -
  [ux] [EDITOR-2557] Disable sync block creation, edition and deletion in offline mode
- Updated dependencies

## 4.2.7

### Patch Changes

- [`42b421f5241a4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/42b421f5241a4) -
  EDITOR-2865 Add menuTriggerByNode to block plugin state and use for sync block options

## 4.2.6

### Patch Changes

- [`9e7aa73151ed0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9e7aa73151ed0) -
  [ux] EDITOR-2670 add selected state for sync block when selection is inside
- [`18f894b7433f3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/18f894b7433f3) -
  EDITOR-2863 Fix Add copy sync block option to block menu
- Updated dependencies

## 4.2.5

### Patch Changes

- [`7e8c949e9c8c0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7e8c949e9c8c0) -
  [ux] Add new lozenge next to create synced block in toolbar and typeahead, and text updates
- Updated dependencies

## 4.2.4

### Patch Changes

- Updated dependencies

## 4.2.3

### Patch Changes

- [`9aaeaa5054b55`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9aaeaa5054b55) -
  EDITOR-2863 Add copy sync block option to block menu
- Updated dependencies

## 4.2.2

### Patch Changes

- [`3432c4a4a074c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3432c4a4a074c) -
  [ux] EDITOR-2525 update block menu convert to sync block to support all fishfooding node types
- Updated dependencies

## 4.2.1

### Patch Changes

- [`88512cf867666`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/88512cf867666) -
  [ux] EDITOR-2751 fix focus not inside sync block after insert sync block from block menu

## 4.2.0

### Minor Changes

- [`cd4d309562a37`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cd4d309562a37) -
  EDITOR-2534 add sync-block toolbar option

### Patch Changes

- Updated dependencies

## 4.1.4

### Patch Changes

- Updated dependencies

## 4.1.3

### Patch Changes

- [`7bb84f91500cf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7bb84f91500cf) -
  [ux] EDITOR-2442 update warning modal on source sync block deletion
- Updated dependencies

## 4.1.2

### Patch Changes

- [`5b03ddd528034`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5b03ddd528034) -
  [EDITOR-2542] Save new bodiedSyncBlock to backend when creating the node, so that the node can be
  copied and reference without page being published/updated
- Updated dependencies

## 4.1.1

### Patch Changes

- [`aa14795cecd60`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/aa14795cecd60) -
  EDITOR-2350 Pass media options to sync block nested renderer.

## 4.1.0

### Minor Changes

- [`261fa27c56fd0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/261fa27c56fd0) -
  EDITOR-2533 implement retry function for sync-block renderer

### Patch Changes

- Updated dependencies

## 4.0.1

### Patch Changes

- [`7e3353721fa66`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7e3353721fa66) -
  [ux] EDITOR-1822 update sync blocks ui to new design
- Updated dependencies

## 4.0.0

### Major Changes

- [`181018115c031`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/181018115c031) -
  EDITOR-2438 Pass data providers to Synced Block nested renderer

### Patch Changes

- Updated dependencies

## 3.11.0

### Minor Changes

- [`424619eee38cb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/424619eee38cb) -
  EDITOR-2451 add tests and refactor

### Patch Changes

- Updated dependencies

## 3.10.0

### Minor Changes

- [`6f9f13ab4687d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6f9f13ab4687d) -
  EDITOR-2451 update sync-block refreshed logic based on experience principles

### Patch Changes

- Updated dependencies

## 3.9.2

### Patch Changes

- Updated dependencies

## 3.9.1

### Patch Changes

- Updated dependencies

## 3.9.0

### Minor Changes

- [`49860e3111ce8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/49860e3111ce8) -
  [ux] [EDITOR-2481] Implement plugin action flushBodiedSyncBlocks so that bodied sync block content
  is only updated when required

### Patch Changes

- Updated dependencies

## 3.8.2

### Patch Changes

- [`62d0954696c7e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/62d0954696c7e) -
  [ux] EDITOR-1648 handle permission denied, not found and any generic error for sync block
- Updated dependencies

## 3.8.1

### Patch Changes

- [`21fe79119fe74`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/21fe79119fe74) -
  EDITOR-2447 Bump adf-schema to 51.3.2
- Updated dependencies

## 3.8.0

### Minor Changes

- [`7ef8ad00e2b1f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7ef8ad00e2b1f) -
  EDITOR-2430 Update the sync-blocker-tracker to work properly for bodied-sync-block

### Patch Changes

- [`23b21c4b4ffe5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/23b21c4b4ffe5) -
  [ux] EDITOR-2505 Fix deletion of source sync block from floating toolbar
- [`c28cd65d12c24`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c28cd65d12c24) -
  EDITOR-2447 Bump adf-schema to 51.3.1
- Updated dependencies

## 3.7.2

### Patch Changes

- Updated dependencies

## 3.7.1

### Patch Changes

- [`cdf397d4529c6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cdf397d4529c6) -
  EDITOR-2443 Temporary fix for inserting 'random' node into sync block on enter
- Updated dependencies

## 3.7.0

### Minor Changes

- [`7b80545f98f03`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7b80545f98f03) -
  Refactor to suit provider changes

### Patch Changes

- Updated dependencies

## 3.6.1

### Patch Changes

- Updated dependencies

## 3.6.0

### Minor Changes

- [`10882b2fab738`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/10882b2fab738) -
  [ux] Introduced bodiedSyncBlock nodeview

### Patch Changes

- Updated dependencies

## 3.5.1

### Patch Changes

- Updated dependencies

## 3.5.0

### Minor Changes

- [`5167552fe1a93`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5167552fe1a93) -
  [EDITOR-2339] Bump @atlaskit/adf-schema to 51.3.0

### Patch Changes

- Updated dependencies

## 3.4.2

### Patch Changes

- Updated dependencies

## 3.4.1

### Patch Changes

- [`b4dfb07c500c1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b4dfb07c500c1) -
  [ux] Add disabled tooltip when source link not resolved
- Updated dependencies

## 3.4.0

### Minor Changes

- [`218e1d54178bb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/218e1d54178bb) -
  Pre-fetch URL to source blocks

### Patch Changes

- Updated dependencies

## 3.3.6

### Patch Changes

- Updated dependencies

## 3.3.5

### Patch Changes

- [`a48139f041cd4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a48139f041cd4) -
  [ux] EDITOR-1654 implement sync block ui for hovered, selected and delete states
- Updated dependencies

## 3.3.4

### Patch Changes

- Updated dependencies

## 3.3.3

### Patch Changes

- [`e053b5e610ac2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e053b5e610ac2) -
  [ux] EDITOR-1652 add convert to sync block to block menu
- Updated dependencies

## 3.3.2

### Patch Changes

- [`1256b3dd0431e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1256b3dd0431e) -
  Fix isSource check in provider
- Updated dependencies

## 3.3.1

### Patch Changes

- Updated dependencies

## 3.3.0

### Minor Changes

- [`3ebbf8e97e2d9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3ebbf8e97e2d9) -
  Update for new sync block provider API

### Patch Changes

- Updated dependencies

## 3.2.1

### Patch Changes

- Updated dependencies

## 3.2.0

### Minor Changes

- [`acb8231bc9e0c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/acb8231bc9e0c) -
  EDITOR-1779 - "rebase" the transaction to reflect the latest document state

### Patch Changes

- Updated dependencies

## 3.1.2

### Patch Changes

- Updated dependencies

## 3.1.1

### Patch Changes

- [`7011f9be6a430`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7011f9be6a430) -
  [ux] EDITOR-1653 add create synced block item to the block menu
- Updated dependencies

## 3.1.0

### Minor Changes

- [`9e7a5a0bb1869`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9e7a5a0bb1869) -
  Add content api sync block provider

### Patch Changes

- Updated dependencies

## 3.0.6

### Patch Changes

- Updated dependencies

## 3.0.5

### Patch Changes

- Updated dependencies

## 3.0.4

### Patch Changes

- Updated dependencies

## 3.0.3

### Patch Changes

- [`dd19fd49edc58`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dd19fd49edc58) -
  Added sync block quick insert
- Updated dependencies

## 3.0.2

### Patch Changes

- Updated dependencies

## 3.0.1

### Patch Changes

- [`6e2b6f72d4bc2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6e2b6f72d4bc2) -
  Added floating toolbar for sync block
- Updated dependencies

## 3.0.0

### Patch Changes

- Updated dependencies

## 2.3.0

### Minor Changes

- [`687c1b8fa7801`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/687c1b8fa7801) -
  EDITOR-1566 bump adf-schema + update validator
- [`578ac13fd9edd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/578ac13fd9edd) -
  Add Sync Block provider as new package

### Patch Changes

- Updated dependencies

## 2.2.2

### Patch Changes

- [`bd24a3afbfb65`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bd24a3afbfb65) -
  Updated look and feel of the Synced Block Editor
- Updated dependencies

## 2.2.1

### Patch Changes

- Updated dependencies

## 2.2.0

### Minor Changes

- [`889f0cb60f68d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/889f0cb60f68d) -
  EDITOR-1561 implement confirmation before deleting a source sync block

### Patch Changes

- Updated dependencies

## 2.1.1

### Patch Changes

- [`7846d87959f7a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7846d87959f7a) -
  Initial implementation of the floating toolbar
- Updated dependencies

## 2.1.0

### Minor Changes

- [`2ce1b7efe1d2e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2ce1b7efe1d2e) -
  EDITOR-1640 Create Sync-Block data manager scaffolding

### Patch Changes

- Updated dependencies

## 2.0.1

### Patch Changes

- [`1a1f634a70d97`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1a1f634a70d97) -
  Added Sync Block Editor and Sync Block Renderer
- Updated dependencies

## 2.0.0

### Patch Changes

- Updated dependencies

## 1.0.0

### Major Changes

- [`168d76bdf8be6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/168d76bdf8be6) -
  Created new synced-block plugin (scaffolding only)

### Patch Changes

- Updated dependencies
