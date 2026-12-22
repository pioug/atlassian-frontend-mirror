# @atlassian/smart-user-picker

## 12.26.0

### Minor Changes

- [`cda07edc794d9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cda07edc794d9) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

## 12.25.0

### Minor Changes

- [`4f54da81ec3ee`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4f54da81ec3ee) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

### Patch Changes

- [`6da9dd7ed92bd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6da9dd7ed92bd) -
  Gate the `people` entry in `AGENT_RECOMMENDATION_PRODUCT_KEYS` behind
  `fg('people-key-for-agent-search')`. When the gate is off (default),
  `AGENT_RECOMMENDATION_PRODUCT_KEYS` resolves to `['jira', 'confluence']`; when on, the new
  `AGENT_RECOMMENDATION_PRODUCT_KEYS_INCLUDE_PEOPLE` list is used
  (`['jira', 'confluence', 'people']`).
- Updated dependencies

## 12.24.1

### Patch Changes

- [`0c73d39e9b2b2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0c73d39e9b2b2) -
  Enable noUncheckedIndexedAccess in 125 Platform workspaces.
- Updated dependencies

## 12.24.0

### Minor Changes

- [`3bb3e1b9980f3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3bb3e1b9980f3) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

## 12.23.1

### Patch Changes

- [`6e178b346ae4a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6e178b346ae4a) -
  Export a shared `AGENT_RECOMMENDATION_PRODUCT_KEYS` constant and use it in both recommendation
  clients so People product requests consistently support agents behind
  `platform_user_picker_agent_recommendations`.
- Updated dependencies

## 12.23.0

### Minor Changes

- [`2e6f662ed3b72`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2e6f662ed3b72) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

## 12.22.0

### Minor Changes

- [`0d5f172e94422`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0d5f172e94422) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

## 12.21.0

### Minor Changes

- [`64276ad5c1900`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/64276ad5c1900) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

## 12.20.0

### Minor Changes

- [`d8caea813f3c5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d8caea813f3c5) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

## 12.19.0

### Minor Changes

- [`2ed346f73d4c5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2ed346f73d4c5) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

## 12.18.0

### Minor Changes

- [`157979f554568`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/157979f554568) -
  Add agent recommendation support to shared user pickers behind
  platform_user_picker_agent_recommendations. Share agent request fields across both URS clients and
  allow React 19 consumers of smart-common.

### Patch Changes

- Updated dependencies

## 12.17.0

### Minor Changes

- [`bbaf4606a0e96`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bbaf4606a0e96) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

## 12.16.0

### Minor Changes

- [`2586e93a16712`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2586e93a16712) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

## 12.15.0

### Minor Changes

- [`4630a4a637622`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4630a4a637622) -
  Preserve selected agent identity during hydration for the
  platform_user_picker_agent_avatar_hexagon experiment

### Patch Changes

- Updated dependencies

## 12.14.0

### Minor Changes

- [`01ffb8c2ec30f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/01ffb8c2ec30f) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

## 12.13.0

### Minor Changes

- [`b246dad7a0032`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b246dad7a0032) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

## 12.12.0

### Minor Changes

- [`397890f8868c1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/397890f8868c1) -
  Add `menuRenderMode`. Use `inline` to render the menu in place, not as a popup.

### Patch Changes

- Updated dependencies

## 12.11.0

### Minor Changes

- [`90cd00b7b6bc2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/90cd00b7b6bc2) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

## 12.10.0

### Minor Changes

- [`c25a07d9c8207`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c25a07d9c8207) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

## 12.9.0

### Minor Changes

- [`4b0ec5ed92261`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4b0ec5ed92261) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

## 12.8.0

### Minor Changes

- [`a43d1f580386a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a43d1f580386a) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

## 12.7.0

### Minor Changes

- [`1a4294033a762`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1a4294033a762) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

## 12.6.0

### Minor Changes

- [`366c86f823ba6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/366c86f823ba6) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

## 12.5.1

### Patch Changes

