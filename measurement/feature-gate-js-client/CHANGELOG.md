# @atlaskit/feature-gate-js-client

## 8.2.0

### Minor Changes

- [`6b8f57fdfbdfd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6b8f57fdfbdfd) -
  Keep cached values when `/api/v1/evalFlags` reports a provider as `UNAVAILABLE`:

  - `updateUser` and `updateUserWithProvider` reject without changing either provider when Statsig
    or FFP is unavailable.
  - Provider updates keep the previous Statsig values when Statsig is unavailable.
  - `initialize` and `initializeWithProvider` apply FFP and reject when Statsig is unavailable.
  - `FrontendExperimentsResult` gains `unavailableProviders`, set by `toInitializeValues`.

## 8.1.0

### Minor Changes

- [`4ad7314cfc07c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4ad7314cfc07c) -
  `@atlaskit/feature-gate-js-client`: add `FeatureGates.getFlagCohort(name, parameterName?)` and
  `FeatureGates.createFlagCohortReader()`. They return whether the current user is in the test or
  control of a percentage rollout (with the rule's pass percentage and a short rule ID), an
  experiment group (by a short group ID), a Feature Flag Platform stable split (by short rule and
  variation IDs) or an override, read from the bootstrap values. Pass an experiment's
  `parameterName` so a parameter overridden through Criterion reports the override. A reader checks
  Criterion and the client's state once, for callers that read many flags at a time. Neither logs an
  exposure or counts a check. The `FlagCohort` type and the `FLAG_COHORT_CODE` constant are exported
  from `@atlaskit/feature-gate-js-client/flag-cohort`.

  `@atlaskit/react-ufo`: add the cohort of each flag in a rollout or experiment as `ufo:fgc`, next
  to `featureFlags`, for products that opt in. A new `featureFlagReporter: { values, cohorts }`
  config option picks which flags are sent as values (`featureFlags`) and as cohorts (`ufo:fgc`), so
  a product can move from values to cohorts. Each is `true`, `false`, or a filter
  `(flagName, detail) => boolean`. `values` defaults to `true` and `cohorts` to `false`, so no
  payload changes until a product sets `cohorts`. The option is only read with
  `platform_ufo_ff_cohorts_sidecar` on (off by default), so cohorts need both the gate and the
  product's opt-in.

## 8.0.2

### Patch Changes

- [`889b32d5279d4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/889b32d5279d4) -
  Disable Statsig exposure logging in the Apple isolation context.

## 8.0.1

### Patch Changes

- [`57acefa0a63b8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/57acefa0a63b8) -
  Update @atlaskit/flag-client to 1.2.1

## 8.0.0

### Major Changes

- [`67eb7db820b2b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/67eb7db820b2b) -
  With `includeFfpFlags: true`, `checkGate`, `getExperiment` and `getExperimentValue` serve flags
  from the Feature Flag Platform (FFP) as well as Statsig, so flags migrated to FFP keep working
  without code changes. Without the option, only Statsig is used, as before. If you initialize with
  `initializeFromValues`, also pass the FFP values to serve FFP flags.
- [`67eb7db820b2b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/67eb7db820b2b) -
  Add `FeatureGates.ffpClient` to read flags that exist only in the Feature Flag Platform (FFP),
  available once the client is initialized. Keep reading existing Statsig flags, including ones
  being migrated to FFP, with `checkGate`, `getExperiment` and `getExperimentValue`. Its type,
  `FfpEvaluationClient`, is exported from `@atlaskit/feature-gate-js-client/ffp/types`.

### Minor Changes

- [`67eb7db820b2b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/67eb7db820b2b) -
  Add `./eval-flags/*` entry points that expose the `/api/v1/evalFlags` response helpers.
  `@atlaskit/feature-gate-fetcher` now uses them instead of its own copy, so products that bundle
  both packages ship one implementation.

### Patch Changes

- Updated dependencies

## 7.1.0

### Minor Changes

- [`198a031bebf7c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/198a031bebf7c) -
  Add an `includeFfpFlags` option, off by default, to `initialize`, `updateUser` and the provider
  options. Set it to `true` to fetch flag values from the Feature Flag Service `/api/v1/evalFlags`
  endpoint instead of `/api/v2/frontend/experimentValues`. Feature Flag Platform flags are not
  served yet, so only enable it for apps with no flags in the Feature Flag Platform.

## 7.0.0

### Major Changes

- [`0c7c7be927bde`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0c7c7be927bde) -
  Remove deprecated Volt re-export shims from public package entry points. Consumers should import
  from the replacement subpaths or implementation entry points instead.

### Patch Changes

- Updated dependencies

## 6.0.2

### Patch Changes

- [`f7959cbd02630`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f7959cbd02630) -
  Apply Volt Standards (One Export Per File) to `@atlaskit/feature-gate-js-client`.

  Internal refactor only — the package's public API (`package.json#exports` and `src/index.ts`) is
  unchanged:
  - Split the multi-export `src/client/utils.ts` into one file per export (`deepAssign`,
    `getOptionsWithDefaults`, `migrateInitializationOptions`, `migrateEvaluationDetails`,
    `migrateSecondaryExposures`, `shallowEquals`, `toStatsigUser`).
  - Flatten the internal re-export barrels `src/client/fetcher/index.ts` and
    `src/subscriptions/index.ts`; consumers now import from the concrete modules.
  - Remove now-unused imports surfaced by the above.

## 6.0.1

### Patch Changes

- [`b1cf9e336f0f0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b1cf9e336f0f0) -
  Migrate consumers of @atlaskit/atlassian-context from barrel imports to direct subpath imports,
  and remove the deprecated `./domain-lookup`, `./generalized-domain-lookup`, and `./perimeter`
  entry-point exports (all symbols remain available via their per-export subpaths).

  Also extends the `no-restricted-fedramp-imports` ESLint rule to cover the new
  `@atlaskit/atlassian-context/is-fedramp` and `@atlaskit/atlassian-context/is-isolated-cloud`
  subpaths, so the FedRamp/IsolatedCloud deprecation guardrail keeps firing after the migration.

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

## 5.8.0

### Minor Changes

- [`adb4e7777d502`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/adb4e7777d502) -
  Add new identifiers for customerAccountId and csmAccountId

## 5.7.3

### Patch Changes

- Updated dependencies

## 5.7.2

### Patch Changes

- Updated dependencies

## 5.7.1

### Patch Changes

- [`ecdd607bee176`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ecdd607bee176) -
  Fix BootstrapStableIDMismatch warnings that appear in diagnostics when the stableId identifier is
  provided

## 5.7.0

### Minor Changes

- [`9553e19fc007d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9553e19fc007d) -
  Adds newly rolled out studioWorkspaceId identifier.

## 5.6.0

### Minor Changes

- [`d4e632fa57116`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d4e632fa57116) -
  Autofix: add explicit package exports (barrel removal)

## 5.5.12

### Patch Changes

- Updated dependencies

## 5.5.11

### Patch Changes

- Updated dependencies

## 5.5.10

### Patch Changes

- Updated dependencies

## 5.5.9

### Patch Changes

- [`000d0a2d3aca2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/000d0a2d3aca2) -
  Remove non-erasable syntax (e.g. enums, namespaces with runtime code) from package

## 5.5.8

### Patch Changes

- [`c68a6884df01e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c68a6884df01e) -
  Make the underlying Statsig client properties merge in the backend evaluated properties. This is
  to prevent Statsig showing false positive "BootstrapPartialUserMatch" errors in its UI when
  bootstrapping frontend SDKs.

## 5.5.7

### Patch Changes

- [`f17b28c0604e2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f17b28c0604e2) -
  Added waitUntilInitializeCompleted to FeatureGates client

## 5.5.6

### Patch Changes

- Updated dependencies

## 5.5.5

### Patch Changes

- Updated dependencies

## 5.5.4

### Patch Changes

- [`596b6dafdc0cd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/596b6dafdc0cd) -
  Bump Statsig client to v3.21.1

## 5.5.3

### Patch Changes

- Updated dependencies

## 5.5.2

### Patch Changes

- [#190772](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/190772)
  [`b8433e7dc84ab`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b8433e7dc84ab) -
  Updated README.md by adding documentation for playwright e2e mocking

## 5.5.1

### Patch Changes

- [#183684](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/183684)
  [`0610a51885a29`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0610a51885a29) -
  Fixed construction of feature-flag-service URL based on window location in ICs to correctly
  include the IC label

## 5.5.0

### Minor Changes

- [#178373](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/178373)
  [`5f3e2c8493734`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5f3e2c8493734) -
  Adds support for Isolated Cloud and resolves startgate API endpoint for FFS based on browser url.
  Also introduces optional field `isolationContextId` in `ClientOptions` for users using this SDK in
  the `server code` to talk to FFS in IC

## 5.4.0

### Minor Changes

- [#178471](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/178471)
  [`528c5a16ea40d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/528c5a16ea40d) -
  Fixes ESM compatibility by replacing internal usage of `EventEmitter2` with `EventEmitter3`.

### Patch Changes

- Updated dependencies

## 5.3.3

### Patch Changes

- [#175926](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/175926)
  [`aee7004bd5f84`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/aee7004bd5f84) -
  Makes the eventemitter2 import inside of feature-gate-js-client work more generally in ESM.

## 5.3.2

### Patch Changes

- [#162595](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/162595)
  [`7748a5cf819c8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7748a5cf819c8) -
  Force enable exposure event compression
- [#162595](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/162595)
  [`322d42959b725`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/322d42959b725) -
  Bump Statsig client to v3.17.2

## 5.3.1

### Patch Changes

- [#140470](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/140470)
  [`2303643503772`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2303643503772) -
  Bump Statsig client to v3.16.0

## 5.3.0

### Minor Changes

- [#149412](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/149412)
  [`9f8ef0b37ee6e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9f8ef0b37ee6e) -
  Added emailUuid identifier.

## 5.2.0

### Minor Changes

- [#142841](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/142841)
  [`59cf198f1ca01`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/59cf198f1ca01) -
  Adding a new Identifier miscellaneousId

## 5.1.0

### Minor Changes

- [#139287](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/139287)
  [`d9d4876bb733d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d9d4876bb733d) -
  This change contains an update to enbale override adapter for local non browser environments

## 5.0.0

### Major Changes

- [#130164](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/130164)
  [`7ef463decabca`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7ef463decabca) -
  Removed JS bundles from publish files to improve AFM build health. ESM and CJS are unaffected.

## 4.26.5

### Patch Changes

- [#123584](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/123584)
  [`913c6cac2c446`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/913c6cac2c446) -
  Fixed an issue where the legacy local storage key would be read, but never cleared. This caused
  overrides to appear that couldn't be deleted.

## 4.26.4

### Patch Changes

- [#120085](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/120085)
  [`2175282f6acb9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2175282f6acb9) -
  Make check for window more robust and prevent issues in Node.

## 4.26.3

### Patch Changes

- [#119319](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/119319)
  [`132c887d3d1a0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/132c887d3d1a0) -
  Enabling `localMode` will now also disable exposure logging and storage capabilities. This brings
  it inline with version 4.23.x and below (and was an unintentional change in 4.24.0). This prevents
  warnings like `[Statsig] Failed to flush events` from being logged when run in local mode.

## 4.26.2

### Patch Changes

- [#118594](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/118594)
  [`497f8f10f6716`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/497f8f10f6716) -
  Fixed an issue where local overrides would be multiplied when saved and read from local storage

## 4.26.1

### Patch Changes

- [#118528](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/118528)
  [`648957220b9f8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/648957220b9f8) -
  Updated babel configuration

## 4.26.0

### Minor Changes

- [#116594](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/116594)
  [`0390682da69b2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0390682da69b2) - -
  Added ability to control the local storage key where overrides are saved per Client
  - Setting overrides now no longer requires the client to be initialised
  - Fixed an issue when reading overrides from local storage (hashes are now set)
  - Fixed an issue with polling updates not being applied in the client
    - **Please note that this bug existed between `4.23.3` and this version**

### Patch Changes

- [#117445](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/117445)
  [`af35867237785`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/af35867237785) -
  Fixed gates evaluating with reason "stable ID mismatch".

## 4.25.2

### Patch Changes

- Updated dependencies

## 4.25.1

### Patch Changes

- [#111470](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/111470)
  [`12526bf66663f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/12526bf66663f) -
  Produces two prebuilt files under /dist feature-gate-js-client.with-deps.amd.js and
  feature-gate-js-client.with-deps.amd.min.js

## 4.25.0

### Minor Changes

- [#115504](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/115504)
  [`3a98e35bee8a5`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3a98e35bee8a5) -
  Added loomAnonymousId, loomUserId and loomWorkspaceId

## 4.24.1

### Patch Changes

- [#115023](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/115023)
  [`f317911486c79`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f317911486c79) -
  The client now reads STATSIG_JS_LITE_LOCAL_OVERRIDES (the old local storage key) when initialising
  itself, for better compatibility with code that's relying on deprecated and obsolete private
  Statsig APIs

## 4.24.0

### Minor Changes

- [#111947](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/111947)
  [`d9e24de5d5abe`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d9e24de5d5abe) -
  Upgrades from the old deprecated statsig-js-lite library to the newer and more performant
  @statsig/js-client library while keeping the API identical to avoid a breaking change.

  Also exposes the client under @atlaskit/feature-gate-js-client/client so that consumers which need
  to (like Marketplace) can create their own client instance separate to the static client used by
  products.

## 4.23.4

### Patch Changes

- Updated dependencies

## 4.23.3

### Patch Changes

- [#99483](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/99483)
  [`851e510c3036c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/851e510c3036c) -
  Refactored internals to prepare for non-static client usage.

## 4.23.2

### Patch Changes

- [#167601](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/167601)
  [`46d0f99bcbbac`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/46d0f99bcbbac) -
  Fixed type for window.**FEATUREGATES_JS**

## 4.23.1

### Patch Changes

- [#166741](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/166741)
  [`3d620e0c95d2f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3d620e0c95d2f) -
  Trigger subscriptions when local overrides are changed

## 4.23.0

### Minor Changes

- [#163513](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/163513)
  [`740148acc161b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/740148acc161b) -
  add feature flag override support for Criterion

## 4.22.0

### Minor Changes

- [#157451](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/157451)
  [`3733e5e12d1dc`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3733e5e12d1dc) -
  Update statsig-js-lite

## 4.21.0

### Minor Changes

- [#158460](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/158460)
  [`bcb59292573a3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/bcb59292573a3) -
  Set a sensible default for `perimeter` based on the hostname, rather than always defaulting to
  commercial

## 4.20.2

### Patch Changes

- [#154235](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/154235)
  [`40d7270897472`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/40d7270897472) -
  Export CheckGateOptions type

## 4.20.1

### Patch Changes

- [#153087](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/153087)
  [`476c1b4e48adb`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/476c1b4e48adb) -
  Bugfixes - subscriptions method support when update user without using a provider, and fix to
  update user with provider when update fails

## 4.20.0

### Minor Changes

- [#151557](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/151557)
  [`0935b95608ca3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0935b95608ca3) -
  Add support for providers to initialize and update users

## 4.19.0

### Minor Changes

- [#140090](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/140090)
  [`69b1ce7f8cfc5`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/69b1ce7f8cfc5) -
  Introduce `productIntegrationsVendorId`, `bitbucketConnectAppId` and `bitbucketRepositoryId`
  identifier types

## 4.18.0

### Minor Changes

- [#107367](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/107367)
  [`f5b17f8223772`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f5b17f8223772) -
  [ux] Add getLayer, getLayerValue and manuallyLogLayerExposure method to the FeatureGates class

## 4.17.2

### Patch Changes

- [#103967](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/103967)
  [`52eed0e32c8b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/52eed0e32c8b) -
  Refactored some code to support lower ECMAScript versions

## 4.17.1

### Patch Changes

- [#102857](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/102857)
  [`26aafa87daf6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/26aafa87daf6) -
  Bump statsig-js-lite to v1.3.1

## 4.17.0

### Minor Changes

- [#92417](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/92417)
  [`917bb55883de`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/917bb55883de) -
  Introduce `bitbucketWorkspaceId` identifier type.

## 4.16.1

### Patch Changes

- [#90633](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/90633)
  [`11fe9dfc5d0a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/11fe9dfc5d0a) -
  Make the check for an existing FeatureGate client on the window safer. Only log warn when there is
  a version mismatch found between the existing FeatureGate client and the current one.

## 4.16.0

### Minor Changes

- [#89773](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/89773)
  [`654f882d8efe`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/654f882d8efe) - -
  Add optional `fireGateExposure` option to `checkGate` in order to allow suppression of gate
  exposure events.
  - Expose `manuallyLogGateExposure` from `Statsig` class.
  - Expose `getOverrides` from `Statsig` class.

## 4.15.2

### Patch Changes

- [#87981](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/87981)
  [`2a138baa0014`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2a138baa0014) -
  Updated the request timeout and ensure doc-comments match reality

## 4.15.1

### Patch Changes

- [#89200](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/89200)
  [`74d711290a14`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/74d711290a14) -
  Ensure the `DynamicConfig` class is exported, so that new instances can be created for testing.

## 4.15.0

### Minor Changes

- Introduce `activationId` identifier type.

## 4.14.1

### Patch Changes

- [#83116](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/83116)
  [`8d4e99057fe0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8d4e99057fe0) -
  Upgrade Typescript from `4.9.5` to `5.4.2`

## 4.14.0

### Minor Changes

- [#81461](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/81461)
  [`f01ea03ca266`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f01ea03ca266) -
  Added optional `perimeter` initialization option to allow customization of the base url for the
  `feature-flag-service` based on environment and perimeter type; this parameter enables use of this
  client in FedRAMP envrionments.

## 4.13.0

### Minor Changes

- [#76457](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/76457)
  [`c15908464f29`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c15908464f29) -
  Migrated @atlassian/feature-gate-js-client to @atlaskit/feature-gate-js-client

## 4.12.0

- Introduce `msTeamsTenantId` identifier type.

## 4.11.0

- Allows for multiple copies of a `@atlassian/feature-gate-js-client` to work together via global
  variable. If multiple copies of `@atlassian/feature-gate-js-client` prior to v4.11.0 exist in your
  frontend bundles, race conditions may cause strange behaviour in evaluations.

## 4.10.0

- Introduce `gsacIssueId` identifier type.
- Introduce `intercomConversationId` identifier type.
- Introduce `marketplacePartnerId` identifier type.
- Introduce `randomizationId` identifier type. A fallback identifier when there are no other
  applicable identifiers. This cannot be used with metrics.

## 4.9.0

- Add optional analyticsClient parameter to `initialize` and `initializeFromValues` functions. If
  passed in, this will enable the collection of monitoring events which can be used to debug any
  issues with client initialization.

## 4.8.0

- Add support for Arrays of strings in `CustomAttributes`.

## 4.7.1

- Fixed bug that caused `undefined` values for the `fireExperimentExposure` options to be treat as
  `false` instead of the default value `true`.

## 4.7.0

- Change `setOverrides` to accept a `Partial<LocalOverrides>` instead of `LocalOverrides`. The
  client will now provide its own defaults for any missing fields.

## 4.6.1

- Added a try/catch around `checkGate`, where `false` will be returned if there are errors.

## 4.6.0

There is a new default value for the `eventLoggingApi` initialization parameter:
`https://xp.atlassian.com/v1/`. This will prevent exposure event loss due to ad blockers blocking
Statsig's default event logging API.

Please see [this blog](https://hello.atlassian.net/wiki/spaces/MEASURE/blog/3116404078) and the
"Exposure Event Logging" section of the [README](./README.md) for more information.

## 4.5.0

- Introduce `marketplaceAnonymousId` identifier type

## 4.4.0

- Introduce `trelloWorkspaceId` identifier type

## 4.3.1

- Removed initialize warning for client if initialized multiple times with identical parameters.
  Warning will show when client initialized with different parameters.
- Removed `filterTags` from `clientOptions`. `filterTags` will no longer be an accepted parameter to
  pass to the client when initializing.

## 4.3.0

- Added logic to use `customAttributes` from `feature-flag-service` response when creating or update
  `Statsig.User`. This will support TAP traits for User Dimensions.

## 4.2.1

- Fix `window is not defined` error that occurs when the module is loaded in a server environment

## 4.2.0

- Added a new `isCurrentUser` method, which can be used to check whether the currently configured
  user aligns with a given set of values.

## 4.1.0

- Added a new `initializeCompleted` method, which can be used to check whether the
  `initialize`/`initializeFromValues` Promises have been resolved yet.
- Added conditional logic to setting of the `window.__FEATUREGATES_JS__` global variable to allow
  this package to be imported in server-side rendering environments, which don't contain a global
  variable for `window`.

## 4.0.0

- Removed deprecated `getExperimentCohort` method
- Removed deprecated `getExperimentWithExposureLoggingDisabled` method
- `targetApp` is now a mandatory initialization parameter, and replaces the `products` parameter.
  Please see the v3.5.0 release notes for more information on how to set this up.

## 3.5.0

#### Added a new `getExperimentValue` API

`getExperimentCohort` has been deprecated in favour of a new `getExperimentValue` API, which can be
used to access any named parameter. Existing calls to `getExperimentCohort` can be migrated using
the following replacement:

**Before:**

```typescript
FeatureGates.getExperimentCohort('example-experiment', 'default-value');
```

**After:**

```typescript
FeatureGates.getExperimentValue(
	'example-experiment',
	'cohort', // <-- use this exact string
	'default-value',
);
```

Please see
[this blog](https://hello.atlassian.net/wiki/spaces/MEASURE/blog/2023/10/03/2928166432/Upcoming+removal+of+FeatureGates.getExperimentCohort?search_id=2654bf66-557c-4ea6-910c-434b15f44207)
and the "Evaluation" section of the [README](./README.md) for more information.

#### Added a new optional `targetApp` initialization parameter

<ins>Use of this parameter requires additional configuration within Statsig and
`feature-flag-service`!</ins>

The `targetApp` initialization parameter will allow your client to pull only the experiments and
gates that are relevant for your product. The client will only fetch gates and experiments that
either:

- have no Target Applications specified, or
- have `targetApp` in their selected list of Target Applications

Before setting this parameter, you will need to add the Target Application configuration to all of
your existing gates and experiments.

Please see
[this blog](https://hello.atlassian.net/wiki/spaces/MEASURE/pages/2955970231/How-to+Use+TargetApps+in+Statsig)
for more information on how to set this up.

#### Added new API methods for local overrides

New `overrideExperiment`, `overrideGate` and `setOverrides` methods have been added that allow you
to override values locally.

Please note that these overrides are persisted to localStorage, so they will affect all subsequent
page views. You will need to call the `clearExperimentOverride`, `clearGateOverride` or
`clearAllOverrides` methods to de-activate an override.

These were mostly introduced for E2E testing, allowing you to set up test suites for different
combinations of gate and experiment values. Please see the Testing section of the
[README](./README.md) for some example usage.

## 3.4.3

- Export the DynamicConfig class, which enables callers to create their own instances when mocking
  the getExperiment function.

## 3.4.2

- Added `window.__FEATUREGATES_JS__` as a way to get a reference to the FeatureGates client at
  runtime. This is important for mocking gate and experiment values in E2E testing frameworks like
  Cyprus, as it allows them to get a reference to the instance that was created for each generated
  window.

## 3.4.1

- Remove hard dependency on the AbortSignal.timeout function to increase support for older browser
  versions

## 3.4.0

- Introduce `analyticsAnonymousId`, `transactionAccountId` and `trelloUserId` identifier types

## 3.3.0

- Add `updateUser` and `updateUserWithValues` methods which can be used to re-initialize the client
  for a different user.

## 3.2.0

- Fix to initialise in a default mode if there is an error with the Statsig client initialising e.g.
  an invalid sdk key (key not starting with 'client-') is used
- `sdkKey` for `FeatureGates.initializeFromValues` is now optional. A default client key is used if
  one is not provided. This should only be used in the case where a sdkKey is not available as this
  means events are not sent back to Statsig

## 3.1.1

- Remove strict Node version requirements for client builds

## 3.1.0

### Minor Changes

- Add `fetchTimeoutMs` to clientOptions for `FeatureGates.initialize` to set the timeout for
  requests to feature-flag-service. Default being 2000ms.
- Improve error handling for requests made to feature flag service.
  - A total of two requests are made to feature-flag-service. One for the clientSdkKey and one for
    the experiment values. This means if retrieving the experiment values fails, it is still
    possible to have a valid SDK key and send info back to Statsig. The clientSdkKey endpoint should
    be more performant and reliable than the experiment values endpoint.

## 3.0.1

- Fixes build issues from the v3.0.0 release

## 3.0.0 [Broken version - do not use]

### Major Changes

- Some behavioural changes with `initialize` and `initializeWithValues`:
  - Failures will still put the client into a mode which always returns default values, but these
    methods will now also return a rejected promise so that applications can add their own logs,
    metrics or logic.
  - If either of these methods have already been called, subsequent calls will now return the
    existing promise
  - `initializeCalled` will now return `true` immediately after a call to `initialize` or
    `initializeWithValues` as expected
- `isLocalMode` initialization option has been renamed to `localMode`
- `fromValuesClientOptions` type has been renamed to `FromValuesClientOptions`

## 2.0.3

- Disables page logging by default

## 2.0.2

- Fixes package.json entrypoint and js target issue from `2.0.0` - `2.0.1`

## 2.0.0 [Broken version - do not use]

### Major Changes

- Introduction of new initialized without values method, taking over `FeatureGate.initialize` with
  the previous method moved to `FeatureGate.initializeFromValues`
- Changes to `FeatureGate.initializeFromValues` method signature
- Removal of `activationId` (no longer supported), and `userId` (replaced by `atlassianAccountId`)
