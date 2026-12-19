# @atlaskit/link-extractors

## 5.1.1

### Patch Changes

- [`f0879735c8819`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f0879735c8819) -
  Enable noUncheckedIndexedAccess for the sixth category 7 recovery group.

## 5.1.0

### Minor Changes

- [`d483aab352311`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d483aab352311) -
  [ux] Show display names for Assets schema and object types in Smart Links behind
  assets_smart_link_fe_display_name

## 5.0.3

### Patch Changes

- [`b1dec19499f60`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b1dec19499f60) -
  Cleanup feature gate platform_lp_use_generator_icon_for_provider, retaining generator provider
  icons and separate entity icons.

## 5.0.2

### Patch Changes

- [`66940b42b1b8e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/66940b42b1b8e) -
  Make JSON-LD extractors null-safe so they no longer throw when the resolved response has no data
  (e.g. ORS returns meta only). Output is unchanged for valid input.

## 5.0.1

### Patch Changes

- [`983eed01a5872`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/983eed01a5872) -
  Clean up `platform_sl_icons_refactor` and `platform_navx_smart_link_icon_label_a11y` as enabled.
  Smart Links retain the updated icon sizing and semantic icon labels for documents, file formats,
  and work types.

  In `@atlaskit/smart-card`, also clean up `platform_sl_priority_icon` and
  `platform_navx_jira_issue_type_icon_label_a11y` as enabled. Priority icons use the current assets
  without icon tiles, and Jira issue icons retain their resolver-provided subtype labels.

## 5.0.0

### Major Changes

- [`0c7c7be927bde`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0c7c7be927bde) -
  Remove deprecated Volt re-export shims from public package entry points. Consumers should import
  from the replacement subpaths or implementation entry points instead.

### Patch Changes

- Updated dependencies

## 4.2.6

### Patch Changes

- Updated dependencies

## 4.2.5

### Patch Changes

- Updated dependencies

## 4.2.4

### Patch Changes

- Updated dependencies

## 4.2.3

### Patch Changes

- Updated dependencies

## 4.2.2

### Patch Changes

- Updated dependencies

## 4.2.1

### Patch Changes

- [`8d869cadd115d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8d869cadd115d) -
  Restore generator icons for Smart Link provider badges when entity-specific icons are available.
  Resolved embeds keep the entity icon next to the resource title. Unresolved embeds show the
  provider icon next to the provider name. Gate OFF preserves current entity icons in provider
  badges; gate ON uses generator icons for provider branding. All changes behind feature gate:
  `platform_lp_use_generator_icon_for_provider`.

## 4.2.0

### Minor Changes

- [`bd2c5b0112185`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bd2c5b0112185) -
  Remove stale API report artifacts from published Platform packages.

### Patch Changes

- Updated dependencies

## 4.1.1

### Patch Changes

- [`74df17a1cfabf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/74df17a1cfabf) -
  Cleanup feature gate `platform_sl_google_rebrand`. Smart Link providers named "Google" are now
  always rebranded to "Google Drive", and provider extraction for unresolved link states always uses
  `extractProvider`.

## 4.1.0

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

- [`41b55f01fb4e1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/41b55f01fb4e1) -
  Cleanup feature gate platform_lp_use_entity_icon_url_for_icon and use entity icon URLs by default.
- Updated dependencies

## 4.0.0

### Major Changes