- [`544997ca17b4a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/544997ca17b4a) -
  Keep current user-picker results when an earlier request fails.

## 12.5.0

### Minor Changes

- [`4b09602a4596a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4b09602a4596a) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

## 12.4.0

### Minor Changes

- [`c7652bdd626c8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c7652bdd626c8) -
  Declare React 19 support alongside React 18 and enable React 19 testing for smart user picker.

## 12.3.1

### Patch Changes

- [`5ea0eed463aca`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5ea0eed463aca) -
  Use hook-based analytics and an explicit error-boundary fallback, preserving UFO failure reporting
  and retries on parent updates.

## 12.3.0

### Minor Changes

- [`725211e3dd6b0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/725211e3dd6b0) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

## 12.2.0

### Minor Changes

- [`a30367ae14f98`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a30367ae14f98) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

## 12.1.0

### Minor Changes

- [`48ee35bbf1e1b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/48ee35bbf1e1b) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

## 12.0.0

### Major Changes

- [`0c7c7be927bde`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0c7c7be927bde) -
  Remove deprecated Volt re-export shims from public package entry points. Consumers should import
  from the replacement subpaths or implementation entry points instead.

### Patch Changes

- Updated dependencies

## 11.9.0

### Minor Changes

- [`69cbbe9ee0f63`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/69cbbe9ee0f63) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

## 11.8.1

### Patch Changes

- [`0cb4543c427b0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0cb4543c427b0) -
  Cleaned up feature gate smart_user_picker_suggest_emails_for_domain

## 11.8.0

### Minor Changes

- [`942e8a15cbdf1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/942e8a15cbdf1) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

## 11.7.1

### Patch Changes

- [`0927c3666c010`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0927c3666c010) -
  Upgrade `uuid` from `3.x` to `11.1.1` to remediate GHSA-w5hq-g745-h8pq / SNYK-JS-UUID-16133035.

  `uuid@11` removed the deep subpath exports (`uuid/v4`, `uuid/v1`, `uuid/v5`) and the default
  export, so all internal call sites were migrated to named imports:

  ```diff
  -import uuid from 'uuid/v4';
  +import { v4 as uuid } from 'uuid';

  -import uuid from 'uuid';
  +import { v4 as uuid } from 'uuid';
  ```

  With the exception of `@atlassian/integrations` (below), this is an internal implementation change
  only - no public API, export, or entrypoint changed. UUID generation behaviour is unchanged
  (`uuid@3`'s default export was already `v4`).

  `@atlassian/integrations` declares `uuid` as a peer dependency, so its declared range moved from
  `^3.1.0` to `^11.1.1`. That is a peer dependency declaration change, hence `minor` rather than
  `patch` for that package.

  The following `platform/packages/ai-mate` packages were also touched, but are all `private: true`
  and so are intentionally not listed in the frontmatter above:
  - `@atlassian/csm-assistance-service` - bumped its explicit `uuid` dependency from `npm:^9.0.0` to
    `npm:^11.1.1` (`9.0.1` is also within the advisory's affected range).
  - `@atlassian/csm-guidance-config` - example helper only, migrated to the named `uuid` import.
  - `@atlassian/csm-ui-components` - example helper only, migrated to the named `uuid` import.

- Updated dependencies

## 11.7.0

### Minor Changes

- [`0a39ae0f69a25`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0a39ae0f69a25) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)
- [`dbff55e58457b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dbff55e58457b) -
  Use `@atlaskit/smart-user-picker/components` for the picker component,
  `@atlaskit/smart-user-picker/recommendation-client` for `getUserRecommendations`, and
  `@atlaskit/smart-user-picker/default-value-hydration-client` for `hydrateDefaultValues`. Use the
  existing `types`, `user-picker`, and `option` entry points for their respective APIs. Root imports
  remain supported for existing consumers.

## 11.6.0

### Minor Changes

- [`bd2c5b0112185`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bd2c5b0112185) -
  Remove stale API report artifacts from published Platform packages.

### Patch Changes

- Updated dependencies

## 11.5.1

### Patch Changes

- [`6d704062ca749`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6d704062ca749) -
  Internal refactor to support tree shaking. No consumer changes.

