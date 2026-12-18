# @atlaskit/atlassian-context

## 2.2.0

### Minor Changes

- [`433872c2d02ad`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/433872c2d02ad) -
  Add getTenantCloudProvider to read the Edge tenant cloud-provider cookie. Add isGcpForRouting to
  combine the server-rendering GCP flag with the browser cookie reader.

## 2.1.0

### Minor Changes

- [`2b9ae2a029542`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2b9ae2a029542) -
  Add `isAtlassianOrigin` (`./is-atlassian-origin`) and `isAtlassianHostname`
  (`./is-atlassian-hostname`) to check whether Atlassian serves its own products from an HTTPS
  origin or hostname.

## 2.0.0

### Major Changes

- [`0c7c7be927bde`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0c7c7be927bde) -
  Remove deprecated Volt re-export shims from public package entry points. Consumers should import
  from the replacement subpaths or implementation entry points instead.

## 1.2.0

### Minor Changes

- [`50b7110d4923c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/50b7110d4923c) -
  Add discovery deep links, expose the Admin Hub connector URL helper for TWC onboarding, and allow
  Atlassian context URLs to resolve against an explicitly provided environment.

## 1.1.1

### Patch Changes

- [`b1cf9e336f0f0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b1cf9e336f0f0) -
  Migrate consumers of @atlaskit/atlassian-context from barrel imports to direct subpath imports,
  and remove the deprecated `./domain-lookup`, `./generalized-domain-lookup`, and `./perimeter`
  entry-point exports (all symbols remain available via their per-export subpaths).

  Also extends the `no-restricted-fedramp-imports` ESLint rule to cover the new
  `@atlaskit/atlassian-context/is-fedramp` and `@atlaskit/atlassian-context/is-isolated-cloud`
  subpaths, so the FedRamp/IsolatedCloud deprecation guardrail keeps firing after the migration.

## 1.1.0

### Minor Changes

- [`65323ff2440b3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/65323ff2440b3) -
  Flatten single-re-export entry-points and add per-export subpaths for multi-export ones.
  - Single-re-export entry-points (`cloud-provider`, `is-fedramp`,
    `resolve-provided-url-by-boundary`, `types`) are removed; their existing subpath exports now
    point directly at the source module (no consumer changes required).
  - Multi-export entry-points (`domain-lookup`, `generalized-domain-lookup`, `perimeter`) gain new
    per-export subpaths (kebab-cased), e.g. `@atlaskit/atlassian-context/is-fedramp-moderate`,
    `@atlaskit/atlassian-context/get-atl-context-domain`. The original multi-export subpaths remain
    but their re-exports are now marked `@deprecated`; migrate to the per-export subpaths.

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

## 0.11.0

### Minor Changes

- [`6470a26220eb0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6470a26220eb0) -
  Add resolveProvidedUrlByBoundary(urls) utility

## 0.10.0

### Minor Changes

- [`f07546acf4fbb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f07546acf4fbb) -
  Add isGoogleCloudPlatform function to detect GCP cloud environment via
  Bifrost-Atl-Ctx-Cloud-Service-Provider cookie, with SSR support via globalThis.ssrContext.isInGCP

## 0.9.0

### Minor Changes

- [`ebab8f80bfc40`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ebab8f80bfc40) -
  Autofix: add explicit package exports (barrel removal)

## 0.8.0

### Minor Changes

- [`6cedbecacab30`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6cedbecacab30) -
  TREX-1028 Part 3a: Fix cross-package barrel imports in product-search-dialog and search-page. Add
  displayNames to search-dialog components. Add defensive optional chaining in atlassian-context SSR
  functions.

## 0.7.0

### Minor Changes

- [`052b82d447d68`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/052b82d447d68) -
  TREX-1028: Replace barrel imports with direct subpath imports in search-page (debarel) + fix SSR
  crash and atlassian-context optional chaining

## 0.6.1

### Patch Changes

- [`18a6ca6a0c98c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/18a6ca6a0c98c) -
  Widen React peer dependency from ^18.2.0 to ^18.2.0 || ^19.0.0 to support React 19

## 0.6.0

### Minor Changes

- [`47ed1d1af01bf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/47ed1d1af01bf) -
  Make getUrlForDomainInContext() and isolatedCloudDomain() ssr compatible

## 0.5.0

### Minor Changes

- [`e7d738f5d0004`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e7d738f5d0004) -
  Update isFedrampModerate and isIsolatedCloud functions to work with SSR

## 0.4.0

### Minor Changes

- [#192348](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/192348)
  [`7d7f464d11b3e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7d7f464d11b3e) -
  Adds new function that returns the id of the current IC if applicable

## 0.3.2

### Patch Changes

- [#190969](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/190969)
  [`078bcb2c4c623`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/078bcb2c4c623) -
  Updates docs to indicate temporary incompatibility with SSR

## 0.3.1

### Patch Changes

- [#179854](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/179854)
  [`3f28c3b3a8d2d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3f28c3b3a8d2d) -
  Short-circuit in parseAtlCtxCookies on SSR to prevent log spam

## 0.3.0

### Minor Changes

- [#176643](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/176643)
  [`e72cff125ffff`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e72cff125ffff) -
  Add support for isolation cloud and fedramp-moderate awareness and url resolution.

## 0.2.0

### Minor Changes

- [#117363](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/117363)
  [`10a0f7f6c2027`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/10a0f7f6c2027) -
  This package's `peerDependencies` have been adjusted for `react` and/or `react-dom` to reflect the
  status of only supporting React 18 going forward. No explicit breaking change to React support has
  been made in this release, but this is to signify going forward, breaking changes for React 16 or
  React 17 may come via non-major semver releases.

  Please refer this community post for more details:
  https://community.developer.atlassian.com/t/rfc-78-dropping-support-for-react-16-and-rendering-in-a-react-18-concurrent-root-in-jira-and-confluence/87026

## 0.1.0

### Minor Changes

- [#109060](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/109060)
  [`4660ec858a305`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4660ec858a305) -
  Update `React` from v16 to v18

## 0.0.2

### Patch Changes

- [#145252](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/145252)
  [`552019a32c458`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/552019a32c458) -
  Upgrade to react 18
