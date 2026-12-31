# @atlaskit/editor-plugin-loom

## 44.0.0

### Patch Changes

- Updated dependencies

## 43.0.0

### Patch Changes

- Updated dependencies

## 42.0.0

### Patch Changes

- Updated dependencies

## 41.0.2

### Patch Changes

- Updated dependencies

## 41.0.1

### Patch Changes

- [`4574ee7e88483`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4574ee7e88483) -
  Enable noUncheckedIndexedAccess in 72 Editor workspaces.
- Updated dependencies

## 41.0.0

### Patch Changes

- Updated dependencies

## 40.0.1

### Patch Changes

- [`44f33b3bbd30e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/44f33b3bbd30e) -
  [ux] Update the pinned editor toolbar Loom button tooltip to "Record a Loom video" behind
  `twc_growth_loom_conf_pinned_toolbar`.
- Updated dependencies

## 40.0.0

### Patch Changes

- [`bc34a9782878a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bc34a9782878a) -
  Upgrade the Loom recorder SDK dependency to ^4.15.0. Workspace membership retry after a
  first-party join remains opt-in.
- Updated dependencies

## 39.0.0

### Patch Changes

- Updated dependencies

## 38.0.1

### Patch Changes

- Updated dependencies

## 38.0.0

### Minor Changes

- [`970047364bc3b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/970047364bc3b) -
  Add optional recording continuation context for the twc_growth_loom_conf_pinned_toolbar
  experiment.

### Patch Changes

- Updated dependencies

## 37.0.1

### Patch Changes

- [`f5affe005d912`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f5affe005d912) -
  Remove redundant Emotion JSX helpers in files that use React for JSX.
- Updated dependencies

## 37.0.0

### Patch Changes

- Updated dependencies

## 36.0.0

### Patch Changes

- Updated dependencies

## 35.3.1

### Patch Changes

- [`8bdae43216aac`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8bdae43216aac) -
  Set `registeredKey` on legacy quick insert items and toolbar `+` items: the key of the matching
  item in the registered quick insert menu, so analytics can name native items the same way in both
  menus.
- Updated dependencies

## 35.3.0

### Minor Changes

- [`3ca2eac758a00`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3ca2eac758a00) -
  Reuse NativeEmbed resolution to keep recorded Loom videos inside the nearest schema-supported
  block container when twc_growth_loom_conf_pinned_toolbar is enabled.

## 35.2.0

### Minor Changes

- [`c6f80db27a1ab`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c6f80db27a1ab) -
  Add contextual recorder launch and pinned-toolbar funnel instrumentation behind
  twc_growth_loom_conf_pinned_toolbar. Share the block insertion callback with existing recorder
  entry points so contextual analytics reports accepted insertions without changing placement.

## 35.1.0

### Minor Changes

- [`9f7771fd64312`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9f7771fd64312) -
  Pass the pinned-toolbar surface to custom Loom button renderers behind
  twc_growth_loom_conf_pinned_toolbar so products can exclude cross-sell entry points.
- [`573deac034d8c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/573deac034d8c) -
  Use block-aware Loom recording insertion across editor entry points behind
  twc_growth_loom_conf_pinned_toolbar. Map the post-insertion cursor through all transaction steps.

## 35.0.0

### Patch Changes

- Updated dependencies

## 34.0.0

### Patch Changes

- Updated dependencies

## 33.1.0

### Minor Changes

- [`c13b574ab38d2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c13b574ab38d2) -
  Declare the workspace dependencies used by package source and emitted types so isolated
  installations can resolve them.

### Patch Changes

- Updated dependencies

## 33.0.0

### Patch Changes

- Updated dependencies

## 32.1.0

### Minor Changes

- [`359422f69ffa7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/359422f69ffa7) -
  Add a pinned primary-toolbar Loom button beside media behind twc_growth_loom_conf_pinned_toolbar,
  reusing existing recording and access actions. Use “Record a Loom” for the pinned button tooltip
  and accessible label while preserving the overflow menu wording.

  Add an optional editorAppearance plugin option to register the pinned entry point only for page
  editors, supporting full-page, full-width, and max appearances.

  Centralize Loom toolbar keys and ranks and render its responsive container in the registered
  group, while omitting the entire group when product eligibility hides the button.

### Patch Changes

