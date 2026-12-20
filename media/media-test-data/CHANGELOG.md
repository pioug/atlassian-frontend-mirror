# @atlaskit/media-test-data

## 4.0.3

### Patch Changes

- [`5697351b256ba`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5697351b256ba) -
  Enable noUncheckedIndexedAccess in 20 Platform workspaces.

## 4.0.2

### Patch Changes

- Updated dependencies

## 4.0.1

### Patch Changes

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

### Patch Changes

- Updated dependencies

## 3.3.0

### Minor Changes

- [`818d7e656a226`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/818d7e656a226) -
  Autofix: add explicit package exports (barrel removal)

## 3.2.1

### Patch Changes

- Updated dependencies

## 3.2.0

### Minor Changes

- [#179944](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/179944)
  [`7d302f4beca66`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7d302f4beca66) -
  Added corrupted video caption sample file

### Patch Changes

- Updated dependencies

## 3.1.3

### Patch Changes

- Updated dependencies

## 3.1.2

### Patch Changes

- [#177475](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/177475)
  [`f54431dd4c6b4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f54431dd4c6b4) -
  Updated Video with Captions sample. File name in caption artifact is base64 encoded.

## 3.1.1

### Patch Changes

- Updated dependencies

## 3.1.0

### Minor Changes

- [#164740](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/164740)
  [`9308674c7dd9a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9308674c7dd9a) -
  Exposes new samples for Video Captions

## 3.0.1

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

## 2.11.0

### Minor Changes

- [#109060](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/109060)
  [`4660ec858a305`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4660ec858a305) -
  Update `React` from v16 to v18

### Patch Changes

- Updated dependencies

## 2.10.0

### Minor Changes

- [#107798](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/107798)
  [`dfb0f21856e7a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/dfb0f21856e7a) -
  Added Abuse PDF sample file

## 2.9.1

### Patch Changes

- Updated dependencies

## 2.9.0

### Minor Changes

- [#102527](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/102527)
  [`a90d34cd14faf`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a90d34cd14faf) -
  Added spreadsheet and csv sample items

### Patch Changes

- Updated dependencies

## 2.8.0

### Minor Changes

- [#97492](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/97492)
  [`5195c4fd974a3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5195c4fd974a3) -
  Added test data for abuse files

## 2.7.1

### Patch Changes

- Updated dependencies

## 2.7.0

### Minor Changes

- [#162568](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/162568)
  [`bdb2f63cb8cd6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/bdb2f63cb8cd6) -
  Added sample for corrupted SVG binary

## 2.6.1

### Patch Changes

- Updated dependencies

## 2.6.0

### Minor Changes

- [#132147](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/132147)
  [`580c0e6f55a69`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/580c0e6f55a69) -
  Updates to support React 18

## 2.5.0

### Minor Changes

- [#128667](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/128667)
  [`5317f4568993d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5317f4568993d) -
  Add excel spreadsheet doc sample

## 2.4.0

### Minor Changes

- [#121849](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/121849)
  [`dab450d8f8e44`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/dab450d8f8e44) -
  New SVG falied processing samples

## 2.3.0

### Minor Changes

- [#101187](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/101187)
  [`d7084450441c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d7084450441c) -
  Added SVG binary examples. File item generators now accept overriding file item attributes

### Patch Changes

- Updated dependencies

## 2.2.0

### Minor Changes

- [#98846](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/98846)
  [`e17d62a499bb`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e17d62a499bb) -
  Exported 2 new svg sample binaries

## 2.1.1

### Patch Changes

- Updated dependencies

## 2.1.0

### Minor Changes

- [#96557](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/96557)
  [`9964896fb9b3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9964896fb9b3) -
  remove password protected pdf FF

## 2.0.0

### Major Changes

- [#87724](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/87724)
  [`188e1c68746f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/188e1c68746f) -
  Breaking: Sample items with binaries generators are now asynchronous.

## 1.3.0

### Minor Changes

- [#86762](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/86762)
  [`ba1e3c9c4371`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ba1e3c9c4371) -
  CXP-2655 Add new sample file items for code

## 1.2.2

### Patch Changes

- [#83116](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/83116)
  [`8d4e99057fe0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8d4e99057fe0) -
  Upgrade Typescript from `4.9.5` to `5.4.2`

## 1.2.1

### Patch Changes

- [#78016](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/78016)
  [`dc83676a7490`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/dc83676a7490) -
  add integration test for password protected pdf

## 1.2.0

### Minor Changes

- [#69573](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/69573)
  [`e1bf34875bee`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e1bf34875bee) -
  Export sample image binaries with rotation

## 1.1.1

### Patch Changes

- [#62972](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/62972)
  [`12771e98d90f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/12771e98d90f) -
  Media State is now a dev dependency

## 1.1.0

### Minor Changes

- [#60253](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/60253)
  [`96be7bcad7f7`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/96be7bcad7f7) -
  Adds file items with binaries for visual regression tests and Atlaskit examples

### Patch Changes

- Updated dependencies

## 1.0.1

### Patch Changes

- Updated dependencies
