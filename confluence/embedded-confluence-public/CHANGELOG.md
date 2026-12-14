# @atlaskit/embedded-confluence

## 6.5.1

### Patch Changes

- [`a15483bed9bf5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a15483bed9bf5) -
  Rebuild the Embedded Confluence bundle with current dependencies, so it no longer bundles a
  `@atlaskit/button` version that evaluates the removed `platform_dst_button_chevron_sizing` gate.

## 6.5.0

### Minor Changes

- [`43f00d83a81b9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/43f00d83a81b9) -
  `EditPage`, and `Page` in edit mode, now support `isHeightSetFromContent`. The host sends
  `supportsContentSizing` to the iframe and keeps the current height until the iframe sends a
  `contentSize` message with `isContentSized: true`. Then the host uses the reported content height.
  The iframe side is controlled by the `embedded_confluence_editor_content_based_height` experiment.

## 6.4.4

### Patch Changes

- [`b034551580917`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b034551580917) -
  Replace the vulnerable URI decoder in the Embedded Confluence bundle and all published page entry
  points.

## 6.4.3

## 6.4.2

### Patch Changes

- Updated dependencies

## 6.4.1

### Patch Changes

- [`bca883e85f27b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bca883e85f27b) -
  Transpile UUID v11 in legacy Webpack 4 publishing builds so modern browser syntax is supported.

## 6.4.0

### Minor Changes

- [`3ed2da7ef508f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3ed2da7ef508f) -
  Adds public JAC to docs

### Patch Changes

- [`e0bf3701493bd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e0bf3701493bd) -
  Fix `import { Page } from '@atlaskit/embedded-confluence/page'` for npm by shipping the webpack
  bundle at the generated `/page` dist paths.

## 6.3.0

### Minor Changes

- [`bd2c5b0112185`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bd2c5b0112185) -
  Remove stale API report artifacts from published Platform packages.

## 6.2.1

### Patch Changes

- [`06c47d2aaf93a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/06c47d2aaf93a) -
  Remove incorrect `@deprecated` markers from public entry-point re-exports
  (`@atlaskit/embedded-confluence` `./embedded-confluence-common` and `./experience-tracker`, and
  `@atlaskit/side-navigation` `./menu`) so they are no longer flagged as deprecated.

## 6.2.0

### Minor Changes

- [`c2d43ab375005`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c2d43ab375005) -
  Autofix: add explicit package exports (barrel removal)

## 6.1.0

### Minor Changes

- [`cd097a2111788`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cd097a2111788) -
  Republish packages depending on `@atlaskit/react-compiler-gating` so their published dependency
  reference is updated to the renamed `@atlaskit/react-compiler-gating` scope.

  The earlier rename of `@atlassian/react-compiler-gating` to `@atlaskit/react-compiler-gating` only
  bumped the renamed package itself, so dependent packages were never republished and their
  published versions still referenced the old `@atlassian/react-compiler-gating` name, which is not
  available in the public npm registry. This minor bump republishes all affected packages with the
  corrected dependency.

## 6.0.1

### Patch Changes

- [`ee28cf33718b0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ee28cf33718b0) -
  Add @atlaskit/react-compiler-gating as a runtime dependency to enable React Compiler platform
  gating.
- Updated dependencies

## 6.0.0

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

## 5.1.0

### Minor Changes

- [`3f23aba4db7f2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3f23aba4db7f2) -
  Autofix: add explicit package exports (barrel removal)

## 5.0.1

### Patch Changes

- [`7113d5c8d2703`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7113d5c8d2703) -
  Enrol confluence platform packages into the React Compiler with platform gating via
  isReactCompilerActivePlatform

## 5.0.0

### Major Changes

- [`5a7ba8453fcb5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5a7ba8453fcb5) -
  Removed `react-intl-next` alias and replaced all usages with `react-intl` directly.

  What changed: The `react-intl-next` npm alias (which resolved to `react-intl@^5`) has been
  removed. All imports now reference `react-intl` directly, and `peerDependencies` have been updated
  to `"^5.25.1 || ^6.0.0 || ^7.0.0"`.

  How consumer should update their code: Ensure `react-intl` is installed at a version satisfying
  `^5.25.1 || ^6.0.0 || ^7.0.0`. If your application was using `react-intl-next` as an npm alias, it
  can be safely removed. Replace any remaining `react-intl-next` imports with `react-intl`.

## 4.5.2

### Patch Changes

- [`8f05be23c4c9a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8f05be23c4c9a) -
  Add JSDocs to public API exposures