## 11.5.0

### Minor Changes

- [`30c27895b9040`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/30c27895b9040) -
  Behind the smart-user-picker-fetch-error-fix gate, a failed user lookup no longer clears the
  suggestions or fails the UFO experience when the query has already moved on, so a slow or failing
  request for an earlier keystroke cannot wipe the results of the current one.

## 11.4.0

### Minor Changes

- [`83e8f4f813800`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/83e8f4f813800) -
  Clean up a feature gate. The restrictTo prop is now always applied to user recommendations.

### Patch Changes

- Updated dependencies

## 11.3.3

### Patch Changes

- [`e9153fd2bb41f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e9153fd2bb41f) -
  Migrate user picker feature gate unit tests to the supported mock-gates test utilities.
- Updated dependencies

## 11.3.2

### Patch Changes

- [`4bdae29c77827`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4bdae29c77827) -
  Fix suggestEmailsForDomain being suppressed for partial (non-email) input when enableEmailSearch
  and allowEmailSelectionWhenEmailMatched=false are both set. The WAR-5498 FG cleanup (2026-03-04)
  made the isEmailQuery restriction unconditional, breaking the domain-suggestion creatable option
  (e.g. "asdf@atlassian.com"). Behind the new gate smart_user_picker_suggest_emails_for_domain,
  partial queries now allow the domain suggestion to render, while the email option remains
  suppressed when a full email query matches an existing user, or when the synthesized
  "<query>@<domain>" address already belongs to a returned user.

## 11.3.1

### Patch Changes

- [`f834c7d669731`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f834c7d669731) -
  Removed feature gate TWCG-444 for Unified Share Dialogue experiment. No change in functionality
- Updated dependencies

## 11.3.0

### Minor Changes

- [`4fd26afe1912d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4fd26afe1912d) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

## 11.2.0

### Minor Changes

- [`7f2eb99bad9b3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7f2eb99bad9b3) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

## 11.1.0

### Minor Changes

- [`b9a7b3350402b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b9a7b3350402b) -
  Autofix: add explicit package exports (barrel removal)

### Patch Changes

- Updated dependencies

## 11.0.0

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

## 10.2.0

### Minor Changes

- [`fbb51c73ed426`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fbb51c73ed426) -
  Update i18n NPM package versions for linking-platform,smart-experiences (Group 15)

## 10.1.0

### Minor Changes

- [`80d8df1d8b42a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/80d8df1d8b42a) -
  Autofix: add explicit package exports (barrel removal)

### Patch Changes

- Updated dependencies

## 10.0.5

### Patch Changes

- Updated dependencies

## 10.0.4

### Patch Changes

- [`022735aed6e40`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/022735aed6e40) -
  [PTC-16466]: pass userbaseId to URS

## 10.0.3

### Patch Changes

- [`c8f8aee4be6f5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c8f8aee4be6f5) -
  [PTC-16442]: add userbaseId as an optional prop

## 10.0.2

### Patch Changes

- [`a95470b46e97e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a95470b46e97e) -
  Map `appType` field from the recommendation service response through `users-transformer` so that
  agent principals correctly expose `appType` on the resulting `OptionData` object.

## 10.0.1

### Patch Changes

- [`9b1521c6d0e35`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9b1521c6d0e35) -
  FFCLEANUP-97327: Remove smart-user-picker-attribution-header feature gate (always-on cleanup)

## 10.0.0

### Major Changes

- [`d2e14ba5ae9fc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d2e14ba5ae9fc) -
  Removed `react-intl-next` alias and replaced all usages with `react-intl` directly.

  What changed: The `react-intl-next` npm alias (which resolved to `react-intl@^5`) has been
  removed. All imports now reference `react-intl` directly, and `peerDependencies` have been updated
  to `"^5.25.1 || ^6.0.0 || ^7.0.0"`.

  How consumer should update their code: Ensure `react-intl` is installed at a version satisfying
  `^5.25.1 || ^6.0.0 || ^7.0.0`. If your application was using `react-intl-next` as an npm alias, it
  can be safely removed. Replace any remaining `react-intl-next` imports with `react-intl`.

