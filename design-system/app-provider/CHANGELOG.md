# @atlaskit/app-provider

## 8.3.1

### Patch Changes

- [`1ac0b732a1ab8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1ac0b732a1ab8) -
  Remove styling-standard disables that covered values the compiler can already read. The rendered
  values are unchanged.

## 8.3.0

### Minor Changes

- [`1ada59f0fc583`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1ada59f0fc583) -
  Stop emitting the obsolete transparent scrollbar attribute and evaluating
  `platform_dst_scrollbar_harmonisation_transparent` in client and SSR activation. The main
  `platform_dst_scrollbar_harmonisation` gate controls the shared treatment, which always has
  transparent tracks. Product-resolved SSR input now requires only `isEnabled`; the older
  transparency option is ignored.

### Patch Changes

- [`7d31d20a670cd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7d31d20a670cd) -
  Load Finesse color and typography overrides for nested ThemeProviders when
  platform-dst-tokens-finesse is enabled, mounting base styles before overrides without changing the
  global theme. Continue mounting successfully loaded themes if another theme import fails.

## 8.2.0

### Minor Changes

- [`9da1c92713695`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9da1c92713695) -
  Add product-resolved base and transparent gate inputs to getScrollbarHarmonisationHtmlAttrs for
  SSR, preserving existing boolean and shared-gate behavior for platform_dst_scrollbar_harmonisation
  and platform_dst_scrollbar_harmonisation_transparent.

## 8.1.0

### Minor Changes

- [`00359cc9d4001`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/00359cc9d4001) -
  Add typed custom theme overrides with SSR inline styles that are hoisted to the document head
  after hydration.

  `AppProvider` and `ThemeProvider` accept custom theme overrides inline with `defaultTheme`, using
  `{ id, overrides }` for a registered custom theme. Providers only supply the theme's input CSS
  variables; the colour and typography formulas are defined in the theme itself. Overrides apply
  whether or not `platform-static-theme-loading` is enabled. Each provider owns its own override
  stylesheet, and subtree providers scope it to their own element, so nested or sibling providers
  using the same custom theme keep their own values.

  These experimental custom themes are available. They may change before their full release:
  - `light:UNSAFE-dynamic` and `dark:UNSAFE-dynamic-dark` derive every colour token from
    `dynamicForeground` and `dynamicBackground` using CSS relative colour syntax. Each colour mode
    takes its own inputs.
  - `typography:UNSAFE-typography` applies `dynamicFontFamily` to the body, heading and brand font
    tokens, and scales every font size and line height by `dynamicFontScale`. Optional
    `dynamicFontHeading<Size>Scale` inputs scale individual heading sizes on top of that.

  `@atlaskit/tokens/custom-theme-overrides` is a new entry point that exports the typed custom-theme
  override contract and inline CSS generation used by `AppProvider` and `ThemeProvider`.

  ```tsx
  <AppProvider
  	defaultTheme={{
  		light: {
  			id: 'UNSAFE-dynamic',
  			overrides: { dynamicForeground: '#172b4d', dynamicBackground: '#f7f8f9' },
  		},
  		typography: {
  			id: 'UNSAFE-typography',
  			overrides: { dynamicFontFamily: 'Georgia, serif', dynamicFontScale: 1.125 },
  		},
  	}}
  >
  	<Button>Click me</Button>
  </AppProvider>
  ```

### Patch Changes

- Updated dependencies

## 8.0.0

### Major Changes

- [`0c7c7be927bde`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0c7c7be927bde) -
  Remove deprecated Volt re-export shims from public package entry points. Consumers should import
  from the replacement subpaths or implementation entry points instead.

### Patch Changes

- Updated dependencies

## 7.0.2

### Patch Changes

- Updated dependencies

## 7.0.1

### Patch Changes

