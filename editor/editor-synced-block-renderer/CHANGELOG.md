# @atlaskit/editor-synced-block-renderer

## 40.0.0

### Patch Changes

- Updated dependencies

## 39.0.0

### Patch Changes

- Updated dependencies

## 38.0.0

### Patch Changes

- Updated dependencies

## 37.0.3

### Patch Changes

- [`f2f0433f55964`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f2f0433f55964) -
  Underline the links in synced block error messages so they can be told apart from the surrounding
  text without relying on colour, behind the `platform_synced_block_error_link_underline`
  experiment.
- Updated dependencies

## 37.0.2

### Patch Changes

- Updated dependencies

## 37.0.1

### Patch Changes

- [`4574ee7e88483`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4574ee7e88483) -
  Enable noUncheckedIndexedAccess in 72 Editor workspaces.
- Updated dependencies

## 37.0.0

### Patch Changes

- Updated dependencies

## 36.0.0

### Patch Changes

- Updated dependencies

## 35.0.0

### Patch Changes

- Updated dependencies

## 34.0.0

### Patch Changes

- Updated dependencies

## 33.0.0

### Patch Changes

- Updated dependencies

## 32.0.0

### Patch Changes

- Updated dependencies

## 31.0.3

### Patch Changes

- [`dfec6b03306db`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dfec6b03306db) -
  Clean up experiment `editor-synced-block-same-page-sync`
- Updated dependencies

## 31.0.2

### Patch Changes

- [`046ad3e81b014`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/046ad3e81b014) -
  Remove the shipped platform_editor_blocks_patch_12 experiment and retain the enabled synced block
  behavior.
- Updated dependencies

## 31.0.1

### Patch Changes

- Updated dependencies

## 31.0.0

### Patch Changes

- Updated dependencies

## 30.0.0

### Patch Changes

- Updated dependencies

## 29.0.0

### Patch Changes

- Updated dependencies

## 28.0.2

### Patch Changes

- [`5ed76eebcd597`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5ed76eebcd597) -
  Synced blocks automatically inherit the enclosing renderer's Performance Mode decision without
  remounting content when activation changes. Without a parent decision, Performance Mode remains
  inactive. Confluence supplies the parent decision through confluence_view_page_performance_mode.
- Updated dependencies

## 28.0.1

### Patch Changes

- [`827a297d8c605`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/827a297d8c605) -
  Delete unreachable source files
- Updated dependencies

## 28.0.0

### Patch Changes

- Updated dependencies

## 27.0.0

### Patch Changes

- Updated dependencies

## 26.0.0

### Patch Changes

- Updated dependencies

## 25.0.0

### Patch Changes

- Updated dependencies

## 24.0.2

### Patch Changes

- [`8299aa1f959e0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8299aa1f959e0) -
  Update the synced content access denied heading and description behind the
  `platform_editor_blocks_patch_12` experiment.
- Updated dependencies

## 24.0.1

### Patch Changes

- [`f53a04e7c8b40`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f53a04e7c8b40) -
  Restore the editor-synced-block-same-page-sync experiment guards to prevent Jira fetch-only
  renderers from entering the same-document write-provider path.
- Updated dependencies

## 24.0.0

### Patch Changes

- Updated dependencies

## 23.0.1

### Patch Changes

- [`44a5b8ace2ac3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/44a5b8ace2ac3) -
  Clean up experiment `editor-synced-block-same-page-sync`
- Updated dependencies

## 23.0.0

### Patch Changes

- Updated dependencies

## 22.0.0

### Patch Changes

- Updated dependencies

## 21.0.0

### Patch Changes

- Updated dependencies

## 20.0.0

### Patch Changes

- Updated dependencies

## 19.0.0

### Patch Changes

- Updated dependencies

## 18.0.0

### Patch Changes

- Updated dependencies

## 17.0.2

### Patch Changes

- Updated dependencies

## 17.0.1

### Patch Changes

- Updated dependencies

## 17.0.0

### Patch Changes

- Updated dependencies

## 16.0.2

### Patch Changes

- Updated dependencies

## 16.0.1

### Patch Changes

- Updated dependencies

## 16.0.0

### Patch Changes

- Updated dependencies

## 15.1.1

