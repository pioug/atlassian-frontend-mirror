# @af/frontend-utilities

## 5.1.1

### Patch Changes

- [`db4a90ac7ed6e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/db4a90ac7ed6e) -
  Enable noUncheckedIndexedAccess for the fourth category 8 recovery group.

## 5.1.0

### Minor Changes

- [`36a41f480cf20`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/36a41f480cf20) -
  Disambiguate canonical module suffixes while preserving existing public import paths. Share
  existing entrypoints where aliases normalize to the same name; preserve implementations and rename
  the less-used private file only where needed.

## 5.0.0

### Major Changes

- [`0c7c7be927bde`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0c7c7be927bde) -
  Remove deprecated Volt re-export shims from public package entry points. Consumers should import
  from the replacement subpaths or implementation entry points instead.

### Patch Changes

- Updated dependencies

## 4.5.0

### Minor Changes

- [`4632768e25dd6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4632768e25dd6) -
  Add dedicated entry-point imports for `StorageClient`
  (`@atlaskit/frontend-utilities/StorageClient`), `convertToError`
  (`@atlaskit/frontend-utilities/convertToError`), `useInterval`
  (`@atlaskit/frontend-utilities/useInterval`), and `usePrevious`
  (`@atlaskit/frontend-utilities/usePrevious`). Root and previously published entrypoint imports
  remain supported for existing consumers.

## 4.4.0

### Minor Changes

- [`def96dade1de7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/def96dade1de7) -
  Add dedicated entry-point imports for `convertToError`
  (`@atlaskit/frontend-utilities/convert-to-error/main`), `StorageClient`
  (`@atlaskit/frontend-utilities/storage-client/main`), `useLocalStorage`
  (`@atlaskit/frontend-utilities/useLocalStorage`), `useLocalStorageRecord`
  (`@atlaskit/frontend-utilities/useLocalStorageRecord`), `useWhyDidUpdate`
  (`@atlaskit/frontend-utilities/useWhyDidUpdate`), and `useWhyDidUpdateShallow`
  (`@atlaskit/frontend-utilities/useWhyDidUpdateShallow`). Root and deprecated compatibility imports
  remain supported for existing consumers.

## 4.3.0

### Minor Changes

- [`12a1556e03975`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/12a1556e03975) -
  Add dedicated hook entrypoints while preserving existing package entrypoint imports.

## 4.2.0

### Minor Changes

- [`bd2c5b0112185`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bd2c5b0112185) -
  Remove stale API report artifacts from published Platform packages.

## 4.1.1

### Patch Changes

- [`6d704062ca749`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6d704062ca749) -
  Internal refactor to support tree shaking. No consumer changes.

## 4.1.0

### Minor Changes

- [`cd097a2111788`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cd097a2111788) -
  Republish packages depending on `@atlaskit/react-compiler-gating` so their published dependency
  reference is updated to the renamed `@atlaskit/react-compiler-gating` scope.

  The earlier rename of `@atlassian/react-compiler-gating` to `@atlaskit/react-compiler-gating` only
  bumped the renamed package itself, so dependent packages were never republished and their
  published versions still referenced the old `@atlassian/react-compiler-gating` name, which is not
  available in the public npm registry. This minor bump republishes all affected packages with the
  corrected dependency.

## 4.0.1

### Patch Changes

- [`ee28cf33718b0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ee28cf33718b0) -
  Add @atlaskit/react-compiler-gating as a runtime dependency to enable React Compiler platform
  gating.
- Updated dependencies

## 4.0.0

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

## 3.4.0

### Minor Changes

- [`f8b3089961cdf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f8b3089961cdf) -
  Extend `StructuredContentSource` so `*.docs.tsx` files can describe packages whose exports are not
  all renderable React components. The container now accepts optional `package`, `hooks`, and
  `utilities` (function / constant / type) keys alongside the existing `components` key. New
  per-kind schemas: `hookDocsSourceSchema`, `utilityDocsSourceSchema`, plus `packageMetadataSchema`
  for shared package-level metadata.

  All new fields are optional, so existing components-only `*.docs.tsx` files continue to work
  unchanged — this is an additive, non-breaking extension.

  Pilots the new shape with `docs.tsx` files for `@atlaskit/analytics-next`, `@atlaskit/layering`,
  `@af/accessibility-testing`, `@af/react-unit-testing`, `@atlaskit/pragmatic-drag-and-drop-hitbox`,
  `@atlaskit/pragmatic-drag-and-drop-live-region`, `@atlaskit/feature-flag-client`,
  `@atlaskit/frontend-utilities`, and `@atlaskit/linking-common`. The last two are non-ADS pilots
  that exercise the new `hooks` and `utilities` kinds in `helpers/` and `linking-platform/`. These
  pilot files are explicitly marked as non-final in their file-level JSDoc.

## 3.3.1

### Patch Changes

- [`72290778b16ca`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/72290778b16ca) -
  Enrol mixed platform packages into the React Compiler with platform gating via
  isReactCompilerActivePlatform

## 3.3.0

### Minor Changes

- [`ebab8f80bfc40`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ebab8f80bfc40) -
  Autofix: add explicit package exports (barrel removal)

## 3.2.2

### Patch Changes

- [`6cf9d0da3e1d4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6cf9d0da3e1d4) -
  fix typescript issues