- Updated dependencies

## 32.0.2

### Patch Changes

- [`ce5f97ab62e45`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ce5f97ab62e45) -
  [EDITOR-9779] Apply Hello slash menu naming and ranking behind platform_editor_slash_command:
  rename the Loom record item to "Loom" and Insert Confluence list to "Confluence list", rank Assets
  after the Spaces items in Data and charts, and stop forcing Smart button into Structure
- Updated dependencies

## 32.0.1

### Patch Changes

- Updated dependencies

## 32.0.0

### Patch Changes

- Updated dependencies

## 31.0.0

### Patch Changes

- Updated dependencies

## 30.0.0

### Patch Changes

- Updated dependencies

## 29.0.0

### Patch Changes

- Updated dependencies

## 28.0.1

### Patch Changes

- [`bbbf2f64617dd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bbbf2f64617dd) -
  Slash menu visual tweaks under platform_editor_slash_command: show View more when a search has
  matches, use color.icon for item icons, rename the Other section to Other elements, and use
  sentence case for the Block template gallery title
- Updated dependencies

## 28.0.0

### Patch Changes

- Updated dependencies

## 27.0.0

### Patch Changes

- Updated dependencies

## 26.0.0

### Patch Changes

- Updated dependencies

## 25.0.0

### Patch Changes

- [`198417f90be8b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/198417f90be8b) -
  Register Loom in the slash menu after successful late initialization when
  platform_editor_slash_command is enabled, placing it last in Create with its designed image and
  description preview. Use the shared Create ranks for Confluence and linking-platform extensions.
- Updated dependencies

## 24.0.0

### Patch Changes

- Updated dependencies

## 23.0.0

### Patch Changes

- Updated dependencies

## 22.0.0

### Patch Changes

- Updated dependencies

## 21.0.1

### Patch Changes

- Updated dependencies

## 21.0.0

### Patch Changes

- Updated dependencies

## 20.0.2

### Patch Changes

- Updated dependencies

## 20.0.1

### Patch Changes

- Updated dependencies

## 20.0.0

### Patch Changes

- Updated dependencies

## 19.0.0

### Patch Changes

- Updated dependencies

## 18.0.0

### Patch Changes

- Updated dependencies

## 17.0.1

### Patch Changes

- [`656801b9e097c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/656801b9e097c) -
  VOLTC-331 - Migrate updated package usage in platform/editor: rewrite barrel imports of
  voltCompliant provider packages to deep/subpath imports (consumer-side debarrel). No public API
  changes.
- Updated dependencies

## 17.0.0

### Patch Changes

- Updated dependencies

## 16.0.1

### Patch Changes

- [`3a4c286fdb8c1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3a4c286fdb8c1) -
  Add registry-backed Quick Insert search matching under the existing
  `platform_editor_slash_command` experiment. Make native, provider, and extension registered Quick
  Insert items searchable.
- Updated dependencies

## 16.0.0

### Patch Changes

- Updated dependencies

## 15.0.1

### Patch Changes

- [`7087f393ec725`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7087f393ec725) -
  Add the categorized registered Quick Insert browse experience with representative native elements
- Updated dependencies

## 15.0.0

### Patch Changes

- Updated dependencies

## 14.1.1

### Patch Changes

- Updated dependencies

## 14.1.0

### Minor Changes

- [`51c33ef5349b6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/51c33ef5349b6) -
  Enable compatibility with React 19.2.0

### Patch Changes

- Updated dependencies

## 14.0.4

### Patch Changes

- Updated dependencies

## 14.0.3

### Patch Changes

- Updated dependencies

## 14.0.2

### Patch Changes

- [`1252f81a90302`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1252f81a90302) -
  bump Loom SDK version to 4.12.4

## 14.0.1

### Patch Changes

- Updated dependencies

## 14.0.0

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

## 13.0.1

### Patch Changes

- [`6a684f522547d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6a684f522547d) -
  Bump @loomhq/record-sdk from ^4.11.0 to ^4.12.2
- Updated dependencies

## 13.0.0

### Patch Changes

- Updated dependencies

## 12.1.1

### Patch Changes

- Updated dependencies

## 12.1.0

### Minor Changes

- [`a94a013546f69`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a94a013546f69) -
  Autofix: add explicit package exports (barrel removal)