### Patch Changes

- Updated dependencies

## 15.1.0

### Minor Changes

- [`5dd6cdd8c1d11`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5dd6cdd8c1d11) -
  Allow a surface to opt out of real-time synced block subscriptions.

  `SyncBlockStoreManager` and `useMemoizedSyncBlockStoreManager` accept a new
  `SyncBlockStoreManagerOptions` argument, and `useMemoizedSyncedBlockNodeComponent` accepts a
  matching `enableRealTimeSubscriptions` prop. Both default to `true`, so existing behaviour is
  unchanged.

  When set to `false`, real-time updates are turned off at construction, so no
  `blockService_onBlockUpdated` subscription is ever opened for that store's reference blocks. This
  is deliberately independent of `viewMode`: a live doc in read mode is the editor in view mode and
  must stay live. Consumed by the Confluence classic renderer behind the
  `platform_editor_sync_block_renderer_no_realtime` experiment, so a page being read no longer
  changes under the reader.

### Patch Changes

- Updated dependencies

## 15.0.0

### Minor Changes

- [`149408be91016`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/149408be91016) -
  Thread the reference node's `localId` through the editor synced-block rendering path so products
  can namespace heading ids inside synced block content.

  `SyncedBlockRendererProps` gains an optional `localId`, which `SyncBlockRendererWrapper` now
  forwards to the product-supplied `syncedBlockRenderer`. `SyncedBlockRenderer` accepts a matching
  `localId` prop and passes it to `renderSyncedBlockContent` as `headingIdPrefix`.

  This mirrors the existing view-page node component behaviour. Heading ids are still only emitted
  when a prefix is supplied alongside `allowHeadingAnchorLinks`, so there is no change for consumers
  that do not pass `localId`.

  Confluence enables the new Table of Contents and heading-anchor behavior behind the
  `confluence_toc_synced_block_exp` experiment.

### Patch Changes

- Updated dependencies

## 14.2.0

### Minor Changes

- [`70beff9491f9d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/70beff9491f9d) -
  Forward `mentionNodeDataProvider` into the synced block renderer so mention avatars resolve inside
  a synced block replica location, matching the behaviour already gated by
  `platform_editor_mention_node_avatar` elsewhere. The forwarding itself is gated behind a new
  `platform_editor_mention_avatar_synced_block` experiment so this integration can be rolled out
  independently.

## 14.1.0

### Minor Changes

- [`90712d67e0e35`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/90712d67e0e35) -
  Add APIs and renderer support for unpublished same-page synced block references behind
  editor-synced-block-same-page-sync.

### Patch Changes

- Updated dependencies

## 14.0.0

### Patch Changes

- Updated dependencies

## 13.0.1

### Patch Changes

- [`656801b9e097c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/656801b9e097c) -
  VOLTC-331 - Migrate updated package usage in platform/editor: rewrite barrel imports of
  voltCompliant provider packages to deep/subpath imports (consumer-side debarrel). No public API
  changes.
- Updated dependencies

## 13.0.0

### Patch Changes

- Updated dependencies

## 12.0.1

### Patch Changes

- [`0b4753c0a8c07`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0b4753c0a8c07) -
  Clean up feature gates from completed rollout
- Updated dependencies

## 12.0.0

### Patch Changes

- Updated dependencies

## 11.0.1

### Patch Changes

- Updated dependencies

## 11.0.0

### Patch Changes

- Updated dependencies

## 10.3.1

### Patch Changes

- Updated dependencies

## 10.3.0

### Minor Changes

- [`51c33ef5349b6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/51c33ef5349b6) -
  Enable compatibility with React 19.2.0

### Patch Changes

- Updated dependencies

## 10.2.7

### Patch Changes

- Updated dependencies

## 10.2.6

### Patch Changes

- Updated dependencies

## 10.2.5

### Patch Changes

- Updated dependencies

## 10.2.4

### Patch Changes

- Updated dependencies

## 10.2.3

### Patch Changes

- Updated dependencies

## 10.2.2

### Patch Changes

- [`b1ff8c881a4aa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b1ff8c881a4aa) -
  [ux] Synced Blocks: de-opaque the renderer error-boundary fetch analytics event. The event now
  routes through the shared fetch-error attribution builder (emitting structured
  `reason`/`benign`/`sourceProduct`/`statusCode`, gated on `platform_editor_blocks_patch_4`) and a
  PII-safe original error message is threaded from the upstream fetch catch so previously-opaque
  `errored` failures can be classified and inspected.
