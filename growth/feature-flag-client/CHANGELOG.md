# @atlaskit/feature-flag-client

## 6.1.1

### Patch Changes

- [`1724640d5cbdc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1724640d5cbdc) -
  Enable noUncheckedIndexedAccess across the Growth workspace projects.

## 6.1.0

### Minor Changes

- [`bd2c5b0112185`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bd2c5b0112185) -
  Remove stale API report artifacts from published Platform packages.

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

## 5.8.0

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

## 5.7.0

### Minor Changes

- [`c56476b969862`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c56476b969862) -
  Autofix: add explicit package exports (barrel removal)

## 5.6.1

### Patch Changes

- [`82d4491385e04`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/82d4491385e04) -
  Sorted type and interface props to improve Atlaskit docs

## 5.6.0

### Minor Changes

- [#130824](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/130824)
  [`25171e868b831`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/25171e868b831) -
  Tokenize growth (https://product-fabric.atlassian.net/browse/PYX-881)

## 5.5.1

### Patch Changes

- [#132171](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/132171)
  [`7872175e43231`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7872175e43231) -
  Removed exposure events for missing flags

## 5.5.0

### Minor Changes

- [#88739](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/88739)
  [`b2e3ccf36c56`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b2e3ccf36c56) -
  Add export types to feature flag client

## 5.4.2

### Patch Changes

- [#83116](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/83116)
  [`8d4e99057fe0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8d4e99057fe0) -
  Upgrade Typescript from `4.9.5` to `5.4.2`

## 5.4.1

### Patch Changes

