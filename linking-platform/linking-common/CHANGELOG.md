# @atlaskit/linking-common

## 13.3.1

### Patch Changes

- [`3d76c691f5013`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3d76c691f5013) -
  Enable noUncheckedIndexedAccess in 15 linking and navigation workspaces.

## 13.3.0

### Minor Changes

- [`e5d12747964b6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e5d12747964b6) -
  Remember nested attribute selection per Assets macro under
  `platform_lp_sllv_assets_reference_attribute_headers` and `astral_assets_macro_table_ui_uplift`.
  New tables start with nesting off. Existing tables with nested columns keep them enabled.

## 13.2.0

### Minor Changes

- [`5513010c13ccf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5513010c13ccf) -
  Add an optional fallback org ID to `shouldUseUnitCompliantApi` for unsited apps, behind
  `linking_platform_units_org_id_fallback`. The hostname takes precedence, and default settings are
  used when neither source resolves an org. Cache results per enabled fallback org ID. With the new
  gate off, preserve the existing hostname-only behavior. The `cc-units-ga` and caller rollout gates
  still apply.

## 13.1.0

### Minor Changes

- [`a011be8c5816f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a011be8c5816f) -
  Add an optional fallback org ID to `shouldUseUnitCompliantApi` for unsited apps, behind
  `linking_platform_units_org_id_fallback`. The hostname takes precedence, and default settings are
  used when neither source resolves an org. Cache results per enabled fallback org ID. With the new
  gate off, preserve the existing hostname-only behavior. The `cc-units-ga` and caller rollout gates
  still apply.

## 13.0.3

### Patch Changes

- [`34233c14aace1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/34233c14aace1) -
  Cleanup `feature_gate` `platform_lp_sllv_display_name_fallback`. Available sites now always fall
  back to the site URL when the workspace display name is missing or empty.

## 13.0.2

### Patch Changes

- [`36a41f480cf20`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/36a41f480cf20) -
  Disambiguate canonical module suffixes while preserving existing public import paths. Share
  existing entrypoints where aliases normalize to the same name; preserve implementations and rename
  the less-used private file only where needed.

## 13.0.1

### Patch Changes

- [`ffe3187520151`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ffe3187520151) -
  Remove the redundant `linking_platform_site_picker_api_unit_compliant_cloud_id` and
  `linking_platform_link_datasource_unit_compliant_cloud_id` feature gates. Both duplicated the
  targeting of the existing `linking_platform_site_picker_api_unit_compliant` and
  `linking_platform_link_datasource_unit_compliant` gates, which now solely drive the units
  isolation rollout for the site picker and link datasource. No behaviour change.

## 13.0.0

### Major Changes

- [`0c7c7be927bde`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0c7c7be927bde) -
  Remove deprecated Volt re-export shims from public package entry points. Consumers should import
  from the replacement subpaths or implementation entry points instead.

### Patch Changes

- Updated dependencies

## 12.3.2

### Patch Changes

- Updated dependencies

## 12.3.1

### Patch Changes

- Updated dependencies

## 12.3.0

### Minor Changes

- [`2bbc1c84de468`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2bbc1c84de468) -
  Expose direct entry points for existing mention resources and predicates, linking errors, site
  hooks, URL helpers, Pulse, and preview-panel detection. Existing entry points remain compatible.

## 12.2.1

### Patch Changes

- Updated dependencies

## 12.2.0

### Minor Changes

- [`2474922a7a598`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2474922a7a598) -
  Adds a shared `@atlaskit/linking-common/units-rollout` entry point that resolves whether unit
  isolation applies to the current organisation, and moves `useAvailableSites` and
  `useAvailableSitesV2` onto it.

  During the units rollout, the unit compliant available sites and accessible products endpoints are
  only used when the units GA master gate `cc-units-ga` is on (killswitch), either the existing
  `linking_platform_site_picker_api_unit_compliant` (org id targeted) or the new
  `linking_platform_site_picker_api_unit_compliant_cloud_id` (cloud id targeted) gate is enabled,
  **and** `Query.admin_unitSettings` in AGG reports that the organisation has both
  `endUsersLaunched` and `boundaryEnforced`. Anything else keeps the existing, non-isolated
  behaviour.

  The organisation is resolved from the current hostname via `Query.tenantContexts`, so callers do
  not need to supply an org id. The settings are fetched at most once per page load.

## 12.1.2

### Patch Changes

- [`9bdffe8379139`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9bdffe8379139) -
  Duplicate and re-export SpanSkeleton code to accomodate for the Volt Component Standards

## 12.1.1

### Patch Changes

- [`57b50caf6411e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/57b50caf6411e) -
  Use the site URL as the available-site display name when the API omits or returns an empty
  workspace display name.

  All changes behind feature gate: `platform_lp_sllv_display_name_fallback`.

## 12.1.0

### Minor Changes

- [`bd2c5b0112185`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bd2c5b0112185) -
  Remove stale API report artifacts from published Platform packages.

### Patch Changes

- Updated dependencies

## 12.0.0

### Major Changes

- [`41b55f01fb4e1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/41b55f01fb4e1) -
  Cleanup feature gate `platform_lp_kill_isvertigo_and_vortexmode`.

  Remove the deprecated `AvailableSite.isVertigo` and `Workspace.vortexMode` fields. Consumers
  should stop reading or supplying these fields.

### Minor Changes

- [`d82e6f76528ab`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d82e6f76528ab) -
  Add direct subpath package exports as part of the linking-platform, search, media, and
  design-system barrel-removal (de-barrel) migration.

  These packages now expose their individual modules via explicit `package.json` `exports` subpaths
  so that consumers can import directly from the leaf module (e.g. `@atlaskit/pkg/thing`) instead of
  the package barrel/index. This adds new public entry points without changing or removing any
  existing exports, so it is a backwards-compatible additive change.

  No runtime behaviour changes; this is an API-surface (entry-point) addition to support
  tree-shaking and to unblock removal of the barrel index files.

### Patch Changes

- Updated dependencies

## 11.2.0

### Minor Changes