- [`e9115c37cd99c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e9115c37cd99c) -
  Improve static theme loading for server-rendered applications. When
  `platform-static-theme-loading` is enabled with React 19 streaming SSR, `ThemeProvider` streams
  the CSS required by the active standard themes and finesse overrides before the themed subtree.
  During hydration, it reuses the server-rendered CSS before hoisting styles to the document head,
  avoiding a flash of unthemed content and hydration mismatches. React 18 continues to use the
  existing no-inline-CSS fallback.

  Expose the Tokens theme preference resolvers used to select the standard and finesse override
  theme styles.

- Updated dependencies

## 7.0.0

### Major Changes

- [`20b3e525959eb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/20b3e525959eb) -
  The `shape` tokens theme is now enabled by default.

### Patch Changes

- Updated dependencies

## 6.0.0

### Major Changes

- [`98fa516d85430`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/98fa516d85430) -
  The `shape` tokens theme is now enabled by default.

### Patch Changes

- Updated dependencies

## 5.6.0

### Minor Changes

- [`01a6951a834fe`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/01a6951a834fe) -
  Adds getScrollbarHarmonisationHtmlAttrs, a pure SSR helper that a product's server can spread onto
  the server-rendered <html> element to avoid a flash of un-harmonised scrollbars while the
  client-only useScrollbarHarmonisation effect has not yet run. Gated by the existing
  platform_dst_scrollbar_harmonisation and platform_dst_scrollbar_harmonisation_transparent feature
  gates.

## 5.5.1

### Patch Changes

- [`ab3d042218204`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ab3d042218204) -
  Add the platform_dst_scrollbar_harmonisation_transparent gated transparent scrollbar track
  treatment.

## 5.5.0

### Minor Changes

- [`bd2c5b0112185`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bd2c5b0112185) -
  Remove stale API report artifacts from published Platform packages.

### Patch Changes

- Updated dependencies

## 5.4.1

### Patch Changes

- [`695fcbc68ad47`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/695fcbc68ad47) -
  Experimental React 19 peer dependency support. This patch widens the peer range; CI coverage is
  partial.
- Updated dependencies

## 5.4.0

### Minor Changes

- [`d82e6f76528ab`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d82e6f76528ab) -
  Add direct subpath package exports as part of the linking-platform, search, media, and
  design-system barrel-removal (de-barrel) migration.

  These packages now expose their individual modules via explicit `package.json` `exports` subpaths
  so that consumers can import directly from the leaf module (e.g. `@atlaskit/pkg/thing`) instead of
  the package barrel/index. This adds new public entry points without changing or removing any
  existing exports, so it is a backwards-compatible additive change.

  No runtime behaviour changes; this is an API-surface (entry-point) addition to support
  tree-shaking and to unblock removal of the barrel index files.

### Patch Changes

- Updated dependencies

## 5.3.0

### Minor Changes

- [`e7798888b0aea`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e7798888b0aea) -
  Add a gated scrollbar harmonisation hook and activator for applications without a root
  AppProvider. The hook accepts an optional explicit enabled override; when omitted, the shared
  rollout gate is used.

  Function components can use the hook:

  ```tsx
  import { useScrollbarHarmonisation } from '@atlaskit/app-provider/use-scrollbar-harmonisation';

  function App() {
  	useScrollbarHarmonisation();
  	return <Product />;
  }
  ```

  Class-based roots can mount the component adapter:

  ```tsx
  import { ScrollbarHarmonisation } from '@atlaskit/app-provider/scrollbar-harmonisation';

  function App() {
  	return (
  		<>
  			<ScrollbarHarmonisation />
  			<Product />
  		</>
  	);
  }
  ```

## 5.2.1

### Patch Changes

- [`7d000f0d5beac`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7d000f0d5beac) -
  Add a platform-gated harmonised scrollbar appearance using accessible thumb colors and the current
  surface. Visibility and width remain browser managed.

## 5.2.0

### Minor Changes

