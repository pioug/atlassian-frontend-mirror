# @atlaskit/media-file-preview

## 2.0.7

### Patch Changes

- [`1fcb48d9435b9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1fcb48d9435b9) -
  Under platform_ufo_loading_state_tst, the media image loading hold (`img-loading`) is non-visual,
  so image downloads no longer count towards Total Spinner Time.

## 2.0.6

### Patch Changes

- [`6c55ce030f259`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6c55ce030f259) -
  Remove unused lint disable directives.
- Updated dependencies

## 2.0.5

### Patch Changes

- [`5697351b256ba`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5697351b256ba) -
  Enable noUncheckedIndexedAccess in 20 Platform workspaces.
- Updated dependencies

## 2.0.4

### Patch Changes

- [`3ea1bde744c6d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3ea1bde744c6d) -
  Clean up feature gate `platform_media_escape_ssr_preview_data`.
- [`1212fb1e2347d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1212fb1e2347d) -
  Under platform_ufo_loading_state_tst, UFO holds now default to non-visual, so only holds whose
  owner renders a loading cue count towards Total Spinner Time. Spinner, Skeleton, the media card
  loading bar and loading hold, and media image loading (`img-loading`) mark their holds visual.
  Loosely-lazy placeholder fallbacks reported without `hasFallbackContent` stay visual. metric:tst
  is rounded up to whole milliseconds.
- Updated dependencies

## 2.0.3

### Patch Changes

- [`f54bfa35532ec`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f54bfa35532ec) -
  Escape preview data embedded in server-rendered scripts behind
  `platform_media_escape_ssr_preview_data`.
- Updated dependencies

## 2.0.2

### Patch Changes

- [`c65766e1b529a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c65766e1b529a) -
  Behind `platform_media_bounded_read_tokens`, request file-scoped credentials when a media read
  token exceeds the supported size, group metadata requests by credential, and use authenticated
  client previews when an SSR image URL is too long. Gate-off behavior and short-token request
  counts are preserved.
- Updated dependencies

## 2.0.1

### Patch Changes

- [`ca46449f94e5b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ca46449f94e5b) -
  Remove the fully rolled-out `platform_media_cross_client_copy_with_auth` gate, retaining client-ID
  propagation through media copy, preview URLs, and editor paste.
- Updated dependencies

## 2.0.0

### Major Changes

- [`0c7c7be927bde`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0c7c7be927bde) -
  Remove deprecated Volt re-export shims from public package entry points. Consumers should import
  from the replacement subpaths or implementation entry points instead.

### Patch Changes

- Updated dependencies

## 1.3.2

### Patch Changes

- Updated dependencies

## 1.3.1

### Patch Changes

- [`be8a71519cbc2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/be8a71519cbc2) -
  Add support for seeding media card file state from SSR media node metadata, behind the
  `platform_media_ssr_data_seed` feature gate.

  `@atlaskit/media-client` gains a Relay-free `mapSsrMediaItemToFileState`. Malformed, partial, or
  non-array input yields `undefined` rather than throwing.

  `@atlaskit/media-card` accepts an optional `ssrMediaItem` prop. When `ssrFileState` is absent and
  the gate is on, the card converts `ssrMediaItem` to FileState via `mapSsrMediaItemToFileState` and
  seeds `useFileState`. `ssrFileState` still wins when both are provided (Relay / media-card-relay).

  `@atlaskit/renderer` extends `MediaSSR` with `ssrMediaItems` — the host's SSR media payload,
  passed through untouched. The renderer finds the matching item by id and forwards it as
  `ssrMediaItem` to Card. Hosts need no knowledge of `FileState` or of media internals. The field is
  optional and additive: hosts that do not supply it, and media ids without an entry, keep the
  current fetch behaviour.

  `@atlaskit/media-card-relay`'s `MediaCardRelay` / `MediaInlineCardRelay` now call the shared
  `mapSsrMediaItemToFileState` mapper directly (the Relay fragment data is structurally assignable
  to `SsrMediaItem`, so no cast or wrapper is needed). Its public API and behaviour are unchanged.

  `@atlaskit/media-file-preview` now forwards an SSR-seeded pre-signed `previewCdnUrl` to the new
  optional `MediaClient.getImageUrlSync(id, params, seededCdnUrl)` argument when
  `platform_media_ssr_data_seed` is enabled and CDN delivery is in use. `@atlaskit/media-client`
  preserves the signed CDN asset URL and inserts supported image parameters before the `wm-ari` /
  `wm-v` watermark anchor, avoiding query-string rebuilding or re-encoding that can invalidate
  CloudFront signatures. Path-based routing, isolated cloud, GCP, and callers without a seeded URL
  retain the existing URL-generation behaviour.