- Updated dependencies

## 10.2.1

### Patch Changes

- [`c4fffdc4dec73`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c4fffdc4dec73) -
  Include asset files in the published package so they render correctly for consumers.

## 10.2.0

### Minor Changes

- [`f13db8731461d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f13db8731461d) -
  [EDITOR-7860] Gate synced block reference fetch and subscribe on data-provider readiness so
  reference blocks no longer attempt to fetch before the (asynchronously wired) provider is ready.
  This removes spurious "Data provider not set" fetch errors on Jira and keeps reference blocks
  loading correctly once the provider resolves.

  This also hardens the not-ready / torn-down window: a teardown-aware `hasDataProvider()` (also
  checks `isDestroyed`), a tagged `ProviderNotReadyError` thrown at the fetch source, and catch-site
  suppression in the hook, store manager and batch fetcher so an in-flight or queued fetch on an
  orphaned manager re-queues for retry instead of emitting a false fetch error. All behaviour is
  behind the `platform_editor_blocks_patch_3` feature gate.

### Patch Changes

- Updated dependencies

## 10.1.0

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

## 10.0.2

### Patch Changes

- [`ee28cf33718b0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ee28cf33718b0) -
  Add @atlaskit/react-compiler-gating as a runtime dependency to enable React Compiler platform
  gating.
- Updated dependencies

## 10.0.1

### Patch Changes

- [`1562c8fde9669`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1562c8fde9669) -
  Add @ts-expect-error suppressions for TypeScript errors surfaced after enabling
  typescriptExcludeUndefinedFromNullableUnion in the Relay compiler config.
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

## 9.0.0

### Patch Changes

- Updated dependencies

## 8.3.4

### Patch Changes

- [`479eca77367d5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/479eca77367d5) -
  Update imports of renderer to remove file barrelling
- Updated dependencies

## 8.3.3

### Patch Changes

- Updated dependencies

## 8.3.2

### Patch Changes

- [`cec76b6d3aeaa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cec76b6d3aeaa) -
  Cleanup feature gate `platform_synced_block_patch_11`. Jira work-item issue-type icons,
  product-specific copy, and Relay environment initialisation are now permanently enabled.
- Updated dependencies

## 8.3.1

### Patch Changes

- [`4c459a2718b67`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4c459a2718b67) -
  Clean up synced block feature gates
- Updated dependencies

## 8.3.0

### Minor Changes

- [`7b2ab46c79d94`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7b2ab46c79d94) -
  Autofix: add explicit package exports (barrel removal)

### Patch Changes

- Updated dependencies

## 8.2.3

### Patch Changes

- [`9784984097a8a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9784984097a8a) -
  [ux] Improves synced block support for Jira work items, including product-specific copy,
  issue-type icons, and enhanced analytics.
- Updated dependencies

## 8.2.2

### Patch Changes

- [`267b2bb06c564`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/267b2bb06c564) -
  Internal dependency change: switch from pinned Relay v17 aliases to root:\* and upgraded root to
  Relay v20.1.1. No public API changes.
- Updated dependencies

## 8.2.1

### Patch Changes

- Updated dependencies

## 8.2.0

### Minor Changes

- [`717df2cfeca9e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/717df2cfeca9e) -
  [ux] Pass accountId to SyncedBlockRenderer from Jira.

### Patch Changes

- Updated dependencies

## 8.1.2

### Patch Changes

- [`d3b98f06b9def`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d3b98f06b9def) -
  [ux] EDITOR-6025 Implement request access flow for synced blocks whose source is a Jira work item
  the viewer cannot access.
- Updated dependencies

## 8.1.1

### Patch Changes

