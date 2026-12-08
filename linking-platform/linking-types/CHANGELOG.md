# @atlaskit/linking-types

## 16.4.0

### Minor Changes

- [`15d498b25b8bf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/15d498b25b8bf) -
  Show source locations and types for Assets attributes in the column picker when the
  `astral_assets_macro_attribute_tooltips` feature gate is enabled.

  Use the configured Assets attribute type and show details only for fields with source object
  types.

## 16.3.0

### Minor Changes

- [`6f29cab48562b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6f29cab48562b) -
  Show reference paths in nested Assets table column headers when
  `astral_assets_macro_attribute_tooltips` is enabled.

## 16.2.0

### Minor Changes

- [`ca188f49f43cd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ca188f49f43cd) -
  Add clearer headers for nested Assets reference attributes behind the
  `platform_lp_sllv_assets_reference_attribute_headers` feature gate. Reference attributes can be
  expanded with the mouse or arrow keys in the column picker. Selected nested attributes can be
  reordered alongside other Assets columns and remain checked under their references. The column
  picker keeps its scroll position when nested attributes load.

## 16.1.0

### Minor Changes

- [`cdcc836eb6f91`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cdcc836eb6f91) -
  Add support for the new `objectReference` datasource type (`{ url, text?, avatarUrl? }`). Behind
  `astral_assets_macro_table_ui_uplift` it renders as an `AvatarTag` with a Smart Link hover card
  that opens in a new tab; when the gate is off it falls back to the existing link render type.

## 16.0.0

### Major Changes

- [`0c7c7be927bde`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0c7c7be927bde) -
  Remove deprecated Volt re-export shims from public package entry points. Consumers should import
  from the replacement subpaths or implementation entry points instead.

## 15.3.0

### Minor Changes

- [`375cb8e94e4c1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/375cb8e94e4c1) -
  Add individual per-symbol subpath exports for the entity type guards (`is-base-entity`,
  `is-design-entity`, `is-document-entity`, `is-entity-type`, `is-conversation-entity`,
  `is-message-entity`, `is-project-entity`, `is-remote-link-entity`, `is-unsupported-entity`,
  `is-work-item-entity`, `is-one-of`, `is-object`, `as-record`). The deprecated `entity-types`
  re-export shims now point consumers at these clean per-symbol subpaths, completing the Volt
  Stage-2 migration surface for these guards.

## 15.2.0

### Minor Changes

- [`bd2c5b0112185`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bd2c5b0112185) -
  Remove stale API report artifacts from published Platform packages.

## 15.1.0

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

## 15.0.1

### Patch Changes

- [`2d0a032068fe6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2d0a032068fe6) -
  VOLTC-66 - run volt-migrate-package on @atlaskit/linking-types
- Updated dependencies

## 15.0.0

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

## 14.4.0

### Minor Changes

- [`8bcf3d1803510`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8bcf3d1803510) -
  Mark barrel exports as deprecated and add new entry points

## 14.3.0

### Minor Changes

- [`00d5363469512`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/00d5363469512) -
  Add runtime entity type guards to `@atlaskit/linking-types/entity-types` for narrowing unknown
  values to supported entity shapes.

  Public API change:
  - The `@atlaskit/linking-types/entity-types` subpath now exports guard helpers (`isBaseEntity`,
    `isDesignEntity`, `isRemoteLinkEntity`, `isProjectEntity`, `isWorkItemEntity`,
    `isDocumentEntity`, `isMessageEntity`, `isConversationEntity`, `isUnsupportedEntity`,
    `isEntityType`).

## 14.2.1

### Patch Changes

- [`bd00f39efe020`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bd00f39efe020) -
  NAVX-4513 Adding RovoActions to SupportedFeatures for SL Response

## 14.2.0

### Minor Changes

- [`a477f1382d9c3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a477f1382d9c3) -
  [ux] Add support for daterange data type in link-datasource to better represents data ranges like
  day, month or quarter

## 14.1.0

### Minor Changes

