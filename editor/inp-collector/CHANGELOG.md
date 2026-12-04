# @atlaskit/inp-collector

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