### Patch Changes

- Updated dependencies

## 12.0.0

### Major Changes

- [`901c87a57486e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/901c87a57486e) -
  Removed `react-intl-next` alias and replaced all usages with `react-intl` directly.

  What changed: The `react-intl-next` npm alias (which resolved to `react-intl@^5`) has been
  removed. All imports now reference `react-intl` directly, and `peerDependencies` have been updated
  to `"^5.25.1 || ^6.0.0 || ^7.0.0"`.

  How consumer should update their code: Ensure `react-intl` is installed at a version satisfying
  `^5.25.1 || ^6.0.0 || ^7.0.0`. If your application was using `react-intl-next` as an npm alias, it
  can be safely removed. Replace any remaining `react-intl-next` imports with `react-intl`.

### Patch Changes

- Updated dependencies

## 11.0.0

### Patch Changes

- Updated dependencies

## 10.0.9

### Patch Changes

- Updated dependencies

## 10.0.8

### Patch Changes

- [`7b7c52dff5d7d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7b7c52dff5d7d) -
  Fix eslint violations for type import syntax
- Updated dependencies

## 10.0.7

### Patch Changes

- [`14803a836f641`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/14803a836f641) -
  Update README.md and 0-intro.tsx
- Updated dependencies

## 10.0.6

### Patch Changes

- Updated dependencies

## 10.0.5

### Patch Changes

- Updated dependencies

## 10.0.4

### Patch Changes

- [`0ac2996d45192`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0ac2996d45192) -
  bump @loomhq/record-sdk to 4.10.4
- Updated dependencies

## 10.0.3

### Patch Changes

- [`35acd60437810`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/35acd60437810) -
  Bump Loom SDK to 4.10.1
- Updated dependencies

## 10.0.2

### Patch Changes

- Updated dependencies

## 10.0.1

### Patch Changes

- Updated dependencies

## 10.0.0

### Patch Changes

- Updated dependencies

## 9.3.4

### Patch Changes

- Updated dependencies

## 9.3.3

### Patch Changes

- [`52d4b8fab3118`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/52d4b8fab3118) -
  Add platform_editor_toolbar_hide_overflow_menu experiment, add logic to hide menu button if there
  are no menu items rendered
- Updated dependencies

## 9.3.2

### Patch Changes

- Updated dependencies

## 9.3.1

### Patch Changes

- [`1afb6245bcc95`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1afb6245bcc95) -
  Bump loom SDK to 4.9.0, this removes the camera off experiment and integrates into
  https://console.statsig.com/LqivKg6ADZZaGczRfBKfX/experiments/twcg-1211_reducing_friction_at_sdk_launch/setup

## 9.3.0

### Minor Changes

- [`39df87fc857cb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/39df87fc857cb) -
  Clean up flag to roll out accessibility improvement to dropdown menus.

## 9.2.0

### Minor Changes

- [`83fbd93f6a060`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/83fbd93f6a060) -
  Bump @loomhq/record-sdk to 4.8.0 and @loomhq/lens to 12.13.0

## 9.1.2

### Patch Changes

- Updated dependencies

## 9.1.1

### Patch Changes

- Updated dependencies

## 9.1.0

### Minor Changes

- [`6e8029473620b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6e8029473620b) -
  [EDITOR-4496] clean up experiment platform_editor_toolbar_aifc_patch_3 and remove view-mode plugin
  dependency from loom plugin

### Patch Changes

- Updated dependencies

## 9.0.4

### Patch Changes