### Patch Changes

- Updated dependencies

## 9.2.2

### Patch Changes

- [`2c91b4048c838`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2c91b4048c838) -
  Bump i18n packages
- [`ddd049a745d38`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ddd049a745d38) -
  Internal change to how legacy colors are applied. No visual changes.
- Updated dependencies

## 9.2.1

### Patch Changes

- [`7eb1025a50079`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7eb1025a50079) -
  Added Archive Lozenge when a team state is DISBANDED

## 9.2.0

### Minor Changes

- [`bdbcc02f31ffe`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bdbcc02f31ffe) -
  [ux] Block viewers adding followers that don't have access to private projects

## 9.1.0

### Minor Changes

- [`cd870c596ec95`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cd870c596ec95) -
  Add support for Jira guest user lozenges via user_picker_guest_lozenges feature flag

## 9.0.1

### Patch Changes

- [`94aa45d957856`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/94aa45d957856) -
  Add atl-attribution header to network requests for metrics attribution in AGG

## 9.0.0

### Major Changes

- [`fe65ecbc97c01`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fe65ecbc97c01) -
  Filter team results to directory-synced teams only, so only supported teams can be selected and
  unsynced teams do not cause errors.

## 8.9.3

### Patch Changes

- [`fdfc2acd47acd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fdfc2acd47acd) -
  Add @atlassian/a11y-jest-testing to devDependencies.

## 8.9.2

### Patch Changes

- [`7f2e0e328e57e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7f2e0e328e57e) -
  Fixing a bug in the smart user picker that only returned non-verified teams when verifiedTeams was
  set as false when it should be returning all teams

## 8.9.1

### Patch Changes

- [`810af5e8434f0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/810af5e8434f0) -
  Fix isVerifiedTeamsFilter

## 8.9.0

### Minor Changes

- [`1d3de95b5af00`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1d3de95b5af00) -
  Refactor verifiedTeams filter

## 8.8.0

### Minor Changes

- [`386987f274ff5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/386987f274ff5) -
  Add support for `restrictTo` prop to filter recommendations by user IDs and group IDs. This allows
  filtering down results based on specific groups or users in a site.

  **New prop:** `restrictTo?: { userIds?: string[], groupIds?: string[] }`

  This prop is passed directly to the URS recommendations endpoint's `searchQuery.restrictTo` field,
  enabling you to constrain recommendations to a specific set of users and/or groups.

  **Feature gate:** `smart-user-picker-restrict-to-gate` - The prop is only forwarded to the backend
  when this feature gate is enabled.

## 8.7.0

### Minor Changes

- [`ae3f597598ae8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ae3f597598ae8) -
  Added prop to toggle the ability to return only verified teams. Only applies when includeTeams is
  true.

## 8.6.0

### Minor Changes

- [`0d41d4c92fe89`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0d41d4c92fe89) -
  [ux] Added `fetchOptions` prop to SmartUserPicker to support custom option fetching. When
  provided, this function will be called instead of the default recommendation API, allowing
  consumers to override the default fetching behavior with their own implementation.

## 8.5.0

### Minor Changes

- [`bef521afc400f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bef521afc400f) -
  Adds prop to set user picker & smart user picker as open/closed

### Patch Changes

- Updated dependencies

## 8.4.1

### Patch Changes

- [`768acbc14a366`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/768acbc14a366) -
  Update smart-user-picker docs
- Updated dependencies

## 8.4.0

### Minor Changes

- [`f680d15e02105`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f680d15e02105) -
  Move from customQuery to searchEmail argument in URS query

## 8.3.1

### Patch Changes

- [`56ac0cf74b37d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/56ac0cf74b37d) -
  Migrated teams assets to new service

## 8.3.0

### Minor Changes

- [`be2f98085fa9f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/be2f98085fa9f) -
  [ux] Introduce additional email props to smart user picker (displayEmailInByline,
  enableEmailSearch, allowEmailSelectionWhenEmailMatched) and one type adjustment to user picker

### Patch Changes