- [`9e45c7ac76c9a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9e45c7ac76c9a) -
  Enrol editor core packages into the React Compiler with platform gating via
  isReactCompilerActivePlatform
- Updated dependencies

## 8.1.0

### Minor Changes

- [`fe5309f20a834`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fe5309f20a834) -
  Map EntityNotFound error code to dedicated SyncBlockError.EntityNotFound enum value and add a
  specific error screen for synced blocks not available on the current site

### Patch Changes

- Updated dependencies

## 8.0.0

### Major Changes

- [`901c87a57486e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/901c87a57486e) -
  Removed `react-intl-next` alias and replaced all usages with `react-intl` directly.

  What changed: The `react-intl-next` npm alias (which resolved to `react-intl@^5`) has been
  removed. All imports now reference `react-intl` directly, and `peerDependencies` have been updated
  to `"^5.25.1 || ^6.0.0 || ^7.0.0"`.

  How consumer should update their code: Ensure `react-intl` is installed at a version satisfying
  `^5.25.1 || ^6.0.0 || ^7.0.0`. If your application was using `react-intl-next` as an npm alias, it
  can be safely removed. Replace any remaining `react-intl-next` imports with `react-intl`.

### Patch Changes

- Updated dependencies

## 7.0.0

### Patch Changes

- Updated dependencies

## 6.0.8

### Patch Changes

- Updated dependencies

## 6.0.7

### Patch Changes

- Updated dependencies

## 6.0.6

### Patch Changes

- Updated dependencies

## 6.0.5

### Patch Changes

- [`55ea61cf8df26`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/55ea61cf8df26) -
  Enable table scaling in bodiedSyncBlock nested editor (behind platform_synced_block_patch_8)
- Updated dependencies

## 6.0.4

### Patch Changes

- [`5221db0d676ef`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5221db0d676ef) -
  Mechanical type-import autofix for tables, collab, and synchrony packages.
- Updated dependencies

## 6.0.3

### Patch Changes

- [`7428d9bf3aa13`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7428d9bf3aa13) -
  Clean up platform_synced_block_patch_5 feature gate
- Updated dependencies

## 6.0.2

### Patch Changes

- [`b8082ae893289`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b8082ae893289) -
  Account for new deletionReason: source-block-unpublished
- Updated dependencies

## 6.0.1

### Patch Changes

- Updated dependencies

## 6.0.0

### Patch Changes

- Updated dependencies

## 5.9.8

### Patch Changes

- [`2e6129d5b39bc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2e6129d5b39bc) -
  EDITOR-5529 clean up platform_synced_block_patch_3 and platform_synced_block_patch_4
- Updated dependencies

## 5.9.7

### Patch Changes

- Updated dependencies

## 5.9.6

### Patch Changes

- [`514037bd94288`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/514037bd94288) -
  [ux] EDITOR-5588 pass content mode setting to reference sync block
- Updated dependencies

## 5.9.5

### Patch Changes

- [`6424f86f6390a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6424f86f6390a) -
  Improve Synced Blocks robustness
- Updated dependencies

## 5.9.4

### Patch Changes

- [`469aa2343e484`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/469aa2343e484) -
  Misc fixes for synced blocks
- Updated dependencies

## 5.9.3

### Patch Changes

- Updated dependencies

## 5.9.2

### Patch Changes

- [`6998dc542380a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6998dc542380a) -
  [EDITOR-5580] Pass media.ssr prop for reference sync block in view page for both client and ssr
  environment
- Updated dependencies

## 5.9.1

### Patch Changes

- [`e18437c28f9ab`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e18437c28f9ab) -
  Improve synced blocks robustness.
- Updated dependencies

## 5.9.0

### Minor Changes

- [`1a363f7706a2f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1a363f7706a2f) -
  EDITOR-4193 add anaytics for ssr errors

### Patch Changes

- Updated dependencies

## 5.8.5

### Patch Changes

- [`e794387202d1b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e794387202d1b) -
  EDITOR-4824 add analytics event whenever sync block error component is first shown
- Updated dependencies

## 5.8.4

### Patch Changes

- [`0f351c68adbac`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0f351c68adbac) -
  Improve robustness
- Updated dependencies

## 5.8.3

### Patch Changes

- [`53c9f85806f98`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/53c9f85806f98) -
  EDITOR-5275 Store synced blocks data in session storage for look up during page transitions
- Updated dependencies

## 5.8.2

### Patch Changes

- [`fa62876ed1943`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fa62876ed1943) -
  EDITOR-5134 Clean up platform_synced_block_patch_1
- Updated dependencies

## 5.8.1

### Patch Changes

- Updated dependencies

## 5.8.0

### Minor Changes

- [`617747c789f4e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/617747c789f4e) -
  Use correct editorExperiment instead of expVal for evaluating platform_synced_block