- [#41225](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41225)
  [`bb71eaa8631`](https://bitbucket.org/atlassian/atlassian-frontend/commits/bb71eaa8631) - Enrol
  @atlaskit/feature-flag-client to push model in JFE.

## 5.4.0

### Minor Changes

- [#38460](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38460)
  [`08c4f9a0a3b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/08c4f9a0a3b) - Prevent
  automatic exposure events for missing platform. flags to be sent

## 5.3.0

### Minor Changes

- [#34283](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34283)
  [`7584b4516ac`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7584b4516ac) - Feature
  flag client now allows an additional param isMissingFlagEventsDisabled which you can disable
  missing flag exposure events being fired

## 5.2.2

### Patch Changes

- [#33793](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33793)
  [`9d00501a414`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9d00501a414) - Ensure
  legacy types are published for TS 4.5-4.8

## 5.2.1

### Patch Changes

- [#33649](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33649)
  [`41fae2c6f68`](https://bitbucket.org/atlassian/atlassian-frontend/commits/41fae2c6f68) - Upgrade
  Typescript from `4.5.5` to `4.9.5`

## 5.2.0

### Minor Changes

- [#33258](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33258)
  [`56507598609`](https://bitbucket.org/atlassian/atlassian-frontend/commits/56507598609) - Skip
  minor dependency bump

## 5.1.1

### Patch Changes

- [#26163](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/26163)
  [`c708e3eff99`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c708e3eff99) - Remove
  object spread from get feature-flag value

## 5.1.0

### Minor Changes

- [#25700](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/25700)
  [`9391c400ada`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9391c400ada) - Added
  API `getFlagEvaluation` to get FlagShape of evaluation details

## 5.0.0

### Major Changes

- [#25576](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/25576)
  [`21a06c801dc`](https://bitbucket.org/atlassian/atlassian-frontend/commits/21a06c801dc) - Removed
  the ability for exposure events to be send via Track GASv3 events. Removed `client.getFlag` API.
  Automatic exposures now uses the same analyticsHandler as the other exposure events. Automatic
  exposures can be enabled in the constructor.

## 4.6.1

### Patch Changes

- [#24874](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24874)
  [`8cc2f888c83`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8cc2f888c83) - Upgrade
  Typescript from `4.3.5` to `4.5.5`

## 4.6.0

### Minor Changes

- [#24815](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24815)
  [`dc7a50a70a2`](https://bitbucket.org/atlassian/atlassian-frontend/commits/dc7a50a70a2) - Split
  out automatically sent events to handle upcoming change in the flag exposure pipeline

## 4.5.5

### Patch Changes

- [#24492](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24492)
  [`8d4228767b0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8d4228767b0) - Upgrade
  Typescript from `4.2.4` to `4.3.5`.

## 4.5.4

### Patch Changes

- [#21524](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/21524)
  [`fbc99902b9e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/fbc99902b9e) - Fixed
  trackFeatureFlag to send value when falsey

## 4.5.3

### Patch Changes

- [#20650](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20650)
  [`cb2392f6d33`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cb2392f6d33) - Upgrade
  to TypeScript 4.2.4

## 4.5.2

### Patch Changes

- [#20213](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20213)
  [`0f34f1e0e2f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0f34f1e0e2f) - Changed
  client functions to be prototypes to make consistent

## 4.5.1

### Patch Changes

- [#20140](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20140)
  [`fa66f824bac`](https://bitbucket.org/atlassian/atlassian-frontend/commits/fa66f824bac) - Fixed
  getRawValue to not perform type check on value and defaultValue as intended

## 4.5.0

### Minor Changes

- [#19483](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/19483)
  [`c732a4cbccc`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c732a4cbccc) - Adds
  trackFeatureFlag endpoint

## 4.4.0

### Minor Changes

- [#13766](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/13766)
  [`3b893b75e05`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3b893b75e05) - Prevent
  sending automatic exposures when evaluating flags with no explanation

## 4.3.1

### Patch Changes

- [#13661](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/13661)
  [`a0e3bec2bda`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a0e3bec2bda) -
  Explicilty set exposure trigger reason to exposure event tags

## 4.3.0

### Minor Changes

- [#12916](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/12916)
  [`b74ad8c4eed`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b74ad8c4eed) - Cache
  the result of the first evaluation for each flag key to skip un-necessary validation checks on
  subsequent calls

## 4.2.1

### Patch Changes

- [#10210](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/10210)
  [`1eb2ab20e1c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1eb2ab20e1c) - Fix a
  bug which caused the value property to be removed from the object returned from getFlag

## 4.2.0

### Minor Changes

- [#9856](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/9856)
  [`1388ead86af`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1388ead86af) - Migrated
  to declarative entry points. This has removed all entrypoints except for
  @atlaskit/feature-flag-client and @atlaskit/feature-flag-client/types
- [`63c23e6bc25`](https://bitbucket.org/atlassian/atlassian-frontend/commits/63c23e6bc25) - Added a
  new getRawValue method that can be used to evaluate flags without performing any type safety
  checks Added a new getFlagStats method that returns usage information about each flag. This
  currently only contains an "evaluationCount" per used flag key. Performance improvements for
  repeat evaluations. Flag objects are now cached after the first evaluation, so that subsequent
  evaluations do not need to perform the same validation checks again. Added automatic exposure
  events for some error cases where the default value is served, such as when the flag does not
  exist or the value does not match one of the expected variants

## 4.1.3

### Patch Changes

- [#10007](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/10007)
  [`5eddf1c36bb`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5eddf1c36bb) - remove
  version.json and replace with build time params

## 4.1.2

### Patch Changes

- [#6754](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/6754)
  [`66c38f2f1b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/66c38f2f1b) - Setting
  highPriority field to true for manually fired exposure events to keep backwards compatibility

## 4.1.1

### Patch Changes

- [#5857](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/5857)
  [`d3265f19be`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d3265f19be) - Transpile
  packages using babel rather than tsc

## 4.1.0

### Minor Changes

- [#5506](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/5506)
  [`0206cc79b8`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0206cc79b8) - - Feature
  Flag Client now includes a client method `setAutomaticExposuresMode` which can be enabled to
  automatically fire exposure events whenever a flag is evaluated. These automatic events can be
  identified by the tag `['autoExposure']`.
  - Feature Flag Client will now set the `highPriority` field to false on all exposure events. This
    means that when the analytics web client starts its new delay mechanism, the sending of exposure
    events will be delayed.

## 4.0.3

### Patch Changes

- [#5497](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/5497)
  [`5f58283e1f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5f58283e1f) - Export
  types using Typescript's new "export type" syntax to satisfy Typescript's --isolatedModules
  compiler option. This requires version 3.8 of Typescript, read more about how we handle Typescript
  versions here: https://atlaskit.atlassian.com/get-started Also add `typescript` to
  `devDependencies` to denote version that the package was built with.

## 4.0.2

### Patch Changes

- [#3885](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/3885)
  [`6c525a8229`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6c525a8229) - Upgraded
  to TypeScript 3.9.6 and tslib to 2.0.0

  Since tslib is a dependency for all our packages we recommend that products also follow this tslib
  upgrade to prevent duplicates of tslib being bundled.

## 4.0.1

### Patch Changes

- [#3937](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/3937)
  [`42cbd7edb8`](https://bitbucket.org/atlassian/atlassian-frontend/commits/42cbd7edb8) - Update
  reference to team in package.json

## 4.0.0

### Major Changes

- [#3335](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/3335)
  [`87f4720f27`](https://bitbucket.org/atlassian/atlassian-frontend/commits/87f4720f27) - Officially
  dropping IE11 support, from this version onwards there are no warranties of the package working in
  IE11. For more information see:
  https://community.developer.atlassian.com/t/atlaskit-to-drop-support-for-internet-explorer-11-from-1st-july-2020/39534

## 3.1.8

### Patch Changes

- [patch][6548261c9a](https://bitbucket.org/atlassian/atlassian-frontend/commits/6548261c9a):

  Remove namespace imports from React, ReactDom, and PropTypes- Updated dependencies
  [6548261c9a](https://bitbucket.org/atlassian/atlassian-frontend/commits/6548261c9a):
  - @atlaskit/docs@8.3.2

## 3.1.7

### Patch Changes

- [patch][35d2229b2a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/35d2229b2a):

  Adding missing license to packages and update to Copyright 2019 Atlassian Pty Ltd.

## 3.1.6

### Patch Changes

- [patch][097b696613](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/097b696613):

  Components now depend on TS 3.6 internally, in order to fix an issue with TS resolving
  non-relative imports as relative imports

## 3.1.5

### Patch Changes

- [patch][bbff8a7d87](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/bbff8a7d87):

  Fixes bug, missing version.json file

## 3.1.4

### Patch Changes

- [patch][18dfac7332](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/18dfac7332):

  In this PR, we are:
  - Re-introducing dist build folders
  - Adding back cjs
  - Replacing es5 by cjs and es2015 by esm
  - Creating folders at the root for entry-points
  - Removing the generation of the entry-points at the root Please see this
    [ticket](https://product-fabric.atlassian.net/browse/BUILDTOOLS-118) or this
    [page](https://hello.atlassian.net/wiki/spaces/FED/pages/452325500/Finishing+Atlaskit+multiple+entry+points)
    for further details

## 3.1.3

### Patch Changes

- [patch][6edcd3bc31](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6edcd3bc31):

  Add the ability to send custom attributes with the exposure event

## 3.1.2

### Patch Changes

- [patch][0ccf9ade40](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0ccf9ade40):

  Use process.env.NODE_ENV to check for node environment, in all files

## 3.1.1

- [patch][2e25dad67e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/2e25dad67e):
  - Change process.env check to process.env.NODE_ENV check

## 3.1.0

- [minor][5a49043dac](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/5a49043dac):
  - Enable strictPropertyInitialization in tsconfig.base

## 3.0.0

- [major][7c17b35107](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7c17b35107):
  - Updates react and react-dom peer dependencies to react@^16.8.0 and react-dom@^16.8.0. To use
    this package, please ensure you use at least this version of react and react-dom.

## 2.1.2

- [patch][0a4ccaafae](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0a4ccaafae):
  - Bump tslib

## 2.1.1

- [patch][1bcaa1b991](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1bcaa1b991):
  - Add npmignore for index.ts to prevent some jest tests from resolving that instead of index.js

## 2.1.0

- [minor][a89f1bf6cd](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a89f1bf6cd):
  - Enable noImplicitAny for growth/feature-flag-client

## 2.0.0

- [major][9d5cc39394](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9d5cc39394):
  - Dropped ES5 distributables from the typescript packages

## 1.1.2

- Updated dependencies
  [76299208e6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/76299208e6):
  - @atlaskit/docs@7.0.0

## 1.1.1

- Updated dependencies [58b84fa](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/58b84fa):
  - @atlaskit/docs@6.0.0

## 1.1.0

- [minor] Expect "kind" instead of "reason" from products
  [5930bab](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/5930bab)

## 1.0.5

- [patch] MEP-211: Supporting "value" attribute
  [8c0ddfc](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/8c0ddfc)

## 1.0.4

- [patch] MEP-103: Allowing simple flags to have strings or booleans as values
  [4e6f8ab](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4e6f8ab)

## 1.0.3

- [patch] MEP-103 : Support short form of a feature flag for variants
  [0ac7332](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0ac7332)

## 1.0.2

- [patch] MEP-103: Including flagKey in the attributes
  [afd42f7](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/afd42f7)

## 1.0.1

- [patch] MEP-103: Adding missing source to event shape
  [0e870d8](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0e870d8)

## 1.0.0

- [major] Receive analyticsHandler instead of analyticClient
  [f082105](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f082105)

## 0.1.0

- [minor] Implementing new version of the feature flag client
  [a7dbdbb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a7dbdbb)

## 0.0.4

- [patch] Updated dependencies
  [6e1d642](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6e1d642)
  - @atlaskit/renderer@22.0.0

## 0.0.3

- [patch] Updated dependencies
  [7545979](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7545979)
  - @atlaskit/renderer@21.0.0

## 0.0.2

- [patch] Updated dependencies
  [b12f7e6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b12f7e6)
  - @atlaskit/renderer@20.0.11

## 0.0.1

- [patch] Moving feature flag client to atlaskit
  [c61ba5f](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c61ba5f)