- [`85d7fd1344407`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/85d7fd1344407) -
  Imports from the package root are deprecated and will be removed in a future release. Migrate to
  dedicated entry-point imports to reduce upgrade friction. Recommended imports:
  - `import { linkifyMatch } from '@atlaskit/linking-common/linkify'`
  - `import { isSafeUrl } from '@atlaskit/linking-common/linkify'`
  - `import { normalizeUrl } from '@atlaskit/linking-common/linkify'`
  - `import { useAvailableSites } from '@atlaskit/linking-common/hook/use-available-sites'`
  - `import { useCloudIdToUrl } from '@atlaskit/linking-common/hook/use-cloud-id-to-url'`
  - `import { useIsMounted } from '@atlaskit/linking-common/hook/use-is-mounted'`

## 11.1.0

### Minor Changes

- [`bafd7711a515b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bafd7711a515b) -
  Upgrade linkify-it to 5.0.2 and markdown-it to 14.1.1 to resolve a quadratic-complexity
  denial-of-service vulnerability in link parsing.

### Patch Changes

- Updated dependencies

## 11.0.1

### Patch Changes

- Updated dependencies

## 11.0.0

### Major Changes

- [`3c46bdc078b9e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3c46bdc078b9e) -
  All changes behind feature gate: `platform_lp_kill_isvertigo_and_vortexmode`.

  In `@atlaskit/linking-common`, `AvailableSite.isVertigo` and `Workspace.vortexMode` are now
  deprecated and marked as optional. The public type fields remain for compatibility, but their
  values will be `undefined` with flag turned on. That explains major release.

  When `platform_lp_kill_isvertigo_and_vortexmode` is enabled, `useAvailableSites` and
  `useAvailableSitesV2` return `AvailableSite.isVertigo` as `undefined`, and `useAvailableSitesV2`
  no longer depends on `Workspace.vortexMode` to map accessible product workspaces.

## 10.0.1

### Patch Changes

- Updated dependencies

## 10.0.0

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

## 9.13.0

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

### Patch Changes

- Updated dependencies

## 9.12.2

### Patch Changes

- [`c3816dafd4629`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c3816dafd4629) -
  Mark mocks from @atlaskit/linking-common as deprecated and move to @atlaskit/link-test-helpers

## 9.12.1

### Patch Changes

- [`188a015533f17`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/188a015533f17) -
  Feature gate clean up

## 9.12.0

### Minor Changes

- [`e496f75d89eec`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e496f75d89eec) -
  Debarrel @atlaskit/linking-common. Add new entry points and mark barrel files as deprecated.

  New entry points:
  - `@atlaskit/linking-common/actions`
  - `@atlaskit/linking-common/api`
  - `@atlaskit/linking-common/api/errors`
  - `@atlaskit/linking-common/browser`
  - `@atlaskit/linking-common/client`
  - `@atlaskit/linking-common/constants`
  - `@atlaskit/linking-common/hook/use-available-sites`
  - `@atlaskit/linking-common/hook/use-cloud-id-to-url`
  - `@atlaskit/linking-common/hook/use-is-mounted`
  - `@atlaskit/linking-common/linkify`
  - `@atlaskit/linking-common/pulse`
  - `@atlaskit/linking-common/sentry/capture-exception`
  - `@atlaskit/linking-common/skeleton`
  - `@atlaskit/linking-common/store`
  - `@atlaskit/linking-common/utils/filter-site-products`
  - `@atlaskit/linking-common/utils/filter-unique-items`
  - `@atlaskit/linking-common/utils/get-status`
  - `@atlaskit/linking-common/utils/get-trace-id`
  - `@atlaskit/linking-common/utils/preview-panel`
  - `@atlaskit/linking-common/utils/promise-debounce`
  - `@atlaskit/linking-common/utils/with-feature-flagged-component`

  Updated entry points:
  - `@atlaskit/linking-common/types` (previously `./src/types.ts`, now
    `./src/entry-points/types.ts`)

  Deprecating entry points:
  - `@atlaskit/linking-common` (root barrel — use the specific entry points instead)
  - `@atlaskit/linking-common/hooks` (use the specific `hook/*` entry points instead)
  - `@atlaskit/linking-common/sentry` (use `@atlaskit/linking-common/sentry/capture-exception`
    instead)
  - `@atlaskit/linking-common/url` (use `@atlaskit/linking-common/linkify` instead)
  - `@atlaskit/linking-common/user-agent` (use `@atlaskit/linking-common/browser` instead)
  - `@atlaskit/linking-common/utils` (use the specific `utils/*` entry points instead)

## 9.11.6

### Patch Changes

- [`03c8ed2c9c8d6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/03c8ed2c9c8d6) -
  Refactoring for pre-debarrel. Move NetworkError from api.ts to error.ts

## 9.11.5

### Patch Changes

- [`4175fc4bd57f5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4175fc4bd57f5) -
  Fix bug in linkify util which extracts URLs from text strings

## 9.11.4

### Patch Changes

- [`76faad1c8c7b5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/76faad1c8c7b5) -
  Removed `react-intl-next` alias and replaced all usages with `react-intl` directly.

  What changed: The `react-intl-next` devDependency alias (which resolved to `react-intl@^5`) has
  been renamed to `react-intl`. This is a development-only change with no impact on consumers.

## 9.11.3

### Patch Changes

- Updated dependencies

## 9.11.2

### Patch Changes

- Updated dependencies

## 9.11.1

### Patch Changes

- [`93a66599141af`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/93a66599141af) -
  Internal changes to remove unnecessary token fallbacks and imports from `@atlaskit/theme`

## 9.11.0

### Minor Changes

- [`ef7797fd12220`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ef7797fd12220) -
  Switch /gateway/api/available-sites and /gateway/api/v2/accessible-products endpoints to
  unit-compliant paths (/gateway/api/experimental/available-sites and
  /gateway/api/experimental/v2/accessible-products) behind
  linking_platform_site_picker_api_unit_compliant feature gate

## 9.10.1

### Patch Changes

- Updated dependencies

## 9.10.0

### Minor Changes

- [`3bee560fea726`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3bee560fea726) -
  Exclude Invalid URL error from new URL() from operational.smartLink.unresolved event, behind fg
  platform_navx_lp_invalid_url_error

## 9.9.3

### Patch Changes

- Updated dependencies

## 9.9.2

### Patch Changes

- Updated dependencies

## 9.9.1

### Patch Changes

- Updated dependencies

## 9.9.0

### Minor Changes

- [`37aa215f58706`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/37aa215f58706) -
  NAVX-1904 cleaning up navx-1819-link-create-confluence-site-migration

## 9.8.4

### Patch Changes

- Updated dependencies

## 9.8.3

### Patch Changes

- Updated dependencies

## 9.8.2

### Patch Changes

- [`c60de47015108`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c60de47015108) -
  Fix types for editor related dependencies

## 9.8.1

### Patch Changes

- Updated dependencies

## 9.8.0

### Minor Changes

- [`e5c510a42227e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e5c510a42227e) -
  Exports preview-panel and iframe helper functions

