# @atlaskit/icon-loader

## 0.2.1

### Patch Changes

- [`4f8435c634334`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4f8435c634334) -
  The 11 new `software-*` Icon Lab icons added in `@atlaskit/icon-lab` can now be loaded by name.
- Updated dependencies

## 0.2.0

### Minor Changes

- [`844027bad1655`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/844027bad1655) -
  Created a package for dynamically loading `@atlaskit/icon` and `@atlaskit/icon-lab` icons by name.
  It exports `LoadableIcon` for rendering an icon by name, `getIcon()` for loading the component,
  and `IconSkeleton` as an optional loading fallback. Each icon loads in its own chunk. Use the
  `set` option (`'core'`, `'lab'` or `'both'`, the default) to limit which package a name resolves
  in. `LoadableCoreIcon` renders `@atlaskit/icon` icons only, without referencing
  `@atlaskit/icon-lab`.

### Patch Changes

- Updated dependencies