- Updated dependencies

## 1.3.0

### Minor Changes

- [`2298857a13801`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2298857a13801) -
  Apply the Volt one-export-per-file standard via `volt-migrate-package` to
  `@atlaskit/media-file-preview`. The bump is **minor** because the change is purely additive: the
  package `exports` map grows from 5 to 15 subpaths, and all 5 pre-existing subpaths (`.`,
  `./errors`, `./types`, `./use-file-preview`, `./use-media-image`) keep their existing targets and
  expose exactly the same symbols as before. The error classes and error type guards that used to
  live inside `./errors` now each own a module, and `./errors` re-exports them as `@deprecated`
  shims — VOLTC-139 tracks removing those shims.

  ### No public API was removed

  Every existing import keeps working, including the ones that go through `./errors`:

  ```ts
  import { useMediaImage, isMediaFilePreviewError } from '@atlaskit/media-file-preview';
  import {
  	MediaFilePreviewError,
  	LocalPreviewError,
  	ensureMediaFilePreviewError,
  } from '@atlaskit/media-file-preview/errors';
  ```

  ### New subpaths

  Each of these is the new canonical home for a symbol that `./errors` still re-exports, and all are
  published:
  - `@atlaskit/media-file-preview/media-file-preview-error` — `MediaFilePreviewError`,
    `MediaFilePreviewErrorPrimaryReason`
  - `@atlaskit/media-file-preview/local-preview-error` — `LocalPreviewError`
  - `@atlaskit/media-file-preview/remote-preview-error` — `RemotePreviewError`
  - `@atlaskit/media-file-preview/ssr-preview-error` — `SsrPreviewError`
  - `@atlaskit/media-file-preview/image-load-error` — `ImageLoadError`
  - `@atlaskit/media-file-preview/is-media-file-preview-error` — `isMediaFilePreviewError`
  - `@atlaskit/media-file-preview/is-local-preview-error` — `isLocalPreviewError`
  - `@atlaskit/media-file-preview/is-remote-preview-error` — `isRemotePreviewError`
  - `@atlaskit/media-file-preview/is-unsupported-local-preview-error` —
    `isUnsupportedLocalPreviewError`
  - `@atlaskit/media-file-preview/ensure-media-file-preview-error` — `ensureMediaFilePreviewError`

  ### Note for consumers that mock these modules

  The split deleted several private modules and barrels, so a `jest.mock()` or `jest.spyOn()` aimed
  at one of them will silently stop intercepting. None of these paths are reachable through the
  `exports` map, but deep-path mocks in downstream tests do reach them. Mock the module that now
  owns the export instead:
  - `src/getPreview/index.ts` and `src/getPreview/getPreview.ts` (deleted) — `getSSRPreview` →
    `getPreview/getSSRPreview`, `getRemotePreview` → `getPreview/getRemotePreview`,
    `getAndCacheRemotePreview` → `getPreview/getAndCacheRemotePreview`, `getAndCacheLocalPreview` →
    `getPreview/getAndCacheLocalPreview`, `isLocalPreview` / `isRemotePreview` / `isSSRPreview` /
    `isSSRClientPreview` / `isSSRDataPreview` → one module each, `extractCdnSigningParams` →
    `getPreview/extractCdnSigningParams`, `isSupportedLocalPreview` →
    `getPreview/isSupportedLocalPreview`.
  - `src/globalScope/index.ts` (deleted) — `getMediaCardSSR` → `globalScope/getMediaCardSSR`,
    `getMediaGlobalScope` → `globalScope/getMediaGlobalScope`, `getKey` → `globalScope/getKey`,
    `generateScriptProps` → `globalScope/generateScriptProps`. The `GLOBAL_MEDIA_*` constants and
    `MediaGlobalScope` stay in `globalScope/globalScope`.
  - `src/helpers.ts` (deleted) — `isBigger` → `isBigger`, `isWider` → `isWider`,
    `createRequestDimensions` → `createRequestDimensions`, `useCurrentValueRef` →
    `useCurrentValueRef`.
  - `src/getPreview/cache.ts` and `src/getPreview/objectURLCache.ts` keep `mediaFilePreviewCache`
    and `PREVIEW_CACHE_LRU_SIZE`, but `CardPreviewCacheImpl` → `getPreview/CardPreviewCacheImpl`,
    `getCacheKey` → `getPreview/getCacheKey`, `ObjectURLCache` → `getPreview/ObjectURLCache-2`,
    `createObjectURLCache` → `getPreview/createObjectURLCache`.

  ### Internal-only renames
  - `src/getPreview/helpers.ts` → `src/getPreview/getLocalPreview.ts`

  None of these paths are reachable through the `exports` map. No behaviour change.