## 5.7.1

### Patch Changes

- [`764672ccc7992`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/764672ccc7992) -
  EDITOR-4049 Add support for prefetching of synced blocks data to synced block provider.
- Updated dependencies

## 5.7.0

### Minor Changes

- [`7daf10b49fce7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7daf10b49fce7) -
  Pass in event handlers to the sync block options

## 5.6.7

### Patch Changes

- [`7ba3979b92b42`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7ba3979b92b42) -
  Remove platform_synced_block_dogfooding feature gate
- Updated dependencies

## 5.6.6

### Patch Changes

- [`b296c8dca4192`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b296c8dca4192) -
  EDITOR-4991 add new value to renderer context to track nested renderer type, used in analytics
  event to track what renderer we are in for synced blocks
- Updated dependencies

## 5.6.5

### Patch Changes

- Updated dependencies

## 5.6.4

### Patch Changes

- [`faddbf566c913`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/faddbf566c913) -
  [ux] Add error message in reference sync block when source is unpublished
- Updated dependencies

## 5.6.3

### Patch Changes

- [`f11ff647ea458`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f11ff647ea458) -
  [ux] [EDITOR-4521] Implement source deleted reference UI, update block deleted/unsynced reference
  UI to add delete button, unsynced label and source title/url
- Updated dependencies

## 5.6.2

### Patch Changes

- [`74c826b26352b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/74c826b26352b) -
  [ux] EDITOR-4765 In SSR, if server returned error, we should render loading state instead of error
  state
- [`a372f642e42a5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a372f642e42a5) -
  [ux] EDITOR-4716 Fix content shifting when tooltip is shown for tasks in Synced Block
- Updated dependencies

## 5.6.1

### Patch Changes

- [`28434cbe03f1e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/28434cbe03f1e) -
  [ux] [EDITOR-2851]
  - Implement unsync feature for source sync block
  - Update deletion confirmation modal and reference block UI after source deletion

- Updated dependencies

## 5.6.0

### Minor Changes

- [`f998026c7a01a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f998026c7a01a) -
  EDITOR-2849 fix editor SSR

## 5.5.0

### Minor Changes

- [`10cc4958a1511`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/10cc4958a1511) -
  EDITOR-2849 add media ssr options to renderer

## 5.4.1

### Patch Changes

- Updated dependencies

## 5.4.0

### Minor Changes

- [`870c3baec758b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/870c3baec758b) -
  Enable consumers to use GraphQL subscription for fetching the block data when the block changes

### Patch Changes

- Updated dependencies

## 5.3.2

### Patch Changes

- [`7f41011a1b0ff`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7f41011a1b0ff) -
  EDITOR-1665 update sync block experience events to use general experience ids, keep existing error
  events and add success events
- Updated dependencies

## 5.3.1

### Patch Changes

- Updated dependencies

## 5.3.0

### Minor Changes

- [`4490bcc4595c4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4490bcc4595c4) -
  Render some smart links loading states in SSR to match Editor's renderer

### Patch Changes

- Updated dependencies

## 5.2.1

### Patch Changes

- [`1f4c761b661e1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1f4c761b661e1) -
  [ux] EDITOR-4174 wrap synced block and bodied sync block with sentry error boundaries
- Updated dependencies

## 5.2.0

### Minor Changes

- [`8100ae00326b4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8100ae00326b4) -
  EDITOR-2850-add media ssr support for sync blocks

### Patch Changes

- [`fff45a651440a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fff45a651440a) -
  EDITOR-1665 add experience tracking analytics for sync block save, fetch and delete
- Updated dependencies

## 5.1.0

### Minor Changes

- [`fc67bbb84995b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fc67bbb84995b) -
  The renderer version of synced blocks should also use the SSR preloaded data

### Patch Changes

- Updated dependencies

## 5.0.3

### Patch Changes

- [`19ca45d2afec9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/19ca45d2afec9) -
  EDITOR-3596 Fix mentions and profile card in Synced Blocks in Jira Renderer
