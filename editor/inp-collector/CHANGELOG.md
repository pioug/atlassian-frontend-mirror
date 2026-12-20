# @atlaskit/inp-collector

## 0.1.4

### Patch Changes

- [`4574ee7e88483`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4574ee7e88483) -
  Enable noUncheckedIndexedAccess in 72 Editor workspaces.

## 0.1.3

### Patch Changes

- [`cba3765323d43`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cba3765323d43) -
  A region can be given a selector with `region(name).addSelector(selector)`, for an element its
  owner cannot hand over.

## 0.1.2

### Patch Changes

- [`b76528a82f6b8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b76528a82f6b8) -
  Let `setSessionKeys` mark session keys as unknown again when it ends the session.

## 0.1.1

### Patch Changes

- [`5a6471aa8a142`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5a6471aa8a142) -
  Keep an interaction whose press started before a session out of that session.

## 0.1.0

### Minor Changes

- [`c223fdf7d24df`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c223fdf7d24df) -
  Move the interactivity collector into `@atlaskit/inp-collector`, so other products can collect
  interaction latencies without the editor plugin. The plugin collects with it behind
  `platform_editor_interactivity_inp_collector`.