## 9.7.5

### Patch Changes

- [`b687f93157a72`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b687f93157a72) -
  Typescript fixes

## 9.7.4

### Patch Changes

- Updated dependencies

## 9.7.3

### Patch Changes

- Updated dependencies

## 9.7.2

### Patch Changes

- [`e6776a2507c01`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e6776a2507c01) -
  NOISSUE Updating accessible-products migration to use cloudUrl instead of workspaceUrl

## 9.7.1

### Patch Changes

- [`e6be88cf8f62d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e6be88cf8f62d) -
  NAVX-1819 fixing site selector return types to match prod and updating mocks

## 9.7.0

### Minor Changes

- [`c5708bc569bf5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c5708bc569bf5) -
  NAVX-1818 migrating SLLV site selector to use /v2/accessible-products endpoint instead of
  /available-sites

### Patch Changes

- Updated dependencies

## 9.6.0

### Minor Changes

- [`c57fe7bca2c13`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c57fe7bca2c13) -
  NAVX-1819 migrating site api endpoint from /available-sites to /v2/accessible-products

## 9.5.7

### Patch Changes

- [`37edfa8b5db63`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/37edfa8b5db63) -
  CNS-19533: This change adds an extra check to the `getBaseUrl` method to ensure that the window is
  defined. The reason this is required is that in environments that live within iframes that are
  rendered with SSR, this check can cause issues as the window is not always defined throughout the
  entire rendering process. (See Whiteboards / Databases).

## 9.5.6

### Patch Changes

- Updated dependencies

## 9.5.5

### Patch Changes

- Updated dependencies

## 9.5.4

### Patch Changes

- Updated dependencies

## 9.5.3

### Patch Changes

- [`e5001e144b74e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e5001e144b74e) -
  Internal changes to how border radius is applied.

## 9.5.2

### Patch Changes

- Updated dependencies

## 9.5.1

### Patch Changes

- [`1b7d48c39ae03`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1b7d48c39ae03) -
  Sorted type and interface props to improve Atlaskit docs
- Updated dependencies

## 9.5.0

### Minor Changes

- [`6b61788ba65a2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6b61788ba65a2) - -
  Added a new `custom` environment to `EnvironmentsKeys`. Now, you can pass the `baseUrlOverride`
  parameter to both `EditorCardProvider` and `CardClient` to access a service directly.
  - Introduced a new `setHeaders` method in CardClient, allowing you to specify custom HTTP headers
    for requests to the object-resolver service.
  - `EditorCardProvider` now supports passing a custom `CardClient` instance, so you can use your
    own client instead of the built-in one.

  These changes provide more flexibility for configuring access to the object-resolver service,
  including support for SSR and integration with custom infrastructures.

## 9.4.0

### Minor Changes

- [`e5b3e00a23242`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e5b3e00a23242) - -
  Added a new `custom` environment to `EnvironmentsKeys`. Now, you can pass the `baseUrlOverride`
  parameter to both `EditorCardProvider` and `CardClient` to access a service directly.
  - Introduced a new `setHeaders` method in CardClient, allowing you to specify custom HTTP headers
    for requests to the object-resolver service.
  - `EditorCardProvider` now supports passing a custom `CardClient` instance, so you can use your
    own client instead of the built-in one.

  These changes provide more flexibility for configuring access to the object-resolver service,
  including support for SSR and integration with custom infrastructures.

## 9.3.0

### Minor Changes

- [`19da7355cd815`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/19da7355cd815) - -
  Added a new `custom` environment to `EnvironmentsKeys`. Now, you can pass the `baseUrlOverride`
  parameter to both `EditorCardProvider` and `CardClient` to access a service directly.
  - Introduced a new `setHeaders` method in CardClient, allowing you to specify custom HTTP headers
    for requests to the object-resolver service.
  - `EditorCardProvider` now supports passing a custom `CardClient` instance, so you can use your
    own client instead of the built-in one.

  These changes provide more flexibility for configuring access to the object-resolver service,
  including support for SSR and integration with custom infrastructures.

## 9.2.3

### Patch Changes