- [`96fd2559b70c5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/96fd2559b70c5) -
  Apply Volt entry-point and barrel-removal standards across these packages. Public `exports` now
  resolve **directly** to `./src/*` implementations instead of intermediate `./src/entry-points/*`
  re-exports.

### Patch Changes

- Updated dependencies

## 3.2.4

### Patch Changes

- [`87d3a5aafece6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/87d3a5aafece6) -
  Cleanup navx-1895-new-logo-design

## 3.2.3

### Patch Changes

- Updated dependencies

## 3.2.2

### Patch Changes

- Updated dependencies

## 3.2.1

### Patch Changes

- [`b8399b376c921`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b8399b376c921) -
  Rebrand Google to Google Drive on ORS /resolve extractor

## 3.2.0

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

## 3.1.1

### Patch Changes

- [`ee28cf33718b0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ee28cf33718b0) -
  Add @atlaskit/react-compiler-gating as a runtime dependency to enable React Compiler platform
  gating.
- Updated dependencies

## 3.1.0

### Minor Changes

- [`91fb45b6e63f3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/91fb45b6e63f3) -
  Add gated inline Smart Link icon extraction through link-extractors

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

- [`437eba4b32d0d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/437eba4b32d0d) -
  Even though there are no API changes in this realase, but internal structure of the package has
  changed significantly - all exports are now in single src/index.tsx

## 2.6.0

### Minor Changes

- [`9331fc2edba96`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9331fc2edba96) -
  Add extractNameFromJsonLd and /extract-name-from-json-ld entrypoint

## 2.5.0

### Minor Changes

- [`00d5363469512`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/00d5363469512) -
  Two changes:
  1. When response has `entityData`, Smart Card icon extraction now tries entity-specific icon URL
     for main icon rendering.
  2. For image-icon cases, Smart Card passes an `alt` label for the icon image (entity
     design/document icon labels and provider label paths).

  Public API change:
  - In `@atlaskit/link-extractors` (main entrypoint), exported `LinkProvider` type now includes
    optional `iconLabel?: string`.

  All changes behind feature gate: `platform_lp_use_entity_icon_url_for_icon`.

### Patch Changes

- Updated dependencies

## 2.4.8

### Patch Changes

- Updated dependencies

## 2.4.7

### Patch Changes

- [`3b4f9743f0c18`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3b4f9743f0c18) -
  Enrol navigation and linking-platform packages into the React Compiler with platform gating via
  isReactCompilerActivePlatform.

## 2.4.6

### Patch Changes

- [`b687f93157a72`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b687f93157a72) -
  Typescript fixes

## 2.4.5

### Patch Changes

- [`2273597b13275`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2273597b13275) -
  [ux] Update product logo to use new design, behind fg navx-1895-new-logo-design

## 2.4.4

### Patch Changes

- [`1b7d48c39ae03`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1b7d48c39ae03) -
  Sorted type and interface props to improve Atlaskit docs
- Updated dependencies

## 2.4.3

### Patch Changes

- [`2a46c52a9d189`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2a46c52a9d189) -
  NAVX-1307 cleaning up smart-links-noun-support
- Updated dependencies

## 2.4.2

### Patch Changes

- Updated dependencies

## 2.4.1

### Patch Changes

- [#175428](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/175428)
  [`6fa11c8e1ab58`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6fa11c8e1ab58) -
  EDM-12975 Remove atlassian:document and flatten the entity data
- Updated dependencies

## 2.4.0

### Minor Changes

- [#172309](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/172309)
  [`2277073f3598c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2277073f3598c) -
  EDM-12975 use entity data to render google document links

### Patch Changes

- Updated dependencies

## 2.3.9

### Patch Changes

- [#167423](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/167423)
  [`064579ff3e75c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/064579ff3e75c) -
  Move smart_links_noun_support feature gate to link-extractor
- Updated dependencies

## 2.3.8

### Patch Changes

- Updated dependencies

## 2.3.7

### Patch Changes

- [#165007](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/165007)
  [`1f50b1c7072cf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1f50b1c7072cf) -
  Remove atlassian:design and flattern the entity data
- Updated dependencies

## 2.3.6

### Patch Changes

- [#164735](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/164735)
  [`e775157fd06b8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e775157fd06b8) -
  Rename nounData to entityData. Fg smart_links_noun_support
- Updated dependencies

## 2.3.5

### Patch Changes

- Updated dependencies

## 2.3.4

### Patch Changes

- [#160330](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/160330)
  [`f1c0f21f646c9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f1c0f21f646c9) -
  Check for nullable jsonLd object on extractLink and extractTitle

## 2.3.3

### Patch Changes

- [#154600](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/154600)
  [`0b06dde976fe0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0b06dde976fe0) -
  Internal updates to logo component usage
- Updated dependencies

## 2.3.2

### Patch Changes

- Updated dependencies

## 2.3.1

### Patch Changes

- Updated dependencies

## 2.3.0

### Minor Changes

- [#144842](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/144842)
  [`06d13af127efa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/06d13af127efa) -
  Export new entity based extractors extractSmartLinkAri, extractSmartLinkCreatedBy,
  extractSmartLinkCreatedOn, extractSmartLinkModifiedBy, extractSmartLinkModifiedOn. Renamed:
  extractSmartLinkIcon -> extractEntityIcon.

## 2.2.1

### Patch Changes

- [#144118](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/144118)
  [`d608e2fc69b26`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d608e2fc69b26) -
  extractEntityProvider return undefined when no generator in meta

## 2.2.0

### Minor Changes

- [#142166](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/142166)
  [`d17e6b5e5f937`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d17e6b5e5f937) -
  Expose new extractors extractSmartLinkUrl, extractSmartLinkIcon, extractSmartLinkProvider,
  extractEntityProvider. Renamed isEntityPresent.

### Patch Changes

- Updated dependencies

## 2.1.0

### Minor Changes

- [#137904](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/137904)
  [`10e0142c317b1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/10e0142c317b1) -
  Exports new functionality: extractEntity, isEntityType, extractSmartLinkEmbed,
  extractSmartLinkTitle

### Patch Changes

- Updated dependencies

## 2.0.1

### Patch Changes

- [#132126](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/132126)
  [`5d45dce9796da`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5d45dce9796da) -
  Updated dependency json-ld-types to @atlaskit/json-ld-types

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

## 1.10.0

### Minor Changes

- [#109430](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/109430)
  [`c6429aa44850a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c6429aa44850a) -
  [ux] Adds support for Confluence Live Doc icons to @atlaskit/smart-card

## 1.9.2

### Patch Changes

- [#104833](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/104833)
  [`0b0aae2a7e26e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0b0aae2a7e26e) -
  [ux] Migrate block card unresolved view icons

## 1.9.1

### Patch Changes

- Updated dependencies

## 1.9.0

### Minor Changes

- [#133311](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/133311)
  [`d0dfe717c6cc3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d0dfe717c6cc3) -
  Added removeTextHighlightingFromTitle prop to allow for removal of text fragment from the title
  ofan inline smart card

## 1.8.0

### Minor Changes

- [`25c7d3c7d5354`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/25c7d3c7d5354) -
  Remove the platform.linking-platform.extractor.improve-bitbucket-file-links feature flag

## 1.7.0

### Minor Changes

- [#127511](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/127511)
  [`db30e29344013`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/db30e29344013) -
  Widening range of `react` and `react-dom` peer dependencies from `^16.8.0 || ^17.0.0 || ~18.2.0`
  to the wider range of ``^16.8.0 || ^17.0.0 || ^18.0.0` (where applicable).

  This change has been done to enable usage of `react@18.3` as well as to have a consistent peer
  dependency range for `react` and `react-dom` for `/platform` packages.

### Patch Changes

- Updated dependencies

## 1.6.0

### Minor Changes

- [#127351](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/127351)
  [`e87b54903058e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e87b54903058e) -
  Add React 18 compatability

## 1.5.2

### Patch Changes

- Updated dependencies

## 1.5.1

### Patch Changes

- Updated dependencies

## 1.5.0

### Minor Changes

- [#97142](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/97142)
  [`317def0c5d45`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/317def0c5d45) -
  EDM-9697 Export extractProviderIcon from link-extractors

### Patch Changes

- Updated dependencies

## 1.4.0

### Minor Changes

- [#95278](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/95278)
  [`ee9b5712d03a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ee9b5712d03a) -
  [ux] EDM-9697 Standardise linking icons across view types

## 1.3.0

### Minor Changes

- [#86596](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/86596)
  [`7aab5c5119fc`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7aab5c5119fc) -
  Add ARI extractor

### Patch Changes

- [#86596](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/86596)
  [`37621cb1f1b9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/37621cb1f1b9) -
  Update dependency json-ld-types

## 1.2.4

### Patch Changes

- [#81411](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/81411)
  [`a5aef2090149`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a5aef2090149) -
  Line breaks are now removed from extracted link titles

## 1.2.3

### Patch Changes

- [#83116](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/83116)
  [`8d4e99057fe0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8d4e99057fe0) -
  Upgrade Typescript from `4.9.5` to `5.4.2`

## 1.2.2

### Patch Changes

- [#68194](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/68194)
  [`c1d4a8fecc4e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c1d4a8fecc4e) -
  bump json-ld-types to version 3.11.0

## 1.2.1

### Patch Changes

- [#65857](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/65857)
  [`af6c077d8694`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/af6c077d8694) -
  [ux] change title for BB file links to include repo name and file path

## 1.2.0

### Minor Changes

- [#40648](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40648)
  [`4c9952cf9d5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4c9952cf9d5) - make
  json prop optional for extractPreview function

## 1.1.4

### Patch Changes

- [#40491](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40491)
  [`1fedffbd64b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1fedffbd64b) - Update
  json-ld-types dependencies to be compatible with version

## 1.1.3

### Patch Changes

- [#40127](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40127)
  [`2cd7af71b63`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2cd7af71b63) - Bump
  json-ld-types 3.8.0 -> 3.9.1

## 1.1.2

### Patch Changes

- [#39932](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39932)
  [`cadbf4706f5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cadbf4706f5) - Remove
  deprecated props in usages of @atlaskit/logo, replace with appearance prop.

## 1.1.1

### Patch Changes

- [#37720](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37720)
  [`e74ae7f06d4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e74ae7f06d4) - Update
  dependency json-ld-types@3.8.0

## 1.1.0

### Minor Changes

- [#36089](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/36089)
  [`1e7190077d4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1e7190077d4) - Move off
  deprecated @atlaskit/linking-common/extractors to @atlaskit/link-extractors