- Updated dependencies

## 5.0.2

### Patch Changes

- [`56260a2c9fc76`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/56260a2c9fc76) -
  EDITOR-4252 Add appearance prop to Synced Block renderer options.

## 5.0.1

### Patch Changes

- [`d1a28b3f74e5e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d1a28b3f74e5e) -
  EDITOR-3594 Add creator Synced Block helpers for Jira Renderer
- Updated dependencies

## 5.0.0

### Patch Changes

- Updated dependencies

## 4.1.0

### Minor Changes

- [`82d57d01a0f61`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/82d57d01a0f61) -
  Distinguish between collab offline and internet offline cases for connectivity mode

### Patch Changes

- Updated dependencies

## 4.0.10

### Patch Changes

- [`2b78b030e4e42`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2b78b030e4e42) -
  EDITOR-3952 Update style for task in destination synced block
- Updated dependencies

## 4.0.9

### Patch Changes

- Updated dependencies

## 4.0.8

### Patch Changes

- [`79172823f4e47`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/79172823f4e47) -
  [ux] EDITOR-3961 strip breakout mark from renderer sync block html
- [`a4ed9f55162ae`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a4ed9f55162ae) -
  EDITOR-3960 Refactor Synced Blocks initialization to remove multiple re-renders and duplicated
  fetches
- Updated dependencies

## 4.0.7

### Patch Changes

- [`099f1ef94c7c2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/099f1ef94c7c2) -
  Not found error will not be retryable in UI (expected behaviour)
- Updated dependencies

## 4.0.6

### Patch Changes

- Updated dependencies

## 4.0.5

### Patch Changes

- [`50cf7cca6bb76`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/50cf7cca6bb76) -
  [ux] EDITOR-3896 update sync block border styles
- Updated dependencies

## 4.0.4

### Patch Changes

- [`a41bf96788d92`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a41bf96788d92) -
  [ux] Fix sync block permissions denied error to show the correct state
- Updated dependencies

## 4.0.3

### Patch Changes

- [`dcc6a3e73f414`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dcc6a3e73f414) -
  [ux] EDITOR-3304 add offline error state for sync blocks and update other error UI to match new
  designs
- Updated dependencies

## 4.0.2

### Patch Changes

- [`707c3960baedb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/707c3960baedb) -
  EDITOR-1923 retry api requests on rate limited for sync block provider
- Updated dependencies

## 4.0.1

### Patch Changes

- [`0cc1855e9071d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0cc1855e9071d) -
  EDITOR-1921 add analytics for sync block provider failures
- Updated dependencies

## 4.0.0

### Major Changes

- [`b11a28ae7a18e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b11a28ae7a18e) -
  anging relay-runtime dependency to root:\*

### Patch Changes

- Updated dependencies

## 3.4.4

### Patch Changes

- [`23c24c4b7faff`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/23c24c4b7faff) -
  EDITOR-3312 Make data handling product agnostic
- Updated dependencies

## 3.4.3

### Patch Changes

- Updated dependencies

## 3.4.2

### Patch Changes

- [`964b980644f9d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/964b980644f9d) -
  EDITOR-3348 Refactor Synced Block Store Manager
- [`caa54ec7bac4c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/caa54ec7bac4c) -
  EDITOR-3312 Refactor and restructure synced block provider
- Updated dependencies

## 3.4.1

### Patch Changes

- Updated dependencies

## 3.4.0

### Minor Changes

- [`00d86f82d23fa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/00d86f82d23fa) -
  Move ARI checks to providers

### Patch Changes

- Updated dependencies

## 3.3.0

### Minor Changes

- [`721d3790d48fe`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/721d3790d48fe) -
  EDITOR-2533 implement error-ui with retry

### Patch Changes

- Updated dependencies

## 3.2.0

### Minor Changes

- [`9efdcfd413c6d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9efdcfd413c6d) -
  [ux] Stop sticky table headers within synced blocks

### Patch Changes

- [`df3d682372ee2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/df3d682372ee2) -
  EDITOR-2379 add data-sync-block attribute to reference sync block wrapper