## 4.5.1

### Patch Changes

- [`a59c0d70262b3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a59c0d70262b3) -
  Remove platform_ep_toc_fix gate and update public docs

## 4.5.0

### Minor Changes

- [`caa0f069c5a43`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/caa0f069c5a43) -
  Fix TOC scrolling when isHeightSetFromContent is true and add ability to pass in custom scroll
  function

## 4.4.0

### Minor Changes

- [`963b9761f89e5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/963b9761f89e5) -
  Migrate embedded confluence to @atlaskit/simple-xdm due to deprecation of simple-xdm standalone
  repository

## 4.3.3

## 4.3.2

### Patch Changes

- [`a3ee8c8ad06ab`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a3ee8c8ad06ab) -
  bump embedded confluence packages to legacy simple-xdm's most recent version

## 4.3.1

### Patch Changes

- [`ee1f8688d5d08`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ee1f8688d5d08) -
  bump embedded confluence to consume recent changes to simple-xdm

## 4.3.0

### Minor Changes

- [`81fd63b7a2c5e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/81fd63b7a2c5e) -
  Add uniqueKey as a EP query param

## 4.2.0

### Minor Changes

- [`2b704f21ad756`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2b704f21ad756) -
  Unify iframe-related props across components via PageCommonProps: iframeRef, onLoad, onMouseEnter,
  onMouseLeave, sandbox. These are forwarded to the underlying iframe through Content.

## 4.1.0

### Minor Changes

- [`b62d02df34d9f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b62d02df34d9f) -
  Updating documentation to include new allowedFeatures: modern-header, disable-help-button,
  disable-title-toolbar, and disable-publish-close-buttons.

## 4.0.3

### Patch Changes

