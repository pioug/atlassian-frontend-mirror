# @atlaskit/teams-app-config

## 3.2.3

### Patch Changes

- [`3e72932c6b1a3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3e72932c6b1a3) -
  Remove the unused @af/integration-testing, @af/visual-regression and @atlaskit/ssr dev
  dependencies

## 3.2.2

### Patch Changes

- [`3f46c8450d3da`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3f46c8450d3da) -
  Remove the unused @testing-library/react dev dependency

## 3.2.1

### Patch Changes

- [`a1f80a7473a43`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a1f80a7473a43) -
  Remove the unused @atlassian/feature-flags-test-utils dev dependency

## 3.2.0

### Minor Changes

- [`005ab92b25594`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/005ab92b25594) -
  Remove the unused origin helper that nothing imported.

## 3.1.1

### Patch Changes

- Updated dependencies

## 3.1.0

### Minor Changes

- [`d3ed772143469`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d3ed772143469) -
  Add dedicated public entrypoint imports for `@atlaskit/teams-app-config`:
  - `@atlaskit/teams-app-config/utils/teams-app-navigation/navigate-to-teams-app`
  - `@atlaskit/teams-app-config/utils/teams-app-navigation/to-teams-app-url`

  Root and deprecated compatibility imports remain supported for existing consumers.

## 3.0.0

### Major Changes

- [`c5e5bfbbe0d18`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c5e5bfbbe0d18) -
  Remove isTeamsAppEnabled utility and ./is-teams-app-enabled entrypoint

## 2.2.0

### Minor Changes

- [`a9a8208446bfa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a9a8208446bfa) -
  Support React 19 for people-and-teams packages.

## 2.1.3

### Patch Changes

- [`de2138ed44f92`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/de2138ed44f92) -
  Remove the isolated-cloud Teams app kill switch and feature gate remove-ic-kill-switch-teams-app

## 2.1.2

### Patch Changes

- [`b1cf9e336f0f0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b1cf9e336f0f0) -
  Migrate consumers of @atlaskit/atlassian-context from barrel imports to direct subpath imports,
  and remove the deprecated `./domain-lookup`, `./generalized-domain-lookup`, and `./perimeter`
  entry-point exports (all symbols remain available via their per-export subpaths).

  Also extends the `no-restricted-fedramp-imports` ESLint rule to cover the new
  `@atlaskit/atlassian-context/is-fedramp` and `@atlaskit/atlassian-context/is-isolated-cloud`
  subpaths, so the FedRamp/IsolatedCloud deprecation guardrail keeps firing after the migration.

- Updated dependencies

## 2.1.1

### Patch Changes

- [`25211bc72e19a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/25211bc72e19a) -
  Cleanup feature gate `enable_teams_app_breadcrumb_respect_directories`. Profile and team
  breadcrumbs now always link to the people/teams directory instead of falling back to the context
  entry point.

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

### Patch Changes

- Updated dependencies

## 1.12.21

### Patch Changes

- Updated dependencies

## 1.12.20

### Patch Changes

- Updated dependencies

## 1.12.19

### Patch Changes

- Updated dependencies

## 1.12.18

### Patch Changes

- [`ab63ff648e1e3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ab63ff648e1e3) -
  Remove kill switch for IC

## 1.12.17

### Patch Changes

- [`7fb5bfbafb83e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7fb5bfbafb83e) -
  Enrol people-and-teams packages into the React Compiler with platform gating via
  isReactCompilerActivePlatform

## 1.12.16

### Patch Changes

- [`95d59258aafb9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/95d59258aafb9) -
  Cleanup teams-app-fedramp-stg-fedm-hostname-support

## 1.12.15

### Patch Changes

- Updated dependencies

## 1.12.14

### Patch Changes

- Updated dependencies

## 1.12.13

### Patch Changes

- [`d6eb4412d0287`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d6eb4412d0287) -
  fix hardcoding of urls in isolated cloud

## 1.12.12

### Patch Changes

- [`fbf4518548377`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fbf4518548377) -
  IC url handling

## 1.12.11

### Patch Changes

- [`e215e91d9c2fb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e215e91d9c2fb) -
  Clean up teams app enabled fg

