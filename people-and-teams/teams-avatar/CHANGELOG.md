# @atlaskit/teams-avatar

## 4.3.2

### Patch Changes

- [`35b40a2be72b0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/35b40a2be72b0) -
  Remove the unused @af/integration-testing, @af/visual-regression and @atlaskit/ssr dev
  dependencies

## 4.3.1

### Patch Changes

- [`396902f8e6b19`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/396902f8e6b19) -
  Remove the unused @testing-library/react dev dependency

## 4.3.0

### Minor Changes

- [`e40ed19927f5f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e40ed19927f5f) -
  Remove the unused compact prop from TeamAvatar

## 4.2.2

### Patch Changes

- Updated dependencies

## 4.2.1

### Patch Changes

- Updated dependencies

## 4.2.0

### Minor Changes

- [`36a41f480cf20`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/36a41f480cf20) -
  Disambiguate canonical module suffixes while preserving existing public import paths. Share
  existing entrypoints where aliases normalize to the same name; preserve implementations and rename
  the less-used private file only where needed.

## 4.1.9

### Patch Changes

- [`9cb91ac8b93c9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9cb91ac8b93c9) -
  Remove the released `enable_teams_t26_design_drop_core_experiences` gate and make the T26 core
  experience designs permanent.

## 4.1.8

### Patch Changes

- Updated dependencies

## 4.1.7

### Patch Changes

- Updated dependencies

## 4.1.6

### Patch Changes

- Updated dependencies

## 4.1.5

### Patch Changes

- Updated dependencies

## 4.1.4

### Patch Changes

- Updated dependencies

## 4.1.3

### Patch Changes

- [`3516c9fac5ea8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3516c9fac5ea8) -
  Migrates internal 16px Avatar usage from `xsmall` to `xxsmall`.
- Updated dependencies

## 4.1.2

### Patch Changes

- Updated dependencies

## 4.1.1

### Patch Changes

- [`e0edc05cd52d7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e0edc05cd52d7) -
  Migrates internal 16px Avatar usage from `xsmall` to `xxsmall` as a 1:1 size rename with no visual
  change.
- Updated dependencies

## 4.1.0

### Minor Changes

- [`a9a8208446bfa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a9a8208446bfa) -
  Support React 19 for people-and-teams packages.

## 4.0.0

### Major Changes

- [`175997bf1d626`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/175997bf1d626) -
  Removed barrel (entry-point) re-exports from the package root. Consumers must now import directly
  from the package subpaths instead of the root barrel.
  - `import TeamAvatar from '@atlaskit/teams-avatar'` →
    `import TeamAvatar from '@atlaskit/teams-avatar/teams-avatar'`
  - `import { UNSAFE_urlIsRefreshedTeamAvatar } from '@atlaskit/teams-avatar'` →
    `import { UNSAFE_urlIsRefreshedTeamAvatar } from '@atlaskit/teams-avatar/unsafe-url-is-refreshed-team-avatar'`

  The root re-exports remain temporarily as `@deprecated` for backwards compatibility but will be
  removed in a future release.

## 3.2.0

### Minor Changes

- [`0a1dac0483f0a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0a1dac0483f0a) -
  `TeamAvatar`'s `size` prop is now typed as the new `TeamAvatarSize` type, which is the avatar
  `SizeType` excluding `UNSAFE_xsmall` (20px). Team avatars have no dedicated 20px square artwork,
  so this size is intentionally not supported by `TeamAvatar`.

  `TeamAvatarSize` is exported from the `@atlaskit/teams-avatar/teams-avatar` entry point.

### Patch Changes

- Updated dependencies

## 3.1.3

### Patch Changes

- Updated dependencies

## 3.1.2

### Patch Changes

- Updated dependencies

## 3.1.1

### Patch Changes

- [`c1363affce29a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c1363affce29a) -
  Make the ADS fixes from the now-launched feature gate permanent.
- Updated dependencies

## 3.1.0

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

## 3.0.1

