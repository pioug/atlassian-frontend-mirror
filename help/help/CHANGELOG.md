# @atlaskit/help

## 12.2.13

### Patch Changes

- [`d137497cb91f6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d137497cb91f6) -
  Enable noUncheckedIndexedAccess in 72 Platform follow-up workspaces.

## 12.2.12

### Patch Changes

- [`ac0e4dbd7ee69`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ac0e4dbd7ee69) -
  Give the help article feedback button group an accessible name for all consumers.
- Updated dependencies

## 12.2.11

### Patch Changes

- Updated dependencies

## 12.2.10

### Patch Changes

- Updated dependencies

## 12.2.9

### Patch Changes

- Updated dependencies

## 12.2.8

### Patch Changes

- [`7c64c6271f7be`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7c64c6271f7be) -
  Keep focus on the Close button when an article opened on load finishes loading, instead of moving
  it into the article container. Behind the jfp_a11y_fix_help_panel_initial_focus feature gate.
- Updated dependencies

## 12.2.7

### Patch Changes

- [`34d6cd041f793`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/34d6cd041f793) -
  Cleanup `feature_gate` `platform-dst-motion-uplift-custom-button`. The design system motion uplift
  for custom buttons and `Pressable` primitives is now permanently enabled: the gated motion styles
  are applied unconditionally and the pre-uplift transition styles have been removed.

## 12.2.6

### Patch Changes

- Updated dependencies

## 12.2.5

### Patch Changes

- Updated dependencies

## 12.2.4

### Patch Changes

- Updated dependencies

## 12.2.3

### Patch Changes

- Updated dependencies

## 12.2.2

### Patch Changes

- [`b64b6603d26e3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b64b6603d26e3) -
  Migrate internal imports off deprecated root-barrel / re-export shims of Volt-compliant packages
  to their non-deprecated subpath entrypoints (Volt Stage-2). No public API or runtime behaviour
  change:
  - `@atlaskit/help`, `@atlaskit/help-layout`, `@atlassian/help-widget`: split the
    `import * as x from '@atlaskit/analytics-next'` namespace import into per-symbol subpath imports
    (`/withAnalyticsEvents`, `/withAnalyticsContext`, `/createAndFireEvents`, `/UIAnalyticsEvent`,
    `/types`), using type-only imports where applicable.

- Updated dependencies

## 12.2.1

### Patch Changes

- [`bcfe498b206d5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bcfe498b206d5) -
  Adopt button and list-item motion tokens behind the use-pressable-motion rollout.

## 12.2.0

### Minor Changes

- [`bd2c5b0112185`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bd2c5b0112185) -
  Remove stale API report artifacts from published Platform packages.

### Patch Changes

- Updated dependencies

## 12.1.0

### Minor Changes

- [`c3a10c340a9d8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c3a10c340a9d8) -
  Add Turkish and Traditional Chinese locale support.

## 12.0.7

### Patch Changes

- [`219b3f4ddad8a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/219b3f4ddad8a) -
  Use published Help translations for the panel title, close button, and additional article button.
  The Help patch publishes its updated i18n bundle dependency.
- Updated dependencies

## 12.0.6

### Patch Changes

- Updated dependencies

## 12.0.5

### Patch Changes

- Updated dependencies

## 12.0.4

### Patch Changes

- [`f525c281af49b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f525c281af49b) -
  Populate i18n locale files with translations from Traduki
- Updated dependencies

## 12.0.3

### Patch Changes

- Updated dependencies

## 12.0.2

### Patch Changes

- Updated dependencies

## 12.0.1

### Patch Changes

- Updated dependencies

## 12.0.0

### Major Changes

