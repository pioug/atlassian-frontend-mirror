# @atlaskit/platform-feature-experiments

## 0.4.0

### Minor Changes

- [`bf56cbdb384c1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bf56cbdb384c1) -
  Add `setExperimentValueResolver` so products can route `expVal`, `UNSAFE_expValNoExposure` and
  `isExperimentEnabled` through their own experiment reader. A resolver can return `undefined` to
  fall back to the built-in Statsig read.

### Patch Changes

- [`b148780908923`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b148780908923) -
  Remove unused lint disable directives.

## 0.3.2

### Patch Changes

- Updated dependencies

## 0.3.1

### Patch Changes

- Updated dependencies

## 0.3.0

### Minor Changes

- [`c79844d89ab4d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c79844d89ab4d) -
  Introduce new dev tooling for testing

## 0.2.0

### Minor Changes

- [`951bf18c4ba66`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/951bf18c4ba66) -
  Introduce `@atlaskit/platform-feature-experiments` — a new experiment API for platform packages
  with `expVal` / `expIsEnabled` / `expValEquals` APIs. This replaces `@atlaskit/tmp-editor-statsig`
  and direct `FeatureGates.getExperimentValue` calls.

### Patch Changes

- Updated dependencies