- Updated dependencies

## 8.2.1

### Patch Changes

- [`411addc8f1770`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/411addc8f1770) -
  Migrate elements, search, smart-experiences, web-platform, forge, jql and bitbucket pkgs to use
  i18n NPM pkgs from Traduki
- Updated dependencies

## 8.2.0

### Minor Changes

- [`272ab9229ad98`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/272ab9229ad98) -
  add additional userResolvers prop to support adding additional contacts to existing user
  recommendations

### Patch Changes

- Updated dependencies

## 8.1.0

### Minor Changes

- [`101f35dfba2ae`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/101f35dfba2ae) -
  add an optional second param to transformOptions to make the query string available to
  transformOptions callbacks, similar to filterOptions

## 8.0.1

### Patch Changes

- [#139492](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/139492)
  [`27030518ad18e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/27030518ad18e) -
  The SmartUserPicker currently calls the teams v3 api which has been deprecated since December,
  resulting in 404 api calls. This change has updated the api from v3 to v4 so that api calls can be
  made and data successfull retrieved.

## 8.0.0

### Major Changes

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

## 7.0.1

### Patch Changes

- [#115319](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/115319)
  [`d3a55e50e9513`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d3a55e50e9513) -
  QS-5272 migrate atlassian smart user picker to r18 concurrent
- [#115319](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/115319)
  [`b0c914f8d10d7`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b0c914f8d10d7) -
  QS-5272 runReact18 true

## 7.0.0

### Major Changes

- [#109060](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/109060)
  [`4660ec858a305`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4660ec858a305) -
  Update `React` from v16 to v18

### Patch Changes

- Updated dependencies

## 6.11.2

### Patch Changes

- [#166035](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/166035)
  [`2c941c7061475`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2c941c7061475) -
  Update documenation to point to the Search Experiences team

## 6.11.1

### Patch Changes

- [#156181](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/156181)
  [`48acf4f55ef4a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/48acf4f55ef4a) -
  Export isGroup & use it in share analytics

## 6.11.0

### Minor Changes

- [#153007](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/153007)
  [`1c28c3db19101`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1c28c3db19101) -
  Show verified icon for teams in user picker

### Patch Changes

- Updated dependencies

## 6.10.3

### Patch Changes

- [#143559](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/143559)
  [`56dfbfe361f96`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/56dfbfe361f96) -
  Upgrade react-select from 5.4 to 5.8 and replace it with internal atlaskit/react-select

## 6.10.2

### Patch Changes

- Updated dependencies

## 6.10.1

### Patch Changes

- Updated dependencies

## 6.10.0

### Minor Changes

- [#121686](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/121686)
  [`806f67cf6655e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/806f67cf6655e) -
  [ux] passing an optional productAttributes

## 6.9.4

### Patch Changes

- [#120040](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/120040)
  [`b05a6549cb562`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b05a6549cb562) -
  Showcase proper a11y usage in the main example of Smart User Picker, improve documentation

## 6.9.3

### Patch Changes

- [#92007](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/92007)
  [`85525725cb0d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/85525725cb0d) -
  Migrated to the new button component

## 6.9.2

### Patch Changes

- [#83116](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/83116)
  [`8d4e99057fe0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8d4e99057fe0) -
  Upgrade Typescript from `4.9.5` to `5.4.2`

## 6.9.1

### Patch Changes

- [#80085](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/80085)
  [`7febfed958dd`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7febfed958dd) -
  Update usage of `React.FC` to explicity include `children`

## 6.9.0

### Minor Changes

- [#76695](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/76695)
  [`815a632ae2c2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/815a632ae2c2) -
  export isExternalUser

## 6.8.0

### Minor Changes

- [#73914](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/73914)
  [`7acf8bb50dea`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7acf8bb50dea) -
  Added support for external users being returned by the user-recommendations service. Non-licensed
  users will have a `type` of `external_user` and have `isExternal` set to `true`. A new prop
  `overrideByline` was also added to allow for the byline to be customised as SmartUserPicker does
  not currently set any bylines on options.

### Patch Changes

- Updated dependencies

## 6.7.0

### Minor Changes

- [#70375](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/70375)
  [`14ab45c8b78b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/14ab45c8b78b) -
  Adding tooltip to option shown on hover

### Patch Changes

- Updated dependencies

## 6.6.0

### Minor Changes

- [#68110](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/68110)
  [`8f8a81b663ca`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8f8a81b663ca) -
  [ux] Introduced includeNonLicensedUsers prop to request including non licensed users from the
  recommendation API.

## 6.5.0

### Minor Changes

- [#68878](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/68878)
  [`6c49996cd842`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6c49996cd842) -
  update user recommendations api to return user's title

### Patch Changes

- Updated dependencies

## 6.4.3

### Patch Changes

- [#67296](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/67296)
  [`8b0a2a9e0969`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8b0a2a9e0969) -
  This package has been added to the Jira push model.

## 6.4.2

### Patch Changes

- [#60464](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/60464)
  [`a30f9a5f3e0d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a30f9a5f3e0d) -
  Removing unused dependencies

## 6.4.1

### Patch Changes

- [#60029](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/60029)
  [`b9826ea49c47`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b9826ea49c47) -
  Update dependencies that were impacted by HOT-106483 to latest.

## 6.4.0

### Minor Changes

- [#59712](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/59712)
  [`229363c1c1b3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/229363c1c1b3) -
  Add required attribute to the user-picker components and add its consumption in the share
  component.

### Patch Changes

- Updated dependencies

## 6.3.0

### Minor Changes

- [#39115](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39115)
  [`38c3ed63070`](https://bitbucket.org/atlassian/atlassian-frontend/commits/38c3ed63070) - Export
  sub-components of Option

### Patch Changes

- Updated dependencies

## 6.2.0

### Minor Changes

- [#38945](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38945)
  [`406273e2aa8`](https://bitbucket.org/atlassian/atlassian-frontend/commits/406273e2aa8) - Export
  Option component from /option entrypoint

### Patch Changes

- Updated dependencies

## 6.1.6

### Patch Changes

- [#38162](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38162)
  [`fd6bb9c9184`](https://bitbucket.org/atlassian/atlassian-frontend/commits/fd6bb9c9184) - Delete
  version.json
- Updated dependencies

## 6.1.5

### Patch Changes

- [#37925](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37925)
  [`f01deb5e6ab`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f01deb5e6ab) - Use
  injected env vars instead of version.json

## 6.1.4

### Patch Changes

- [#37101](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37101)
  [`78f0d4b929c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/78f0d4b929c) - [ux]
  Color of guest lozenges in the smartUserPicker changed from purple ('new') to grey ('default')

## 6.1.3

### Patch Changes

- [#34443](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34443)
  [`61cb5313358`](https://bitbucket.org/atlassian/atlassian-frontend/commits/61cb5313358) - Removing
  unused dependencies and dev dependencies

## 6.1.2

### Patch Changes

- [#33793](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33793)
  [`9d00501a414`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9d00501a414) - Ensure
  legacy types are published for TS 4.5-4.8

## 6.1.1

### Patch Changes

- [#33649](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33649)
  [`41fae2c6f68`](https://bitbucket.org/atlassian/atlassian-frontend/commits/41fae2c6f68) - Upgrade
  Typescript from `4.5.5` to `4.9.5`

## 6.1.0

### Minor Changes

- [#33258](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33258)
  [`56507598609`](https://bitbucket.org/atlassian/atlassian-frontend/commits/56507598609) - Skip
  minor dependency bump

### Patch Changes

- Updated dependencies

## 6.0.7

### Patch Changes

- [#31718](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/31718)
  [`365dc58e26b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/365dc58e26b) - UFO
  failures for options shown will now only be recorded when the status code is a 5xx

## 6.0.6

### Patch Changes

- Updated dependencies

## 6.0.5

### Patch Changes

- [#29737](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/29737)
  [`6a4f3d27fee`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6a4f3d27fee) - Add
  contextType to UFO events for options rendered

## 6.0.4

### Patch Changes

- Updated dependencies

## 6.0.3

### Patch Changes

- [#24874](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24874)
  [`8cc2f888c83`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8cc2f888c83) - Upgrade
  Typescript from `4.3.5` to `4.5.5`

## 6.0.2

### Patch Changes

- [#24705](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24705)
  [`44dcc64d558`](https://bitbucket.org/atlassian/atlassian-frontend/commits/44dcc64d558) - Updated
  dependencies

## 6.0.1

### Patch Changes

- [#24492](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24492)
  [`8d4228767b0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8d4228767b0) - Upgrade
  Typescript from `4.2.4` to `4.3.5`.

## 6.0.0

### Major Changes

- [#23381](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/23381)
  [`be2c0ae7ba4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/be2c0ae7ba4) - The
  `setSmartUserPickerEnv` export has been removed. This should be a no-op upgrade as it was only
  used internally for test/example files in other packages.

## 5.1.3

### Patch Changes

- [#23257](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/23257)
  [`977329d177c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/977329d177c) - Import
  version json and use attributes rather than importing directly

## 5.1.2

### Patch Changes

- [#23075](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/23075)
  [`7536b86964b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7536b86964b) - Update
  context key for URS from orgId to organizationId

## 5.1.1

### Patch Changes

- [#22015](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/22015)
  [`ff97c74b6f0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ff97c74b6f0) - Add
  TeamMember as export from user-picker

## 5.1.0

### Minor Changes

- [#21796](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/21796)
  [`cc40ab95bd4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cc40ab95bd4) - Adds a
  list of team members under OptionData for Teams

### Patch Changes

- Updated dependencies

## 5.0.5

### Patch Changes

- [#20650](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20650)
  [`cb2392f6d33`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cb2392f6d33) - Upgrade
  to TypeScript 4.2.4

## 5.0.4

### Patch Changes

- [#20467](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20467)
  [`f805f47c19a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f805f47c19a) - Smart
  User Picker now catches errors emitted from the optional `onError` fallback data source, and also
  now only sends a UFO failure event if the primary data source (URS) fails AND the `onError` prop
  either fails or is not provided.

## 5.0.3

### Patch Changes

- Updated dependencies

## 5.0.2

### Patch Changes

- [#18817](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/18817)
  [`6fc78303271`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6fc78303271) - UFO
  measurement of how long it takes the list of users to be shown

## 5.0.1

### Patch Changes

- [#19129](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/19129)
  [`0850fe46fc8`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0850fe46fc8) - Track
  mount errors in Smart User Picker

## 5.0.0

### Major Changes

- [#19144](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/19144)
  [`67ca990e9cf`](https://bitbucket.org/atlassian/atlassian-frontend/commits/67ca990e9cf) - Changing
  the URL for default value hydration from /graphql to /api/gateway/graphql

## 4.0.1

### Patch Changes

- [#19078](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/19078)
  [`73bf59c717d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/73bf59c717d) - update
  dependency on @atlaskit/user-picker to ensure defaultValue fix is applied

## 4.0.0

### Major Changes

- [#18930](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/18930)
  [`5df1ae17438`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5df1ae17438) -
  @atlassian/smart-user-picker will now be made public and renamed @atlaskit/smart-user-picker to
  provide a 1-1 replacement for @atlaskit/user-picker/smart-user-picker (UR-3417).

## 3.1.0

### Minor Changes

- [#18908](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/18908)
  [`d2a8de20d08`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d2a8de20d08) - Add
  support in SmartUserPicker for org id for team search

### Patch Changes

- Updated dependencies

## 3.0.5

### Patch Changes

- [#18561](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/18561)
  [`e4109a66653`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e4109a66653) - Smart
  user picker initial render performance is now measured using @atlassian/ufo

## 3.0.4

### Patch Changes

- [#18303](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/18303)
  [`7f48efc8487`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7f48efc8487) - Use
  baseUrl prop in default user value hydration query

## 3.0.3

### Patch Changes

- [#18056](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/18056)
  [`405d07e48fa`](https://bitbucket.org/atlassian/atlassian-frontend/commits/405d07e48fa) - updating
  props doc

## 3.0.2

### Patch Changes

- [#17940](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/17940)
  [`9fd6117d5e4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9fd6117d5e4) - Fix
  behavior of base URL so that API calls use baseUrl as base url

## 3.0.1

### Patch Changes

- [#17475](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/17475)
  [`c55c736ecea`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c55c736ecea) - Patch
  VULN AFP-3486 AFP-3487 AFP-3488 AFP-3489

## 3.0.0

### Major Changes

- [#14810](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/14810)
  [`47f58da5946`](https://bitbucket.org/atlassian/atlassian-frontend/commits/47f58da5946) -
  ED-13322, ED-13324, ED-13326, ED-13323, ED-13204: Upgrade and support react-intl@^5.18.1 including
  breaking API changes, types and tests in atlassian-frontend packages

  What changed: Upgraded our react-intl support from ^2.6.0 to ^5.18.1. This means editor packages
  now rely on consumers installing ^5.18.1, otherwise editor usage of react-intl will mismatch with
  actual installed react-intl APIs. Why change was made: As part of a coordinated upgrade effort
  across AF packages, as react-intl v2 is quite dated. How consumer should update their code: Ensure
  react-intl ^5.18.1 is installed in consuming applications.

  Upgrade guide: To consume atlassian-frontend packages that use react-intl5 setup a second provider
  for the new version, using an npm alias

  ```js
  "react-intl": "^2.6.0",
  "react-intl-next": "npm:react-intl@^5.18.1",
  ```

  ```js
  import { IntlProvider } from 'react-intl';
  import { IntlProvider as IntlNextProvider } from 'react-intl-next';

  return (
  	<IntlProvider
  		key={locale}
  		data-test-language={locale}
  		locale={locale}
  		defaultLocale={DEFAULT_LOCALE}
  		messages={messages}
  	>
  		<IntlNextProvider
  			key={locale}
  			data-test-language={locale}
  			locale={locale}
  			defaultLocale={DEFAULT_LOCALE}
  			messages={messages}
  		>
  			{children}
  		</IntlNextProvider>
  	</IntlProvider>
  );
  ```

### Patch Changes

- Updated dependencies

## 2.1.4

### Patch Changes

- [#15694](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/15694)
  [`b85e7ce12cd`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b85e7ce12cd) - Internal
  upgrade of memoize-one to 6.0.0

## 2.1.3

### Patch Changes

- [#15454](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/15454)
  [`a92e3bdb515`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a92e3bdb515) - Relaxed
  product enum typing to take in any string

## 2.1.2

### Patch Changes

- [#15171](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/15171)
  [`93c8a8f0bd5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/93c8a8f0bd5) - Expose
  types from @atlaskit/user-picker from smart-user-picker

## 2.1.1

### Patch Changes

- [#14494](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/14494)
  [`4ac918aad80`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4ac918aad80) - Added
  helper documentation for easier onboarding onto Atlaskit Editor

## 2.1.0

### Minor Changes

- [#14007](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/14007)
  [`674d31d565e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/674d31d565e) - Added
  default value hydration for non-jira/conf products, team default value hydration, and changed
  default debounce time to 150ms

## 2.0.0

### Major Changes

- [#13189](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/13189)
  [`ccda387eede`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ccda387eede) -
  smart-user-picker extracted out from user-picker to smart-user-picker package. smart-user-picker
  in user-picker is now deprecated but still backwards compatible. Please use
  @atlassian/smart-user-picker for smart-user-picker.

### Patch Changes

- [#13476](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/13476)
  [`5ac7831fc59`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5ac7831fc59) - updating
  UP dependency
- Updated dependencies

## 1.0.1

### Patch Changes

- [#12373](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/12373)
  [`869e1fdef2f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/869e1fdef2f) - [ux]
  Prioritize filterOptions prop over onEmpty. Now, filterOptions is called AFTER onEmpty is applied
  to URS suggestions. This means that SUP can show empty results if filterOptions filters out all
  results. This fixes a bug where updated filterOptions does not get applied to suggestions.