- [`8708f328d5db6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8708f328d5db6) -
  Clean up platform_editor_toolbar_aifc_overflow_menu_update feature gate
- Updated dependencies

## 9.0.3

### Patch Changes

- Updated dependencies

## 9.0.2

### Patch Changes

- [`1265c260f9bad`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1265c260f9bad) -
  [ED-29455] clean up experiment platform_editor_toolbar_migrate_loom
- Updated dependencies

## 9.0.1

### Patch Changes

- Updated dependencies

## 9.0.0

### Patch Changes

- Updated dependencies

## 8.1.0

### Minor Changes

- [`82d57d01a0f61`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/82d57d01a0f61) -
  Distinguish between collab offline and internet offline cases for connectivity mode

### Patch Changes

- Updated dependencies

## 8.0.20

### Patch Changes

- Updated dependencies

## 8.0.19

### Patch Changes

- Updated dependencies

## 8.0.18

### Patch Changes

- Updated dependencies

## 8.0.17

### Patch Changes

- [`5baa955ebe237`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5baa955ebe237) -
  Add new menu section for all extensions (inc. loom and 1p, 3p extensions), add logic to hide menu
  button completely when there are no menu-sections with no menu-items associated with it
- Updated dependencies

## 8.0.16

### Patch Changes

- Updated dependencies

## 8.0.15

### Patch Changes

- Updated dependencies

## 8.0.14

### Patch Changes

- Updated dependencies

## 8.0.13

### Patch Changes

- Updated dependencies

## 8.0.12

### Patch Changes

- Updated dependencies

## 8.0.11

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

- [`ef001bf65d48f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ef001bf65d48f) -
  Remove usage of `platform_editor_toolbar_aifc` inside editor packages - instead rely on checking
  for new toolbar plugin option, make `enableNewToolbarExperience` mandatory for consumers to opt in
  to new toolbar experience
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

- Updated dependencies

## 8.0.3

### Patch Changes

- Updated dependencies

## 8.0.2

### Patch Changes

- Updated dependencies

## 8.0.1

### Patch Changes

- Updated dependencies

## 8.0.0

### Patch Changes

- Updated dependencies

## 7.1.3

### Patch Changes

- [`ab0293065a3db`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ab0293065a3db) -
  Bump @loomhq/record-sdk to ^4.2.3 and update imports

## 7.1.2

### Patch Changes

- Updated dependencies

## 7.1.1

### Patch Changes

- [`7e4750e649998`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7e4750e649998) -
  Hide Menu section for loom and pinning when in view mode
- Updated dependencies

## 7.1.0

### Minor Changes

- [`4edb2aee0da9c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4edb2aee0da9c) -
  Add conditionalHooksFactory and migrate usage of useSharedPluginStateSelector to useEditorToolbar
  and useSharedPluginStateWithSelector

### Patch Changes

- Updated dependencies

## 7.0.0

### Patch Changes

- Updated dependencies

## 6.0.6

### Patch Changes

- [`c0113eeccb2df`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c0113eeccb2df) -
  [ux] ED-29120 add a new config option for default editor preset
  (`toolbar.enableNewToolbarExperience`) which allows the new toolbar to be disabled. This is needed
  for editors that can't be excluded at the experiment level.
- Updated dependencies

## 6.0.5

### Patch Changes

- [`0812ff5bd7bd1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0812ff5bd7bd1) -
  Dont render menu sections in live view
- Updated dependencies

## 6.0.4

### Patch Changes

- [`555ac8f256674`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/555ac8f256674) -
  Update menu item icon size to small, tweak paddings and font styles
- Updated dependencies

## 6.0.3

### Patch Changes

- [`db97eb262cc5a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/db97eb262cc5a) -
  replace platform_editor_toolbar_aifc with separate experiements for jira and confluence
- Updated dependencies

## 6.0.2

### Patch Changes

- Updated dependencies

## 6.0.1

### Patch Changes

- Updated dependencies

## 6.0.0

### Patch Changes

- Updated dependencies

## 5.1.6

### Patch Changes

- Updated dependencies

## 5.1.5

### Patch Changes

- [`a024ea6d25dc1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a024ea6d25dc1) -
  [ED-29106] cleans up usages of sharedPluginStateHookMigratorFactory
- Updated dependencies

## 5.1.4

### Patch Changes

- [`4ef462fecb522`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4ef462fecb522) -
  [ux] [ED-29003] Register loom component as a dropdown menu item in overflow menu
- Updated dependencies

## 5.1.3

### Patch Changes