## 3.2.1

### Patch Changes

- [`e8e1ab6a43467`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e8e1ab6a43467) -
  Fix localStorage mock by making writable. This was bleeding into other test packages and those
  tests could not set localStorage

## 3.2.0

### Minor Changes

- [`7a6dfec8019ab`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7a6dfec8019ab) -
  Added the ability to clear the cache

## 3.1.3

### Patch Changes

- [`bc7821de4d118`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bc7821de4d118) -
  Sorted type and interface props to improve Atlaskit docs

## 3.1.2

### Patch Changes

- [`a4774d3e00159`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a4774d3e00159) -
  Add react re-render hook

## 3.1.1

### Patch Changes

- [#183085](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/183085)
  [`34ea4a1ef1719`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/34ea4a1ef1719) -
  Correctly mock storage in non-browser environments and clear mocks between tests

## 3.1.0

### Minor Changes

- [#181656](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/181656)
  [`3ded7672db3a6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3ded7672db3a6) -
  Enhance StorageClient to handle non-browser environments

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

## 2.9.0

### Minor Changes

- [#109060](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/109060)
  [`4660ec858a305`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4660ec858a305) -
  Update `React` from v16 to v18

## 2.8.0

### Minor Changes

- [#99678](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/99678)
  [`56cd18aa9d844`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/56cd18aa9d844) -
  Added background refresh to FPN and replaced use-it/interval dependency

## 2.7.3

### Patch Changes

- [#144264](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/144264)
  [`7c857c1b33e77`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7c857c1b33e77) -
  Update react and react dom dependencies

## 2.7.2

### Patch Changes

- [#83116](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/83116)
  [`8d4e99057fe0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8d4e99057fe0) -
  Upgrade Typescript from `4.9.5` to `5.4.2`

## 2.7.1

### Patch Changes

- [#38719](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38719)
  [`7d8eacf84c7`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7d8eacf84c7) -
  "Changing the retry library to support Parcel scopehoisting"

## 2.7.0

### Minor Changes

- [#35370](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/35370)
  [`2742de48f31`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2742de48f31) - Added
  lightweight simple (insecure) hashing algorithm to frontend-utilities and use it for the
  remote-module-hashing.

## 2.6.2

### Patch Changes

- [#33793](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33793)
  [`9d00501a414`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9d00501a414) - Ensure
  legacy types are published for TS 4.5-4.8

## 2.6.1

### Patch Changes

- [#33649](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33649)
  [`41fae2c6f68`](https://bitbucket.org/atlassian/atlassian-frontend/commits/41fae2c6f68) - Upgrade
  Typescript from `4.5.5` to `4.9.5`

## 2.6.0

### Minor Changes

- [#33258](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33258)
  [`56507598609`](https://bitbucket.org/atlassian/atlassian-frontend/commits/56507598609) - Skip
  minor dependency bump

## 2.5.0

### Minor Changes

- [#32700](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32700)
  [`ae81f78ccf5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ae81f78ccf5) - add
  storageRecord helper hook

## 2.4.1

### Patch Changes

- [#32424](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32424)
  [`2e01c9c74b5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2e01c9c74b5) - DUMMY
  remove before merging to master; dupe adf-schema via adf-utils

## 2.4.0

### Minor Changes

- [#31353](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/31353)
  [`8fcfef70ee7`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8fcfef70ee7) -
  useLocalStorage now reads local storage on initial render

## 2.3.0

### Minor Changes

- [#29851](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/29851)
  [`71de4856516`](https://bitbucket.org/atlassian/atlassian-frontend/commits/71de4856516) - Adds
  resizable embed to inbox

## 2.2.0

### Minor Changes

- [#29586](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/29586)
  [`b99fcb920ff`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b99fcb920ff) - Adding
  some minor versions to test the branch deploy

## 2.1.0

### Minor Changes

- [#26842](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/26842)
  [`ea3bce7792d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ea3bce7792d) -
  Defineproperty with configurable so it can be overwritten

## 2.0.1

### Patch Changes

- [#24874](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24874)
  [`8cc2f888c83`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8cc2f888c83) - Upgrade
  Typescript from `4.3.5` to `4.5.5`

## 2.0.0

### Major Changes

- [#24627](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24627)
  [`6546b9fda06`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6546b9fda06) - Removed
  the markdown renderer as it is not needed

## 1.1.1

### Patch Changes

- [#24492](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24492)
  [`8d4228767b0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8d4228767b0) - Upgrade
  Typescript from `4.2.4` to `4.3.5`.

## 1.1.0

### Minor Changes

- [#24234](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24234)
  [`09e1f73b86e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/09e1f73b86e) - Added
  documentation for the frontend utilities, as well as a MarkdownRenderer component

## 1.0.0

### Major Changes

- [#24063](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24063)
  [`efa6d1d7755`](https://bitbucket.org/atlassian/atlassian-frontend/commits/efa6d1d7755) - Initial
  version of the frontend-utilities package

## 0.1.8

### Patch Changes

- [#23656](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/23656)
  [`be85240a978`](https://bitbucket.org/atlassian/atlassian-frontend/commits/be85240a978) - Upgrades
  to emotion 11.

## 0.1.7

### Patch Changes

- [#23138](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/23138)
  [`a2bcd45904d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a2bcd45904d) - Adds
  examples for psuedo classes and style tests.

## 0.1.6

### Patch Changes

- [#22940](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/22940)
  [`750d311806c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/750d311806c) - Updates
  template to use static styles.

## 0.1.5

### Patch Changes

- [#22029](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/22029)
  [`38e489b2ba3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/38e489b2ba3) - Adding
  "dom-events" tech stack rule to template package

## 0.1.4

### Patch Changes

- [#21570](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/21570)
  [`39c585a4fd5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/39c585a4fd5) - Remove
  emoji from example code as it fails the eslint precommit hook.

## 0.1.3

### Patch Changes

- Updated dependencies

## 0.1.2

### Patch Changes

- [#20650](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20650)
  [`cb2392f6d33`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cb2392f6d33) - Upgrade
  to TypeScript 4.2.4

## 0.1.1

### Patch Changes

- Updated dependencies

## 0.1.0

### Minor Changes

- [#20013](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20013)
  [`1e1848e5689`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1e1848e5689) - [ux]
  Instrumented '@af/frontend-utilities' with the new theming package, `@atlaskit/tokens`.

  New tokens will be visible only in applications configured to use the new Tokens API (currently in
  alpha). These changes are intended to be interoperable with the legacy theme implementation.
  Legacy dark mode users should expect no visual or breaking changes.

## 0.0.9

### Patch Changes

- [#19337](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/19337)
  [`884191bbb30`](https://bitbucket.org/atlassian/atlassian-frontend/commits/884191bbb30) - Update
  Copyright 2022 Atlassian Pty Ltd

## 0.0.8

### Patch Changes

- [#17386](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/17386)
  [`12c6ef62cb6`](https://bitbucket.org/atlassian/atlassian-frontend/commits/12c6ef62cb6) - Fix
  build/tsconfig.json to exclude examples folder in `src`.

## 0.0.7

### Patch Changes

- Updated dependencies

## 0.0.6

### Patch Changes

- [#13510](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/13510)
  [`63369507489`](https://bitbucket.org/atlassian/atlassian-frontend/commits/63369507489) - Update
  build/tsconfig.json to exclude tests and examples.

## 0.0.5

### Patch Changes

- [#13136](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/13136)
  [`524b20aff9a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/524b20aff9a) - Update
  package.jsons to remove unused dependencies. Also excludes tests from some build tsconfigs
- [`3c0349f272a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3c0349f272a) - Update
  package.jsons to remove unused dependencies. Also excludes tests from some build tsconfigs
- [`591d34f966f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/591d34f966f) - Update
  package.jsons to remove unused dependencies. Also excludes tests from some build tsconfigs

## 0.0.4

### Patch Changes

- [#8306](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/8306)
  [`229b32842b5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/229b32842b5) - Fix
  .npmignore and tsconfig.json for **tests**

## 0.0.3

### Patch Changes

- [#5857](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/5857)
  [`d3265f19be`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d3265f19be) - Transpile
  packages using babel rather than tsc

## 0.0.2

### Patch Changes

- [#5497](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/5497)
  [`5f58283e1f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5f58283e1f) - Export
  types using Typescript's new "export type" syntax to satisfy Typescript's --isolatedModules
  compiler option. This requires version 3.8 of Typescript, read more about how we handle Typescript
  versions here: https://atlaskit.atlassian.com/get-started Also add `typescript` to
  `devDependencies` to denote version that the package was built with.

## 0.0.1

### Patch Changes

- [#4967](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/4967)
  [`b443b5a60f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b443b5a60f) - Renamed
  template package