## 1.2.0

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

## 1.1.0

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

## 1.0.2

### Patch Changes

- [`43ca343e5b9c6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/43ca343e5b9c6) -
  Cleanup feature gate platform_media_safe_blob_url_eviction. The object URL cache now always
  protects in-use entries from eviction and strips the cache-busting fragment before revoking blob
  URLs.
- Updated dependencies

## 1.0.1

### Patch Changes

- [`ee28cf33718b0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ee28cf33718b0) -
  Add @atlaskit/react-compiler-gating as a runtime dependency to enable React Compiler platform
  gating.
- Updated dependencies

## 1.0.0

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

## 0.18.0

### Minor Changes

- [`a68f551856a81`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a68f551856a81) -
  Add initialFileState param to useFilePreview to support SSR-seeded file state for immediate
  preview rendering.

### Patch Changes

- Updated dependencies

## 0.17.2

### Patch Changes

- Updated dependencies

## 0.17.1

### Patch Changes

- [`2fe9a9909d2ac`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2fe9a9909d2ac) -
  Enrol media packages into the React Compiler with platform gating via
  isReactCompilerActivePlatform
- Updated dependencies

## 0.17.0

### Minor Changes

- [`818d7e656a226`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/818d7e656a226) -
  Autofix: add explicit package exports (barrel removal)

### Patch Changes

- Updated dependencies

## 0.16.5

### Patch Changes

- Updated dependencies

## 0.16.4

### Patch Changes

- [`be94d5f05b8ae`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/be94d5f05b8ae) -
  Fix media image blob cache to only evict blobs when they are no longer referenced
- Updated dependencies

## 0.16.3

### Patch Changes

- [`fa50dabb4be8f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fa50dabb4be8f) -
  Retrieve clientId synchronously during Media SSR blob URL construction.
- Updated dependencies

## 0.16.2

### Patch Changes

- [`6d87d08be8526`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6d87d08be8526) -
  Add dependency for a11y testing.

## 0.16.1

### Patch Changes

- Updated dependencies

## 0.16.0

### Minor Changes

- [`c90ccf0c600ee`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c90ccf0c600ee) -
  Enable cross product/cross client copy and paste of Media files by including clientId during Copy
  operations.

### Patch Changes

- Updated dependencies

## 0.15.5

### Patch Changes

- Updated dependencies

## 0.15.4

### Patch Changes

- [`c09b399aeb198`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c09b399aeb198) -
  Fix edge cases of ssrReliability remaining unknown

## 0.15.3

### Patch Changes

- [`71b895a2fd401`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/71b895a2fd401) -
  Fix SSR preview generation to only be attempted in SSR and not in client if the ssr="client" prop
  is sent
- Updated dependencies

## 0.15.2

### Patch Changes

- [`5e282b606cfbf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5e282b606cfbf) -
  Fixing the inline script to be injected correctly without susception to minification