- [`7a3faca61e5be`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7a3faca61e5be) -
  Imports from the package root are deprecated and will be removed in a future release. Migrate to
  dedicated entry-point imports to reduce upgrade friction. Recommended imports:
  - `import { AppProvider } from '@atlaskit/app-provider/app-provider'`
  - `import { ThemeProvider, type ThemeProviderProps } from '@atlaskit/app-provider/theme-provider'`
  - `import type { Theme } from '@atlaskit/app-provider/theme'`
  - `import { useColorMode } from '@atlaskit/app-provider/use-color-mode'`
  - `import { UNSAFE_useColorModeForMigration } from '@atlaskit/app-provider/use-color-mode-for-migration'`
  - `import { useSetColorMode } from '@atlaskit/app-provider/use-set-color-mode'`
  - `import { useSetTheme } from '@atlaskit/app-provider/use-set-theme'`
  - `import { useTheme } from '@atlaskit/app-provider/use-theme'`
  - `import type { RouterLinkComponent, RouterLinkComponentProps } from '@atlaskit/app-provider/router-link-provider'`
  - `import { useRouterLink } from '@atlaskit/app-provider/use-router-link'`

## 5.1.1

### Patch Changes

- Updated dependencies

## 5.1.0

### Minor Changes

- [`cd097a2111788`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cd097a2111788) -
  Republish packages depending on `@atlaskit/react-compiler-gating` so their published dependency
  reference is updated to the renamed `@atlaskit/react-compiler-gating` scope.

  The earlier rename of `@atlassian/react-compiler-gating` to `@atlaskit/react-compiler-gating` only
  bumped the renamed package itself, so dependent packages were never republished and their
  published versions still referenced the old `@atlassian/react-compiler-gating` name, which is not
  available in the public npm registry. This minor bump republishes all affected packages with the
  corrected dependency.

### Patch Changes

- Updated dependencies

## 5.0.1

### Patch Changes

- [`ee28cf33718b0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ee28cf33718b0) -
  Add @atlaskit/react-compiler-gating as a runtime dependency to enable React Compiler platform
  gating.
- Updated dependencies

## 5.0.0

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

## 4.3.3

### Patch Changes

- Updated dependencies

## 4.3.2

### Patch Changes

- [`5df00e0f09845`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5df00e0f09845) -
  Export new `useIsInsideThemeProvider` hook, which returns a boolean indicating whether the
  component is rendered inside a `ThemeProvider`.

## 4.3.1

### Patch Changes

- [`8e2f0f5b6e5b9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8e2f0f5b6e5b9) -
  Export new `useIsInsideThemeProvider` hook, which returns a boolean indicating whether the
  component is rendered inside a `ThemeProvider`.

## 4.3.0

### Minor Changes

- [`b6726adedaa66`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b6726adedaa66) -
  Autofix: add explicit package exports (barrel removal)

## 4.2.3

### Patch Changes

- Updated dependencies

## 4.2.2

### Patch Changes

- Updated dependencies

## 4.2.1

### Patch Changes

- [`02483200273ec`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/02483200273ec) -
  Enrol all Design System UI packages into the React Compiler with platform gating via
  isReactCompilerActivePlatform.
- Updated dependencies

## 4.2.0

### Minor Changes

- [`1fab6967bb305`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1fab6967bb305) -
  Tidied feature flag `platform_dst_subtree_theming` which enables sub-tree theming capabilities
  within `@atlaskit/app-provider`

## 4.1.0

### Minor Changes

- [`233c7dede572a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/233c7dede572a) -
  Fixes a bug with `AppProvider` where under certain conditions, can cause an infinite loop
  switching between light/dark modes.

  This was happening because of this check:
  `const isRootThemeProvider = isInsideAppProvider && !isInsideThemeProvider;`

  When an `AppProvider` has `UNSAFE_isThemingDisabled`, it avoids mounting it's root
  `ThemeProvider`. However, any subsequently nested `ThemeProvider`s would become the root theme
  provider of `AppProvider`, which uninintentionally enables global theming functionality.

  The fix is to allow `ThemeProvider` to detect when a wrapping `AppProvider` has theming disabled,
  which allows it to accurately determine if it is the root theme provider before enabling global
  theming.

## 4.0.0

### Major Changes

- [`2abd451d54eb2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2abd451d54eb2) -
  Removes atlassian-legacy-light/dark color themes from the tokens package. These themes are unused
  and non-functional in terms of color contrast. As a result some primitive components may recieve
  modern fallback color values in some scenarios, however these are inline with the latest token
  themes.

### Patch Changes

- Updated dependencies

## 3.3.3

### Patch Changes

