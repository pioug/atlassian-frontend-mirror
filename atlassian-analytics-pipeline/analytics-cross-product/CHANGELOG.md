# @atlaskit/analytics-cross-product

## 2.5.2

### Patch Changes

- Updated dependencies

## 2.5.1

### Patch Changes

- [`5f2828147b982`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5f2828147b982) -
  Enable noUncheckedIndexedAccess for the first category 8 recovery group.

## 2.5.0

### Minor Changes

- [`bb1e7a9ad48ed`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bb1e7a9ad48ed) -
  Add reusable cross-product navigation observation and automatic XPIS tagging primitives.

## 2.4.1

### Patch Changes

- [`818aaf2aae786`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/818aaf2aae786) -
  Recognize controlled Help Center routes in the XPC destination taxonomy.

## 2.4.0

### Minor Changes

- [`cd11bbb0b70d2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cd11bbb0b70d2) -
  Update Atlassian Analytics Pipeline packages to support React 19. Removed React peer dependency in
  analytics-web-client and bumped analytics-cross-product-* packages to support React ^19.0.0 peer
  dependency.

## 2.3.1

### Patch Changes

- [`0626a46b4148a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0626a46b4148a) -
  Recognize Jira staging routes in XPC observation under studio_xpc_stream3_observation

## 2.3.0

### Minor Changes

- [`9cd2b3c9a8041`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9cd2b3c9a8041) -
  Add a product-neutral, feature-gated Stream 3 runtime for privacy-safe cross-product departure and
  arrival observation, and connect Studio's product root and authoritative Rovo navigation sinks.

## 2.2.0

### Minor Changes

- [`917a733b30a8e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/917a733b30a8e) -
  `useCrossProductUrlWrapper` is now guarded by the `atlaskit-analytics-cross-product-kill-switch`
  dynamic config. The config defaults to enabled, so behaviour is unchanged unless the kill switch
  is flipped off.

## 2.1.1

### Patch Changes

- [`efd4ea182e3f3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/efd4ea182e3f3) -
  Remove atlaskit-analytics-cross-product feature gate

## 2.1.0

### Minor Changes

- [`6b9f343eca6ce`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6b9f343eca6ce) -
  Clean up rolled-out cross_product_wrapper_react_safe feature gate; useCrossProductUrlWrapper now
  always uses the React-safe implementation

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

## 1.2.0

### Minor Changes

- [`5887ba08efb41`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5887ba08efb41) -
  Add cross_product_wrapper_react_safe feature gate to route useCrossProductUrlWrapper to a
  React-safe implementation that eagerly initialises the interaction session client ref and uses a
  single stable useCallback. Old behaviour is preserved as useCrossProductUrlWrapper_DEPRECATED.

## 1.1.0

### Minor Changes

- [`3f23aba4db7f2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3f23aba4db7f2) -
  Autofix: add explicit package exports (barrel removal)

## 1.0.1

### Patch Changes

- [`b4f0528444f65`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b4f0528444f65) -
  Cleanup console error logs