- [#158401](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/158401)
  [`ef9ed1664a6ab`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ef9ed1664a6ab) -
  Update webpack config for the public package to handle CSS transformations for @compiled/react
  CSS-In-JS code while building the package and generating embedded-confluence-bundle.js

## 4.0.2

### Patch Changes

- [#154829](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/154829)
  [`fb330b0a798ab`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fb330b0a798ab) -
  add data tag to wrapper around LinkButton in Embedded Confluence ErrorScreen so that it can be
  targeted for exclution from global css styles.

## 4.0.1

### Patch Changes

- [#153504](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/153504)
  [`bdc3a1f957274`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bdc3a1f957274) -
  [ux] Update styling from ErrorScreen component to match LoginPage component

## 4.0.0

### Major Changes

- [#147926](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/147926)
  [`4c5a404f45416`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4c5a404f45416) - 1.
  This upgrade migrates css styles from using `@emotion/react` to use `@compiled/react`. 2. In
  addition to some dependency changes, **the embedded `ViewPage` and `Page` components will no
  longer accept the `className` prop because of the interference it causes with SSR.** 3. As an
  alternative, styles should be applied to a wrapping container placed around the `ViewPage`
  component.

  **NOTE:** Some bundlers may not support `.css` files inside `node_modules/` out-of-the-box like
  the ones that Compiled generates. Please follow the guide below depending on the bundler your app
  uses:
  1. If your app relies on **Webpack**, then you need to add `style-loader` and `css-loader` to your
     `webpack.config.js`. (More info on [CSS Loader](https://webpack.js.org/loaders/css-loader/)).
     - (OPTIONAL) Consider adding `@compiled/webpack-loader` to your Webpack configuration, so that
       the `.css` files from Compiled CSS-in-JS are merged into a single stylesheet.
       [See here for installation instructions](https://compiledcssinjs.com/docs/installation#webpack).

  2. If your app relies on **Parcel**, no intervention is necessary. (More info on
     [Parcel CSS](https://parceljs.org/languages/css/)).
     - (OPTIONAL) Consider adding `@compiled/parcel-loader` to your Parcel configuration, so that
       the `.css` files from Compiled CSS-in-JS are merged into a single stylesheet.
       [See here for installation instructions](https://compiledcssinjs.com/docs/installation#parcel).

  3. If your app relies on **Vite** or **Next.js**, no intervention is necessary. (More info on
     [Vite Features](https://vite.dev/guide/features#css) and
     [Next JS external stylesheets](https://nextjs.org/docs/pages/building-your-application/styling/css#external-stylesheets))

## 3.0.1

## 3.0.0

### Major Changes

- [#117363](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/117363)
  [`10a0f7f6c2027`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/10a0f7f6c2027) -
  This package's `peerDependencies` have been adjusted for `react` and/or `react-dom` to reflect the
  status of only supporting React 18 going forward. No explicit breaking change to React support has
  been made in this release, but this is to signify going forward, breaking changes for React 16 or
  React 17 may come via non-major semver releases.

  Please refer this community post for more details:
  https://community.developer.atlassian.com/t/rfc-78-dropping-support-for-react-16-and-rendering-in-a-react-18-concurrent-root-in-jira-and-confluence/87026

## 2.21.0

### Minor Changes

- [#109060](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/109060)
  [`4660ec858a305`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4660ec858a305) -
  Update `React` from v16 to v18

## 2.20.1

### Patch Changes

- [#161172](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/161172)
  [`c507711d92a7a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c507711d92a7a) -
  [CBT-4069] Update embedded-confluence peer dependencies to support React 16.8.0 - 18.2.0

## 2.20.0

### Minor Changes

- [#132971](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/132971)
  [`aa0998edc7140`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/aa0998edc7140) -
  [ux] Add ability to disable footer for JSW integration

## 2.19.0

### Minor Changes

- [#139168](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/139168)
  [`61ab5a7324f67`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/61ab5a7324f67) -
  [CBT-2509] Adds support to NavigationPolicy for spaceKeyFilter array prop, which filters
  ConfluenceURLs for shimming based an array of connected space keys

## 2.18.2

### Patch Changes

- [#132191](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/132191)
  [`39b8eb0b3a100`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/39b8eb0b3a100) -
  [ux] [CBT-3460] Fixes for ViewPage content sizing when isHeightSetFromContent is both true and
  false

## 2.18.1

### Patch Changes

- [#123484](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/123484)
  [`c0a76768fd245`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c0a76768fd245) -
  [ux] [CBT-3460] Resolves an issue where setting `isHeightSetFromContent` prop on `ViewPage`
  component to `true` could cause double scrollbars to appear [ECOHELP-40020]

## 2.18.0

### Minor Changes

- [#111577](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/111577)
  [`b53341a1a6936`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b53341a1a6936) -
  Exposing subType top level field on page create methods

## 2.17.0

### Minor Changes

- [#108223](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/108223)
  [`247f0d6954d8d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/247f0d6954d8d) -
  Return created page subType, if present. This is used to distinguish between a live page and
  anormal page

## 2.16.3

### Patch Changes

- [#98435](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/98435)
  [`1d51d50d98ed`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1d51d50d98ed) -
  Fixes the failure of I18n translations to load as a result of erroneous lazy-loading attempts on
  3rd party domains.

## 2.16.2

### Patch Changes

- [#97380](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/97380)
  [`ed8ee264409e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ed8ee264409e) -
  Fixes the failure of I18n translations to load as a result of erroneous lazy-loading attempts on
  3rd party domains.

## 2.16.1

### Patch Changes

- [#89001](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/89001)
  [`15de6b4d1879`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/15de6b4d1879) -
  Update Login flow documentation

## 2.16.0

### Minor Changes

- [#87772](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/87772)
  [`816e5f0f41bf`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/816e5f0f41bf) -
  Fix I18n translation infrastructure across Embedded Confluence packages and standardize its
  implementation.

## 2.15.2

### Patch Changes

- [#83116](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/83116)
  [`8d4e99057fe0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8d4e99057fe0) -
  Upgrade Typescript from `4.9.5` to `5.4.2`

## 2.15.1

### Patch Changes

- [#80085](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/80085)
  [`7febfed958dd`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7febfed958dd) -
  Update usage of `React.FC` to explicity include `children`

## 2.15.0

### Minor Changes

- [#79709](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/79709)
  [`c9ded7e658e9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c9ded7e658e9) -
  Added non-licensed-share as a new allowed feature. This is only a placeholder and the feature is
  not yet implemented.

## 2.14.0

### Minor Changes

- [#69493](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/69493)
  [`9ee76f4d9f09`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9ee76f4d9f09) -
  Add optional template prop to whiteboards

## 2.13.0

### Minor Changes

- [#67688](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/67688)
  [`81017d131d42`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/81017d131d42) -
  [ux] Add new error screen and new error boundaries

## 2.12.1

### Patch Changes

- [#60934](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/60934)
  [`df1a25165615`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/df1a25165615) -
  Add console warning when spaceKey is all numeric

## 2.12.0

### Minor Changes

- [#42655](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42655)
  [`ea6b876c360`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ea6b876c360) - Remove
  copy, move, and archive from allowlist

## 2.11.0

### Minor Changes

- [#42258](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42258)
  [`b75e1360bb3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b75e1360bb3) - remove
  requirement to enable whiteboard features: delete and share

## 2.10.0

### Minor Changes

- [#40902](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40902)
  [`7ea2036b444`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7ea2036b444) - Define
  inline-comments as a default allowed feature for both the embedded view and editor

## 2.9.0

### Minor Changes

- [#40682](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40682)
  [`d2f8c72c834`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d2f8c72c834) - [ux]
  Deprecates the iconColor, iconGradientStart, iconGradientEnd, and textColor props from
  @atlaskit/logo and introduces the appearance prop in order to support design tokens and be
  theme-responsive for Embeddable Pages and Project Pages

## 2.8.0

### Minor Changes

- [#40469](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40469)
  [`3c942a33112`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3c942a33112) - Bump
  embedded-confluence-common package to fix draftShareId not being passed

## 2.7.0

### Minor Changes

- [#40212](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40212)
  [`07104a824ce`](https://bitbucket.org/atlassian/atlassian-frontend/commits/07104a824ce) - [ux] Add
  embedded whiteboard component

## 2.6.0

### Minor Changes

- [#39499](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39499)
  [`3617e1eeb67`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3617e1eeb67) - Adding
  internal common content component

## 2.5.0

### Minor Changes

- [#37621](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37621)
  [`c7347a5d92e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c7347a5d92e) - [ux]
  Updated EP documentation to add new themeState prop

## 2.4.1

### Patch Changes

- [#36166](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/36166)
  [`8039db91ff8`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8039db91ff8) - [ux]
  Update footer url to Confluence homepage if Confluence page is not found

## 2.4.0

### Minor Changes

- [#35697](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/35697)
  [`5cd96271a12`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5cd96271a12) - Adding
  ability to disable the new Share button via allowedFeatures.

## 2.3.0

### Minor Changes

- [#34867](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34867)
  [`ea29cc6a723`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ea29cc6a723) - [ux] Add
  new themeState prop to EP components to enable theming

## 2.2.3

### Patch Changes

- [#34443](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/34443)
  [`61cb5313358`](https://bitbucket.org/atlassian/atlassian-frontend/commits/61cb5313358) - Removing
  unused dependencies and dev dependencies

## 2.2.2

### Patch Changes

- [#33793](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33793)
  [`9d00501a414`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9d00501a414) - Ensure
  legacy types are published for TS 4.5-4.8

## 2.2.1

### Patch Changes

- [#33649](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33649)
  [`41fae2c6f68`](https://bitbucket.org/atlassian/atlassian-frontend/commits/41fae2c6f68) - Upgrade
  Typescript from `4.5.5` to `4.9.5`

## 2.2.0

### Minor Changes

- [#33258](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33258)
  [`56507598609`](https://bitbucket.org/atlassian/atlassian-frontend/commits/56507598609) - Skip
  minor dependency bump

## 2.1.0

### Minor Changes

- [#32993](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32993)
  [`a1691c43c75`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a1691c43c75) - Add a
  new prop for navigationPolicy to include A list of domain names that should be replaced with the
  current base URL for EP before applying any URL shimming.

## 2.0.1

### Patch Changes

- [#32485](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32485)
  [`6c2f04ad9f2`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6c2f04ad9f2) - [ux]
  Remove the 'edit' allowed feature for ViewPage and Page component's initialAllowedFeatures to
  avoid SSR related errors. ('edit' will be reapplied after initial SSR components are replaced)

## 2.0.0

### Major Changes

- [#32141](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32141)
  [`2f6fdbc8560`](https://bitbucket.org/atlassian/atlassian-frontend/commits/2f6fdbc8560) - Login
  Flow for cross-domain parent products

### Enabling the Login/Authentication flow for EP:

1. **What's changed:**
   - Embedded Pages now allow users to authenticate within it and also request for its first-party
     storage.
     - Embedded Pages is using `Document.hasStorageAccess()` to check if it has access to its
       first-party storage and it will prompt users to `“Allow”` access by calling
       `Document.requestStorageAccess()`. Depending on the user agent implementation, the user agent
       might show user prompts (More details can be found
       [here](https://developer.mozilla.org/en-US/docs/Web/API/Storage_Access_API)).
     - Once the first-party storage access is granted, users can login or sign up. The Login/Sign Up
       page is opened in a new window which will take users through the Login/Sign up flow.

2. **Why it's changed:**
   - With the Login flow the end user is taken through an authentication process within EP which
     doesn't require them to navigate out of the parent products to Login to Confluence. This also
     mitigates the problem of having to enable 3rd party cookies in the browser settings before
     loading EP for a cross-domain context (3rd party parent products).

3. **Upgrade guide:**
   - Partner products that have subscribed to `"Unable to display page content"` `taskAbort` event
     to display their own login page should also subscribe to the `embedded-confluence/login-page`
     `taskStart` experience tracker event.
   - No upgrade changes required for partner products that have not subscribed to
     `"Unable to display page content"` `taskAbort`.
   - For partner products who wish to display their own authentication flow, please subscribe to
     `embedded-confluence/login-page` `taskStart` and `"Unable to display page content"` `taskAbort`
     event (Refer the
     [Atlaskit documentation](https://atlaskit.atlassian.com/packages/confluence/embedded-confluence-public/docs/Experience-Tracker)
     for more information on these events).

## 1.9.0

### Minor Changes

- [#31811](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/31811)
  [`51d55d1c0d8`](https://bitbucket.org/atlassian/atlassian-frontend/commits/51d55d1c0d8) - [ux] Add
  Page component to allow simple implementation of in place switching between ViewPage and EditPage
  components.

## 1.8.0

### Minor Changes

- [#30821](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/30821)
  [`418447c456d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/418447c456d) - [ux] Add
  new themeMode prop to EP components to enable theming

## 1.7.0

### Minor Changes

- [#27824](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/27824)
  [`db2e7822839`](https://bitbucket.org/atlassian/atlassian-frontend/commits/db2e7822839) - [ux]
  Added toggle for space selector in templates browser

## 1.6.3

### Patch Changes

- [#28554](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/28554)
  [`99ab0322881`](https://bitbucket.org/atlassian/atlassian-frontend/commits/99ab0322881) - [ux] Set
  default value of hasFooterLogo to true, so that when getting hasFooterLogo as undefined from JSM
  it still shows the footer container

## 1.6.2

### Patch Changes

- [#28146](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/28146)
  [`df6307e601e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/df6307e601e) - Revert
  "Powered by Confluence" footer display order change to fix a UI regression bug happening on
  Project Pages

## 1.6.1

### Patch Changes

- [#28137](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/28137)
  [`e7023873ce8`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e7023873ce8) - [ux] Fix
  to not overflow content outside Embedded page for parent products not using the default height set
  content feature.

## 1.6.0

### Minor Changes

- [#27508](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/27508)
  [`5335d7264c1`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5335d7264c1) - This
  change introduces a hash property to the edit, view, and page component so that Embedded
  Confluence recognizes the appended anchor link parameter when linking to a selected portion of a
  Confluence page.

## 1.5.1

### Patch Changes

- [#27512](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/27512)
  [`eab6a3a2f4d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/eab6a3a2f4d) - package
  size optimization

## 1.5.0

### Minor Changes

- [#26967](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/26967)
  [`6b184b6ecdd`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6b184b6ecdd) - State
  management for Storage access and Login flow for EP. This feature is gated by the login-dev-only
  allow feature

## 1.4.1

### Patch Changes

- [#27365](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/27365)
  [`3387a13de43`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3387a13de43) - removed
  typo from edit component

## 1.4.0

### Minor Changes

- [#26470](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/26470)
  [`9e5a4003c80`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9e5a4003c80) - Update
  the error screen when embedded confluence iframe failed to load

## 1.3.4

### Patch Changes

- [#26211](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/26211)
  [`0bd0e835ff7`](https://bitbucket.org/atlassian/atlassian-frontend/commits/0bd0e835ff7) - Fix
  footer logo misalignment

## 1.3.3

### Patch Changes

- [#24874](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24874)
  [`8cc2f888c83`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8cc2f888c83) - Upgrade
  Typescript from `4.3.5` to `4.5.5`

## 1.3.2

### Patch Changes

- [#24492](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24492)
  [`8d4228767b0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8d4228767b0) - Upgrade
  Typescript from `4.2.4` to `4.3.5`.

## 1.3.1

### Patch Changes

- [#23940](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/23940)
  [`c6d5f628b85`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c6d5f628b85) - Remove
  the temporary patch for fixing SSR issue caused by dasherized locale

## 1.3.0

### Minor Changes

- [#22654](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/22654)
  [`fef6f1ffea6`](https://bitbucket.org/atlassian/atlassian-frontend/commits/fef6f1ffea6) - Add
  'template-browser' in the allowedFeatures, if included, the embedded confluence URL should contain
  query param `?inEditorTemplatesPanel=auto_closed`

## 1.2.1

### Patch Changes

- [#22799](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/22799)
  [`4a4c40be7b4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4a4c40be7b4) - Fix SSR
  (server-side rendering) stopped working with the dash in locale query param

## 1.2.0

### Minor Changes

- [#22414](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/22414)
  [`bfe9ff99aea`](https://bitbucket.org/atlassian/atlassian-frontend/commits/bfe9ff99aea) - Accept
  `locale` as an optional React prop for React components

## 1.1.0

### Minor Changes

- [#21914](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/21914)
  [`163e573186e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/163e573186e) - Support
  localization based on locale info provided by parent product

## 1.0.1

### Patch Changes

- [#20899](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20899)
  [`4d30d4a0b8f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4d30d4a0b8f) - Updating
  user documentation for @atlaskit/embedded-confluence

## 1.0.0

### Major Changes

- [#21015](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/21015)
  [`eb3d79230ea`](https://bitbucket.org/atlassian/atlassian-frontend/commits/eb3d79230ea) - First
  release of Confluence Embeddable Pages package!

## 0.1.1

### Patch Changes

- Updated dependencies

## 0.1.0

### Minor Changes

- [#20013](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20013)
  [`1e1848e5689`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1e1848e5689) - [ux]
  Instrumented '@atlaskit/embedded-confluence' with the new theming package, `@atlaskit/tokens`.

  New tokens will be visible only in applications configured to use the new Tokens API (currently in
  alpha). These changes are intended to be interoperable with the legacy theme implementation.
  Legacy dark mode users should expect no visual or breaking changes.

## 0.0.9

### Patch Changes

- [#19337](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/19337)
  [`884191bbb30`](https://bitbucket.org/atlassian/atlassian-frontend/commits/884191bbb30) - Update
  Copyright 2022 Atlassian Pty Ltd

## 0.0.8

### Patch Changes

- [#17386](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/17386)
  [`12c6ef62cb6`](https://bitbucket.org/atlassian/atlassian-frontend/commits/12c6ef62cb6) - Fix
  build/tsconfig.json to exclude examples folder in `src`.

## 0.0.7

### Patch Changes

- Updated dependencies

## 0.0.6

### Patch Changes

- [#13510](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/13510)
  [`63369507489`](https://bitbucket.org/atlassian/atlassian-frontend/commits/63369507489) - Update
  build/tsconfig.json to exclude tests and examples.

## 0.0.5

### Patch Changes

- [#13136](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/13136)
  [`524b20aff9a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/524b20aff9a) - Update
  package.jsons to remove unused dependencies. Also excludes tests from some build tsconfigs
- [`3c0349f272a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3c0349f272a) - Update
  package.jsons to remove unused dependencies. Also excludes tests from some build tsconfigs
- [`591d34f966f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/591d34f966f) - Update
  package.jsons to remove unused dependencies. Also excludes tests from some build tsconfigs

## 0.0.4

### Patch Changes

- [#8306](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/8306)
  [`229b32842b5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/229b32842b5) - Fix
  .npmignore and tsconfig.json for **tests**

## 0.0.3

### Patch Changes

- [#5857](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/5857)
  [`d3265f19be`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d3265f19be) - Transpile
  packages using babel rather than tsc

## 0.0.2

### Patch Changes

- [#5497](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/5497)
  [`5f58283e1f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5f58283e1f) - Export
  types using Typescript's new "export type" syntax to satisfy Typescript's --isolatedModules
  compiler option. This requires version 3.8 of Typescript, read more about how we handle Typescript
  versions here: https://atlaskit.atlassian.com/get-started Also add `typescript` to
  `devDependencies` to denote version that the package was built with.

## 0.0.1

### Patch Changes

- [#4967](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/4967)
  [`b443b5a60f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b443b5a60f) - Renamed
  template package
