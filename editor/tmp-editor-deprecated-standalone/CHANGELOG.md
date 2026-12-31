# @atlaskit/tmp-editor-deprecated-standalone

## 4.0.0

### Patch Changes

- Updated dependencies

## 3.0.0

### Patch Changes

- Updated dependencies

## 2.0.0

### Patch Changes

- Updated dependencies

## 1.0.1

### Patch Changes

- Updated dependencies

## 1.0.0

### Patch Changes

- Updated dependencies

## 0.2.1

### Patch Changes

- [`167babc779244`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/167babc779244) -
  Clean up experiment `platform_editor_ui_control_registry`. Editor core now always owns the UI
  control registry, and presets no longer add their own copy.
- Updated dependencies

## 0.2.0

### Minor Changes

- [`7dad531df86e2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7dad531df86e2) -
  Add a codemod that moves imports of the legacy Editor, the default preset and the universal preset
  from @atlaskit/editor-core to @atlaskit/tmp-editor-deprecated-standalone.

## 0.1.1

### Patch Changes

- [`f1f9771abffc9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f1f9771abffc9) -
  Sync the legacy editor-props copy with editor-core: initialFocus accepts a node localId with a
  text offset
- Updated dependencies

## 0.1.0

### Minor Changes

- [`6c2bf8d54bfa0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6c2bf8d54bfa0) -
  Add `@atlaskit/tmp-editor-deprecated-standalone`, the temporary home of the legacy `Editor`, the
  default preset and the universal preset. Its entry points mirror the ones in
  `@atlaskit/editor-core`. The `platform_editor_standalone_use_copy` gate chooses between a copy of
  the legacy code and the originals in `@atlaskit/editor-core`.

  Add the `@atlaskit/editor/tmp-editor-deprecated-standalone-copy-in-sync` lint rule, which fails
  when a copy in `@atlaskit/tmp-editor-deprecated-standalone` and its `@atlaskit/editor-core`
  original differ.

### Patch Changes

- Updated dependencies
