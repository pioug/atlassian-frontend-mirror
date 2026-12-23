# @atlaskit/teams-app-internal-product-permissions

## 2.2.4

### Patch Changes

- [`50a8ac78ed1c2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/50a8ac78ed1c2) -
  Remove the unused @af/integration-testing, @af/visual-regression and @atlaskit/ssr dev
  dependencies

## 2.2.3

### Patch Changes

- [`3641542b19392`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3641542b19392) -
  Remove the unused @testing-library/react dev dependency

## 2.2.2

### Patch Changes

- [`5697351b256ba`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5697351b256ba) -
  Enable noUncheckedIndexedAccess in 20 Platform workspaces.

## 2.2.1

### Patch Changes

- [`9b92bd5cd261c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9b92bd5cd261c) -
  VOLTC-156 - run volt-migrate-package on @atlaskit/teams-app-internal-product-permissions

## 2.2.0

### Minor Changes

- [`a9a8208446bfa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a9a8208446bfa) -
  Support React 19 for people-and-teams packages.

## 2.1.0

### Minor Changes

- [`cd097a2111788`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cd097a2111788) -
  Republish packages depending on `@atlaskit/react-compiler-gating` so their published dependency
  reference is updated to the renamed `@atlaskit/react-compiler-gating` scope.

  The earlier rename of `@atlassian/react-compiler-gating` to `@atlaskit/react-compiler-gating` only
  bumped the renamed package itself, so dependent packages were never republished and their
  published versions still referenced the old `@atlassian/react-compiler-gating` name, which is not
  available in the public npm registry. This minor bump republishes all affected packages with the
  corrected dependency.

## 2.0.1

### Patch Changes

- [`ee28cf33718b0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ee28cf33718b0) -
  Add @atlaskit/react-compiler-gating as a runtime dependency to enable React Compiler platform
  gating.
- Updated dependencies

## 2.0.0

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

## 1.4.0

### Minor Changes

- [`fb2784c333519`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fb2784c333519) -
  Autofix: add explicit package exports (barrel removal)

## 1.3.1

### Patch Changes

- [`7fb5bfbafb83e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7fb5bfbafb83e) -
  Enrol people-and-teams packages into the React Compiler with platform gating via
  isReactCompilerActivePlatform

## 1.3.0

### Minor Changes

- [`2fed5ef28cecf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2fed5ef28cecf) -
  Remove dead code from teams-app-internal-product-permissions package

## 1.2.9

### Patch Changes

- Updated dependencies

## 1.2.8

### Patch Changes

- Updated dependencies

## 1.2.7

### Patch Changes

- Updated dependencies

## 1.2.6

### Patch Changes

- Updated dependencies

## 1.2.5

### Patch Changes

- Updated dependencies

## 1.2.4

### Patch Changes

- Updated dependencies

## 1.2.3

### Patch Changes

- Updated dependencies

## 1.2.2

### Patch Changes

- Updated dependencies

## 1.2.1

### Patch Changes

- [#198711](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/198711)
  [`13c959a691047`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/13c959a691047) -
  Wait for all the responses to check product permissions

## 1.2.0

### Minor Changes

- [#199487](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/199487)
  [`3ba9d6d9213a6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3ba9d6d9213a6) -
  Fix create space permission for confluence

## 1.1.1

### Patch Changes

- Updated dependencies

## 1.1.0

### Minor Changes

- [`3c3c951f9cd92`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3c3c951f9cd92) -
  [ux] Add create container feature to team profile

## 1.0.0

### Major Changes

- [#186163](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/186163)
  [`0381da31ec5b4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0381da31ec5b4) -
  New package to check user's product permissions