- [#199353](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/199353)
  [`f2d4ca35574b8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f2d4ca35574b8) -
  Internal changes to how border radius values are applied. No visual change.

## 9.2.2

### Patch Changes

- [#196532](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/196532)
  [`7c7986b4858da`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7c7986b4858da) -
  Cleanup FG platform_ssr_smartlinks_editor

## 9.2.1

### Patch Changes

- Updated dependencies

## 9.2.0

### Minor Changes

- [#187594](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/187594)
  [`fcfc7ea4a531b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fcfc7ea4a531b) -
  integrate editor card provider into Hub Editor

## 9.1.4

### Patch Changes

- Updated dependencies

## 9.1.3

### Patch Changes

- Updated dependencies

## 9.1.2

### Patch Changes

- Updated dependencies

## 9.1.1

### Patch Changes

- Updated dependencies

## 9.1.0

### Minor Changes

- [#172989](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/172989)
  [`ddd2191cc6b4a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ddd2191cc6b4a) -
  Add Prettify type simplification utility

### Patch Changes

- Updated dependencies

## 9.0.4

### Patch Changes

- Updated dependencies

## 9.0.3

### Patch Changes

- Updated dependencies

## 9.0.2

### Patch Changes

- Updated dependencies

## 9.0.1

### Patch Changes

- Updated dependencies

## 9.0.0

### Major Changes

- [#152125](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/152125)
  [`cb3d519da67b6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cb3d519da67b6) -
  Remove deprecated LinkingPlatformFeatureFlags as per ENGHEALTH-30338

## 8.1.1

### Patch Changes

- [#152068](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/152068)
  [`8689483a3d0e3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8689483a3d0e3) -
  Add deprecation to featureFlags type and props within linking platform packages

## 8.1.0

### Minor Changes

- [#149339](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/149339)
  [`f89e082912cb2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f89e082912cb2) -
  Added `withFeatureFlaggedComponent` utility HOC

## 8.0.6

### Patch Changes

- [#148201](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/148201)
  [`8e811f1840de7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8e811f1840de7) -
  Either actively or pre-emptively fixes a bug with keyframe animations in CJS and ESM distribution
  targets for packages using Compiled CSS-in-JS. This may not affect this package, but the change
  was made so a future migration does not accidentally break it.

## 8.0.5

### Patch Changes

- [#137904](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/137904)
  [`62f9ac728d683`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/62f9ac728d683) -
  Extends CardState.details type to handle nounData with SmartLinkResponse
- Updated dependencies

## 8.0.4

### Patch Changes

- [#132126](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/132126)
  [`5d45dce9796da`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5d45dce9796da) -
  Updated dependency json-ld-types to @atlaskit/json-ld-types

## 8.0.3

### Patch Changes

- [#129972](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/129972)
  [`b2d69a39e6687`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b2d69a39e6687) -
  Update `@compiled/react` dependency for improved type checking support.
- Updated dependencies

## 8.0.2

### Patch Changes

- [#127208](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/127208)
  [`c2951b65d3aac`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c2951b65d3aac) -
  [ux] ED-26896 Move list option to link dropdown

## 8.0.1

### Patch Changes

- Updated dependencies

## 8.0.0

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

## 7.1.0

### Minor Changes

- [#116138](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/116138)
  [`b50c5d5d65ae2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b50c5d5d65ae2) -
  Bump to the latest version of @compiled/react

### Patch Changes

- Updated dependencies

## 7.0.0

### Major Changes

- [#114507](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/114507)
  [`e5a417f46346b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e5a417f46346b) -
  Cleanup for ff platform_bandicoots-linking-common-css as well as emotion.

### Patch Changes

- Updated dependencies

## 6.3.2

### Patch Changes

- Updated dependencies

## 6.3.1

### Patch Changes

- Updated dependencies

## 6.3.0

### Minor Changes

- [#109707](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/109707)
  [`eb65c12990db9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/eb65c12990db9) -
  Convert from emotion to compiled css under FF

## 6.2.0

### Minor Changes

- [#109060](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/109060)
  [`4660ec858a305`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4660ec858a305) -
  Update `React` from v16 to v18

### Patch Changes

- Updated dependencies

## 6.1.1

### Patch Changes

- Updated dependencies

## 6.1.0

### Minor Changes

- [#98407](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/98407)
  [`1fcb5e982a41c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1fcb5e982a41c) -
  [ux] Remove showAuthTooltip from smart-card

## 6.0.1

### Patch Changes

- Updated dependencies

## 6.0.0

### Major Changes

- [#151979](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/151979)
  [`e35a44ff003e1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e35a44ff003e1) -
  Remove mock utilities from /mocks and /hooks entrypoints that directly depend on fetch-mock,
  changes fetch-mock to a devDependency.

## 5.12.0

### Minor Changes

- [#150868](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/150868)
  [`5eddd352605ec`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5eddd352605ec) -
  Adds support for a Loom tab in the link picker in the editor if the site has provisioned Loom

## 5.11.2

### Patch Changes

- Updated dependencies

## 5.11.1

### Patch Changes

- [#138322](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/138322)
  [`578855218c959`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/578855218c959) -
  Deprecate the enableFlexibleBlockCard provider feature flag

## 5.11.0

### Minor Changes

- [#129411](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/129411)
  [`c9cd233ada48c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c9cd233ada48c) -
  EDM-10579 Fix smart-card SSR loading shimmer

### Patch Changes

- Updated dependencies

## 5.10.0

### Minor Changes

- [#127511](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/127511)
  [`db30e29344013`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/db30e29344013) -
  Widening range of `react` and `react-dom` peer dependencies from `^16.8.0 || ^17.0.0 || ~18.2.0`
  to the wider range of ``^16.8.0 || ^17.0.0 || ^18.0.0` (where applicable).

  This change has been done to enable usage of `react@18.3` as well as to have a consistent peer
  dependency range for `react` and `react-dom` for `/platform` packages.

### Patch Changes

- Updated dependencies

## 5.9.1

### Patch Changes

- Updated dependencies

## 5.9.0

### Minor Changes

- [#127351](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/127351)
  [`e87b54903058e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e87b54903058e) -
  Add React 18 compatability

## 5.8.0

### Minor Changes

- [`d0cbbb4cfdfa3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d0cbbb4cfdfa3) -
  Map new ORS errors to link-provider specific errors

## 5.7.1

### Patch Changes

- [#89064](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/89064)
  [`61c2aeae3561`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/61c2aeae3561) -
  Updates mockAvailableSites test utility to overwriteRoutes

## 5.7.0

### Minor Changes

- [#101042](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/101042)
  [`db936939d1b9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/db936939d1b9) -
  [ux] Add default datasource layout option as an exported value

## 5.6.2

### Patch Changes

- [#89925](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/89925)
  [`33868d562087`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/33868d562087) -
  Stopped emitting Sentry events until we re-factor this to detect fedramp environment.

## 5.6.1

### Patch Changes

- [#86596](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/86596)
  [`37621cb1f1b9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/37621cb1f1b9) -
  Update dependency json-ld-types

## 5.6.0

### Minor Changes

- [#82211](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/82211)
  [`272179bd91d3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/272179bd91d3) -
  Added optional extension key to smartlink error response to be persisted in the store

## 5.5.1

### Patch Changes

- [#83116](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/83116)
  [`8d4e99057fe0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8d4e99057fe0) -
  Upgrade Typescript from `4.9.5` to `5.4.2`

## 5.5.0

### Minor Changes

- [#76893](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/76893)
  [`764ef8bfb973`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/764ef8bfb973) -
  Add optional `isWrapped` attribute to properties.columns array object in datasource table view
  configuration. Also export `DatasourceAdfTableViewColumn` type that describe one such column.

## 5.4.0

### Minor Changes

- [#78407](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/78407)
  [`33e1f2cec1fa`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/33e1f2cec1fa) -
  Add product prop to smart link context

## 5.3.3

### Patch Changes

- [#78708](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/78708)
  [`ae9ca3c95f80`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ae9ca3c95f80) -
  Cleans up Sentry related ffs: isolated-sentry-hub and sentry.disable-dedupe

## 5.3.2

### Patch Changes

- [#70612](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/70612)
  [`87457cd97d6b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/87457cd97d6b) -
  Modified `DatasourceAdf` to accept a generic parameter.

## 5.3.1

### Patch Changes

- [#68194](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/68194)
  [`c1d4a8fecc4e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c1d4a8fecc4e) -
  bump json-ld-types to version 3.11.0

## 5.3.0

### Minor Changes

- [#63659](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/63659)
  [`ccb176cf487b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ccb176cf487b) -
  Disables the Dedupe integration for Sentry (behind ff)

## 5.2.0

### Minor Changes

- [#64758](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/64758)
  [`c571940e36f8`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c571940e36f8) -
  Deprecated enableHoverCardResolutionTracking FF

## 5.1.0

### Minor Changes

- [#63962](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/63962)
  [`2bc7dc8ad123`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2bc7dc8ad123) -
  Isolates linking platform sentry client to its own hub, behind a ff.

## 5.0.0

### Major Changes

- [#63549](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/63549)
  [`11c4dad42160`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/11c4dad42160) -
  Add shouldShowPulse prop to pulse component and add feature to persist pulse through rerenders.

  Major Change: Remove isDiscovered prop use shouldShowPulse to override pulse behaviour instead.

## 4.21.3

### Patch Changes

- [#60388](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/60388)
  [`34578f53c9a0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/34578f53c9a0) -
  Add `@sentry/types` dependency

## 4.21.2

### Patch Changes

- [#57729](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/57729)
  [`3778c5a24fc1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3778c5a24fc1) -
  Fix bug with available sites filtering in Jira Create plugin

## 4.21.1

### Patch Changes

- [#56583](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/56583)
  [`20b3af3d87ff`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/20b3af3d87ff) -
  Improves observability of network failures on available sites.

## 4.21.0

### Minor Changes

- [#43513](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43513)
  [`316615d4cfa`](https://bitbucket.org/atlassian/atlassian-frontend/commits/316615d4cfa) - Exposes
  a v2 version of available sites hook: `useAvailableSitesV2()`. The v2 hook changes the `error`
  field returned to be of type `unknown`.

  The value can be any error that could be caught in process of fetching available sites including:
  - `Response` if `!response.ok`
  - `TypeError` if something goes wrong when attempting to fetch
  - or anything else

  The v2 hook does not currently send any analytics events.

## 4.20.0

### Minor Changes

- [#43724](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43724)
  [`60bbae163c8`](https://bitbucket.org/atlassian/atlassian-frontend/commits/60bbae163c8) -
  Deprecate useLinkPickerScrollingTabs ff from type

### Patch Changes

- Updated dependencies

## 4.19.0

### Minor Changes

- [#43497](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43497)
  [`049969f8eb1`](https://bitbucket.org/atlassian/atlassian-frontend/commits/049969f8eb1) - Added a
  `getTraceId` to extract traceId from a `Response`.

## 4.18.2

### Patch Changes

- [#43063](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43063)
  [`549ce93517c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/549ce93517c) -
  deprecate showHoverPreview feature flag prop

## 4.18.1

### Patch Changes

- [#43352](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43352)
  [`1a114b01fa4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1a114b01fa4) - [ux]
  Fixed a UI issue in the pulse

## 4.18.0

### Minor Changes

- [#42692](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42692)
  [`8443e671cdd`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8443e671cdd) - [ux]
  Added a prop onAnimationStart to the Pulse component

## 4.17.0

### Minor Changes

- [#42755](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42755)
  [`8bb39480e00`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8bb39480e00) - add
  onAnimationIteration event handler to pulse component

## 4.16.0

### Minor Changes

- [#42758](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42758)
  [`de7c4a28af8`](https://bitbucket.org/atlassian/atlassian-frontend/commits/de7c4a28af8) - Adds
  /sentry entrypoint which exposes captureException method to capture exceptions to Sentry.

## 4.15.0

### Minor Changes

- [#42607](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42607)
  [`87e6390f290`](https://bitbucket.org/atlassian/atlassian-frontend/commits/87e6390f290) - [ux]
  Added an optional prop isDiscovered to the Pulse component that will stop the animation when true.

## 4.14.1

### Patch Changes

- [#42643](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42643)
  [`4ff9296edf3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4ff9296edf3) - Upgrade
  `linkify-it` from `2.x` to `3.x`

## 4.14.0

### Minor Changes

- [#38725](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38725)
  [`5084b740027`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5084b740027) - [ux]
  `DatasourceAdfTableView` type gets an update. Now properties.columns item can have optional
  `width` of type number
- [#42602](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42602)
  [`3f6926d24cc`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3f6926d24cc) -
  Deprecates useLinkPickerAtlassianTabs feature flag in LinkingPlatformFeatureFlags

## 4.13.0

### Minor Changes

- [#42417](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42417)
  [`ce50b40c45b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ce50b40c45b) - EDM-8199
  Fix gatewaybaseurl in linkCreate

## 4.12.0

### Minor Changes

- [#41979](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41979)
  [`e9a109ecb52`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e9a109ecb52) - Export
  base pulse component

## 4.11.0

### Minor Changes

- [#38342](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38342)
  [`9b37a0f7afa`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9b37a0f7afa) -
  Deprecates ff enableLinkPickerForgeTabs relating to @atlaskit/link-picker-plugins

## 4.10.1

### Patch Changes

- [#40491](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40491)
  [`1fedffbd64b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1fedffbd64b) - Update
  json-ld-types dependencies to be compatible with version

## 4.10.0

### Minor Changes

- [#40038](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40038)
  [`c9aa6fd6c38`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c9aa6fd6c38) - Newly
  exported filterSiteProducts that allows filtering of site products, used by jira/confluence create
  forms

## 4.9.1

### Patch Changes

- [#40127](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40127)
  [`2cd7af71b63`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2cd7af71b63) - Bump
  json-ld-types 3.8.0 -> 3.9.1

## 4.9.0

### Minor Changes

- [#39265](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39265)
  [`8b8a309cb62`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8b8a309cb62) - Modified
  the `getStatus` arg type to be less restrictive and only require the field it uses, `meta`,
  instead of the entire Json response type.

## 4.8.0

### Minor Changes

- [#39536](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39536)
  [`bffcaa68d09`](https://bitbucket.org/atlassian/atlassian-frontend/commits/bffcaa68d09) -
  EDM-7530: fixes mockAvailableSites error where available-sites-result export was not available in
  versions @4.6.1 and @4.7.0

## 4.7.0

### Minor Changes

- [#39907](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39907)
  [`fcc19d02d34`](https://bitbucket.org/atlassian/atlassian-frontend/commits/fcc19d02d34) -
  Deprecate useLozengeAction feature flag

## 4.6.1

### Patch Changes

- [#39599](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39599)
  [`d4dc55d027c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d4dc55d027c) - Update
  available-sites-result icons to be base64 images so we can use mockAvailableSites in Gemini VR
  tests

## 4.6.0

### Minor Changes

- [#38829](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38829)
  [`3f12e00f046`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3f12e00f046) - [ux]
  EDM-7493 Link create Jira quick insert

## 4.5.0

### Minor Changes

- [#38973](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38973)
  [`4a3a91d26e7`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4a3a91d26e7) -
  Deprecate enableImprovedPreviewAction feature flag from LinkingPlatformFeatureFlags.

## 4.4.0

### Minor Changes

- [#37734](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37734)
  [`f81166160ba`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f81166160ba) -
  EDM-7272: export mockAvailableSitesWithError mock to be used externally.

## 4.3.0

### Minor Changes

- [#37245](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37245)
  [`220d407e10c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/220d407e10c) - [ux]
  Update empty state skeleton UI and add empty state to datasourceTableView

## 4.2.0

### Minor Changes

- [#37820](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37820)
  [`fa496530f1a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/fa496530f1a) - Added a
  new FF "enableHoverCardResolutionTracking" to smart link feature flags

## 4.1.2

### Patch Changes

- [#37720](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37720)
  [`e74ae7f06d4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e74ae7f06d4) - Update
  dependency json-ld-types@3.8.0

## 4.1.1

### Patch Changes

- [#37341](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37341)
  [`dc546d1044a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/dc546d1044a) - Update
  failure handler in link-create API to take Error instead of string, and fire analytics on failure

## 4.1.0

### Minor Changes

- [#37136](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37136)
  [`d7c13ff481e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d7c13ff481e) - Added
  'getStatus' that calculates a Smart Link status based on accessType, access & visibility

## 4.0.0

### Major Changes

- [#36725](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/36725)
  [`582f0121f72`](https://bitbucket.org/atlassian/atlassian-frontend/commits/582f0121f72) - Deleted
  deprecated extractors from @atlaskit/linking-common - use @atlaskit/link-extractors instead, it
  has all the same exports. No other breaking changes - if you don't have any imports from
  extractors then you can safely upgrade

## 3.4.0

### Minor Changes

- [#36461](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/36461)
  [`a5877196a3c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a5877196a3c) - [ux]
  EDM-6499 Fix handling of tel and other custom URI links

## 3.3.0

### Minor Changes

- [#36589](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/36589)
  [`ed592463743`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ed592463743) -
  Deprecate showAuthTooltip feature flag from LinkingPlatformFeatureFlags. Control of this feature
  will now be through Renderer prop 'SmartLinks' or Smart Card Prop 'showAuthTooltip'.

## 3.2.0

### Minor Changes

- [#36322](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/36322)
  [`30f18a3a297`](https://bitbucket.org/atlassian/atlassian-frontend/commits/30f18a3a297) -
  Deprecates ff enableResolveMetadataForLinkAnalytics relating to @atlaskit/link-analytics

## 3.1.1

### Patch Changes

- [#36053](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/36053)
  [`cbe49a0d032`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cbe49a0d032) -
  deprecated `@atlaskit/linking-common/extractors`, use `@atlaskit/link-extractors` instead

## 3.1.0

### Minor Changes

- [#35032](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/35032)
  [`04295e9d5bc`](https://bitbucket.org/atlassian/atlassian-frontend/commits/04295e9d5bc) - [ux]
  Updating ORS response to include datasources and facilitating pasting JQL links turning into
  datasource tables

## 3.0.1

### Patch Changes

- [#35233](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/35233)
  [`a9350cf3831`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a9350cf3831) - Check
  existence of window and document variable for confluence SSR to work

## 3.0.0

### Major Changes

- [#34936](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34936)
  [`67370a954bd`](https://bitbucket.org/atlassian/atlassian-frontend/commits/67370a954bd) -
  DatasourceAdfTableView has changed in a breaking way. Instead of properties.columnKeys: string[]
  there is now properties.columns: {key: string}[]

## 2.15.0

### Minor Changes

- [#34189](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34189)
  [`5b744a84924`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5b744a84924) - [ux]
  Support for an empty state in LinkPicker, and implementation of empty state for the
  link-picker-atlassian-plugin

## 2.14.0

### Minor Changes

- [#34424](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34424)
  [`4d5119d5052`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4d5119d5052) - New
  analytics for operational event for getAvailableSites failed
- [#34691](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34691)
  [`5ffc8529049`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5ffc8529049) - - Export
  `DatasourceAdf`, `DatasourceAdfView`, `DatasourceAdfTableView`
  - Modify DatasourceAdf table view type

## 2.13.2

### Patch Changes

- [#34443](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34443)
  [`61cb5313358`](https://bitbucket.org/atlassian/atlassian-frontend/commits/61cb5313358) - Removing
  unused dependencies and dev dependencies

## 2.13.1

### Patch Changes

- [#34572](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34572)
  [`037331dd044`](https://bitbucket.org/atlassian/atlassian-frontend/commits/037331dd044) - Copy
  json files postBuild
- Updated dependencies

## 2.13.0

### Minor Changes

- [#34207](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34207)
  [`7734ef0bdb4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7734ef0bdb4) - allowing
  default values in confluence creation form.

## 2.12.0

### Minor Changes

- [#32358](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32358)
  [`c6d962997a7`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c6d962997a7) - [ux]
  Changed the text of the button from 'Full screen view' to 'Open preview' and also changed the
  color of a button in the hover cards

## 2.11.1

### Patch Changes

- [#33691](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33691)
  [`f27eb952289`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f27eb952289) - [ux]
  This fixes a bug which is caused when some text including a newline is linked and clicked, which
  incorrectly triggers a warning.

## 2.11.0

### Minor Changes

- [#32778](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32778)
  [`877b4f8f7fc`](https://bitbucket.org/atlassian/atlassian-frontend/commits/877b4f8f7fc) - Remove
  iframe dwell tracking feature flag. Smart card embedded iframes will always track dwell events.

## 2.10.1

### Patch Changes

- [#33793](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33793)
  [`9d00501a414`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9d00501a414) - Ensure
  legacy types are published for TS 4.5-4.8

## 2.10.0

### Minor Changes

- [#32948](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32948)
  [`607d908eefa`](https://bitbucket.org/atlassian/atlassian-frontend/commits/607d908eefa) - Add new
  hooks useAvailableSites and useCloudIdToUrl

## 2.9.1

### Patch Changes

- [#33649](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33649)
  [`41fae2c6f68`](https://bitbucket.org/atlassian/atlassian-frontend/commits/41fae2c6f68) - Upgrade
  Typescript from `4.5.5` to `4.9.5`

## 2.9.0

### Minor Changes

- [#33399](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33399)
  [`f87ee2af752`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f87ee2af752) - Adds
  filterUniqueItems to linking common utils entry point

## 2.8.0

### Minor Changes

- [#33258](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33258)
  [`56507598609`](https://bitbucket.org/atlassian/atlassian-frontend/commits/56507598609) - Skip
  minor dependency bump

### Patch Changes

- Updated dependencies

## 2.7.0

### Minor Changes

- [#32939](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32939)
  [`67cc7412f66`](https://bitbucket.org/atlassian/atlassian-frontend/commits/67cc7412f66) - Added
  `DatasourceAdf`

## 2.6.0

### Minor Changes

- [#32541](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32541)
  [`eceb32a564f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/eceb32a564f) - [ux]
  This adds a new Flexible UI attribute, `OwnedBy`, which represents who owns a resource.

## 2.5.2

### Patch Changes

- [#32635](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32635)
  [`dc6b9d43e66`](https://bitbucket.org/atlassian/atlassian-frontend/commits/dc6b9d43e66) -
  Increased `ShimmerSkeleton` animation width

## 2.5.1

### Patch Changes

- [#32585](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32585)
  [`f101fd45eea`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f101fd45eea) - Fix json
  parse error from trying to converting response with no content to json

## 2.5.0

### Minor Changes

- [#32442](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32442)
  [`bcc645691c5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/bcc645691c5) - Add
  lozenge action feature flag and extract server action for state lozenge from JSON-LD response

## 2.4.2

### Patch Changes

- [#32424](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32424)
  [`2e01c9c74b5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2e01c9c74b5) - DUMMY
  remove before merging to master; dupe adf-schema via adf-utils

## 2.4.1

### Patch Changes

- [#32360](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32360)
  [`0ee9370595a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0ee9370595a) - Update
  json-ld-types

## 2.4.0

### Minor Changes

- [#31717](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/31717)
  [`2ce1ea6f723`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2ce1ea6f723) - The
  change here adds the new `Skeleton` component which can be used with or without a shimmering
  effect

## 2.3.1

### Patch Changes

- [#31601](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/31601)
  [`aeaf58d2384`](https://bitbucket.org/atlassian/atlassian-frontend/commits/aeaf58d2384) - Change
  adds a new prop on Smart Card `embedIframeUrlType` which allows a user of a Smart Card with the
  `embed` appearance to specify whether the Smart Card embed should use `href` or `interactiveHref`
  in the JSON-LD response.

## 2.3.0

### Minor Changes

- [#31057](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/31057)
  [`86f9123aa19`](https://bitbucket.org/atlassian/atlassian-frontend/commits/86f9123aa19) - Add
  allow response statuses option on request

## 2.2.2

### Patch Changes

- [#31388](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/31388)
  [`0af4a6b6426`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0af4a6b6426) -
  Dependency update json-ld-types@3.4.0

## 2.2.1

### Patch Changes

- [#29648](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/29648)
  [`a132b532d6a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a132b532d6a) - Support
  common URL protocols:
  - gopher
  - integrity
  - file
  - smb
  - dynamicsnav

## 2.2.0

### Minor Changes

- [#30817](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/30817)
  [`5c43e7c2924`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5c43e7c2924) - - make
  envKey and baseUrlOverride properties public in CardClient
  - move request API and environment config and getter to linking-common

## 2.1.0

### Minor Changes

- [#29372](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/29372)
  [`7581526cc61`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7581526cc61) - Remove
  `disableLinkPickerPopupPositioningFix` feature flag

## 2.0.0

### Major Changes

- [#30111](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/30111)
  [`17dae33474e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/17dae33474e) - Remove
  embedModalSize as part of embed preview modal feature flag cleanup

## 1.22.0

### Minor Changes

- [#29067](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/29067)
  [`08de765c04b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/08de765c04b) - Adds
  user agent utilities.

## 1.21.1

### Patch Changes

- Updated dependencies

## 1.21.0

### Minor Changes

- [#28234](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/28234)
  [`00899283bb1`](https://bitbucket.org/atlassian/atlassian-frontend/commits/00899283bb1) - Add
  enableResolveMetadataForLinkAnalytics ff

## 1.20.0

### Minor Changes

- [#28679](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/28679)
  [`42be2053e92`](https://bitbucket.org/atlassian/atlassian-frontend/commits/42be2053e92) - Add
  ResolveRateLimitError to ServerErrorTypes

## 1.19.0

### Minor Changes

- [#27632](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/27632)
  [`d5a9fd04c02`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d5a9fd04c02) -
  Analytics to track dwell time and focus on smart links embedded iframes

## 1.18.0

### Minor Changes

- [#28482](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/28482)
  [`c3528743169`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c3528743169) -
  Introduce enableLinkPickerForgeTabs feature flag

## 1.17.0

### Minor Changes

- [#28362](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/28362)
  [`10410539ac9`](https://bitbucket.org/atlassian/atlassian-frontend/commits/10410539ac9) - Url
  utils added (normalizeURL and isSafeUrl). Available to export

## 1.16.3

### Patch Changes

- [#28324](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/28324)
  [`6455cf006b3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6455cf006b3) - Builds
  for this package now pass through a tokens babel plugin, removing runtime invocations of the
  tokens() function and improving performance.

## 1.16.2

### Patch Changes

- Updated dependencies

## 1.16.1

### Patch Changes

- Updated dependencies

## 1.16.0

### Minor Changes

- [#26943](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/26943)
  [`3cbd9b63e96`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3cbd9b63e96) - [ux]
  Added search for 1P tabs

## 1.15.0

### Minor Changes

- [#27416](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/27416)
  [`1f55d430d9a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1f55d430d9a) - [ux] A
  new flag 'showAuthTooltip' is added that indicates if an authentication tooltip should show up on
  a hover over unauthorized smart links.

## 1.14.0

### Minor Changes

- [#27236](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/27236)
  [`1070e536838`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1070e536838) - [ux]
  Hover Preview: Add experiment for actionable element

## 1.13.0

### Minor Changes

- [#27193](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/27193)
  [`9dd3377f9bb`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9dd3377f9bb) - [ux]
  This adds support for the new Flexible UI Block Card, added behind a feature flag
  "useFlexibleBlockCard"

## 1.12.2

### Patch Changes

- Updated dependencies

## 1.12.1

### Patch Changes

- [#27073](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/27073)
  [`efa366b6ed6`](https://bitbucket.org/atlassian/atlassian-frontend/commits/efa366b6ed6) - Upgrade
  json-ld-types from 3.1.0 to 3.2.0

## 1.12.0

### Minor Changes

- [#26811](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/26811)
  [`6533e448c53`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6533e448c53) - [ux]
  Embed: Update unauthorised view text messages and use provider image if available

## 1.11.0

### Minor Changes

- [#26367](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/26367)
  [`c64e78c6e45`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c64e78c6e45) - Updates
  LinkingPlatformFeatureFlags type with disableLinkPickerPopupPositioningFix ff

## 1.10.1

### Patch Changes

- [#26692](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/26692)
  [`5066a68a6f5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5066a68a6f5) - [ux] fix
  promiseDebounce to ensure usage of the latest debounced value

## 1.10.0

### Minor Changes

- [#25323](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/25323)
  [`99035cb130b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/99035cb130b) -
  introduce useLinkPickerScrollingTabs feature flag

## 1.9.2

### Patch Changes

- [#25967](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/25967)
  [`6af519d2a17`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6af519d2a17) - Upgrade
  json-ld-types from 3.0.2 to 3.1.0

## 1.9.1

### Patch Changes

- [#24874](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24874)
  [`8cc2f888c83`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8cc2f888c83) - Upgrade
  Typescript from `4.3.5` to `4.5.5`

## 1.9.0

### Minor Changes

- [#24955](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24955)
  [`86c47a3f711`](https://bitbucket.org/atlassian/atlassian-frontend/commits/86c47a3f711) - Added
  search ratelimit error

## 1.8.0

### Minor Changes

- [#23959](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/23959)
  [`61acd5bc2d0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/61acd5bc2d0) - Added
  more search errors

## 1.7.0

### Minor Changes

- [#24650](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24650)
  [`826112611c2`](https://bitbucket.org/atlassian/atlassian-frontend/commits/826112611c2) - Update
  embed preview feature flag type to generic string

## 1.6.0

### Minor Changes

- [#24391](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24391)
  [`d2439a3c65d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d2439a3c65d) - [ux]
  Embed Preview Modal: Add experiment modal with new UX and resize functionality (behind feature
  flag)

## 1.5.2

### Patch Changes

- [#24492](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24492)
  [`8d4228767b0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8d4228767b0) - Upgrade
  Typescript from `4.2.4` to `4.3.5`.

## 1.5.1

### Patch Changes

- [#23982](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/23982)
  [`9b79278f983`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9b79278f983) - Fix
  promise debounce to support rejects

## 1.5.0

### Minor Changes

- [#23444](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/23444)
  [`3b5e61f9b3b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3b5e61f9b3b) - [ux]
  Adds in TAB UI support for Link Picker

## 1.4.0

### Minor Changes

- [#22592](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/22592)
  [`e15410365b2`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e15410365b2) - - export
  types/functions in linking common to be used in smart card
  - add flag to card action to override re-using previous 'resolved' state

  - add prop to cardState which reflects the metadata state, can be pending, resolved or errored

  - modified reducer and dispatchers to handle these new props

## 1.3.0

### Minor Changes

- [#23375](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/23375)
  [`0fa3ac70ed0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0fa3ac70ed0) - Restores
  backwards compatibility that was broken in 1.2.x

## 1.2.1

### Patch Changes

- [#22966](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/22966)
  [`5db7cbdb520`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5db7cbdb520) - XPC3P-23
  Add types for search dialog

## 1.2.0

### Minor Changes

- [#23000](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/23000)
  [`cd5e63258cd`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cd5e63258cd) - Moved
  extractors to linking-common/extractors

## 1.1.3

### Patch Changes

- [#22855](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/22855)
  [`b2032a5f6e3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b2032a5f6e3) - Add FF
  support to <LinkProvider />

  ```
  import { SmartCardProvider, useFeatureFlag } from '@atlaskit/link-provider';

  const MyComponent = () => {
    const showHoverPreview = useFeatureFlag('showHoverPreview')

    return (
      <>
        {showHoverPreview}
      </>
    )
  }

  <SmartCardProvider featureFlags={{showHoverPreview: true}}>
    <MyComponent />
  </SmartCardProvider>
  ```

## 1.1.2

### Patch Changes

- [#22476](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/22476)
  [`f538640e3a5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f538640e3a5) - fix:
  Previously the .reload() action would not propagate changes through to the smart-card state in
  some scenarios. This has been amended by making it an explicit Redux action.

## 1.1.1

### Patch Changes

- [#22266](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/22266)
  [`50b81e07a35`](https://bitbucket.org/atlassian/atlassian-frontend/commits/50b81e07a35) - Version
  of package 'json-ld-types' was upgraded to 2.4.2

## 1.1.0

### Minor Changes

- [#20562](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20562)
  [`f69424339b2`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f69424339b2) - Expose
  common types and helpers from linking-common rather than from link-picker

## 1.0.2

### Patch Changes

- [#20650](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20650)
  [`cb2392f6d33`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cb2392f6d33) - Upgrade
  to TypeScript 4.2.4

## 1.0.1

### Patch Changes

- [#20479](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20479)
  [`84d7a6b11a4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/84d7a6b11a4) - Create
  @atlaskit/linking-common