- [`e40fc5834a899`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e40fc5834a899) -
  Further iteration of subtree theming implementation behind feature gate. Removing unnecessary
  subtree theming container `div` for top-level theme providers.

## 3.3.2

### Patch Changes

- Updated dependencies

## 3.3.1

### Patch Changes

- [`d9d9cbc1507f6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d9d9cbc1507f6) -
  Internal change how default theme settings are shared between `@atlaskit/tokens` and
  `@atlaskit/app-provider`.
- Updated dependencies

## 3.3.0

### Minor Changes

- [`a45bf2e086e1d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a45bf2e086e1d) -
  We are testing AppProvider subtree theming capabilities behind a feature flag. This is still in
  development but working under minimal conditions. If this change is successful it will be
  available in a later release.

## 3.2.10

### Patch Changes

- Updated dependencies

## 3.2.9

### Patch Changes

- Updated dependencies

## 3.2.8

### Patch Changes

- [`a60a82196851a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a60a82196851a) -
  Internal refactors to remove unused variables. No functional or public changes.
- Updated dependencies

## 3.2.7

### Patch Changes

- Updated dependencies

## 3.2.6

### Patch Changes

- Updated dependencies

## 3.2.5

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

- [`39e543109ec09`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/39e543109ec09) -
  add type info to forwardRef components

## 3.2.1

### Patch Changes

- [`28e3bab9e4314`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/28e3bab9e4314) -
  Migrated old shape tokens to new tokens. No visual change.

## 3.2.0

### Minor Changes

- [`0f3043fe00379`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0f3043fe00379) -
  Adds subtree theming implementation behind feature gate. Exports `ThemeProvider` as first-class
  API.

## 3.1.0

### Minor Changes

- [`33a9e5805e0c7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/33a9e5805e0c7) -
  Adds fallback logic for requesting the colorMode from the `useColorMode()` hook. Also fixes
  `useTheme()` so that `colorMode` isn't returned when its fallback logic is used

## 3.0.0

### Major Changes

- [`97bac34e4e575`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/97bac34e4e575) -
  [ux] Refreshed typography theme enabled by default.

### Patch Changes

- Updated dependencies

## 2.3.0

### Minor Changes