- [`a1b7400147034`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a1b7400147034) -
  Fix translation pipeline for in-product help panel strings and improve i18n correctness.

  **Translation fix (Help.tsx):** The `LocaleIntlProvider` inside `@atlaskit/help` was creating
  empty `IntlProvider` instances with no `messages`, shadowing the parent app's loaded locale
  bundles. It now reads `locale` and `messages` from the parent `IntlProvider` via `useIntl()` and
  forwards them, so consumer-provided translations (e.g. Confluence's locale chunks) resolve
  correctly inside the help panel.

  **i18n concatenation fixes:** Several strings were split across multiple keys, forcing English
  sentence structure on translators. The following have been merged into single strings using
  react-intl rich-text formatting:
  - `help.search_results.no_results_line_two` — now includes the external site link text inline via
    an `<a>` tag value
  - `help.search_results.search_external_site` — now includes the external site link text inline via
    an `<a>` tag value (the separate `help.search_results.external_site_link` key has been removed)
  - `help.whats.new_no_results_clear_filter_button_label` — now includes the trailing "to try again"
    text inline via a `<button>` tag value (the separate
    `help.whats.new_no_results_clear_filter_info` key has been removed)

  **ICU plural fix:** `help.show_more_button.label_more` used a `{itemsType}` interpolation which
  forces English word order and doesn't support languages with multiple plural forms. It has been
  replaced with two per-type strings using ICU plural format:
  - `help.show_more_button.label_more_articles`
  - `help.show_more_button.label_more_changes`

  The `ShowMoreButton` component's `itemsType` prop is now typed as `'articles' | 'changes'` instead
  of `string`.

  ## Breaking changes & migration

  ### Removed message keys from `@atlaskit/help/messages`

  **`help_search_results_external_site_link`** — removed. The link text is now embedded in
  `help_search_results_no_results_line_two` and `help_search_results_search_external_site` via an
  `<a>` rich-text value. If you were using this key directly, remove the reference; the full
  sentence including link text is now in the parent message.

  **`help_whats_new_no_results_clear_filter_info`** — removed. The trailing "to try again." text is
  now embedded in `help_whats_new_no_results_clear_filter_button_label` via a `<button>` rich-text
  value. Remove any direct usage of this key.

  **`help_show_more_button_label_more`** — removed. Replace with:
  - `help_show_more_button_label_more_articles` for article lists
  - `help_show_more_button_label_more_changes` for what's new change lists

  Both use ICU plural format with a single `{numberOfItemsLeft}` variable (the `{itemsType}`
  variable has been removed).

  ```ts
  // Before
  formatMessage(messages.help_show_more_button_label_more, {
  	numberOfItemsLeft: 3,
  	itemsType: 'articles',
  });

  // After
  formatMessage(messages.help_show_more_button_label_more_articles, { numberOfItemsLeft: 3 });
  ```

  ### `ShowMoreButton` prop type narrowed

  The `itemsType` prop on `ShowMoreButton` has changed from `string` to `'articles' | 'changes'`.
  Update any callsite passing a custom string value to use one of the two supported values.

## 11.0.8

### Patch Changes

- [`2f9a2f62da5e3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2f9a2f62da5e3) -
  Update package ownership to PACE PS2 team and #pace-ps2 Slack channel
- Updated dependencies

## 11.0.7

### Patch Changes

- Updated dependencies

## 11.0.6

### Patch Changes

- Updated dependencies

## 11.0.5

### Patch Changes

- Updated dependencies

## 11.0.4

### Patch Changes

- Updated dependencies

## 11.0.3

### Patch Changes

- Updated dependencies

## 11.0.2

### Patch Changes

- [`2114e0503a86f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2114e0503a86f) -
  Update i18n message descriptions

## 11.0.1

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

## 10.1.2

### Patch Changes

- [`4b547dfb10894`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4b547dfb10894) -
  Updated `NotificationIndicator` appearance from `'primary'` to `'informationBold'` to use the new
  semantic bold Badge appearance, improving visual prominence of the notification count.

## 10.1.1

### Patch Changes

- Updated dependencies

## 10.1.0

### Minor Changes

- [`ebab8f80bfc40`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ebab8f80bfc40) -
  Autofix: add explicit package exports (barrel removal)

### Patch Changes

- Updated dependencies

## 10.0.1

### Patch Changes

- Updated dependencies

## 10.0.0

### Major Changes

- [`770f036c93884`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/770f036c93884) -
  Removed `react-intl-next` alias and replaced all usages with `react-intl` directly.

  What changed: The `react-intl-next` npm alias (which resolved to `react-intl@^5`) has been
  removed. All imports now reference `react-intl` directly, and `peerDependencies` have been updated
  to `"^5.25.1 || ^6.0.0 || ^7.0.0"`.

  How consumer should update their code: Ensure `react-intl` is installed at a version satisfying
  `^5.25.1 || ^6.0.0 || ^7.0.0`. If your application was using `react-intl-next` as an npm alias, it
  can be safely removed. Replace any remaining `react-intl-next` imports with `react-intl`.

### Patch Changes

- Updated dependencies

## 9.4.15

### Patch Changes

- Updated dependencies

## 9.4.14

### Patch Changes

- Updated dependencies

## 9.4.13

### Patch Changes

- Updated dependencies

## 9.4.12

### Patch Changes

- Updated dependencies

## 9.4.11

### Patch Changes

- [`379cf9c4c25f0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/379cf9c4c25f0) -
  Internal changes to remove unnecessary token fallbacks and imports from `@atlaskit/theme`
- Updated dependencies

## 9.4.10

### Patch Changes

- [`62281c5d82340`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/62281c5d82340) -
  Align examples and tests with the new `NotificationLogClient` object constructor API , updated for
  GraphQL support
- Updated dependencies

## 9.4.9

### Patch Changes

- Updated dependencies

## 9.4.8

### Patch Changes

- Updated dependencies

## 9.4.7

### Patch Changes

- [`d8333dbe8ad56`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d8333dbe8ad56) -
  Upgrade help packages for React 19 compatibility (react-next wrapper)
  - Upgraded `react` and `react-dom` peer dependencies to support `^18.2.0 || ^19.0.0`
  - Added `react-intl` as a peer dependency where needed for internationalization
  - Integrated `useRef` for transition handling in BackButton, SearchResults, and RightSidePanel
  - Updated transition components to use `nodeRef` for better performance and animation control
  - Refactored components to use forward refs for improved flexibility with animations

- Updated dependencies

## 9.4.6

### Patch Changes

- Updated dependencies

## 9.4.5

### Patch Changes

- Updated dependencies

## 9.4.4

### Patch Changes

- Updated dependencies

## 9.4.3

### Patch Changes

- Updated dependencies

## 9.4.2

### Patch Changes

- Updated dependencies

## 9.4.1

### Patch Changes

- Updated dependencies

## 9.4.0

### Minor Changes

- [`87b12e64ff750`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/87b12e64ff750) -
  Removed usages of LEGACY icon props

### Patch Changes

- Updated dependencies

## 9.3.0

### Minor Changes

- [`00e69e0b7c839`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/00e69e0b7c839) -
  Clean up and removal of the `platform-visual-refresh-icons` feature flag.

### Patch Changes

- Updated dependencies

## 9.2.3

### Patch Changes

- [`b429c01ce6af9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b429c01ce6af9) -
  icon migration entry point update
- Updated dependencies

## 9.2.2

### Patch Changes

- [`6a82d7964a37b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6a82d7964a37b) -
  Icon entrypoint migration
- Updated dependencies

## 9.2.1

### Patch Changes

- Updated dependencies

## 9.2.0

### Minor Changes

- [`662c52bb64e22`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/662c52bb64e22) -
  [ux] Added openInSameTab props to HelpContentButtonProps / home.homeOptions to support opening
  help link in the same tab. This also removes the external icon next to the help link

## 9.1.26

### Patch Changes

- Updated dependencies

## 9.1.25

### Patch Changes

- Updated dependencies

## 9.1.24

### Patch Changes

- Updated dependencies

## 9.1.23

### Patch Changes

- Updated dependencies

## 9.1.22

### Patch Changes

- Updated dependencies

## 9.1.21

### Patch Changes

- Updated dependencies

## 9.1.20

### Patch Changes

- Updated dependencies

## 9.1.19

### Patch Changes

- [`717cc94987686`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/717cc94987686) -
  Internal changes to how borders are applied.
- Updated dependencies

## 9.1.18

### Patch Changes

- [`f0662cd7a143e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f0662cd7a143e) -
  Internal changes to how borders are applied.
- Updated dependencies

## 9.1.17

### Patch Changes

- [`20056074447a2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/20056074447a2) -
  Switch to more semantically accurate label prop in internal radio and radio group instances.
- Updated dependencies

## 9.1.16

### Patch Changes

- [`e5001e144b74e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e5001e144b74e) -
  Internal changes to how border radius is applied.
- Updated dependencies

## 9.1.15

### Patch Changes

- [`ef3b2dfa2f8a8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ef3b2dfa2f8a8) -
  Internal changes to use radius tokens. No visual changes.

## 9.1.14

### Patch Changes

- [`20a5aa8c4e7a0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/20a5aa8c4e7a0) -
  Removed gridSize import. No visual changes.
- Updated dependencies

## 9.1.13

### Patch Changes

- Updated dependencies

## 9.1.12

### Patch Changes

- [`bc7821de4d118`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bc7821de4d118) -
  Sorted type and interface props to improve Atlaskit docs
- Updated dependencies

## 9.1.11

### Patch Changes

- Updated dependencies

## 9.1.10

### Patch Changes

- [#199353](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/199353)
  [`f2d4ca35574b8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f2d4ca35574b8) -
  Internal changes to how border radius values are applied. No visual change.

## 9.1.9

### Patch Changes

- [`ed0c6e0bb869f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ed0c6e0bb869f) -
  Remove references to deprecated @atlaskit/navigation
- Updated dependencies

## 9.1.8

### Patch Changes

- Updated dependencies

## 9.1.7

### Patch Changes

- Updated dependencies

## 9.1.6

### Patch Changes

- [#188952](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/188952)
  [`1a88e6e2601ae`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1a88e6e2601ae) -
  Migrated usage of renamed/deprecated icons
- Updated dependencies

## 9.1.5

### Patch Changes

- Updated dependencies

## 9.1.4

### Patch Changes

- Updated dependencies

## 9.1.3

### Patch Changes

- Updated dependencies

## 9.1.2

### Patch Changes

- Updated dependencies

## 9.1.1

### Patch Changes

- [#159947](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/159947)
  [`2edcd9534843e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2edcd9534843e) -
  Did patch to improve accessibility

## 9.1.0

### Minor Changes

- [#157102](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/157102)
  [`54e0ae5ff0553`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/54e0ae5ff0553) -
  We are testing the migration to the ADS Link component behind a feature flag. If this fix is
  successful it will be available in a later release.

## 9.0.3

### Patch Changes

- [#153058](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/153058)
  [`e4f9b9ad1122c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e4f9b9ad1122c) -
  Change help panel article title to be a heading element instead of paragraph

## 9.0.2

### Patch Changes

- Updated dependencies

## 9.0.1

### Patch Changes

- [#144736](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/144736)
  [`ff74b78729adb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ff74b78729adb) -
  Internal change to move to Compiled CSS-in-JS styling.
- Updated dependencies

## 9.0.0

### Major Changes

- [#142728](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/142728)
  [`3c752e6f27c2d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3c752e6f27c2d) -
  Migrated from `@emotion/react` to `@compiled/react` in order to improve performance, align with
  the rest of the Atlaskit techstack, and support React 18 Streaming SSR.

  Please note, in order to use this version of `@atlaskit/help`, you will need to ensure that your
  bundler is configured to handle `.css` imports correctly. Most bundlers come with built-in support
  for `.css` imports, so you may not need to do anything. If you are using a different bundler,
  please refer to the documentation for that bundler to understand how to handle `.css` imports. For
  more information on the migration, please refer to
  [RFC-73 Migrating our components to Compiled CSS-in-JS](https://community.developer.atlassian.com/t/rfc-73-migrating-our-components-to-compiled-css-in-js/85953).

### Patch Changes

- Updated dependencies

## 8.0.10

### Patch Changes

- Updated dependencies

## 8.0.9

### Patch Changes

- Updated dependencies

## 8.0.8

### Patch Changes

- Updated dependencies

## 8.0.7

### Patch Changes

- Updated dependencies

## 8.0.6

### Patch Changes

- Updated dependencies

## 8.0.5

### Patch Changes

- Updated dependencies

## 8.0.4

### Patch Changes

- [#120533](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/120533)
  [`f1bec731e278f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f1bec731e278f) -
  Adds a `sideEffects` field to ensure this package does not have Compiled styles tree-shaken in the
  future to avoid an accidental regression.

  This is related to
  https://community.developer.atlassian.com/t/rfc-73-migrating-our-components-to-compiled-css-in-js/85953

## 8.0.3

### Patch Changes

- Updated dependencies

## 8.0.2

### Patch Changes

- Updated dependencies

## 8.0.1

### Patch Changes

- [#117884](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/117884)
  [`bdf26bc4d0489`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bdf26bc4d0489) -
  Set an aria-label instead of a title on the serch input for better a11y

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

## 7.14.11

### Patch Changes

- Updated dependencies

## 7.14.10

### Patch Changes

- Updated dependencies

## 7.14.9

### Patch Changes

- Updated dependencies

## 7.14.8

### Patch Changes

- Updated dependencies

## 7.14.7

### Patch Changes

- Updated dependencies

## 7.14.6

### Patch Changes

- Updated dependencies

## 7.14.5

### Patch Changes

- [#111434](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/111434)
  [`79cfad2b18287`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/79cfad2b18287) -
  Fix navigation context to set contentAri in navigation state

## 7.14.4

### Patch Changes

- [#106600](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/106600)
  [`6fa81748812d3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6fa81748812d3) -
  Fix navigation context to set contentAri in navigation state

## 7.14.3

### Patch Changes

- [#110491](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/110491)
  [`a49d7ed81fc11`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a49d7ed81fc11) -
  [ux] adding tabs to Ai enabled IPH
- Updated dependencies

## 7.14.2

### Patch Changes

- [#110345](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/110345)
  [`3b17474e79cff`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3b17474e79cff) -
  [ux] refactoring placement of search bar and back button

## 7.14.1

### Patch Changes

- Updated dependencies

## 7.14.0

### Minor Changes

- [#109060](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/109060)
  [`4660ec858a305`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4660ec858a305) -
  Update `React` from v16 to v18

### Patch Changes

- Updated dependencies

## 7.13.5

### Patch Changes

- [#107045](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/107045)
  [`3c95bcb3b29aa`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3c95bcb3b29aa) -
  [ux] refactoring placement of title and close button in IPH header around the isAIEnabled prop

## 7.13.4

### Patch Changes

- Updated dependencies

## 7.13.3

### Patch Changes

- [#105756](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/105756)
  [`1151bcad0025a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1151bcad0025a) -
  [ux] refactoring placement of footer in IPH

## 7.13.2

### Patch Changes

- [#103685](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/103685)
  [`eaf3b0b6f8112`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/eaf3b0b6f8112) -
  Typography uplift for help packages

## 7.13.1

### Patch Changes

- Updated dependencies

## 7.13.0

### Minor Changes

- [#101977](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/101977)
  [`f110c80ba8764`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f110c80ba8764) -
  adding ai agent props

### Patch Changes

- Updated dependencies

## 7.12.0

### Minor Changes

- [#100272](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/100272)
  [`f605240d5de34`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f605240d5de34) -
  changed h2 elements to Headings from atlaskit

### Patch Changes

- Updated dependencies

## 7.11.13

### Patch Changes

- [#99226](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/99226)
  [`29c5a0e71b083`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/29c5a0e71b083) -
  Internal changes to typography letterspacing.

## 7.11.12

### Patch Changes

- [#98234](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/98234)
  [`98766713e142d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/98766713e142d) -
  Internal changes to typography.

## 7.11.11

### Patch Changes

- [#178553](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/178553)
  [`92c2c33dc28fe`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/92c2c33dc28fe) -
  Internal change – bump `react-animate-height` to improve React 18 compatibility.

## 7.11.10

### Patch Changes

- Updated dependencies

## 7.11.9

### Patch Changes

- [#181817](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/181817)
  [`c75a0ced77056`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c75a0ced77056) -
  Internal changes to typography.

## 7.11.8

### Patch Changes

- [#178053](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/178053)
  [`cb318c8c28c26`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/cb318c8c28c26) -
  Internal changes to typography.

## 7.11.7

### Patch Changes

- Updated dependencies

## 7.11.6

### Patch Changes

- Updated dependencies

## 7.11.5

### Patch Changes

- [#172708](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/172708)
  [`c52ae1a7bd78c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c52ae1a7bd78c) -
  add styling to negative feedback section legend and aria-labelledby attribute to buttons

## 7.11.4

### Patch Changes

- [#171994](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/171994)
  [`be58e4bb2e387`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/be58e4bb2e387) -
  Migrating usages of UNSAFE types and entrypoints that have been renamed in `@atlaskit/icon` and
  `@atlaskit/icon-lab`.
- Updated dependencies

## 7.11.3

### Patch Changes

- Updated dependencies

## 7.11.2

### Patch Changes

- Updated dependencies

## 7.11.1

### Patch Changes

- Updated dependencies

## 7.11.0

### Minor Changes

- [#165991](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/165991)
  [`d79acd356e171`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d79acd356e171) -
  a11y changes

### Patch Changes

- Updated dependencies

## 7.10.13

### Patch Changes

- [#166004](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/166004)
  [`7e18c21c38822`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7e18c21c38822) -
  added live region to announce search results updates for screen reader users

## 7.10.12

### Patch Changes

- Updated dependencies

## 7.10.11

### Patch Changes

- Updated dependencies

## 7.10.10

### Patch Changes

- Updated dependencies

## 7.10.9

### Patch Changes

- Updated dependencies

## 7.10.8

### Patch Changes

- [#161706](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/161706)
  [`e28ad5552a7d3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e28ad5552a7d3) -
  legend to feedback radio group

## 7.10.7

### Patch Changes

- [#160856](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/160856)
  [`cac6f93b64bae`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/cac6f93b64bae) -
  [ux] changed iph empty search message to h2 for accessibility

## 7.10.6

### Patch Changes

- Updated dependencies

## 7.10.5

### Patch Changes

- Updated dependencies

## 7.10.4

### Patch Changes

- Updated dependencies

## 7.10.3

### Patch Changes

- Updated dependencies

## 7.10.2

### Patch Changes

- Updated dependencies

## 7.10.1

### Patch Changes

- Updated dependencies

## 7.10.0

### Minor Changes

- [#154753](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/154753)
  [`81738a3eb81e1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/81738a3eb81e1) -
  [ux] Move custom icons to legacy icon package in preparation for upcoming iconography refresh.

### Patch Changes

- Updated dependencies

## 7.9.1

### Patch Changes

- [#153822](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/153822)
  [`17654e637fc7f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/17654e637fc7f) -
  [ux] added radio role for yes and no buttons on was helful form in IPH
- Updated dependencies

## 7.9.0

### Minor Changes

- [#152883](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/152883)
  [`a7acb2e02ba15`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a7acb2e02ba15) -
  [ux] Background color for mark highlight changed, title is formatted in a better way

## 7.8.0

### Minor Changes

- [#152220](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/152220)
  [`e98602764f64b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e98602764f64b) -
  [ux] Removed title highlight and changed styling for mark element

## 7.7.4

### Patch Changes

- [#149132](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/149132)
  [`ccbe88bebeb80`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ccbe88bebeb80) -
  Updating what new button label key for intl

## 7.7.3

### Patch Changes

- Updated dependencies

## 7.7.2

### Patch Changes

- Updated dependencies

## 7.7.1

### Patch Changes

- [#144706](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/144706)
  [`8b74177bff7a7`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8b74177bff7a7) -
  Updated to React 18

## 7.7.0

### Minor Changes

- [#144303](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/144303)
  [`de9cfac4c3629`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/de9cfac4c3629) -
  [ux] Enable new icons behind a feature flag.

### Patch Changes

- Updated dependencies

## 7.6.2

### Patch Changes

- Updated dependencies

## 7.6.1

### Patch Changes

- [#133921](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/133921)
  [`a4ef453e59a39`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a4ef453e59a39) -
  help examples updated for algolia size limit refactor

## 7.6.0

### Minor Changes

- [#129139](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/129139)
  [`f148277402ccc`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f148277402ccc) -
  [ux] Highlights title and description on ArticlesListItem

## 7.5.6

### Patch Changes

- Updated dependencies

## 7.5.5

### Patch Changes

- Updated dependencies

## 7.5.4

### Patch Changes

- Updated dependencies

## 7.5.3

### Patch Changes

- Updated dependencies

## 7.5.2

### Patch Changes

- [#114683](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/114683)
  [`ff0815316ab38`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ff0815316ab38) -
  Removes usage of custom theme button in places where its API is not being used and the default
  button is able to be used instead. This should give a slight performance (runtime) improvement.

## 7.5.1

### Patch Changes

- Updated dependencies

## 7.5.0

### Minor Changes

- [#106866](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/106866)
  [`c85636e9051b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c85636e9051b) -
  [ux] Add api to enable search only on enter in the help panel

## 7.4.2

### Patch Changes

- [#105399](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/105399)
  [`80a69f6c05a0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/80a69f6c05a0) -
  Adjust padding between items in article list to better differentiate where one article ends and
  next starts

## 7.4.1

### Patch Changes

- [#102015](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/102015)
  [`2504a09f0054`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2504a09f0054) -
  Fix tokens for text colors in Search result card

## 7.4.0

### Minor Changes

- [#101167](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/101167)
  [`52a888c912e8`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/52a888c912e8) -
  [ux] Display 4 extra article details in Article search display
  1. Last published

  2. Content source

  3. Helpful count

  4. View count

  All changes are backward compatible

## 7.3.3

### Patch Changes

- [#99831](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/99831)
  [`9652182a0292`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9652182a0292) -
  Fix issue where the back button used to lose context of the search results and takes back to the
  default page. Now it takes back to the place where the user started from
- [#99831](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/99831)
  [`e5fd89bc770c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e5fd89bc770c) -
  Fix individual scroll bars appearing for titles when an external URL icon is present in safari

## 7.3.2

### Patch Changes

- [#99227](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/99227)
  [`3b95bb1a838e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3b95bb1a838e) -
  Fix issue where opening articles in new tab leads to the IPH panel remaining blank

## 7.3.1

### Patch Changes

- Updated dependencies

## 7.3.0

### Minor Changes

- [#97275](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/97275)
  [`1d4e7e57187f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1d4e7e57187f) -
  Introduce option in help panel search results that allows to open article's with URL's to open in
  a new tab. This behaviour is opt-in.

## 7.2.30

### Patch Changes

- [#87366](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/87366)
  [`24730abb98fa`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/24730abb98fa) -
  Refactoring createArticleObject helper function

## 7.2.29

### Patch Changes

- [#84829](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/84829)
  [`a6299ec57bc3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a6299ec57bc3) -
  Internal change to replace hardcoded font fallback values with an exported constant. There is no
  expected visual difference.

## 7.2.28

### Patch Changes

- [#83342](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/83342)
  [`a0485902fc0e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a0485902fc0e) -
  Added helper function to combine body fields.

## 7.2.27

### Patch Changes

- [#84155](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/84155)
  [`4c8c31dab235`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4c8c31dab235) -
  Add aria-label to close button

## 7.2.26

### Patch Changes

- [#83176](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/83176)
  [`5c64e4657ef3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5c64e4657ef3) -
  [ux] Minor changes to replace deprecated font tokens with new tokens. There may be some very
  slight differences in font size if the previous value was incorrectly applied, and slight
  differences in line height to match the new typography system.
- Updated dependencies

## 7.2.25

### Patch Changes

- [#83116](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/83116)
  [`8d4e99057fe0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8d4e99057fe0) -
  Upgrade Typescript from `4.9.5` to `5.4.2`

## 7.2.24

### Patch Changes

- [#82940](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/82940)
  [`a8bf2f3b71ac`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a8bf2f3b71ac) -
  Updating examples to use new Algolia indices

## 7.2.23

### Patch Changes

- [#82926](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/82926)
  [`7babdc9cd343`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7babdc9cd343) -
  [ux] Added aria-pressed attributes to Was Helpful Yes/No buttons

## 7.2.22

### Patch Changes

- [#80085](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/80085)
  [`7febfed958dd`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7febfed958dd) -
  Update usage of `React.FC` to explicity include `children`

## 7.2.21

### Patch Changes

- [#77778](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/77778)
  [`7fd2dabb944a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7fd2dabb944a) -
  Internal change to enforce token usage for spacing properties. There is no expected visual or
  behaviour change.

## 7.2.20

### Patch Changes

- [#72381](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/72381)
  [`613a669ad9bb`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/613a669ad9bb) -
  Enrolling help packages to push model in JFE.

## 7.2.19

### Patch Changes

- [#67949](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/67949)
  [`4ceb213f9313`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4ceb213f9313) -
  Migrate packages to use declarative entry points
- Updated dependencies

## 7.2.18

### Patch Changes

- Updated dependencies

## 7.2.17

### Patch Changes

- [#60029](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/60029)
  [`b9826ea49c47`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b9826ea49c47) -
  Update dependencies that were impacted by HOT-106483 to latest.

## 7.2.16

### Patch Changes

- [#57178](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/57178)
  [`018d8853290a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/018d8853290a) -
  Upgrade Emotion v10 (@emotion/core) to Emotion v11 (@emotion/react). No behaviour change expected.

## 7.2.15

### Patch Changes

- Updated dependencies

## 7.2.14

### Patch Changes

- Updated dependencies

## 7.2.13

### Patch Changes

- Updated dependencies

## 7.2.12

### Patch Changes

- Updated dependencies

## 7.2.11

### Patch Changes

- Updated dependencies

## 7.2.10

### Patch Changes

- Updated dependencies

## 7.2.9

### Patch Changes

- [#41087](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41087)
  [`7d066a73736`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7d066a73736) - Fix ts
  errors by adding type definition and removing unused parameter

## 7.2.8

### Patch Changes

- [#39787](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39787)
  [`6900f89eb0e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6900f89eb0e) - Internal
  changes to use space tokens. There is no expected visual or behaviour change.

## 7.2.7

### Patch Changes

- [#38162](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38162)
  [`fd6bb9c9184`](https://bitbucket.org/atlassian/atlassian-frontend/commits/fd6bb9c9184) - Delete
  version.json
- Updated dependencies

## 7.2.6

### Patch Changes

- [#37925](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37925)
  [`f01deb5e6ab`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f01deb5e6ab) - Use
  injected env vars instead of version.json

## 7.2.5

### Patch Changes

- [#35450](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/35450)
  [`7bdb050c04e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7bdb050c04e) - Internal
  change to use space tokens for spacing properties. There is no visual change.

## 7.2.4

### Patch Changes

- [#34443](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34443)
  [`61cb5313358`](https://bitbucket.org/atlassian/atlassian-frontend/commits/61cb5313358) - Removing
  unused dependencies and dev dependencies

## 7.2.3

### Patch Changes

- [#33793](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33793)
  [`9d00501a414`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9d00501a414) - Ensure
  legacy types are published for TS 4.5-4.8

## 7.2.2

### Patch Changes

- [#33649](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33649)
  [`41fae2c6f68`](https://bitbucket.org/atlassian/atlassian-frontend/commits/41fae2c6f68) - Upgrade
  Typescript from `4.5.5` to `4.9.5`

## 7.2.1

### Patch Changes

- [#33218](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33218)
  [`7e051bad115`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7e051bad115) - Internal
  change to enforce token usage for spacing properties. There is no expected visual or behaviour
  change.

## 7.2.0

### Minor Changes

- [#33258](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33258)
  [`56507598609`](https://bitbucket.org/atlassian/atlassian-frontend/commits/56507598609) - Skip
  minor dependency bump

### Patch Changes

- Updated dependencies

## 7.1.27

### Patch Changes

- [#31643](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/31643)
  [`ad5cbfa5a71`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ad5cbfa5a71) - Migrated
  use of `gridSize` to space tokens where possible. There is no expected visual or behaviour change.

## 7.1.26

### Patch Changes

- Updated dependencies

## 7.1.25

### Patch Changes

- Updated dependencies

## 7.1.24

### Patch Changes

- [#28324](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/28324)
  [`6455cf006b3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6455cf006b3) - Builds
  for this package now pass through a tokens babel plugin, removing runtime invocations of the
  tokens() function and improving performance.

## 7.1.23

### Patch Changes

- [#28361](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/28361)
  [`4ad56486a8a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4ad56486a8a) - [ux]
  Added title attribute to search input field

## 7.1.22

### Patch Changes

- Updated dependencies

## 7.1.21

### Patch Changes

- Updated dependencies

## 7.1.20

### Patch Changes

- [#28104](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/28104)
  [`605b2be739b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/605b2be739b) - Moved
  LocaleIntlProvider inside the @altaskit/help component and remove MessageIntlProvider file (not
  longer used)

## 7.1.19

### Patch Changes

- Updated dependencies

## 7.1.18

### Patch Changes

- Updated dependencies

## 7.1.17

### Patch Changes

- [#27010](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/27010)
  [`0d36e8cc329`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0d36e8cc329) - Fix
  release notes implementation in the "Help-with-Algolia" example

## 7.1.16

### Patch Changes

- [#26424](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/26424)
  [`0c19f354255`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0c19f354255) -
  Consolidate In Product Help & PACE PS2 ownership

## 7.1.15

### Patch Changes

- [#24874](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24874)
  [`8cc2f888c83`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8cc2f888c83) - Upgrade
  Typescript from `4.3.5` to `4.5.5`

## 7.1.14

### Patch Changes

- [#25299](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/25299)
  [`8b28f38cfa8`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8b28f38cfa8) - Fixed
  double request issue for the help articles

## 7.1.13

### Patch Changes

- [#24659](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24659)
  [`d4d09b38089`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d4d09b38089) - [ux] fix
  typo

## 7.1.12

### Patch Changes

- [#24492](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24492)
  [`8d4228767b0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8d4228767b0) - Upgrade
  Typescript from `4.2.4` to `4.3.5`.

## 7.1.11

### Patch Changes

- [#24014](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24014)
  [`ce7d477bc24`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ce7d477bc24) - [ux]
  Fixing styling on the ArticleListItem component

## 7.1.10

### Patch Changes

- [#21838](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/21838)
  [`cf6b2085c95`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cf6b2085c95) - Use
  articles "routes" attribute instead of "routeName" and "routeGroup"

## 7.1.9

### Patch Changes

- [#21664](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/21664)
  [`4113699bb4d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4113699bb4d) - [ux]
  Cleanup item usage and minor refactoring in `@atlaskit/help`

## 7.1.8

### Patch Changes

- Updated dependencies

## 7.1.7

### Patch Changes

- [#20836](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20836)
  [`a9a7df8a7e7`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a9a7df8a7e7) - [ux] Fix
  typo

## 7.1.6

### Patch Changes

- [#20650](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20650)
  [`cb2392f6d33`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cb2392f6d33) - Upgrade
  to TypeScript 4.2.4
- Updated dependencies

## 7.1.5

### Patch Changes

- Updated dependencies

## 7.1.4

### Patch Changes

- [#20459](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20459)
  [`9d51d8d6aa3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9d51d8d6aa3) - [ux]
  Change "What's new" button tooltip text

## 7.1.3

### Patch Changes

- Updated dependencies

## 7.1.2

### Patch Changes

- [#19505](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/19505)
  [`256335ab2f2`](https://bitbucket.org/atlassian/atlassian-frontend/commits/256335ab2f2) - [ux]
  Update example. Change CPAPI endpoint and show "getStarted" field in RN articles

## 7.1.1

### Patch Changes

- Updated dependencies

## 7.1.0

### Minor Changes

- [#19103](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/19103)
  [`afca6666ced`](https://bitbucket.org/atlassian/atlassian-frontend/commits/afca6666ced) - [ux]
  Added new theming package, `@atlaskit/tokens`.

  New tokens will be visible only in applications configured to use the new Tokens API (currently in
  alpha).

  These changes are intended to be interoperable with the legacy theme implementation. Legacy dark
  mode users should expect no visual or breaking changes.

## 7.0.2

### Patch Changes

- [#18888](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/18888)
  [`d4bd99015e9`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d4bd99015e9) - [ux] Fix
  history initialization

## 7.0.1

### Patch Changes

- [#18282](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/18282)
  [`4ef57768666`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4ef57768666) - [ux]
  Improve navigation in the "What's new" section

## 7.0.0

### Major Changes

- [#18081](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/18081)
  [`396fbf5fc2d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/396fbf5fc2d) - [ux]
  Update the way we set the articleId and the history in the component

## 6.0.8

### Patch Changes

- [#17887](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/17887)
  [`222834915fa`](https://bitbucket.org/atlassian/atlassian-frontend/commits/222834915fa) - [ux] Fix
  date formatting in What's New

## 6.0.7

### Patch Changes

- [#17427](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/17427)
  [`07bd0f6e2e7`](https://bitbucket.org/atlassian/atlassian-frontend/commits/07bd0f6e2e7) - [ux] Fix
  onWhatsNewResultItemClick analytics event issue

## 6.0.6

### Patch Changes

- Updated dependencies

## 6.0.5

### Patch Changes

- [#17475](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/17475)
  [`c55c736ecea`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c55c736ecea) - Patch
  VULN AFP-3486 AFP-3487 AFP-3488 AFP-3489

## 6.0.4

### Patch Changes

- [#16907](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/16907)
  [`9c8157a146f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9c8157a146f) - [ux] Add
  tooltip to HelpContentButton and update "What's new" button label

## 6.0.3

### Patch Changes

- [#16511](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/16511)
  [`78c9f070230`](https://bitbucket.org/atlassian/atlassian-frontend/commits/78c9f070230) - Bump
  algoliasearch version from ^3.33.0 to ^3.35.1. In @atlaskit/help we updated the example 3 and
  moved Algolia API related code to it's own react hook

## 6.0.2

### Patch Changes

- [#16526](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/16526)
  [`87741daaab0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/87741daaab0) - [ux] Fix
  date formatting in the "What's new" results list

## 6.0.1

### Patch Changes

- [#16513](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/16513)
  [`f8482a54a69`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f8482a54a69) - [ux]
  Update "What's new" section design

## 6.0.0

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

## 5.0.0

### Major Changes

- [#16117](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/16117)
  [`32b50ca58d5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/32b50ca58d5) - [ux] Fix
  dead end in the navigation when the user is in "What's new" and uses the search input (the one in
  the header) and then navigates back

### Patch Changes

- [`cf3cf4a8671`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cf3cf4a8671) - [ux]
  Display a message in the What's new section if the API doesn't return any results

## 4.3.0

### Minor Changes

- [#15404](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/15404)
  [`bdd0be2c294`](https://bitbucket.org/atlassian/atlassian-frontend/commits/bdd0be2c294) - [ux]
  Update navigation logic

## 4.2.4

### Patch Changes

- [#15141](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/15141)
  [`9f016391674`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9f016391674) - [ux]
  Display error message when the "What's new" API fails

## 4.2.3

### Patch Changes

- [#14997](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/14997)
  [`f9bfb2095bd`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f9bfb2095bd) - [ux]
  Group release notes by date

## 4.2.2

### Patch Changes

- Updated dependencies

## 4.2.1

### Patch Changes

- [#14436](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/14436)
  [`82bdb8cd2d6`](https://bitbucket.org/atlassian/atlassian-frontend/commits/82bdb8cd2d6) - [ux]
  Updated examples with the "What's New" section

## 4.2.0

### Minor Changes

- [#13797](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/13797)
  [`3690098a745`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3690098a745) - [ux]
  Updated navigation logic for the "What's new" section

## 4.1.1

### Patch Changes

- [#13302](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/13302)
  [`13cba790f49`](https://bitbucket.org/atlassian/atlassian-frontend/commits/13cba790f49) - Internal
  test refactor.
- Updated dependencies

## 4.1.0

### Minor Changes

- [#13742](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/13742)
  [`69b577202b6`](https://bitbucket.org/atlassian/atlassian-frontend/commits/69b577202b6) - [ux]
  Fixed the "What's New" section. Changed the icon for the "What's New" button. Update examples to
  showcase the What's new section

## 4.0.8

### Patch Changes

- [#13358](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/13358)
  [`55df23cb742`](https://bitbucket.org/atlassian/atlassian-frontend/commits/55df23cb742) - Removed
  a snapshot test because assertion wasn't useful

## 4.0.7

### Patch Changes

- [#13136](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/13136)
  [`524b20aff9a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/524b20aff9a) - Update
  package.jsons to remove unused dependencies. Also excludes tests from some build tsconfigs
- [`3c0349f272a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3c0349f272a) - Update
  package.jsons to remove unused dependencies. Also excludes tests from some build tsconfigs
- [`591d34f966f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/591d34f966f) - Update
  package.jsons to remove unused dependencies. Also excludes tests from some build tsconfigs

## 4.0.6

### Patch Changes

- [#13328](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/13328)
  [`df9dc928897`](https://bitbucket.org/atlassian/atlassian-frontend/commits/df9dc928897) - Update
  the team information in the packages maintained by the In Product Help team

## 4.0.5

### Patch Changes

- [#13207](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/13207)
  [`0845b2c831a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0845b2c831a) - [ux] Fix
  articles slide-out animation

## 4.0.4

### Patch Changes

- Updated dependencies

## 4.0.3

### Patch Changes

- [#13157](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/13157)
  [`4941423cb4e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4941423cb4e) - [ux]
  Change how we load svg images

## 4.0.2

### Patch Changes

- [#13097](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/13097)
  [`f4d35d25719`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f4d35d25719) - [ux]
  Hide "What's New" button if the props "onSearchWhatsNewArticles" and "onGetWhatsNewArticle" are
  not defined

## 4.0.1

### Patch Changes

- [#13077](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/13077)
  [`b0b740e2657`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b0b740e2657) - [ux] Fix
  double scroll in the content area

## 4.0.0

### Major Changes

- [#11927](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/11927)
  [`bc46b0b34ed`](https://bitbucket.org/atlassian/atlassian-frontend/commits/bc46b0b34ed) - [ux]
  @atlaskit/help-article: Updated component interfaze and removed unused props onArticleRenderBegin
  and onArticleRenderDone. @atlaskit/help-artilce: major changes in the component interfaze, added
  "What's new" articles search and articles view. Moved the search input to the header. Updated
  navigation logic and unit tests

### Patch Changes

- Updated dependencies

## 3.1.3

### Patch Changes

- Updated dependencies

## 3.1.2

### Patch Changes

- Updated dependencies

## 3.1.1

### Patch Changes

- Updated dependencies

## 3.1.0

### Minor Changes

- [#7310](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/7310)
  [`f9d42a3f08`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f9d42a3f08) - Added
  "isCollapsed" prop to ArticleList Component and RelatedArticles. Added prop
  "onRelatedArticlesShowMoreClickOfOpenArticle" to Help component

## 3.0.0

### Major Changes

- [#7258](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/7258)
  [`70492a8e83`](https://bitbucket.org/atlassian/atlassian-frontend/commits/70492a8e83) - Updated
  algolia index used in the examples. Added descriptions to the Int messages. Export DivderLine
  Styled component

### Patch Changes

- Updated dependencies

## 2.2.7

### Patch Changes

- Updated dependencies

## 2.2.6

### Patch Changes

- [#5857](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/5857)
  [`d3265f19be`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d3265f19be) - Transpile
  packages using babel rather than tsc

## 2.2.5

### Patch Changes

- Updated dependencies

## 2.2.4

### Patch Changes

- [#5497](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/5497)
  [`5f58283e1f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5f58283e1f) - Export
  types using Typescript's new "export type" syntax to satisfy Typescript's --isolatedModules
  compiler option. This requires version 3.8 of Typescript, read more about how we handle Typescript
  versions here: https://atlaskit.atlassian.com/get-started Also add `typescript` to
  `devDependencies` to denote version that the package was built with.

## 2.2.3

### Patch Changes

- Updated dependencies

## 2.2.2

### Patch Changes

- [#5164](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/5164)
  [`2ac834240e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2ac834240e) - Undo
  analytics-next file restructure to allow external ts definitions to continue working

## 2.2.1

### Patch Changes

- Updated dependencies

## 2.2.0

### Minor Changes

- [#4943](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/4943)
  [`f9ec749cd9`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f9ec749cd9) - Fix
  initial animation of the article container

## 2.1.0

### Minor Changes

- [#4562](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/4562)
  [`3ff41f046e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3ff41f046e) - Added
  history and historySetter props

## 2.0.6

### Patch Changes

- [#3885](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/3885)
  [`6c525a8229`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6c525a8229) - Upgraded
  to TypeScript 3.9.6 and tslib to 2.0.0

  Since tslib is a dependency for all our packages we recommend that products also follow this tslib
  upgrade to prevent duplicates of tslib being bundled.

## 2.0.5

### Patch Changes

- [#4393](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/4393)
  [`76165ad82f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/76165ad82f) - Bump
  required because of conflicts on wadmal release

## 2.0.4

### Patch Changes

- [#3823](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/3823)
  [`e99262c6f0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e99262c6f0) - All form
  elements now have a default font explicitly set

## 2.0.3

### Patch Changes

- [#3748](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/3748)
  [`55db8c8e8e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/55db8c8e8e) - Use the
  new atlaskit/help-layout

## 2.0.2

### Patch Changes

- [#3649](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/3649)
  [`ba2577fd3f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ba2577fd3f) - Bugfix
  feedback form

## 2.0.1

### Patch Changes

- [#3226](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/3226)
  [`0c532edf6e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0c532edf6e) - Use the
  'lodash' package instead of single-function 'lodash.\*' packages

## 2.0.0

### Major Changes

- [#3335](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/3335)
  [`87f4720f27`](https://bitbucket.org/atlassian/atlassian-frontend/commits/87f4720f27) - Officially
  dropping IE11 support, from this version onwards there are no warranties of the package working in
  IE11. For more information see:
  https://community.developer.atlassian.com/t/atlaskit-to-drop-support-for-internet-explorer-11-from-1st-july-2020/39534

### Patch Changes

- Updated dependencies

## 1.1.1

### Patch Changes

- [#3325](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/3325)
  [`789fe1c4b2`](https://bitbucket.org/atlassian/atlassian-frontend/commits/789fe1c4b2) - Updated
  feedback form

## 1.1.0

### Minor Changes

- [#2443](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/2443)
  [`0ae829a4ea`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0ae829a4ea) - EDM-648:
  Adds resizing and alignment to embed cards

### Patch Changes

- Updated dependencies

## 1.0.5

### Patch Changes

- [#3018](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/3018)
  [`b8034da50e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b8034da50e) - Fix
  flickering of the search result list. Updated the desing of the feedback form.

## 1.0.4

### Patch Changes

- [#2889](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/2889)
  [`cc14956821`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cc14956821) - Update all
  the theme imports to a path thats tree shakable

## 1.0.3

### Patch Changes

- [#2792](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/2792)
  [`1d3b23b682`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1d3b23b682) - Added link
  to external search site at the end of the search results list

## 1.0.2

### Patch Changes

- [#2677](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/2677)
  [`4560b65a4f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4560b65a4f) - upgrade
  react-transition-group to latest

## 1.0.1

### Patch Changes

- Updated dependencies

## 1.0.0

### Major Changes

- [#2439](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/2439)
  [`58cfa9cd97`](https://bitbucket.org/atlassian/atlassian-frontend/commits/58cfa9cd97) - Added unit
  test. Converted class components to functional components.

## 0.23.8

### Patch Changes

- [#2099](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/2099)
  [`131cee6d7a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/131cee6d7a) - Add
  missing tslib dependency

## 0.23.7

### Patch Changes

- [patch][f45c19a96e](https://bitbucket.org/atlassian/atlassian-frontend/commits/f45c19a96e):

  Remove unused dependencies- Updated dependencies
  [f45c19a96e](https://bitbucket.org/atlassian/atlassian-frontend/commits/f45c19a96e):
  - @atlaskit/help-article@1.0.5
  - @atlaskit/right-side-panel@0.3.3

## 0.23.6

### Patch Changes

- [patch][b9873fa1c6](https://bitbucket.org/atlassian/atlassian-frontend/commits/b9873fa1c6):

  Update style of related articles. Stick the searchbox to the top. Scroll content area to the top
  when the articleId changes

## 0.23.5

### Patch Changes

- [patch][6e2ae58903](https://bitbucket.org/atlassian/atlassian-frontend/commits/6e2ae58903):

  Fix style issues in search. Fix infinite loop in article view

## 0.23.4

### Patch Changes

- [patch][1c35cc419d](https://bitbucket.org/atlassian/atlassian-frontend/commits/1c35cc419d):

  Added related articles of an anrticle. Cleanup code.

## 0.23.3

### Patch Changes

- [patch][0aaad6b51f](https://bitbucket.org/atlassian/atlassian-frontend/commits/0aaad6b51f):

  Fixed issue in the search component. Added white background to the root div.

## 0.23.2

### Patch Changes

- [patch][46b52d2fb0](https://bitbucket.org/atlassian/atlassian-frontend/commits/46b52d2fb0):

  Search bug fixing

## 0.23.1

### Patch Changes

- [patch][e964238f73](https://bitbucket.org/atlassian/atlassian-frontend/commits/e964238f73):

  Fix SVG images for search

## 0.23.0

### Minor Changes

- [minor][d4b09c1cc4](https://bitbucket.org/atlassian/atlassian-frontend/commits/d4b09c1cc4):

  We added the search functionality

## 0.22.14

### Patch Changes

- [patch][6548261c9a](https://bitbucket.org/atlassian/atlassian-frontend/commits/6548261c9a):

  Remove namespace imports from React, ReactDom, and PropTypes- Updated dependencies
  [6548261c9a](https://bitbucket.org/atlassian/atlassian-frontend/commits/6548261c9a):
  - @atlaskit/docs@8.3.2
  - @atlaskit/analytics-next@6.3.5
  - @atlaskit/analytics@7.0.1
  - @atlaskit/button@13.3.7
  - @atlaskit/form@7.1.2
  - @atlaskit/icon@20.0.1
  - @atlaskit/item@11.0.1
  - @atlaskit/navigation@36.0.1
  - @atlaskit/page@11.0.12
  - @atlaskit/radio@3.1.9
  - @atlaskit/section-message@4.1.5
  - @atlaskit/textarea@2.2.4
  - @atlaskit/theme@9.5.1
  - @atlaskit/tooltip@15.2.3
  - @atlaskit/analytics-gas-types@4.0.13
  - @atlaskit/help-article@1.0.3
  - @atlaskit/right-side-panel@0.3.2
  - @atlaskit/quick-search@7.8.5

## 0.22.13

### Patch Changes

- [patch][8391da4a31](https://bitbucket.org/atlassian/atlassian-frontend/commits/8391da4a31):

  Fix content scrolling issue

## 0.22.12

### Patch Changes

- Updated dependencies
  [c0102a3ea2](https://bitbucket.org/atlassian/atlassian-frontend/commits/c0102a3ea2):
  - @atlaskit/analytics@7.0.0
  - @atlaskit/icon@20.0.0
  - @atlaskit/item@11.0.0
  - @atlaskit/navigation@36.0.0
  - @atlaskit/quick-search@7.8.4
  - @atlaskit/form@7.1.1
  - @atlaskit/section-message@4.1.4
  - @atlaskit/docs@8.3.1
  - @atlaskit/button@13.3.6
  - @atlaskit/radio@3.1.8
  - @atlaskit/tooltip@15.2.2
  - @atlaskit/help-article@1.0.2
  - @atlaskit/page@11.0.11
  - @atlaskit/right-side-panel@0.3.1

## 0.22.11

### Patch Changes

- [patch][1644406f8f](https://bitbucket.org/atlassian/atlassian-frontend/commits/1644406f8f):

  Fixed articles animation

## 0.22.10

### Patch Changes

- [patch][6c6712195a](https://bitbucket.org/atlassian/atlassian-frontend/commits/6c6712195a):

  Added animations to the related articles list-
  [patch][7f45f76c6a](https://bitbucket.org/atlassian/atlassian-frontend/commits/7f45f76c6a):

  Fixed animation when user opens an article

## 0.22.9

### Patch Changes

- [patch][f38777e561](https://bitbucket.org/atlassian/atlassian-frontend/commits/f38777e561):

  Added routeGroup and routeName props to the RelatedArticles component

## 0.22.8

### Patch Changes

- [patch][3125392e4c](https://bitbucket.org/atlassian/atlassian-frontend/commits/3125392e4c):

  fixed navigation

## 0.22.7

### Patch Changes

- [patch][83e3d4d079](https://bitbucket.org/atlassian/atlassian-frontend/commits/83e3d4d079):

  Updated Header styles

## 0.22.6

### Patch Changes

- [patch][3e8db7e22d](https://bitbucket.org/atlassian/atlassian-frontend/commits/3e8db7e22d):

  Added onRelatedArticlesShowMoreClick prop to the RelatedArticles Component. Fix bug in WasHelpful
  Form

## 0.22.5

### Patch Changes

- [patch][29a3b445e9](https://bitbucket.org/atlassian/atlassian-frontend/commits/29a3b445e9):

  Updated close button icon

## 0.22.4

### Patch Changes

- [patch][3007201575](https://bitbucket.org/atlassian/atlassian-frontend/commits/3007201575):

  Fix RelatedArticle DividerLine styles

## 0.22.3

### Patch Changes

- [patch][579fa3956c](https://bitbucket.org/atlassian/atlassian-frontend/commits/579fa3956c):

  Fix Article slide-in animation. Fix RelatedArticle Padding

## 0.22.2

### Patch Changes

- [patch][e5dedf3ee4](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e5dedf3ee4):

  ArticleListItem - Hide "article type header" if the type is not passed as a prop to the component
  or is invalid.

## 0.22.1

### Patch Changes

- [patch][e9d3baa181](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e9d3baa181):

  Bugfix - Fix RelatedArticles component

## 0.22.0

### Minor Changes

- [minor][748d654809](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/748d654809):

  Updated the design and behaviour of RelatedArticles component

## 0.21.9

### Patch Changes

- Updated dependencies
  [4a1af8b733](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4a1af8b733):
  - @atlaskit/help-article@1.0.0

## 0.21.8

### Patch Changes

- [patch][24865cfaff](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/24865cfaff):

  Pull in update to form to fix a bug which could cause the internal fieldId to be incorrectly set-
  Updated dependencies
  [24865cfaff](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/24865cfaff):

- Updated dependencies
  [24865cfaff](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/24865cfaff):
- Updated dependencies
  [24865cfaff](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/24865cfaff):
- Updated dependencies
  [24865cfaff](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/24865cfaff):
- Updated dependencies
  [24865cfaff](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/24865cfaff):
- Updated dependencies
  [24865cfaff](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/24865cfaff):
- Updated dependencies
  [24865cfaff](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/24865cfaff):
- Updated dependencies
  [24865cfaff](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/24865cfaff):
- Updated dependencies
  [24865cfaff](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/24865cfaff):
  - @atlaskit/quick-search@7.8.2
  - @atlaskit/tooltip@15.2.0
  - @atlaskit/analytics-next@6.3.3
  - @atlaskit/form@7.0.0
  - @atlaskit/radio@3.1.5
  - @atlaskit/item@10.2.0
  - @atlaskit/navigation@35.3.0
  - @atlaskit/textarea@2.2.3

## 0.21.7

### Patch Changes

- [patch][9f54cbb921](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9f54cbb921):

  Added onBackButtonClick prop. Enable back button click function only after fade-in animation

## 0.21.6

### Patch Changes

- [patch][d752bf7ae9](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d752bf7ae9):

  Dependency bump atlaskit/help-article

## 0.21.5

### Patch Changes

- [patch][dfe328a14b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/dfe328a14b):

  Updated dependency @atlaskit/help-article

## 0.21.4

### Patch Changes

- [patch][86198c3e5d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/86198c3e5d):

  Bugfix - Fix voice-over accessibility issues

## 0.21.3

### Patch Changes

- [patch][da00b546cb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/da00b546cb):

  Bugfix - Hide DefaultContent if an article is fully visible

## 0.21.2

### Patch Changes

- [patch][bb95b5ff7e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/bb95b5ff7e):

  Updated dependency help-article

## 0.21.1

### Patch Changes

- [patch][bd17edc20c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/bd17edc20c):

  Bugfix - hide back button if therere is only one article in the history and there isn't default
  content

## 0.21.0

### Minor Changes

- [minor][e3b6e83622](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e3b6e83622):

  Added onArticleRenderBegin and onArticleRenderDone props

## 0.20.14

- Updated dependencies
  [87d67944cc](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/87d67944cc):
  - @atlaskit/help-article@0.7.0

## 0.20.13

### Patch Changes

- [patch][35236f6049](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/35236f6049):

  Don't render DefaultContent if is Null

## 0.20.12

### Patch Changes

- [patch][bf5be91872](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/bf5be91872):

  handle rejected getArticle promises

## 0.20.11

### Patch Changes

- [patch][48cd7f3d35](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/48cd7f3d35):

  Updated atlaskit/help-article dependency

## 0.20.10

### Patch Changes

- [patch][d951057197](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d951057197):

  Updated dependency atlaskit/help-article

## 0.20.9

### Patch Changes

- [patch][90a14c313d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/90a14c313d):

  Fix type errors

- Updated dependencies
  [17445706d3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/17445706d3):
  - @atlaskit/help-article@0.6.0

## 0.20.8

### Patch Changes

- [patch][5027c848f4](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/5027c848f4):

  changed scrollTo for sctollTop (not supported in IE11 and edge)

## 0.20.7

### Patch Changes

- [patch][89c775c2eb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/89c775c2eb):

  fix animation when ArticleComponent mounts

## 0.20.6

- Updated dependencies
  [49c89962de](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/49c89962de):
  - @atlaskit/right-side-panel@0.3.0

## 0.20.5

### Patch Changes

- [patch][35d2229b2a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/35d2229b2a):

  Adding missing license to packages and update to Copyright 2019 Atlassian Pty Ltd.

## 0.20.4

### Patch Changes

- [patch][edd83f6f68](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/edd83f6f68):

  Fix ArticleContent Animation

## 0.20.3

### Patch Changes

- [patch][acbc924e23](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/acbc924e23):

  Improved ArticleContent animations

## 0.20.2

### Patch Changes

- [patch][a2d0043716](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a2d0043716):

  Updated version of analytics-next to fix potential incompatibilities with TS 3.6

## 0.20.1

### Patch Changes

- [patch][e1de95957a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e1de95957a):

  changed action value 'click' to 'clicked'

## 0.20.0

### Minor Changes

- [minor][de49038228](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/de49038228):

  Added onRelatedArticlesListItemClick Prop to RelatedArticles and ArticleListItem

## 0.19.2

### Patch Changes

- [patch][e1cf991123](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e1cf991123):

  Removed exported interfaces

## 0.19.1

### Patch Changes

- [patch][9891d2418d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9891d2418d):

  Fixed exports and onClick event of RelatedArticles

## 0.19.0

### Minor Changes

- [minor][7736e89a16](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7736e89a16):

  Added loading state for RelatedArticleList

## 0.18.1

### Patch Changes

- [patch][93f0ff1a1f](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/93f0ff1a1f):

  Fix toggle related articles

## 0.18.0

### Minor Changes

- [minor][d4b481ebad](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d4b481ebad):

  Exposed RelatedArticles component and ArticleItem interface

## 0.17.4

### Patch Changes

- [patch][22d5dbc2bb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/22d5dbc2bb):

  fixed CSS issue of the ArticleListItem icons

## 0.17.3

### Patch Changes

- [patch][c0c49e4c2b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c0c49e4c2b):

  CSS fixes + added link icon to ArticleListItem

## 0.17.2

### Patch Changes

- [patch][a171dec505](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a171dec505):

  fix onWasHelpfulNoButtonClick prop

## 0.17.1

- Updated dependencies
  [617591dd61](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/617591dd61):
  - @atlaskit/right-side-panel@0.2.0

## 0.17.0

### Minor Changes

- [minor][67bb0eb7da](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/67bb0eb7da):

  Added articleIdSetter prop and updated the article navigation logic

## 0.16.1

### Patch Changes

- [patch][dbd5ab6c91](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/dbd5ab6c91):

  Added href prop to ArticleListComponent

## 0.16.0

### Minor Changes

- [minor][23349602c7](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/23349602c7):

  Added Footer and fixed CSS issues

## 0.15.0

### Minor Changes

- [minor][eb130ee556](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/eb130ee556):

  Added analytics event to onclick event in ArticleListItem

## 0.14.5

### Patch Changes

- [patch][9c28ef71fe](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9c28ef71fe):

  Add missing peerDependency in package.json

## 0.14.4

### Patch Changes

- [patch][097b696613](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/097b696613):

  Components now depend on TS 3.6 internally, in order to fix an issue with TS resolving
  non-relative imports as relative imports

## 0.14.3

### Patch Changes

- [patch][9e23c34ccb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9e23c34ccb):

  Use generic types instead of type annotations for styles-components

## 0.14.2

### Patch Changes

- [patch][ecca4d1dbb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ecca4d1dbb):

  Upgraded Typescript to 3.3.x

## 0.14.1

### Patch Changes

- [patch][926b43142b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/926b43142b):

  Analytics-next has been converted to Typescript. Typescript consumers will now get static type
  safety. Flow types are no longer provided. No behavioural changes.

  **Breaking changes**
  - `withAnalyticsForSumTypeProps` alias has been removed, please use `withAnalyticsEvents`
  - `AnalyticsContextWrappedComp` alias has been removed, please use `withAnalyticsContext`

  **Breaking changes to TypeScript annotations**
  - `withAnalyticsEvents` now infers proptypes automatically, consumers no longer need to provide
    props as a generic type.
  - `withAnalyticsContext` now infers proptypes automatically, consumers no longer need to provide
    props as a generic type.
  - Type `WithAnalyticsEventProps` has been renamed to `WithAnalyticsEventsProps` to match source
    code
  - Type `CreateUIAnalyticsEventSignature` has been renamed to `CreateUIAnalyticsEvent` to match
    source code
  - Type `UIAnalyticsEventHandlerSignature` has been renamed to `UIAnalyticsEventHandler` to match
    source code
  - Type `AnalyticsEventsPayload` has been renamed to `AnalyticsEventPayload`
  - Type `ObjectType` has been removed, please use `Record<string, any>` or `[key: string]: any`
  - Type `UIAnalyticsEventInterface` has been removed, please use `UIAnalyticsEvent`
  - Type `AnalyticsEventInterface` has been removed, please use `AnalyticsEvent`
  - Type `CreateAndFireEventFunction` removed and should now be inferred by TypeScript
  - Type `AnalyticsEventUpdater` removed and should now be inferred by TypeScript

## 0.14.0

### Minor Changes

- [minor][30d333543b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/30d333543b):

  Fixed articles navigation

## 0.13.1

### Patch Changes

- [patch][95cbef78d5](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/95cbef78d5):

  Updated ArticleListItem Title color

## 0.13.0

### Minor Changes

- [minor][5141af87be](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/5141af87be):

  Updated design and expose ArticleListItem

## 0.12.0

### Minor Changes

- [minor][7880462487](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7880462487):

  Updated design. Added new props related to feedback from

## 0.11.4

### Patch Changes

- [patch][9f8ab1084b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9f8ab1084b):

  Consume analytics-next ts type definitions as an ambient declaration.

## 0.11.3

### Patch Changes

- [patch][d0db01b410](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d0db01b410):

  TypeScript users of withAnalyticsEvents and withAnalyticsContext are now required to provide props
  as a generic type. This is so that TypeScript can correctly calculate the props and defaultProps
  of the returned component.

  Before:

  ```typescript
  withAnalyticsEvents()(Button) as ComponentClass<Props>;
  ```

  After:

  ```typescript
  withAnalyticsEvents<Props>()(Button);
  ```

## 0.11.2

- Updated dependencies
  [06326ef3f7](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/06326ef3f7):
  - @atlaskit/docs@8.1.3
  - @atlaskit/form@6.1.1
  - @atlaskit/item@10.0.5
  - @atlaskit/navigation@35.1.8
  - @atlaskit/radio@3.0.6
  - @atlaskit/section-message@4.0.5
  - @atlaskit/tooltip@15.0.2
  - @atlaskit/quick-search@7.5.1
  - @atlaskit/icon@19.0.0

## 0.11.1

- Updated dependencies
  [07c2c73a69](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/07c2c73a69):
  - @atlaskit/help-article@0.5.0

## 0.11.0

### Minor Changes

- [minor][a9001be8fd](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a9001be8fd):

  Updated examples. Renamed component and references from help-panel to help

## 0.9.0

### Minor Changes

- [minor][ed8ef1f7af](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ed8ef1f7af):

  updated help-article version and fix some IE11 CSS issues

## 0.8.5

### Patch Changes

- [patch][0f869bb237](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0f869bb237):

  fix loading error state

## 0.8.4

### Patch Changes

- [patch][2870381e09](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/2870381e09):

  fix IE11 styles issues

## 0.8.3

### Patch Changes

- [patch][e4ecf9b50e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e4ecf9b50e):

  Fix CSS issues. Display loading state only 1000ms after the request was made

## 0.8.2

### Patch Changes

- [patch][4534dc3d51](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4534dc3d51):

  Fix for dependency on @atlaskit/tooltip

## 0.8.1

- Updated dependencies
  [cfc3c8adb3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/cfc3c8adb3):
  - @atlaskit/docs@8.1.2
  - @atlaskit/form@6.0.5
  - @atlaskit/item@10.0.2
  - @atlaskit/navigation@35.1.5
  - @atlaskit/radio@3.0.3
  - @atlaskit/section-message@4.0.2
  - @atlaskit/quick-search@7.4.1
  - @atlaskit/icon@18.0.0

## 0.8.0

### Minor Changes

- [minor][26759e6bf3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/26759e6bf3):

  Updated help-article version

## 0.7.0

### Minor Changes

- [minor][91136c9a7a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/91136c9a7a):

  Added loading and error state

## 0.6.0

### Minor Changes

- [minor][6fa3249843](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6fa3249843):

  Added tooltip and hover state to close button. Updated panel width

## 0.5.8

- [patch][b0ef06c685](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b0ef06c685):
  - This is just a safety release in case anything strange happened in in the previous one. See Pull
    Request #5942 for details

## 0.5.7

- Updated dependencies
  [1da5351f72](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1da5351f72):
  - @atlaskit/form@6.0.3
  - @atlaskit/radio@3.0.0

## 0.5.6

- Updated dependencies
  [3af5a7e685](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3af5a7e685):
  - @atlaskit/navigation@35.1.3
  - @atlaskit/page@11.0.0

## 0.5.5

- Updated dependencies
  [6dd86f5b07](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6dd86f5b07):
  - @atlaskit/form@6.0.2
  - @atlaskit/icon@17.1.1
  - @atlaskit/navigation@35.1.2
  - @atlaskit/theme@9.0.2
  - @atlaskit/help-article@0.4.4
  - @atlaskit/section-message@4.0.0

## 0.5.4

- [patch][84b7ee2f8b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/84b7ee2f8b):
  - fix articles loading when the articleId changes

## 0.5.3

- [patch][45f063521d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/45f063521d):
  - Updated dependencies

## 0.5.2

- [patch][d1854796ae](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d1854796ae):
  - Updated dependencies

## 0.5.1

- [patch][ccacfe8570](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ccacfe8570):
  - Updated help-article version

## 0.5.0

- [minor][88b9f3568b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/88b9f3568b):
  - Update transition configuration of the panel. If the initial value of isOpen is true, fire
    analytics event and request the article

## 0.4.2

- [patch][4053dcd740](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4053dcd740):
  - added close button and styles for header when the component renders the default content

## 0.4.1

- [patch][a77b18b718](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a77b18b718):
  - fix - Display DefaultContent

## 0.4.0

- [minor][f479974eb4](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f479974eb4):
  - Added version.json and update analytics.json to read the info from there

## 0.3.0

- [minor][875ff270e8](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/875ff270e8):
  - Use @atlaskit/help-article instead of custom component

## 0.2.0

- [minor][e6b180d4cd](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e6b180d4cd):
  - First release of global-help

- [major] First release of global-help
