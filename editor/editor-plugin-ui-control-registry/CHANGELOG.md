# @atlaskit/editor-plugin-ui-control-registry

## 36.0.0

### Patch Changes

- Updated dependencies

## 35.0.0

### Patch Changes

- Updated dependencies

## 34.0.0

### Patch Changes

- Updated dependencies

## 33.0.1

### Patch Changes

- [`42e4f6b6e9a0b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/42e4f6b6e9a0b) -
  `UiControlRegistryPlugin` is now defined in `@atlaskit/editor-common` and re-exported from the
  registry plugin. The table plugin no longer lists the UI control registry as a dependency.
- Updated dependencies

## 33.0.0

### Patch Changes

- Updated dependencies

## 32.1.0

### Minor Changes

- [`de9c1c543c067`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/de9c1c543c067) -
  EDITOR-10005: Add `setComponentFilter` to the registry from `createRegistry` and to the
  `uiControlRegistry` plugin actions. It sets a filter for one surface, and `getComponents` applies
  the filter at read time. With `platform_editor_ui_control_registry_migration` on, the toolbar
  plugin gives its `componentFilter` option to the registry for the toolbar surfaces, and
  `toolbar.actions.getComponents()` also returns components that other plugins register directly in
  the registry under a toolbar surface. The `getComponents` action of the toolbar plugin is now
  deprecated.

### Patch Changes

- Updated dependencies

## 32.0.0

### Patch Changes

- Updated dependencies

## 31.0.0

### Patch Changes

- Updated dependencies

## 30.0.0

### Patch Changes

- Updated dependencies

## 29.0.0

### Patch Changes

- Updated dependencies

## 28.0.0

### Patch Changes

- Updated dependencies

## 27.0.0

### Patch Changes

- Updated dependencies

## 26.0.0

### Patch Changes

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

## 23.0.0

### Patch Changes

- Updated dependencies

## 22.0.0

### Patch Changes

- Updated dependencies

## 21.0.0

### Patch Changes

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

## 16.0.0

### Patch Changes

- Updated dependencies

## 15.0.0

### Patch Changes

- Updated dependencies

## 14.0.0

### Patch Changes

- Updated dependencies

## 13.1.0

### Minor Changes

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

## 10.0.1

### Patch Changes

- [`5f66a8c3706e3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5f66a8c3706e3) -
  Add the registry-backed Block Controls Quick Insert surface behind
  `platform_editor_block_control_migration`, including typed surface context, cached registry
  lookup, stable left/right surface identities, and experiment-gated Quick Insert registration.
- Updated dependencies

## 10.0.0

### Patch Changes

- Updated dependencies

## 9.0.1

### Patch Changes

- [`f213e995cbb18`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f213e995cbb18) -
  Support replacing and removing registered snippet Quick Insert items behind
  `platform_editor_slash_command`.
- Updated dependencies

## 9.0.0

### Patch Changes

- Updated dependencies

## 8.1.0

### Minor Changes

- [`c0cf420333ef1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c0cf420333ef1) -
  Add public registration APIs for provider-backed Quick Insert components.

  Providers can expose registered items directly:

  ```tsx
  const getComponents = async () => [
  	{
  		key: 'insert-table',
  		component: TableItem,
  		parents: [{ type: 'menu-section', key: 'quick-insert', rank: 1 }],
  	},
  ];
  ```

### Patch Changes

- Updated dependencies

## 8.0.0

### Patch Changes

- Updated dependencies

## 7.0.0

### Patch Changes

- Updated dependencies

## 6.1.0

### Minor Changes

- [`51c33ef5349b6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/51c33ef5349b6) -
  Enable compatibility with React 19.2.0

### Patch Changes

- Updated dependencies

## 6.0.0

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

## 5.0.0

### Patch Changes

- Updated dependencies

## 4.1.0

### Minor Changes

- [`ebab8f80bfc40`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ebab8f80bfc40) -
  Autofix: add explicit package exports (barrel removal)

### Patch Changes

- Updated dependencies

## 4.0.0

### Patch Changes

- Updated dependencies

## 3.0.0

### Patch Changes

- Updated dependencies

## 2.0.1

### Patch Changes

- [`0f4a08b633f6e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0f4a08b633f6e) -
  Internal changes to remove unnecessary token fallbacks and imports from `@atlaskit/theme`
- Updated dependencies

## 2.0.0

### Patch Changes

- Updated dependencies

## 1.1.0

### Minor Changes

- [`031e535207444`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/031e535207444) -
  Implements the surface renderer for the new Editor UI controls registry, providing a unified
  component for rendering editor menu trees.

### Patch Changes

- Updated dependencies

## 1.0.0

### Major Changes

- [`35fd4b17a4355`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/35fd4b17a4355) -
  EDITOR-5598 Create initial implementation of Editor UI Control Registry, implementing its API for
  adding elements to the registry and retrieving menu elements for a surface.

### Patch Changes

- Updated dependencies