### Patch Changes

- [`ee28cf33718b0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ee28cf33718b0) -
  Add @atlaskit/react-compiler-gating as a runtime dependency to enable React Compiler platform
  gating.
- Updated dependencies

## 3.0.0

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

## 2.7.0

### Minor Changes

- [`fb2784c333519`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fb2784c333519) -
  Autofix: add explicit package exports (barrel removal)

## 2.6.1

### Patch Changes

- [`7fb5bfbafb83e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7fb5bfbafb83e) -
  Enrol people-and-teams packages into the React Compiler with platform gating via
  isReactCompilerActivePlatform

## 2.6.0

### Minor Changes

- [`e993a197e2357`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e993a197e2357) -
  Fix stale avatar and error state when teamId changes by keying TeamAvatarImage on teamId in the
  T26 branch

## 2.5.0

### Minor Changes

- [`d672e00aaa0e2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d672e00aaa0e2) -
  Updated teams avatar to use @atlaskit/avatar

## 2.4.15

### Patch Changes

- Updated dependencies

## 2.4.14

### Patch Changes

- Updated dependencies

## 2.4.13

### Patch Changes

- [`8f7ace8dafec7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8f7ace8dafec7) -
  Convert examples to use playground package

## 2.4.12

### Patch Changes

- [`fd9cfb7fca5c6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fd9cfb7fca5c6) -
  Internal changes to remove unnecessary token fallbacks and imports from `@atlaskit/theme`
- Updated dependencies

## 2.4.11

### Patch Changes

- Updated dependencies

## 2.4.10

### Patch Changes

- [`c95c07e8ef6ab`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c95c07e8ef6ab) -
  Fix border radius in FallbackAvatar

## 2.4.9

### Patch Changes

- Updated dependencies

## 2.4.8

### Patch Changes

- Updated dependencies

## 2.4.7

### Patch Changes

- [`691996ef8e666`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/691996ef8e666) -
  Minor eslint formatting changes

## 2.4.6

### Patch Changes

- Updated dependencies

## 2.4.5

### Patch Changes

- Updated dependencies

## 2.4.4

### Patch Changes

- Updated dependencies

## 2.4.3

### Patch Changes

- Updated dependencies

## 2.4.2

### Patch Changes

- Updated dependencies

## 2.4.1

### Patch Changes

- Updated dependencies

## 2.4.0

### Minor Changes

- [`9b64a2eecf044`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9b64a2eecf044) -
  Add prop for compact usage

## 2.3.25

### Patch Changes

- Updated dependencies

## 2.3.24

### Patch Changes

- Updated dependencies

## 2.3.23

### Patch Changes

- Updated dependencies

## 2.3.22

### Patch Changes

- [`407e1dc11eeed`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/407e1dc11eeed) -
  Minor changes to border radius values.

## 2.3.21

### Patch Changes

- [`0ffad2db5f466`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0ffad2db5f466) -
  Rename data-testId to data-testid to fix react error
- Updated dependencies

## 2.3.20

### Patch Changes

- Updated dependencies

## 2.3.19

### Patch Changes

- [`5d0b8ba5e6f7f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5d0b8ba5e6f7f) -
  Internal changes to how borders are applied.

## 2.3.18

### Patch Changes

- Updated dependencies

## 2.3.17

### Patch Changes

- Updated dependencies

## 2.3.16

### Patch Changes

- [`7850e27fc7fa1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7850e27fc7fa1) -
  Internal changes to how border radius is applied.
- Updated dependencies

## 2.3.15

### Patch Changes

- [`765759f2ef1a6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/765759f2ef1a6) -
  Clean up of FGs

## 2.3.14

### Patch Changes