- [`3df7d3cfeda33`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3df7d3cfeda33) -
  Add optional `html` prop on a RichText field

## 14.0.1

### Patch Changes

- [`1b7d48c39ae03`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1b7d48c39ae03) -
  Sorted type and interface props to improve Atlaskit docs
- Updated dependencies

## 14.0.0

### Major Changes

- [#186963](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/186963)
  [`182e8c5b1a888`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/182e8c5b1a888) -
  NAVX-1050 adding message and conversation entity types and using entity data to render slack links

## 13.0.0

### Major Changes

- [#175428](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/175428)
  [`6fa11c8e1ab58`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6fa11c8e1ab58) -
  EDM-12975 Remove atlassian:document and flatten the entity data

## 12.2.0

### Minor Changes

- [#176005](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/176005)
  [`4bd5cbad913aa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4bd5cbad913aa) -
  Update `AtomicActionExecuteRequest` to support array[] for parameter inputs.

## 12.1.0

### Minor Changes

- [#172309](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/172309)
  [`2277073f3598c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2277073f3598c) -
  EDM-12975 use entity data to render google document links

## 12.0.0

### Major Changes

- [#165780](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/165780)
  [`ae344bae27d60`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ae344bae27d60) -
  Updated `AtomicActionExecuteRequest` to have either `actionKey` or `actionId` and not both.

## 11.0.0

### Major Changes

- [#165007](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/165007)
  [`1f50b1c7072cf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1f50b1c7072cf) -
  Remove atlassian:design and flattern the entity data

## 10.0.0

### Major Changes

- [#164735](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/164735)
  [`e775157fd06b8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e775157fd06b8) -
  Rename nounData to entityData. Fg smart_links_noun_support

## 9.10.0

### Minor Changes

- [#146289](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/146289)
  [`399d38bbd3ac4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/399d38bbd3ac4) -
  Add support for boolean, record in `AtomicActionExecuteRequest` inputs.

## 9.9.0

### Minor Changes

- [#142166](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/142166)
  [`93a0b91736f66`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/93a0b91736f66) -
  Expose new type ProviderGenerator for noun support

## 9.8.0

### Minor Changes

- [#137904](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/137904)
  [`69622899d31db`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/69622899d31db) -
  Exports new types: EntityType, DesignEntity, SmartLinkResponse

## 9.7.0

### Minor Changes

- [#134983](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/134983)
  [`f6072af13c4e9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f6072af13c4e9) -
  Adding an additional supported feature to linking-types to control DSP exporting

## 9.6.0

### Minor Changes

- [#109060](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/109060)
  [`4660ec858a305`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4660ec858a305) -
  Update `React` from v16 to v18

## 9.5.0

### Minor Changes

- [#158223](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/158223)
  [`ab22f74a91062`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ab22f74a91062) -
  The change here adds an optional `text` property for the Datasource Icon type.

## 9.4.0

### Minor Changes

- [#160697](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/160697)
  [`f9338153f205c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f9338153f205c) -
  Updates datasource-types `Status` to include optional `transitionId`

## 9.3.0

### Minor Changes

- [#157343](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/157343)
  [`64cef773c3dcf`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/64cef773c3dcf) -
  EDM-10952 Update AtomicActionInterface with supportingActions

## 9.2.0

### Minor Changes

- [#153020](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/153020)
  [`4c31c568a0c4e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4c31c568a0c4e) -
  Add an optional `id` property for Datasource `Icon` type.

## 9.1.0

### Minor Changes

- [#151651](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/151651)
  [`b193218d483f9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b193218d483f9) -
  Add new optional key `entities` to `AtomicActionExecuteResponse` interface

## 9.0.0

### Major Changes

- [#128149](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/128149)
  [`a57b769f35fdc`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a57b769f35fdc) -
  Adds `entityType` to `ActionsDiscoveryRequest`

## 8.13.0

### Minor Changes

- [#127351](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/127351)
  [`e87b54903058e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e87b54903058e) -
  Add React 18 compatability

## 8.12.0

### Minor Changes

- [#123065](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/123065)
  [`ca577ec58eb86`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ca577ec58eb86) -
  Updates AtomicActionExecuteRequest to include target property which is ari, url, or id exclusively

## 8.11.1

### Patch Changes

- [#120008](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/120008)
  [`33da3e6a6cdef`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/33da3e6a6cdef) -
  Exports ActionOperationStatus correctly

## 8.11.0

### Minor Changes

- [#119546](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/119546)
  [`cbe8dcaa80703`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/cbe8dcaa80703) -
  New Datasource Action Types: `ActionsServiceDiscoveryResponse`, `AtomicActionExecuteRequest`,
  `ActionOperationStatus`, `AtomicActionExecuteResponse`, `ActionsServiceError`

## 8.10.0

### Minor Changes

- [#118585](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/118585)
  [`723f4d3111877`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/723f4d3111877) -
  The changes here adds `AtomicActionInterface`, `ActionsDiscoveryResponse`, `PermissionInterface`,
  `PermissionTypes`, `ActionsDiscoveryRequest` datasource-actions types.

## 8.9.0

### Minor Changes

- [#102193](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/102193)
  [`8af48cf8ca23`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8af48cf8ca23) -
  Add RelatedLinks to SupportedFeature

## 8.8.1

### Patch Changes

- [#99895](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/99895)
  [`b36c3f2b02c6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b36c3f2b02c6) -
  Added the automation action to the SupportedFeatures type for object resolver services

## 8.8.0

### Minor Changes

- [#87079](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/87079)
  [`b3f493af070b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b3f493af070b) -
  [ux] Added optional `color` and `url` field to datasource-types.ts to update the possible
  properties of Tags (Labels) and how they are rendered.

## 8.7.1

### Patch Changes

- [#83116](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/83116)
  [`8d4e99057fe0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8d4e99057fe0) -
  Upgrade Typescript from `4.9.5` to `5.4.2`

## 8.7.0

### Minor Changes

- [#78777](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/78777)
  [`c581b7545e6f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c581b7545e6f) -
  Update DatasourceResponseParameter type to include isList

## 8.6.0

### Minor Changes

- [#68611](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/68611)
  [`22434a653486`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/22434a653486) -
  Added a SupportedFeature type

## 8.5.1

### Patch Changes

- [#57736](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/57736)
  [`d8193e501bcc`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d8193e501bcc) -
  [ux] Changes behavior of datasource modal to persist query changes on insert without needing to
  click search.

## 8.5.0

### Minor Changes

- [#42504](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42504)
  [`8ee7afb2d85`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8ee7afb2d85) - Added
  DatasourceDataSchema model. Used fields in the request for applying schema.

## 8.4.0

### Minor Changes

- [#40783](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40783)
  [`a591eb7b1ce`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a591eb7b1ce) - Added
  default properties to datasource data response

## 8.3.0

### Minor Changes

- [#39621](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39621)
  [`5a5d1886592`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5a5d1886592) - Add
  follow and unfollow action type

## 8.2.0

### Minor Changes

- [#36787](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/36787)
  [`3c0719a11f7`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3c0719a11f7) - added
  richtext type

## 8.1.0

### Minor Changes

- [#35297](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/35297)
  [`ba155a0034c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ba155a0034c) - [ux] Add
  restricted access view to modal and table

## 8.0.0

### Major Changes

- [#36138](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/36138)
  [`12411d70076`](https://bitbucket.org/atlassian/atlassian-frontend/commits/12411d70076) - export
  more datasource types in the linking-type index and remove the defaultProperties in the
  datasourceDataResponse

## 7.0.0

### Major Changes

- [#35861](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/35861)
  [`f427908df3d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f427908df3d) - change
  the datasource response type to include the meta data section and the data response will wrap in
  the data section

## 6.0.0

### Major Changes

- [#34363](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34363)
  [`b232899125b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b232899125b) - Update
  DatasourceDataResponse.totalIssues is changed to totalCount

## 5.0.0

### Major Changes

- [#34540](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34540)
  [`df4d3388fb9`](https://bitbucket.org/atlassian/atlassian-frontend/commits/df4d3388fb9) - Added
  schema to data response. Removed isFullSchema from datasource details request and response

## 4.0.0

### Major Changes

- [#34361](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34361)
  [`637822277ce`](https://bitbucket.org/atlassian/atlassian-frontend/commits/637822277ce) - Added an
  optional parameter for datasource details request and response

## 3.0.0

### Major Changes

- [#34035](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34035)
  [`3f4a6031a0e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3f4a6031a0e) - Removed
  the meta wrapper for primitive types and added `data` prop for `DatasourceDataResponseItem`

## 2.0.0

### Major Changes

- [#33917](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33917)
  [`c3219284ef0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c3219284ef0) - Added
  meta wrapper to primitive types

## 1.6.0

### Minor Changes

- [#33790](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33790)
  [`d04dbae5a15`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d04dbae5a15) - Remove
  uneeded type that was accidentally added in

### Patch Changes

- [#33793](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33793)
  [`9d00501a414`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9d00501a414) - Ensure
  legacy types are published for TS 4.5-4.8

## 1.5.1

### Patch Changes

- [#33649](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33649)
  [`41fae2c6f68`](https://bitbucket.org/atlassian/atlassian-frontend/commits/41fae2c6f68) - Upgrade
  Typescript from `4.5.5` to `4.9.5`

## 1.5.0

### Minor Changes

- [#33177](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33177)
  [`670454dc4a0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/670454dc4a0) - Add
  totalIssues to mock/types

## 1.4.0

### Minor Changes

- [#33258](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33258)
  [`56507598609`](https://bitbucket.org/atlassian/atlassian-frontend/commits/56507598609) - Skip
  minor dependency bump

## 1.3.0

### Minor Changes

- [#32751](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32751)
  [`92798c68d27`](https://bitbucket.org/atlassian/atlassian-frontend/commits/92798c68d27) - Add
  `DatasourceTableStatusType` type and updated DatasourceDataResponse with `totalIssues` field.

## 1.2.0

### Minor Changes

- [#32589](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32589)
  [`709e46de9d0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/709e46de9d0) - New
  error type was added to Smart card actions

## 1.1.0

### Minor Changes

- [#32502](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32502)
  [`d6266015d59`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d6266015d59) - Added
  `Time` and `DateTime` types to `DatasourceType`

## 1.0.0

### Major Changes

- [#32189](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32189)
  [`c195b15017e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c195b15017e) - removed
  url property from `Icon` and updated status in `Status` as union type.

## 0.4.1

### Patch Changes

- [#32424](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32424)
  [`2e01c9c74b5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2e01c9c74b5) - DUMMY
  remove before merging to master; dupe adf-schema via adf-utils

## 0.4.0

### Minor Changes

- [#32368](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32368)
  [`5c993bce7c7`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5c993bce7c7) - Updated
  types and interfaces to match current Datasource API design

## 0.3.0

### Minor Changes

- [#31905](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/31905)
  [`278539e88cd`](https://bitbucket.org/atlassian/atlassian-frontend/commits/278539e88cd) - Update
  smart link action types

## 0.2.0

### Minor Changes

- [#30419](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/30419)
  [`82ce247716c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/82ce247716c) - Adds a
  new link datasource component `JiraIssuesTableView` (still under development) is added

## 0.1.1

### Patch Changes

- [#31232](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/31232)
  [`47412a09e69`](https://bitbucket.org/atlassian/atlassian-frontend/commits/47412a09e69) - Changed
  export way for SmartLinkActionType enum

## 0.1.0

### Minor Changes

- [#31204](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/31204)
  [`04378334c97`](https://bitbucket.org/atlassian/atlassian-frontend/commits/04378334c97) - Added
  Smart Link Action types that will be shared between FE & BE