- [#190373](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/190373)
  [`73d6aa20aadb3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/73d6aa20aadb3) -
  Default typography theme changed to modernized behind feature flag
  `platform-default-typography-refreshed`. If testing is successful the change will be available in
  a later release.

## 2.2.1

### Patch Changes

- Updated dependencies

## 2.2.0

### Minor Changes

- [#157071](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/157071)
  [`a149a0b1559ec`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a149a0b1559ec) -
  We are testing the migration to the ADS Link component behind a feature flag. If this fix is
  successful it will be available in a later release.

## 2.1.0

### Minor Changes

- [#130763](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/130763)
  [`42fdfd64b606b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/42fdfd64b606b) -
  useTheme now falls back to reading theme state from the DOM for cases where the
  AppProvider/ThemeProvider is not in use. This allows us to replace all usage of `useThemeObserver`
  with `useTheme` in other Design System packages without issue.

### Patch Changes

- Updated dependencies

## 2.0.0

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

## 1.8.1

### Patch Changes

- Updated dependencies

## 1.8.0

### Minor Changes

- [#109060](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/109060)
  [`4660ec858a305`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4660ec858a305) -
  Update `React` from v16 to v18

### Patch Changes

- Updated dependencies

## 1.7.0

### Minor Changes

- [#105257](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/105257)
  [`16af4057ef04e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/16af4057ef04e) -
  Fixes a race condition with setting the theme. This change is no longer behind a feature flag.

## 1.6.1

### Patch Changes

- [#103996](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/103996)
  [`e97a60e120280`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e97a60e120280) -
  Update dependencies and remove unused internal exports.

## 1.6.0

### Minor Changes

- [#98648](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/98648)
  [`940af9dafa883`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/940af9dafa883) -
  [ux] Default typography theme changed to modernized behind feature flag
  `platform-default-typography-modernized`. If testing is successful the change will be available in
  a later release.

## 1.5.0

### Minor Changes

- [#101755](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/101755)
  [`07ee1368bd69d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/07ee1368bd69d) -
  Fixes a race condition with setting the theme. This change is behind a feature flag.

### Patch Changes

- Updated dependencies

## 1.4.3

### Patch Changes

- [#168743](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/168743)
  [`90605435312ea`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/90605435312ea) -
  Remove react-router-dom from devDependencies as it is incompatible with React 18.
- Updated dependencies

## 1.4.2

### Patch Changes

- [#165531](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/165531)
  [`57f451bda8919`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/57f451bda8919) -
  Adds side-effect config to support Compiled css extraction in third-party apps

## 1.4.1

### Patch Changes

- Updated dependencies

## 1.4.0

### Minor Changes

- [#127511](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/127511)
  [`db30e29344013`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/db30e29344013) -
  Widening range of `react` and `react-dom` peer dependencies from `^16.8.0 || ^17.0.0 || ~18.2.0`
  to the wider range of ``^16.8.0 || ^17.0.0 || ^18.0.0` (where applicable).

  This change has been done to enable usage of `react@18.3` as well as to have a consistent peer
  dependency range for `react` and `react-dom` for `/platform` packages.

### Patch Changes

- Updated dependencies

## 1.3.3

### Patch Changes

- [#110702](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/110702)
  [`b8c2eefeb195b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b8c2eefeb195b) -
  Router link component configurations no longer require `children`, so labels can be supplied
  through aria attributes if required

## 1.3.2

### Patch Changes

- [#89307](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/89307)
  [`5e4a7780400d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5e4a7780400d) -
  Adding new functionality to allow easier migration of theming.

## 1.3.1

### Patch Changes

- [#94316](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/94316)
  [`35fd5ed8e1d7`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/35fd5ed8e1d7) -
  Upgrading internal dependency `bind-event-listener` to `@^3.0.0`

## 1.3.0

### Minor Changes

- [#88515](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/88515)
  [`ef20ec7145b7`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ef20ec7145b7) -
  Add type export for `RouterLinkComponent` to enable router link configuration

## 1.2.0

### Minor Changes

- [#87603](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/87603)
  [`07a08e440f76`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/07a08e440f76) -
  Add support for React 18 in non-strict mode.

## 1.1.0

### Minor Changes

- [#87244](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/87244)
  [`7d9d0320d3da`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7d9d0320d3da) -
  Add option to disable theming features with `UNSAFE_isThemingDisabled`

## 1.0.1

### Patch Changes

- [#83116](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/83116)
  [`8d4e99057fe0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8d4e99057fe0) -
  Upgrade Typescript from `4.9.5` to `5.4.2`

## 1.0.0

### Major Changes

- [#69683](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/69683)
  [`203c0f3c8b03`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/203c0f3c8b03) -
  Stable v1 release of app provider

## 0.4.0

### Minor Changes

- [#42305](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42305)
  [`4c9d4a7be34`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4c9d4a7be34) - - Router
  link components are now required to forward refs
  - The `useRouterLink()` hook now supports generic router link configuration:
    `useRouterLink<YourLinkConfigObject>()`

### Patch Changes

- [#42305](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42305)
  [`4c9d4a7be34`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4c9d4a7be34) - - Fixes
  a bug with router link component generic `href` prop typings where non-object types were allowed

## 0.3.1

### Patch Changes

- [#42130](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42130)
  [`b9b8b2c1e0a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/b9b8b2c1e0a) - Removed
  unused dev dependencies `@atlaskit/primitives` and `@atlaskit/dropdown-menu`

## 0.3.0

### Minor Changes

- [#42091](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42091)
  [`4ec3142822b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4ec3142822b) - Add the
  `routerLinkComponent` prop to support router link configuration within the Design System.

## 0.2.0

### Minor Changes

- [#41931](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41931)
  [`5df5614a6b5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5df5614a6b5) -
  defaultTheme now applies default sub-themes when ommited.

## 0.1.0

### Minor Changes

- [#41035](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/41035)
  [`e7344823cff`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e7344823cff) - Created
  the AppProvider component with support for theming.

## 0.0.1

- Scaffold AppProvider component.