## 1.12.10

### Patch Changes

- [`0abc52bb79c93`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0abc52bb79c93) -
  fix: support atlassian-stg-fedm.net in isFedRampStaging check

## 1.12.9

### Patch Changes

- Updated dependencies

## 1.12.8

### Patch Changes

- Updated dependencies

## 1.12.7

### Patch Changes

- [`b1317607bb828`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b1317607bb828) -
  Add exclusion list for teams app

## 1.12.6

### Patch Changes

- [`3392d247d8fcc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3392d247d8fcc) -
  Fix for teams app URL in FRamp

## 1.12.5

### Patch Changes

- Updated dependencies

## 1.12.4

### Patch Changes

- [`0adf16debc7be`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0adf16debc7be) -
  EDITOR-2450 Sync Block Prototype clean up
- Updated dependencies

## 1.12.3

### Patch Changes

- Updated dependencies

## 1.12.2

### Patch Changes

- Updated dependencies

## 1.12.1

### Patch Changes

- Updated dependencies

## 1.12.0

### Minor Changes

- [`dfcaf9892e7ff`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dfcaf9892e7ff) -
  Change people directory path

## 1.11.6

### Patch Changes

- Updated dependencies

## 1.11.5

### Patch Changes

- Updated dependencies

## 1.11.4

### Patch Changes

- Updated dependencies

## 1.11.3

### Patch Changes

- Updated dependencies

## 1.11.2

### Patch Changes

- [`6b45644fa841d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6b45644fa841d) -
  Edge case checks on teams app navigate

## 1.11.1

### Patch Changes

- Updated dependencies

## 1.11.0

### Minor Changes

- [`e25800bcad20a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e25800bcad20a) -
  Add new route to teams app nav

### Patch Changes

- Updated dependencies

## 1.10.2

### Patch Changes

- Updated dependencies

## 1.10.1

### Patch Changes

- [#189096](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/189096)
  [`c8aae2746a4f0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c8aae2746a4f0) -
  Add experiment checks to isTeamsAppEnabled

## 1.10.0

### Minor Changes

- [#185547](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/185547)
  [`896469b8a8f62`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/896469b8a8f62) -
  Export function that always returns Teams app URL regardless of flags & context

## 1.9.1

### Patch Changes

- Updated dependencies

## 1.9.0

### Minor Changes

- [#173219](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/173219)
  [`b5db06f3fd2f4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b5db06f3fd2f4) -
  Adopt teams app config for teams app navigation

## 1.8.1

### Patch Changes

- Updated dependencies

## 1.8.0

### Minor Changes

- [#165553](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/165553)
  [`c9d8253271d07`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c9d8253271d07) -
  Added TEAMS_DIRECTORY type route

## 1.7.0

### Minor Changes

- [#165553](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/165553)
  [`4f546430827dd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4f546430827dd) -
  Added TEAMS_DIRECTORY type route

## 1.6.0

### Minor Changes

- [#164093](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/164093)
  [`b385b1736cc52`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b385b1736cc52) -
  Adopt teams app config for navigating to teams app

## 1.5.1

### Patch Changes

- Updated dependencies

## 1.5.0

### Minor Changes

- [#161905](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/161905)
  [`09bdcf25996d7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/09bdcf25996d7) -
  Export types

## 1.4.0

### Minor Changes

- [#163195](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/163195)
  [`68e8e51bec6c1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/68e8e51bec6c1) -
  Only enforce one of org or cloud ids to be provided to the nav function

## 1.3.0

### Minor Changes

- [#162527](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/162527)
  [`dd84caf6bd9dc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dd84caf6bd9dc) -
  Add target to nav result

## 1.2.0

### Minor Changes

- [#155207](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/155207)
  [`50f7c0ea10de0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/50f7c0ea10de0) -
  Add Nav4 dependency to teams app enablement

## 1.1.0

### Minor Changes

- [#154141](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/154141)
  [`4e3bbf2d40dac`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4e3bbf2d40dac) -
  FedRamp support
