# @atlaskit/smart-common

## 3.6.0

### Minor Changes

- [`6da9dd7ed92bd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6da9dd7ed92bd) -
  Gate the `people` entry in `AGENT_RECOMMENDATION_PRODUCT_KEYS` behind
  `fg('people-key-for-agent-search')`. When the gate is off (default),
  `AGENT_RECOMMENDATION_PRODUCT_KEYS` resolves to `['jira', 'confluence']`; when on, the new
  `AGENT_RECOMMENDATION_PRODUCT_KEYS_INCLUDE_PEOPLE` list is used
  (`['jira', 'confluence', 'people']`).

### Patch Changes

- Updated dependencies

## 3.5.0

### Minor Changes

- [`6e178b346ae4a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6e178b346ae4a) -
  Export a shared `AGENT_RECOMMENDATION_PRODUCT_KEYS` constant and use it in both recommendation
  clients so People product requests consistently support agents behind
  `platform_user_picker_agent_recommendations`.

## 3.4.0

### Minor Changes

- [`157979f554568`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/157979f554568) -
  Add agent recommendation support to shared user pickers behind
  platform_user_picker_agent_recommendations. Share agent request fields across both URS clients and
  allow React 19 consumers of smart-common.

## 3.3.0

### Minor Changes

- [`47c9cfcad568f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/47c9cfcad568f) -
  Add React 19 support while retaining React 18 compatibility.

## 3.2.0

### Minor Changes

- [`c6525df2a3222`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c6525df2a3222) -
  Expose the full recommendations response while preserving the existing array API.

## 3.1.0

### Minor Changes

- [`bd2c5b0112185`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bd2c5b0112185) -
  Remove stale API report artifacts from published Platform packages.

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

## 2.1.0

### Minor Changes

- [`ebab8f80bfc40`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ebab8f80bfc40) -
  Autofix: add explicit package exports (barrel removal)

## 2.0.1

### Patch Changes

- [`cd870c596ec95`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cd870c596ec95) -
  Add UserSearchJiraAttributes interface for Jira guest entitlement support

## 2.0.0

### Major Changes

- [#149899](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/149899)
  [`14874d8eaec78`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/14874d8eaec78) -
  [ux] Added featured user tags renderer in invite-people based on the optional
  experimental_featuredUsers prop under the experiment feature gate:
  `recommend_teammates_in_project_invite`. Updated API of smart-common to take optional email prop
  for UserSearchItem since we want to support finding users by email and id.

## 1.0.0

### Major Changes

- [#109060](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/109060)
  [`4660ec858a305`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4660ec858a305) -
  Update `React` from v16 to v18

## 0.4.0

### Minor Changes

- [#121686](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/121686)
  [`806f67cf6655e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/806f67cf6655e) -
  [ux] passing an optional productAttributes

## 0.3.0

### Minor Changes

- [#119323](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/119323)
  [`d34c298290737`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d34c298290737) -
  Add a new team search field. Customers can control which team field to search when calling URS.

## 0.2.6

### Patch Changes

- [#95740](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/95740)
  [`a15da04ef56a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a15da04ef56a) -
  license update

## 0.2.5

### Patch Changes

- [#83116](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/83116)
  [`8d4e99057fe0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8d4e99057fe0) -
  Upgrade Typescript from `4.9.5` to `5.4.2`

## 0.2.4

### Patch Changes

- [#38162](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38162)
  [`fd6bb9c9184`](https://bitbucket.org/atlassian/atlassian-frontend/commits/fd6bb9c9184) - Delete
  version.json

## 0.2.3

### Patch Changes

- [#34443](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34443)
  [`61cb5313358`](https://bitbucket.org/atlassian/atlassian-frontend/commits/61cb5313358) - Removing
  unused dependencies and dev dependencies

## 0.2.2

### Patch Changes

- [#33793](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33793)
  [`9d00501a414`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9d00501a414) - Ensure
  legacy types are published for TS 4.5-4.8

## 0.2.1

### Patch Changes

- [#33649](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33649)
  [`41fae2c6f68`](https://bitbucket.org/atlassian/atlassian-frontend/commits/41fae2c6f68) - Upgrade
  Typescript from `4.5.5` to `4.9.5`

## 0.2.0

### Minor Changes

- [#33258](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33258)
  [`56507598609`](https://bitbucket.org/atlassian/atlassian-frontend/commits/56507598609) - Skip
  minor dependency bump

## 0.1.4

### Patch Changes

- [#24874](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24874)
  [`8cc2f888c83`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8cc2f888c83) - Upgrade
  Typescript from `4.3.5` to `4.5.5`

## 0.1.3

### Patch Changes

- [#24492](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24492)
  [`8d4228767b0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8d4228767b0) - Upgrade
  Typescript from `4.2.4` to `4.3.5`.

## 0.1.2

### Patch Changes

- [#20650](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20650)
  [`cb2392f6d33`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cb2392f6d33) - Upgrade
  to TypeScript 4.2.4

## 0.1.1

### Patch Changes

- [#19614](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/19614)
  [`94e13732b7b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/94e13732b7b) - fix
  graphql url

## 0.1.0

### Minor Changes

- [#18804](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/18804)
  [`0998f6fb413`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0998f6fb413) - Add
  signal prop for aborting fetch

## 0.0.3

### Patch Changes

- [#18358](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/18358)
  [`7805ed6d7d5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7805ed6d7d5) -
  Exporting config from smart-common

## 0.0.2

### Patch Changes

- [#18056](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/18056)
  [`69325c9dd40`](https://bitbucket.org/atlassian/atlassian-frontend/commits/69325c9dd40) - Initial
  changeset for smart-hooks (hooks library for smart capabilities) and smart-common (shared code
  between smart packages)