- [`265c1bf0cefa4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/265c1bf0cefa4) -
  Sorted type and interface props to improve Atlaskit docs
- Updated dependencies

## 5.1.2

### Patch Changes

- Updated dependencies

## 5.1.1

### Patch Changes

- Updated dependencies

## 5.1.0

### Minor Changes

- [#189314](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/189314)
  [`22c6251496010`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/22c6251496010) -
  Exported missing types that were already being inferred from existing exports

### Patch Changes

- Updated dependencies

## 5.0.1

### Patch Changes

- [#182839](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/182839)
  [`81f1c3383bdab`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/81f1c3383bdab) -
  refactor: use useSharedPluginStateWithSelector instead of useSharedPluginStateSelector
- Updated dependencies

## 5.0.0

### Major Changes

- [#181024](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/181024)
  [`8e80c487ca307`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8e80c487ca307) - ##
  Make `@atlaskit/editor-common` a peer dependency

  **WHAT:** `@atlaskit/editor-common` has been moved from `dependencies` to `peerDependencies` in
  all editor plugin packages.

  **WHY:** This change ensures that only a single version of `@atlaskit/editor-common` is used in
  consuming applications, preventing issues caused by multiple versions of singleton libraries (such
  as context mismatches or duplicated state). This is especially important for packages that rely on
  shared context or singletons.

  **HOW TO ADJUST:**
  - Consumers must now explicitly install `@atlaskit/editor-common` in their own project if they use
    any of these editor plugins.
  - Ensure the version you install matches the version required by the plugins.
  - You can use the
    [`check-peer-dependencies`](https://www.npmjs.com/package/check-peer-dependencies) package to
    verify that all required peer dependencies are installed and compatible.
  - Example install command:
    ```
    npm install @atlaskit/editor-common
    ```
    or
    ```
    yarn add @atlaskit/editor-common
    ```

  **Note:** This is a breaking change. If `@atlaskit/editor-common` is not installed at the
  application level, you may see errors or unexpected behavior.

### Patch Changes

- Updated dependencies

## 4.1.7

### Patch Changes

- Updated dependencies

## 4.1.6

### Patch Changes

- Updated dependencies

## 4.1.5

### Patch Changes

- Updated dependencies

## 4.1.4

### Patch Changes

- Updated dependencies

## 4.1.3

### Patch Changes

- [#152768](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/152768)
  [`2e80bc703b181`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2e80bc703b181) -
  [ED-27555] Migrate to useSharedPluginStateSelector for insert-block, layout, loom plugins
- Updated dependencies

## 4.1.2

### Patch Changes

- Updated dependencies

## 4.1.1

### Patch Changes

- Updated dependencies

## 4.1.0

### Minor Changes

- [#149226](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/149226)
  [`a92babbc8695e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a92babbc8695e) -
  [https://product-fabric.atlassian.net/browse/ED-27660](ED-27660) - move editor loom plugin options
  to @atlassian/confluence-presets

## 4.0.14

### Patch Changes

- [#142932](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/142932)
  [`15a1a0f2b9ee0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/15a1a0f2b9ee0) -
  NO-ISSUE: Add min-width to Loom and AI icons so that they don't bleed out when there isn't enough
  space in the Primary Toolbar.
- Updated dependencies

## 4.0.13

### Patch Changes

- Updated dependencies

## 4.0.12

### Patch Changes

- Updated dependencies

## 4.0.11

### Patch Changes

- Updated dependencies

## 4.0.10

### Patch Changes

- Updated dependencies

## 4.0.9

### Patch Changes

- Updated dependencies

## 4.0.8

### Patch Changes

- Updated dependencies

## 4.0.7

### Patch Changes

- Updated dependencies

## 4.0.6

### Patch Changes

- Updated dependencies

## 4.0.5

### Patch Changes

- Updated dependencies

## 4.0.4

### Patch Changes

- [#120533](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/120533)
  [`f1bec731e278f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f1bec731e278f) -
  Adds a `sideEffects` field to ensure this package does not have Compiled styles tree-shaken in the
  future to avoid an accidental regression.

  This is related to
  https://community.developer.atlassian.com/t/rfc-73-migrating-our-components-to-compiled-css-in-js/85953

## 4.0.3

### Patch Changes

- Updated dependencies

## 4.0.2

### Patch Changes

- Updated dependencies

## 4.0.1

### Patch Changes

- Updated dependencies

## 4.0.0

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

## 3.3.9

### Patch Changes

- Updated dependencies

## 3.3.8

### Patch Changes

- Updated dependencies

## 3.3.7

### Patch Changes

- Updated dependencies

## 3.3.6

### Patch Changes

- Updated dependencies

## 3.3.5

### Patch Changes

- Updated dependencies

## 3.3.4

### Patch Changes

- Updated dependencies

## 3.3.3

### Patch Changes

- Updated dependencies

## 3.3.2

### Patch Changes

- Updated dependencies

## 3.3.1

### Patch Changes

- Updated dependencies

## 3.3.0

### Minor Changes

- [#105322](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/105322)
  [`8876083532adc`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8876083532adc) -
  Bumped editor-prosemirror version to 7.0.0

### Patch Changes

- Updated dependencies

## 3.2.4

### Patch Changes

- Updated dependencies

## 3.2.3

### Patch Changes

- Updated dependencies

## 3.2.2

### Patch Changes

- Updated dependencies

## 3.2.1

### Patch Changes

- Updated dependencies

## 3.2.0

### Minor Changes

- [#109060](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/109060)
  [`4660ec858a305`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4660ec858a305) -
  Update `React` from v16 to v18

### Patch Changes

- Updated dependencies

## 3.1.37

### Patch Changes

- Updated dependencies

## 3.1.36

### Patch Changes

- Updated dependencies

## 3.1.35

### Patch Changes

- Updated dependencies

## 3.1.34

### Patch Changes

- Updated dependencies

## 3.1.33

### Patch Changes

- Updated dependencies

## 3.1.32

### Patch Changes

- Updated dependencies

## 3.1.31

### Patch Changes

- Updated dependencies

## 3.1.30

### Patch Changes

- Updated dependencies

## 3.1.29

### Patch Changes

- Updated dependencies

## 3.1.28

### Patch Changes

- Updated dependencies

## 3.1.27

### Patch Changes

- Updated dependencies

## 3.1.26

### Patch Changes

- Updated dependencies

## 3.1.25

### Patch Changes

- Updated dependencies

## 3.1.24

### Patch Changes

- Updated dependencies

## 3.1.23

### Patch Changes

- [#174866](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/174866)
  [`f942caa52a5dd`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f942caa52a5dd) -
  [ux] Disable the loom plugin while offline.
- Updated dependencies

## 3.1.22

### Patch Changes

- Updated dependencies

## 3.1.21

### Patch Changes

- Updated dependencies

## 3.1.20

### Patch Changes

- [#170473](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/170473)
  [`2c463f9682286`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2c463f9682286) -
  ED-25813: refactors plugins to meet folder standards
- Updated dependencies

## 3.1.19

### Patch Changes

- Updated dependencies

## 3.1.18

### Patch Changes

- Updated dependencies

## 3.1.17

### Patch Changes

- Updated dependencies

## 3.1.16

### Patch Changes

- Updated dependencies

## 3.1.15

### Patch Changes

- Updated dependencies

## 3.1.14

### Patch Changes

- Updated dependencies

## 3.1.13

### Patch Changes

- Updated dependencies

## 3.1.12

### Patch Changes

- Updated dependencies

## 3.1.11

### Patch Changes

- Updated dependencies

## 3.1.10

### Patch Changes

- [#158883](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/158883)
  [`f0e2b3da18c56`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f0e2b3da18c56) -
  ED-24719 Clean up platform.editor.plugin.loom.responsive-menu_4at4a FF

## 3.1.9

### Patch Changes

- Updated dependencies

## 3.1.8

### Patch Changes

- Updated dependencies

## 3.1.7

### Patch Changes

- [#157550](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/157550)
  [`57749c4f9fd9f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/57749c4f9fd9f) -
  Add disabled color to Loom icon in editor

## 3.1.6

### Patch Changes

- [#155735](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/155735)
  [`1beeeda29023a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1beeeda29023a) -
  Upgrades editor packages to react 18
- Updated dependencies

## 3.1.5

### Patch Changes

- Updated dependencies

## 3.1.4

### Patch Changes

- Updated dependencies

## 3.1.3

### Patch Changes

- [#151581](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/151581)
  [`84249bf0ae1c4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/84249bf0ae1c4) -
  Update Loom icon to generic video icon

## 3.1.2

### Patch Changes

- Updated dependencies

## 3.1.1

### Patch Changes

- Updated dependencies

## 3.1.0

### Minor Changes

- [#146891](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/146891)
  [`de72f151473eb`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/de72f151473eb) -
  [ED-25167] Allow ButtonComponent to accept `rel` prop

### Patch Changes

- Updated dependencies

## 3.0.4

### Patch Changes

- Updated dependencies

## 3.0.3

### Patch Changes

- [#146839](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/146839)
  [`5150b3ba1d31d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5150b3ba1d31d) -
  Subscribe to plugin state changes within custom Loom editor toolbar button

## 3.0.2

### Patch Changes

- [#145206](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/145206)
  [`cca8cc490ec20`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/cca8cc490ec20) -
  [ED-25135] Fix: loom is not initialised correctly if `initLoom` is called when collab-edit plugin
  is not ready

## 3.0.1

### Patch Changes

- Updated dependencies

## 3.0.0

### Major Changes

- [#143146](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/143146)
  [`8f698f1278514`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8f698f1278514) -
  [ux] [ED-24905] Main change: make loom plugin config, loomProvider, optional, and add optional
  config, renderButton, to support customising loom button, e.g. adding pulse, spotlight. This
  change is required to support loom cross-sell flow. In this flow, loom SDK will not be initialised
  unless loomProvider is passed in. Once loomProvider is ready, `initLoom` action can be used to
  initialise SDK. This change should be backwards compatible and will not impact the existing flow.

### Patch Changes

- Updated dependencies

## 2.8.4

### Patch Changes

- Updated dependencies

## 2.8.3

### Patch Changes

- [#139334](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/139334)
  [`30793649657c0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/30793649657c0) -
  [HOT-111629] We had an incident where the last character disappears when hitting the enter key on
  windows OS for Korean characters. Bumping to prosemirror-view@1.34.2 for the fix.

## 2.8.2

### Patch Changes

- Updated dependencies

## 2.8.1

### Patch Changes

- Updated dependencies

## 2.8.0

### Minor Changes

- [#130825](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/130825)
  [`d8a00de5637ff`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d8a00de5637ff) -
  ENGHEALTH-9890: Bumps React peer dependency for Lego editor plugins

### Patch Changes

- Updated dependencies

## 2.7.0

### Minor Changes

- [#129411](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/129411)
  [`175fc1454a8a4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/175fc1454a8a4) -
  [ux] Migrate typography with new ADS token and primitive and remove feature gate

### Patch Changes

- Updated dependencies

## 2.6.2

### Patch Changes

- Updated dependencies

## 2.6.1

### Patch Changes

- [#127640](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/127640)
  [`ccefb817c754a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ccefb817c754a) -
  [ux] Migrate typography with new ADS token and primitive

## 2.6.0

### Minor Changes

- [#126478](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/126478)
  [`ca1665ebbfe4d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ca1665ebbfe4d) -
  [ED-23435] Store primary toolbar component registry in a plugin variable instead of in plugin
  state to avoid having to add effects to all plugins and enable SSR for the toolbar. [Breaking
  change] Converted registerComponent from the primary toolbar plugin into an action.

### Patch Changes

- Updated dependencies

## 2.5.1

### Patch Changes

- Updated dependencies

## 2.5.0

### Minor Changes

- [#124209](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/124209)
  [`8aa1792f12ed3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8aa1792f12ed3) -
  bump @atlaskit/editor-prosemirror to 5.0.0, bump @atlaskit/adf-schema to 40.1.0

### Patch Changes

- Updated dependencies

## 2.4.0

### Minor Changes

- [#121606](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/121606)
  [`e06f32518241c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e06f32518241c) -
  Added new action to loom plugin "insertLoom" which allows the user to insert a loom video into the
  document.

### Patch Changes

- Updated dependencies

## 2.3.1

### Patch Changes

- Updated dependencies

## 2.3.0

### Minor Changes

- [#120426](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/120426)
  [`1cb3869ab1a96`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1cb3869ab1a96) -
  [ED-23436] Use editor primary toolbar plugin to structure the primary toolbar

### Patch Changes

- Updated dependencies

## 2.2.15

### Patch Changes

- Updated dependencies

## 2.2.14

### Patch Changes

- Updated dependencies

## 2.2.13

### Patch Changes

- Updated dependencies

## 2.2.12

### Patch Changes

- Updated dependencies

## 2.2.11

### Patch Changes

- Updated dependencies

## 2.2.10

### Patch Changes

- [#109923](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/109923)
  [`ed20be4a6f5d5`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ed20be4a6f5d5) -
  ED-23511 fix loom and it button responsive
- Updated dependencies

## 2.2.9

### Patch Changes

- Updated dependencies

## 2.2.8

### Patch Changes

- Updated dependencies

## 2.2.7

### Patch Changes

- [#107463](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/107463)
  [`5c4e84045a40`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5c4e84045a40) -
  [ux] Add responsive label to loom plugin toolbar

## 2.2.6

### Patch Changes

- Updated dependencies

## 2.2.5

### Patch Changes

- Updated dependencies

## 2.2.4

### Patch Changes

- [#97698](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/97698)
  [`1c7b378c0d3b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1c7b378c0d3b) -
  [HOT-108999] We had an incident where the cursor jumps back a character in table headers for any
  language triggering composition on an empty line.This was fixed in a patch bump of
  prosemirror-view. https://github.com/ProseMirror/prosemirror-view/compare/1.33.4...1.33.5

## 2.2.3

### Patch Changes

- Updated dependencies

## 2.2.2

### Patch Changes

- [#96234](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/96234)
  [`d414d3e7503b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d414d3e7503b) -
  Update copy for Loom toolbar tooltip item and quickinsert description

## 2.2.1

### Patch Changes

- [#93654](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/93654)
  [`19a2873de742`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/19a2873de742) -
  Export loom recordVideo action in loom plugin

## 2.2.0

### Minor Changes

- [#91934](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/91934)
  [`b76a78c6a199`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b76a78c6a199) -
  bumped editor-prosemirror version to 4.0.0

### Patch Changes

- Updated dependencies

## 2.1.0

### Minor Changes

- [#90626](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/90626)
  [`8efec4489602`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8efec4489602) -
  show/hide loom button in toolbar via editor plugin config

### Patch Changes

- [#90878](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/90878)
  [`962275ee0910`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/962275ee0910) -
  [ux] [ED-22852] Update loom quick insert title, description and logo
- Updated dependencies

## 2.0.1

### Patch Changes

- [#90526](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/90526)
  [`2f75eb73984f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2f75eb73984f) -
  [ux] Update toolbar icon to Loom

## 2.0.0

### Major Changes

- [#85470](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/85470)
  [`32cb4d4ca34f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/32cb4d4ca34f) -
  Update loom plugin to take in interface and remove SDK references

### Patch Changes

- Updated dependencies

## 1.0.2

### Patch Changes

- [#83116](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/83116)
  [`8d4e99057fe0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8d4e99057fe0) -
  Upgrade Typescript from `4.9.5` to `5.4.2`

## 1.0.1

### Patch Changes

- Updated dependencies

## 1.0.0

### Major Changes

- [#72386](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/72386)
  [`0c52b0be40c1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0c52b0be40c1) -
  This changeset exists to bump all editor plugins that currently don't have a major version. This
  is to address an issue with Jira plugin consumption.

### Patch Changes

- Updated dependencies

## 0.3.1

### Patch Changes

- [#68572](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/68572)
  [`15d407fe5143`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/15d407fe5143) -
  Upgrading @atlaskit/editor-prosemirror dependency

## 0.3.0

### Minor Changes

- [#68790](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/68790)
  [`c6d8affc52d1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c6d8affc52d1) -
  Support maybeAdd plugins in usePreset. Add typing support for universal preset.

  Now when using the editor API with the universal preset

### Patch Changes

- Updated dependencies

## 0.2.4

### Patch Changes

- Updated dependencies

## 0.2.3

### Patch Changes

- [#67238](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/67238)
  [`40533849b2ec`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/40533849b2ec) -
  [ED-21835] Change EditorAPI type to always union with undefined

## 0.2.2

### Patch Changes

- Updated dependencies

## 0.2.1

### Patch Changes

- Updated dependencies

## 0.2.0

### Minor Changes

- [#59421](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/59421)
  [`3747754f8ab0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3747754f8ab0) -
  NO-ISSUE Added the capability to directly trigger an analytics event as an action to the editor
  analytics plugin

### Patch Changes

- Updated dependencies

## 0.1.1

### Patch Changes

- [#59147](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/59147)
  [`f12e489f23b0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f12e489f23b0) -
  Re-build and deploy packages to NPM to resolve React/Compiled not found error (HOT-106483).
