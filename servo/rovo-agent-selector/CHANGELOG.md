# @atlaskit/rovo-agent-selector

## 3.3.6

### Patch Changes

- Updated dependencies

## 3.3.5

### Patch Changes

- [`0e9f6dd4fba6c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0e9f6dd4fba6c) -
  Use the native declaration paths shipped in the pinned Relay packages instead of Yarn
  compatibility shims; runtime behavior is unchanged.
- Updated dependencies

## 3.3.4

### Patch Changes

- Updated dependencies

## 3.3.3

### Patch Changes

- [`49a934281ffd0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/49a934281ffd0) -
  Update the package description to describe the agent selector.
- Updated dependencies

## 3.3.2

### Patch Changes

- [`6fb486c607414`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6fb486c607414) -
  Remove the migrate-agent-avatar-component-to-ads gate and use Identity-backed ADS avatars
  permanently, retaining existing null-identity and default-Rovo fallbacks.
- Updated dependencies

## 3.3.1

### Patch Changes

- Updated dependencies

## 3.3.0

### Minor Changes

- [`a146ad8faed02`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a146ad8faed02) -
  Share the selector agent fields with create and publish mutations behind
  `hubs_management_rovo_agent_creation_fix`. Export its Relay provider for consuming products and
  preserve the previous selector data path when the gate is disabled.

## 3.2.1

### Patch Changes

- Updated dependencies

## 3.2.0

### Minor Changes

- [`dcc61c8b1cd10`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dcc61c8b1cd10) -
  [ux] Render agent option avatars with the ADS hexagon `Avatar` and the agent's Identity picture
  instead of the deprecated `AgentAvatar`, behind the `migrate-agent-avatar-component-to-ads`
  feature gate.

### Patch Changes

- Updated dependencies

## 3.1.1

### Patch Changes

- Updated dependencies

## 3.1.0

### Minor Changes

- [`2b54f728c22c4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2b54f728c22c4) -
  [ux] Adds isDisabled prop to RovoAgentSelector (jsm_help_center_use_rovo_chat_default_agent gate)

## 3.0.5

### Patch Changes

- Updated dependencies

## 3.0.4

### Patch Changes

- Updated dependencies

## 3.0.3

### Patch Changes

- Updated dependencies

## 3.0.2

### Patch Changes

- Updated dependencies

## 3.0.1

### Patch Changes

- [`1562c8fde9669`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1562c8fde9669) -
  Add @ts-expect-error suppressions for TypeScript errors surfaced after enabling
  typescriptExcludeUndefinedFromNullableUnion in the Relay compiler config.
- Updated dependencies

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

## 2.1.1

### Patch Changes

- Updated dependencies

## 2.1.0

### Minor Changes

- [`ebab8f80bfc40`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ebab8f80bfc40) -
  Autofix: add explicit package exports (barrel removal)

## 2.0.1

### Patch Changes

- [`267b2bb06c564`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/267b2bb06c564) -
  Internal dependency change: switch from pinned Relay v17 aliases to root:\* and upgraded root to
  Relay v20.1.1. No public API changes.
- Updated dependencies

## 2.0.0

### Major Changes

- [`d2e14ba5ae9fc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d2e14ba5ae9fc) -
  Removed `react-intl-next` alias and replaced all usages with `react-intl` directly.

  What changed: The `react-intl-next` npm alias (which resolved to `react-intl@^5`) has been
  removed. All imports now reference `react-intl` directly, and `peerDependencies` have been updated
  to `"^5.25.1 || ^6.0.0 || ^7.0.0"`.

  How consumer should update their code: Ensure `react-intl` is installed at a version satisfying
  `^5.25.1 || ^6.0.0 || ^7.0.0`. If your application was using `react-intl-next` as an npm alias, it
  can be safely removed. Replace any remaining `react-intl-next` imports with `react-intl`.

## 1.4.2

### Patch Changes

- Updated dependencies

## 1.4.1

### Patch Changes

- Updated dependencies

## 1.4.0

### Minor Changes

- [`ebdb0137330d9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ebdb0137330d9) -
  Support REMOTE_A2A agent exposing isForgeAgentByCreatorType to public repo and deprecating
  isForgeAgent from private repo

### Patch Changes

- Updated dependencies

## 1.3.0

### Minor Changes

- [`b601d3eda7f8b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b601d3eda7f8b) -
  Fix the rest of the crossPackageBarrelFileReferences for above platform packages. Part of
  de-barreling effort TREX-67

## 1.2.1

### Patch Changes

- Updated dependencies

## 1.2.0

### Minor Changes

- [`22b91941f29b0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/22b91941f29b0) -
  Remove the permission check and entitlement check from the package

## 1.1.2

### Patch Changes

- Updated dependencies

## 1.1.1

### Patch Changes

- Updated dependencies

## 1.1.0

### Minor Changes

- [`c196a0a0bad45`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c196a0a0bad45) -
  [ux] add rovo entitlement check
