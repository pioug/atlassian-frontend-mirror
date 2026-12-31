# @atlaskit/editor-plugin-external-state

## 12.0.0

### Patch Changes

- [`62d13c9781ce8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/62d13c9781ce8) -
  Remove exports that nothing imports from internal modules, and delete the declarations that are
  left with no use. No public entry point, package export or runtime behaviour changes.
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

## 5.0.0

### Patch Changes

- Updated dependencies

## 4.0.0

### Patch Changes

- Updated dependencies

## 3.0.0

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

- [`b15354550dd8a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b15354550dd8a) -
  setState now records an ExternalStateStep, a local-only step, so a change, its undo and its redo
  enter local undo history without being sent to collaborators. Local changes, undos and redos are
  saved through the provider; loaded, collaborator and reverted values are not. Behind
  platform_editor_numbered_headings.

### Patch Changes

- Updated dependencies

## 0.1.0

### Minor Changes

- [`1aca24475cb3c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1aca24475cb3c) -
  Add the external state plugin. It holds editor settings stored outside ADF (numbered headings
  first) and loads, saves, reverts and syncs them through an ExternalStateProvider. Used behind
  platform_editor_numbered_headings.