## 0.15.1

### Patch Changes

- [`99bce197cbf4e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/99bce197cbf4e) -
  Fixing the script to correctly reference mediaCountSSR string
- Updated dependencies

## 0.15.0

### Minor Changes

- [`2060fe01f7695`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2060fe01f7695) -
  Optimise the lazy loading of images by removing native lazy attribute from first 6 media

### Patch Changes

- Updated dependencies

## 0.14.1

### Patch Changes

- [`a0a262f68a1ec`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a0a262f68a1ec) -
  Fixed the issue with SSR previews not refeching higher resolution images when the SSR preview is
  less wide then the hydration dimensions

## 0.14.0

### Minor Changes

- [`0fca09ae4fa6d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0fca09ae4fa6d) -
  Removing the blob URL conversion and fixing the unnecessary dual fetching of images when VC fixes
  are active

## 0.13.0

### Minor Changes

- [`7ecc830bdd14e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7ecc830bdd14e) -
  Fixed the srcset 2x to include the correct scaled height param if provided and added resize mode
  to SSR cache param to avoid reusing incorrect image due to caching

## 0.12.0

### Minor Changes

- [`dee4c84f3e878`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dee4c84f3e878) -
  Fixes media card loading during SSR fallback for items without a preview image

## 0.11.9

### Patch Changes

- [`9630c61136f9b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9630c61136f9b) -
  Fixed the resolution of feature flag in SSR script

## 0.11.8

### Patch Changes

- [`eec573b4a7a6a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/eec573b4a7a6a) -
  Added srcset for Media to remove dual fetching and implememted invisible image along blob
  converison during SSR phase prior to hydration to avoid VC offenses
- Updated dependencies

## 0.11.7

### Patch Changes

- [`e0cc5dd07934c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e0cc5dd07934c) -
  Fixed perpetual loading of Media Card when SSR failed or when an unsupported media file was
  requested.
- Updated dependencies

## 0.11.6

### Patch Changes

