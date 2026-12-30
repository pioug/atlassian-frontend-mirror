# @atlaskit/eslint-plugin-editor

## 2.6.0

### Minor Changes

- [`8f894e6010959`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8f894e6010959) -
  Adds the `no-before-each-reset-modules` lint rule.
- [`42bea25f5b13e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/42bea25f5b13e) -
  Adds the `require-widget-key` lint rule.

### Patch Changes

- [`49a57d81d7a53`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/49a57d81d7a53) -
  Report synchronous React mounts (`ReactDOM.render`, `createRoot`, `hydrateRoot`, `flushSync`)
  inside `Decoration.widget` factories in `no-forced-layout-in-hot-path`, and document the widget
  factory as a hot path.

## 2.5.0

### Minor Changes

- [`826c99d3c1034`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/826c99d3c1034) -
  Add `no-forced-layout-in-hot-path` rule that reports APIs that can force synchronous style or
  layout in Editor hot paths.

## 2.4.0

### Minor Changes

- [`29a51ae0c0e08`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/29a51ae0c0e08) -
  Add the editor-standalone-copy-in-sync rule, which fails when a legacy Editor file copied into
  packages/editor/editor-standalone differs from its editor-core original.

## 2.3.1

### Patch Changes

- [`7643ef23e716c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7643ef23e716c) -
  Remove eslint and oxlint disable directives that Oxlint reports as unused. Runtime behavior is
  unchanged.

## 2.3.0

### Minor Changes

- [`6c2bf8d54bfa0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6c2bf8d54bfa0) -
  Add `@atlaskit/tmp-editor-deprecated-standalone`, the temporary home of the legacy `Editor`, the
  default preset and the universal preset. Its entry points mirror the ones in
  `@atlaskit/editor-core`. The `platform_editor_standalone_use_copy` gate chooses between a copy of
  the legacy code and the originals in `@atlaskit/editor-core`.

  Add the `@atlaskit/editor/tmp-editor-deprecated-standalone-copy-in-sync` lint rule, which fails
  when a copy in `@atlaskit/tmp-editor-deprecated-standalone` and its `@atlaskit/editor-core`
  original differ.

## 2.2.0

### Minor Changes

- [`e47f5bd82f4ef`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e47f5bd82f4ef) -
  Add the `no-prosemirror-decorations` rule, which reports code that creates a ProseMirror
  decoration with `Decoration.widget`, `Decoration.inline` or `Decoration.node`.

## 2.1.0

### Minor Changes

- [`164c6b8513f1f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/164c6b8513f1f) -
  Add `apply-engine-vocabulary-conflicts`, which reports `@atlassian/editor-ai-apply-engine`
  vocabulary parts that give different facts for the same node type (`containerFor`, `itemFor`,
  `variants`), or that can't be checked because they aren't plain literals.

## 2.0.3

### Patch Changes

- [`e29faa16e0c66`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e29faa16e0c66) -
  Migrate selected editor experiment reads and tooling from tmp-editor-statsig to
  platform-feature-experiments, including static CSS, floating ToC, insert-menu AI, table overflow
  shadows, and collapsible headings.

## 2.0.2

### Patch Changes

- [`25e3dde50eeb3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/25e3dde50eeb3) -
  Upgrade `@typescript-eslint` dependencies from v5 to v7

## 2.0.1

### Patch Changes

- [`c2986ab2c7a01`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c2986ab2c7a01) -
  Cleans up prefer static regex violations and enables e18e rule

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

## 1.6.0

### Minor Changes

- [`90b759086522c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/90b759086522c) -
  Add withCompiledMigration HOC and enforce-compiled-migration-gate ESLint rule for feature-gated
  Emotion to Compiled CSS-in-JS migration

## 1.5.3

### Patch Changes

- [`c0a8e9590b919`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c0a8e9590b919) -
  Mechanical type-import autofix for editor lint and metrics packages.

## 1.5.2

### Patch Changes

- [`0fdcb6f2f96fd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0fdcb6f2f96fd) -
  Sorted type and interface props to improve Atlaskit docs

## 1.5.1

### Patch Changes

- [`098cfbb01dc36`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/098cfbb01dc36) -
  Add missing npmignore files to remove unnecessary files from published package

## 1.5.0

### Minor Changes

- [#184137](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/184137)
  [`5de7ddbb39301`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5de7ddbb39301) -
  Add lint rule to enforce editor peer dependencies

## 1.4.0

### Minor Changes

- [#124068](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/124068)
  [`aaed38708f30b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/aaed38708f30b) -
  [EDF-2553] Add lint rule to enforce todo comment format

## 1.3.1

### Patch Changes

- [#99019](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/99019)
  [`40d07b40b2031`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/40d07b40b2031) -
  ED-25888: Add lint rule to enforce editor plugin structure

## 1.3.0

### Minor Changes

- [#170695](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/170695)
  [`1975de52244da`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1975de52244da) -
  Added a new rule no-htmlElement-assignment

## 1.2.0

### Minor Changes

- [#165049](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/165049)
  [`febce5463e07f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/febce5463e07f) -
  Enable no-re-export rule for a subset of editor packages

  ### Major

  #### @atlaskit/collab-provider

  @atlaskit/collab-provider doesn't export following types anymore:

  ```
  CollabParticipant,
  CollabEventInitData,
  CollabEventRemoteData,
  CollabEventConnectionData,
  CollabEventConnectingData,
  CollabEventPresenceData,
  ResolvedEditorState,
  CollabConnectedPayload,
  CollabConnectingPayload,
  CollabDisconnectedPayload,
  CollabInitPayload,
  CollabDataPayload,
  CollabTelepointerPayload,
  CollabPresencePayload,
  CollabMetadataPayload,
  CollabLocalStepsPayload,
  CollabCommitStatusEventPayload,
  CollabPermissionEventPayload,
  UserPermitType,
  CollabEvents,
  Metadata,
  StepJson,
  CollabEventTelepointerData,
  CollabSendableSelection,
  CollabEditProvider,
  NewCollabSyncUpErrorAttributes,
  SyncUpErrorFunction,
  CollabEventLocalStepData,
  ```

  Import them from `@atlaskit/editor-common/collab`.

  #### @atlaskit/editor-common

  `@atlaskit/editor-common/provider-factory` doesn't export following types anymore:

  ```
  CardAdf,
  DatasourceAdf,
  ```

  Import them from `@atlaskit/smart-card`.

## 1.1.5

### Patch Changes

- [#137614](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/137614)
  [`f7efc61f35951`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f7efc61f35951) -
  Add export for plugin type from paste options toolbar. Slightly re-arrange plugins to meet linting
  rule.

## 1.1.4

### Patch Changes

- [#92552](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/92552)
  [`7cd874b858c8`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7cd874b858c8) -
  Check target elements are actually HTMLElement rather than typecasting.

## 1.1.3

### Patch Changes

- [#81166](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/81166)
  [`a249a1bd29a6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a249a1bd29a6) -
  Upgrade ESLint to version 8

## 1.1.2

### Patch Changes

- [#33793](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33793)
  [`9d00501a414`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9d00501a414) - Ensure
  legacy types are published for TS 4.5-4.8

## 1.1.1

### Patch Changes

- [#33649](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33649)
  [`41fae2c6f68`](https://bitbucket.org/atlassian/atlassian-frontend/commits/41fae2c6f68) - Upgrade
  Typescript from `4.5.5` to `4.9.5`

## 1.1.0

### Minor Changes

- [#33258](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33258)
  [`56507598609`](https://bitbucket.org/atlassian/atlassian-frontend/commits/56507598609) - Skip
  minor dependency bump