- [`ef3b2dfa2f8a8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ef3b2dfa2f8a8) -
  Internal changes to use radius tokens. No visual changes.
- Updated dependencies

## 2.3.13

### Patch Changes

- Updated dependencies

## 2.3.12

### Patch Changes

- [`72421c0e8c7ec`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/72421c0e8c7ec) -
  Updated static assets in examples from ptc-directory-sited-static to teams-directory-frontend

## 2.3.11

### Patch Changes

- Updated dependencies

## 2.3.10

### Patch Changes

- Updated dependencies

## 2.3.9

### Patch Changes

- [#193214](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/193214)
  [`c661806a65543`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c661806a65543) -
  Internal changes to how border radius and border width values are applied. No visual change.
- Updated dependencies

## 2.3.8

### Patch Changes

- Updated dependencies

## 2.3.7

### Patch Changes

- Updated dependencies

## 2.3.6

### Patch Changes

- Updated dependencies

## 2.3.5

### Patch Changes

- Updated dependencies

## 2.3.4

### Patch Changes

- Updated dependencies

## 2.3.3

### Patch Changes

- Updated dependencies

## 2.3.2

### Patch Changes

- [#132848](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/132848)
  [`95e57fc68ae05`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/95e57fc68ae05) -
  Fix for visibile avatar background due to radius change
- Updated dependencies

## 2.3.1

### Patch Changes

- [#129972](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/129972)
  [`b2d69a39e6687`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b2d69a39e6687) -
  Update `@compiled/react` dependency for improved type checking support.
- Updated dependencies

## 2.3.0

### Minor Changes

- [#127906](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/127906)
  [`194a6a52208e2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/194a6a52208e2) -
  Update border radius

## 2.2.0

### Minor Changes

- [#123622](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/123622)
  [`8cb3a7a1f96a9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8cb3a7a1f96a9) -
  [ux] Migrated old buttons to use @atlaskit/button/new; Migrated some icons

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

- Updated dependencies

## 2.1.1

### Patch Changes

- Updated dependencies

## 2.1.0

### Minor Changes

- [#117986](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/117986)
  [`65187910ea922`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/65187910ea922) -
  [ux] Migrate legacy icons [ENGHEALTH-23682]

## 2.0.2

### Patch Changes

- [#118053](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/118053)
  [`536325e780241`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/536325e780241) -
  Fix to align with the regular avatar styles

## 2.0.1

### Patch Changes

- [#117222](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/117222)
  [`acb92790d7b4b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/acb92790d7b4b) -
  Update the usage of `@atlaskit/avatar` to ensure compatibility with the latest version.
- Updated dependencies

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

## 1.4.0

### Minor Changes

- [#116775](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/116775)
  [`0065ae6bf8ff6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0065ae6bf8ff6) -
  Export func to determine if its a refreshed avatar

## 1.3.0

### Minor Changes

- [#116733](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/116733)
  [`8382a04b535cd`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8382a04b535cd) -
  Updated fallback avatar

## 1.2.3

### Patch Changes

- Updated dependencies

## 1.2.2

### Patch Changes

- Updated dependencies

## 1.2.1

### Patch Changes

- Updated dependencies

## 1.2.0

### Minor Changes

- [#109060](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/109060)
  [`4660ec858a305`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4660ec858a305) -
  Update `React` from v16 to v18

### Patch Changes

- Updated dependencies

## 1.1.6

### Patch Changes

- Updated dependencies

## 1.1.5

### Patch Changes

- Updated dependencies

## 1.1.4

### Patch Changes

- [#154149](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/154149)
  [`cc82c0612ae26`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/cc82c0612ae26) -
  React 18 compatibility

## 1.1.3

### Patch Changes

- Updated dependencies

## 1.1.2

### Patch Changes

- Updated dependencies

## 1.1.1

### Patch Changes

- Updated dependencies

## 1.1.0

### Minor Changes

- [#124211](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/124211)
  [`6a213831a2e92`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6a213831a2e92) -
  [ux] Updated components to use new iconography behind a feature flag

## 1.0.1

### Patch Changes

- [#83116](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/83116)
  [`8d4e99057fe0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8d4e99057fe0) -
  Upgrade Typescript from `4.9.5` to `5.4.2`