- [#187759](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/187759)
  [`cb2080ec93b3c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cb2080ec93b3c) -
  Add UFO hold to reduce TTAI blindspot gap

## 0.11.5

### Patch Changes

- [#186676](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/186676)
  [`0fa7265b4e380`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0fa7265b4e380) -
  Cleanup remove media script after SSR feature gate

## 0.11.4

### Patch Changes

- Updated dependencies

## 0.11.3

### Patch Changes

- Updated dependencies

## 0.11.2

### Patch Changes

- Updated dependencies

## 0.11.1

### Patch Changes

- [#133477](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/133477)
  [`7e502ba2970b9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7e502ba2970b9) -
  Remove media script added during SSR to prevent hydrateRoot mismatch

## 0.11.0

### Minor Changes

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

## 0.10.1

### Patch Changes

- Updated dependencies

## 0.10.0

### Minor Changes

- [#109060](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/109060)
  [`4660ec858a305`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4660ec858a305) -
  Update `React` from v16 to v18

### Patch Changes

- Updated dependencies

## 0.9.7

### Patch Changes

- Updated dependencies

## 0.9.6

### Patch Changes

- [#102527](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/102527)
  [`a90d34cd14faf`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a90d34cd14faf) -
  Updated ErrorFileState deserialisation and error logging
- Updated dependencies

## 0.9.5

### Patch Changes

- Updated dependencies

## 0.9.4

### Patch Changes

- [#165609](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/165609)
  [`b29c0cc4fef46`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b29c0cc4fef46) -
  Cleaned up media card perf observer feature flag

## 0.9.3

### Patch Changes

- Updated dependencies

## 0.9.2

### Patch Changes

- [#158851](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/158851)
  [`f5c5983855cae`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f5c5983855cae) -
  Used new @atlaskit/media-client-react functions for verifying MediaFileStateError type and
  extracting error reason
- Updated dependencies

## 0.9.1

### Patch Changes

- Updated dependencies

## 0.9.0

### Minor Changes

- [#140915](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/140915)
  [`36b5acc412af5`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/36b5acc412af5) -
  Design system typography uplift

### Patch Changes

- Updated dependencies

## 0.8.4

### Patch Changes

- Updated dependencies

## 0.8.3

### Patch Changes

- [`eaacfc7b03414`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/eaacfc7b03414) -
  Changed the feature flag used for analytics publishing to prevent spamming due to cached clients
  using bugged versions of Card

## 0.8.2

### Patch Changes

- [#132917](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/132917)
  [`c940f8ae45182`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c940f8ae45182) -
  Removed the additional `ssr` parameter to the image endpoint

## 0.8.1

### Patch Changes

- [#132551](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/132551)
  [`19eb1d802c7f9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/19eb1d802c7f9) -
  Fixed the dual fetching of image when medaiBlobUrlAttributes change

## 0.8.0

### Minor Changes

- [#130787](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/130787)
  [`64a680780dc57`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/64a680780dc57) -
  Add performance observer metrics for Media Card to assist investigation into hot-110955

### Patch Changes

- [#131947](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/131947)
  [`871136a343690`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/871136a343690) -
  Fixed issue with images being refetched if the items responded before upfront preview resolved
- Updated dependencies

## 0.7.0

### Minor Changes

- [#130406](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/130406)
  [`2132e67c92d0f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2132e67c92d0f) -
  Updates media-file-preview to support React 18

## 0.6.0

### Minor Changes

- [#118216](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/118216)
  [`b2f8064faf92d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b2f8064faf92d) -
  Added new export for verifying MediaFilePreviewError type

## 0.5.2

### Patch Changes

- Updated dependencies

## 0.5.1

### Patch Changes

- [#83116](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/83116)
  [`8d4e99057fe0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8d4e99057fe0) -
  Upgrade Typescript from `4.9.5` to `5.4.2`

## 0.5.0

### Minor Changes

- [#73279](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/73279)
  [`cdad00f21119`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/cdad00f21119) -
  Create useMediaImage hook

## 0.4.2

### Patch Changes

- [#71793](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/71793)
  [`26115be71855`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/26115be71855) -
  Added support for Error File State

## 0.4.1

### Patch Changes

- [#71409](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/71409)
  [`5c76dfba92dd`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5c76dfba92dd) -
  Pass trace context to global scope error

## 0.4.0

### Minor Changes

- [#70446](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/70446)
  [`48eae199c6fa`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/48eae199c6fa) -
  Breaking: return ref object ssrReliabilityRef is replaced by object ssrReliability

### Patch Changes

- [#70446](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/70446)
  [`0ff07ca94009`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0ff07ca94009) -
  Better support for onImageError callback

## 0.3.1

### Patch Changes

- [#70361](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/70361)
  [`6bcee8c57dac`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6bcee8c57dac) -
  Support for files failed to process

## 0.3.0

### Minor Changes

- [#70034](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/70034)
  [`0cf829b2ca1f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0cf829b2ca1f) -
  Breaking: renamed return value from getScriptProps to getSsrScriptProps

## 0.2.1

### Patch Changes

- [#69372](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/69372)
  [`d719e8e81e2c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d719e8e81e2c) -
  Fixed status for processed files with no preview

## 0.2.0

### Minor Changes

- [#65817](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/65817)
  [`de45ff7a33a9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/de45ff7a33a9) -
  Breaking: removed previewDidRender property

## 0.1.0

### Minor Changes

- [#65749](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/65749)
  [`cf9674e67f0c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/cf9674e67f0c) -
  Breaking: updated prop types