- [`e3aafa008fcf4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e3aafa008fcf4) -
  EDITOR-2771 Pass parent Editor/Renderer data providers through SyncBlockDataProvider to the nested
  renderer
- Updated dependencies

## 3.1.6

### Patch Changes

- Updated dependencies

## 3.1.5

### Patch Changes

- [`0ec25274ceb77`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0ec25274ceb77) -
  EDITOR-2769 Disable task items in reference sync blocks
- Updated dependencies

## 3.1.4

### Patch Changes

- Updated dependencies

## 3.1.3

### Patch Changes

- [`6b6e2a88065e3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6b6e2a88065e3) -
  EDITOR-2350 Enable all options in synced block renderer by default unless product/consumer
  overrides them.
- Updated dependencies

## 3.1.2

### Patch Changes

- [`9e1ddcc85a330`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9e1ddcc85a330) -
  EDITOR-2673 Enable nested tables in reference synced blocks

## 3.1.1

### Patch Changes

- [`aa14795cecd60`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/aa14795cecd60) -
  EDITOR-2350 Pass media options to sync block nested renderer.
- Updated dependencies

## 3.1.0

### Minor Changes

- [`261fa27c56fd0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/261fa27c56fd0) -
  EDITOR-2533 implement retry function for sync-block renderer

### Patch Changes

- Updated dependencies

## 3.0.1

### Patch Changes

- [`7e3353721fa66`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7e3353721fa66) -
  [ux] EDITOR-1822 update sync blocks ui to new design
- Updated dependencies

## 3.0.0

### Major Changes

- [`181018115c031`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/181018115c031) -
  EDITOR-2438 Pass data providers to Synced Block nested renderer

### Patch Changes

- Updated dependencies

## 2.3.1

### Patch Changes

- [`ff3e1422d5b70`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ff3e1422d5b70) -
  [ux] EDITOR-2437 implement request access to sync block component
- Updated dependencies

## 2.3.0

### Minor Changes

- [`424619eee38cb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/424619eee38cb) -
  EDITOR-2451 add tests and refactor

### Patch Changes

- Updated dependencies

## 2.2.5

### Patch Changes

- [`f282b1ca41f1c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f282b1ca41f1c) -
  EDITOR-1648 refactor of sync block error types
- Updated dependencies

## 2.2.4

### Patch Changes

- [`021d07c1b2d61`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/021d07c1b2d61) -
  Minor refactor of editor-synced-block-renderer

## 2.2.3

### Patch Changes

- [`79981eddfbabb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/79981eddfbabb) -
  Remove schema check in nested renderer
- Updated dependencies

## 2.2.2

### Patch Changes

- [`62d0954696c7e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/62d0954696c7e) -
  [ux] EDITOR-1648 handle permission denied, not found and any generic error for sync block
- Updated dependencies

## 2.2.1

### Patch Changes

- [`2261b8ade339b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2261b8ade339b) -
  [ux] EDITOR-2255 integrate data provider for renderer sync block node
- [`c28cd65d12c24`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c28cd65d12c24) -
  EDITOR-2447 Bump adf-schema to 51.3.1
- Updated dependencies

## 2.2.0

### Minor Changes

- [`7b80545f98f03`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7b80545f98f03) -
  Refactor to suit provider changes

### Patch Changes

- Updated dependencies

## 2.1.8

### Patch Changes

- Updated dependencies

## 2.1.7

### Patch Changes

- Updated dependencies

## 2.1.6

### Patch Changes

- Updated dependencies

## 2.1.5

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

- [`6fabf6d555515`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6fabf6d555515) -
  EDITOR-1566 add renderer sync-block node support

### Patch Changes

- Updated dependencies

## 2.0.0

### Patch Changes

- Updated dependencies

## 1.1.0

### Minor Changes

- [`578ac13fd9edd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/578ac13fd9edd) -
  Add Sync Block provider as new package

### Patch Changes

- Updated dependencies

## 1.0.1

### Patch Changes

- [`bd24a3afbfb65`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bd24a3afbfb65) -
  Updated look and feel of the Synced Block Editor
- Updated dependencies

## 1.0.0

### Major Changes

- [`1a1f634a70d97`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1a1f634a70d97) -
  Added Sync Block Editor and Sync Block Renderer

### Patch Changes

- Updated dependencies
