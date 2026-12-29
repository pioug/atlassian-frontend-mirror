# @atlaskit/forge-react-types

## 2.21.2

### Patch Changes

- Updated dependencies

## 2.21.1

### Patch Changes

- [`0fbfffb578b54`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0fbfffb578b54) -
  Remove unused lint disable directives.
- Updated dependencies

## 2.21.0

### Minor Changes

- [`5f65fe136a5fd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5f65fe136a5fd) -
  Remove the deprecated `Global.HelpLink` types `HelpLinkProps` and `THelpLink`. Use
  `Global.HelpButton` with an `onClick` handler instead of an `href`.

### Patch Changes

- Updated dependencies

## 2.20.1

### Patch Changes

- [`07fe3f625c281`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/07fe3f625c281) -
  Make type-only imports and re-exports explicit while preserving runtime module evaluation.
- Updated dependencies

## 2.20.0

### Minor Changes

- [`69c5672561dc0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/69c5672561dc0) -
  Add an `assistiveLabel` prop to the UI Kit `CommentEditor` that sets the accessible name of the
  editable area.

### Patch Changes

- Updated dependencies

## 2.19.0

### Minor Changes

- [`c925dbdf69f61`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c925dbdf69f61) -
  Allow a CSS length on the Forge UI Kit Text size prop, on Box and Pressable padding, and on xcss
  margin, padding, border radius, and border width. Allow a number from 0 to 1 on xcss opacity. Text
  sizes render between 12px and 48px. Padding, margin, border radius, and border width lengths are
  used as entered. Custom values apply when platform_forge_uikit_custom_colors is enabled.

### Patch Changes

- Updated dependencies

## 2.18.0

### Minor Changes

- [`9f78c6919dcc5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9f78c6919dcc5) -
  Allow a CSS length on the Forge UI Kit Text size prop and on Box and Pressable padding. Text sizes
  render between 12px and 48px. Padding lengths are used as entered. Custom lengths apply when
  platform_forge_uikit_custom_colors is enabled.

### Patch Changes

- Updated dependencies

## 2.17.1

### Patch Changes

- Updated dependencies

## 2.17.0

### Minor Changes

- [`1b57513d4820f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1b57513d4820f) -
  Accept a light and dark hex pair on the Forge UI Kit Text colour prop when
  platform_forge_uikit_custom_colors is enabled. The public Text colour type accepts the same colour
  value as Box and Pressable.

### Patch Changes

- Updated dependencies

## 2.16.0

### Minor Changes

- [`ff787b5be1ee3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ff787b5be1ee3) -
  Added the bold Badge appearances to the Badge types.

### Patch Changes

- Updated dependencies

## 2.15.3

### Patch Changes

- Updated dependencies

## 2.15.2

### Patch Changes

- Updated dependencies

## 2.15.1

### Patch Changes

- Updated dependencies

## 2.15.0

### Minor Changes

- [`c13b574ab38d2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c13b574ab38d2) -
  Declare the workspace dependencies used by package source and emitted types so isolated
  installations can resolve them.

## 2.14.0

### Minor Changes

- [`7c03cad5997f4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7c03cad5997f4) -
  Allow UI Kit apps to clear UserPicker selections with a reset-only value prop accepting null or an
  empty array. Selections continue to come from the user directory; app-provided user objects and
  account IDs are not accepted by value. The app can rearm a reset in onChange for repeated clears.
  Runtime support is isolated behind forge-ui-userpicker-controlled-value.

## 2.13.0

### Minor Changes

- [`43e633137b80a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/43e633137b80a) -
  Add optional icon and iconDark props to ExpandableMenuItem, FlyOutMenuItem and
  SearchableFlyoutMenuItems (including each searchable item). They accept the same values as
  LinkMenuItem's icon (a UI Kit glyph or an image source); when omitted, no icon is shown.
- [`92d0515f8e4a9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/92d0515f8e4a9) -
  Add `Global.HelpButton` component with an `onClick` prop and an optional `isSelected` prop, for
  showing help content inside the app. `Global.HelpLink` is deprecated in favour of `HelpButton`. If
  both are provided, `HelpButton` is rendered and `HelpLink` is ignored.

### Patch Changes

- Updated dependencies

## 2.12.0

### Minor Changes

- [`451103006c776`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/451103006c776) -
  Allow UI Kit Box and Pressable backgroundColor, and xcss color properties, to take any text,
  background, or border color token, or a light/dark hex pair. Gated by
  platform_forge_uikit_custom_colors. Invalid hex colors are rejected at runtime.

## 2.11.0

### Minor Changes

- [`aaef460866e63`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/aaef460866e63) -
  Allow LinkMenuItem and ReorderableMenuItems item icon to accept an image source (local app asset,
  hosted URL declared in permissions.external.images, data URI or root-relative path) in addition to
  a UI Kit glyph, and add iconDark with the same type for dark mode.

## 2.10.6

### Patch Changes

- Updated dependencies

## 2.10.5

### Patch Changes

- [`e46d6779917f7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e46d6779917f7) -
  Adds new optional properties to UI Kit Tag Component: 'isRemovable' | 'removeButtonLabel' |
  'onAfterRemoveAction' | 'onBeforeRemoveAction'

## 2.10.4

### Patch Changes

- Updated dependencies

## 2.10.3

### Patch Changes

- Updated dependencies

## 2.10.2

### Patch Changes

- Updated dependencies

## 2.10.1

### Patch Changes

- Updated dependencies

## 2.10.0

### Minor Changes

- [`9e632e4e9add7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9e632e4e9add7) -
  Add `SearchableFlyoutMenuItemsProps` and `TSearchableFlyoutMenuItems` types for the Global Sidebar
  `SearchableFlyoutMenuItems` component.

### Patch Changes

- Updated dependencies

## 2.9.1

### Patch Changes

- Updated dependencies

## 2.9.0

### Minor Changes

- [`eb05bbc9f6c6e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/eb05bbc9f6c6e) -
  Add SidebarFooter component

### Patch Changes

- Updated dependencies

## 2.8.4

### Patch Changes

- Updated dependencies

## 2.8.3

### Patch Changes

- [`cd622822a8d5a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cd622822a8d5a) -
  Add Apache-2.0 license metadata and license notice.

## 2.8.2

### Patch Changes

- Updated dependencies

## 2.8.1

### Patch Changes

- Updated dependencies

## 2.8.0

### Minor Changes

- [`4c012e69c2d7b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4c012e69c2d7b) -
  Add MenuSpacer component types for global side navigation.

## 2.7.0

### Minor Changes

- [`515cffbfd2ae3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/515cffbfd2ae3) -
  Add forYouMenuItem prop for global side navigation

## 2.6.0

### Minor Changes

- [`2e9d020ef0794`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2e9d020ef0794) -
  Add activePath prop to LinkMenuItem and ReoderableMenuItems

### Patch Changes

- Updated dependencies

## 2.5.1

### Patch Changes

- [`d4e462d4af67f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d4e462d4af67f) -
  Add option for badge for artifacts for global top nav
- Updated dependencies

## 2.5.0

### Minor Changes

- [`94dfc36102449`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/94dfc36102449) -
  Add MenuSection to <Global />

### Patch Changes

- Updated dependencies

## 2.4.0

### Minor Changes

- [`3c30a26a23a2d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3c30a26a23a2d) -
  Added unsupported_hideChrome prop to global:ui to hide TopNav and Sidebar

### Patch Changes

- Updated dependencies

## 2.3.10

### Patch Changes

- Updated dependencies

## 2.3.9

### Patch Changes

- [`7bb2679af9e44`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7bb2679af9e44) -
  Adds optional hideMenu property in charts components

## 2.3.8

### Patch Changes

- Updated dependencies

## 2.3.7

### Patch Changes

- Updated dependencies

## 2.3.6

### Patch Changes

- [`a64454e5b2584`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a64454e5b2584) -
  Fix TypeScript error bug when using a documented pixel value for an XCSS size property in UI Kit.

## 2.3.5

### Patch Changes

- Updated dependencies

## 2.3.4

### Patch Changes

- Updated dependencies

## 2.3.3

### Patch Changes

- Updated dependencies

## 2.3.2

### Patch Changes

- Updated dependencies

## 2.3.1

### Patch Changes

- Updated dependencies

## 2.3.0

### Minor Changes

- [`1c7f81c96a123`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1c7f81c96a123) -
  Add an optional `icon` prop to the global:ui `LinkMenuItem` and reorderable menu items so sidebar
  menu items can render a chosen glyph icon. Exposes `IconComponent` from the
  `@atlassian/forge-ui/UIKit` entrypoint and regenerates the global component prop types.

## 2.2.1

### Patch Changes

- Updated dependencies

## 2.2.0

### Minor Changes

- [`2f56c78f969b8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2f56c78f969b8) -
  Update i18n NPM package versions for teamwork-graph (Group 16)

### Patch Changes

- Updated dependencies

## 2.1.2

### Patch Changes

- Updated dependencies

## 2.1.1

### Patch Changes

- [`9caf2b96e0878`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9caf2b96e0878) -
  Widen onDownload type to accept Blobs for default browser download

## 2.1.0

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

## 2.0.1

### Patch Changes

- [`ee28cf33718b0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ee28cf33718b0) -
  Add @atlaskit/react-compiler-gating as a runtime dependency to enable React Compiler platform
  gating.
- Updated dependencies

## 2.0.0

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

## 1.7.1

### Patch Changes

- [`6e1f2974a7d54`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6e1f2974a7d54) -
  Enable isolatedDeclarations for forge-ui by giving makeXCSSValidator an explicit (hoisted,
  generic) return type instead of an inferred one; regenerate forge-react-types Box/Pressable prop
  types and adjust the codegen to emit the xcssValidator initializer without its source-local type
  annotation/cast.

## 1.7.0

### Minor Changes

- [`ab5703fe34009`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ab5703fe34009) -
  Adding resizable and custom dimension type to UI Kit Modal

## 1.6.2

### Patch Changes

- Updated dependencies

## 1.6.1

### Patch Changes

- [`08165c4246069`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/08165c4246069) -
  Resolved xcss type regression that caused TypeScript `xcss` props to degrade to `any` type, which
  was triggering `@typescript-eslint/no-unsafe-assignment` errors in projects with strict
  ESLint/TypeScript configurations. Updated `@atlaskit/forge-react-types` to `^1.5.0` which includes
  the proper type exports for design token type safety.

## 1.6.0

### Minor Changes

- [`ab2a4204087b8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ab2a4204087b8) -
  Add ReorderableMenuItems component for Forge global apps

### Patch Changes

- [`cd226e3ea10b4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cd226e3ea10b4) -
  Added forge-ui-iframe-ufo-perf-observers to Forge iframe

## 1.5.0

### Minor Changes

- [`afdaf26fd3c35`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/afdaf26fd3c35) -
  Add dispatch function prop to UI Kit Frame component. This function is intended for use in
  global:ui modules

### Patch Changes

- Updated dependencies

## 1.4.0

### Minor Changes

- [`aa7db57d6921d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/aa7db57d6921d) -
  Clean up flag to render layers to parent instead of portals.

## 1.3.2

### Patch Changes

- Updated dependencies

## 1.3.1

### Patch Changes

- Updated dependencies

## 1.3.0

### Minor Changes

- [`a463262abf609`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a463262abf609) -
  Add prop types for Banner, Blanket, Bleed, Breadcrumbs, BreadcrumbsItem, and Pagination components

## 1.2.0

### Minor Changes

- [`9a694209edbb9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9a694209edbb9) -
  Add Bleed UI Kit component from @atlaskit/primitives/compiled

### Patch Changes

- Updated dependencies

## 1.1.0

### Minor Changes

- [`1cd16f49a36f1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1cd16f49a36f1) -
  Add new UI Kit components: Banner, Blanket, Bleed, Breadcrumbs, BreadcrumbsItem, Focusable,
  Pagination, Skeleton

### Patch Changes

- Updated dependencies

## 1.0.9

### Patch Changes

- [`0a6cd98a2280c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0a6cd98a2280c) -
  Add ADS hasInlinePadding prop to ModalBody component

## 1.0.8

### Patch Changes

- [`1defac8866839`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1defac8866839) -
  Consolidate User and Image UIKit component types into forge-react-types package

## 1.0.7

### Patch Changes

- Updated dependencies

## 1.0.6

### Patch Changes

- [`639dee621a5ab`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/639dee621a5ab) -
  Cleanup platform_migrate_pressable_to_use_migrated_xcss and small refactor

## 1.0.5

### Patch Changes

- [`eb0b56b0bfa58`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/eb0b56b0bfa58) -
  Enrol forge packages into the React Compiler with platform gating via
  isReactCompilerActivePlatform

## 1.0.4

### Patch Changes

- [`82ad484f26e5d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/82ad484f26e5d) -
  Consolidate UIKit component types to forge-react-types

## 1.0.3

### Patch Changes

- [`2fc22a970eeab`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2fc22a970eeab) -
  Remove forYouUrl from Global Sidebar component
- Updated dependencies

## 1.0.2

### Patch Changes

- Updated dependencies

## 1.0.1

### Patch Changes

- [`146a62c48848f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/146a62c48848f) -
  Support global entry point for typescript versions 4.5-4.9
- Updated dependencies

## 1.0.0

### Major Changes

- [`0fa33f0928bd7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0fa33f0928bd7) -
  Export global types from /global. Global types have been removed from the main entrypoint

### Patch Changes

- Updated dependencies

## 0.67.0

### Minor Changes

- [`fd70710159ab9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fd70710159ab9) -
  Add PersonalSettings component

## 0.66.0

### Minor Changes

- [`b6f594e629511`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b6f594e629511) -
  Add HelpLink component for Global Forge apps.

### Patch Changes

- [`c987593f0bbb5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c987593f0bbb5) -
  Fix check-types script failing due to ts-node moduleResolution not supporting package.json exports
  maps

## 0.65.3

### Patch Changes

- [`024c80d6caae2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/024c80d6caae2) -
  <Global> TopNav now renders automatically and Create button moved to top level
- Updated dependencies

## 0.65.2

### Patch Changes

- Updated dependencies

## 0.65.1

### Patch Changes

- Updated dependencies

## 0.65.0

### Minor Changes

- [`88558df4c7482`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/88558df4c7482) -
  Exported FlyOutMenuItem

## 0.64.0

### Minor Changes

- [`74ca1750dd048`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/74ca1750dd048) -
  Added FlyOutMenuItem

### Patch Changes

- Updated dependencies

## 0.63.2

### Patch Changes

- [`a7b61a83fc974`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a7b61a83fc974) -
  Added CreateButton to Global UI Kit component

## 0.63.1

### Patch Changes

- Updated dependencies

## 0.63.0

### Minor Changes

- [`a11e55ab6e41c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a11e55ab6e41c) -
  Clean up unused files

### Patch Changes

- Updated dependencies

## 0.62.0

### Minor Changes

- [`4e53247402873`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4e53247402873) -
  Update global component props

### Patch Changes

- Updated dependencies

## 0.61.0

### Minor Changes

- [`50d654b213b1b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/50d654b213b1b) -
  Export types for Global, GlobalMain, GlobalSidebar

## 0.60.0

### Minor Changes

- [`cc1ec16a6b6f3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cc1ec16a6b6f3) -
  Add type codegen support for global components
- [`cc1ec16a6b6f3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cc1ec16a6b6f3) -
  Export Global component prop types

## 0.59.0

### Minor Changes

- [`e5e1ada56ae7f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e5e1ada56ae7f) -
  New component AtlassianIcon added.

## 0.58.0

### Minor Changes

- [`8f4d9a7764877`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8f4d9a7764877) -
  Pass through height and width props to UI Kit Frame

## 0.57.1

### Patch Changes

- Updated dependencies

## 0.57.0

### Minor Changes

- [`853671f92994c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/853671f92994c) -
  Adding AtlassianTile component

## 0.56.2

### Patch Changes

- [`6ed2f9f23e3dc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6ed2f9f23e3dc) -
  Replace migration glyphs with new icon

## 0.56.1

### Patch Changes

- Updated dependencies

## 0.56.0

### Minor Changes

- [`a7751359d45b6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a7751359d45b6) -
  Add fullscreen size for uikit modal component

### Patch Changes

- Updated dependencies

## 0.55.0

### Minor Changes

- [`f9c6c17de4114`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f9c6c17de4114) -
  Cleaning up platform_migrate_to_native_box and removing codegen Box

### Patch Changes

- Updated dependencies

## 0.54.0

### Minor Changes

- [`28a295dd4bf91`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/28a295dd4bf91) -
  Updated types for charts to include new colorPalette prop.

## 0.53.0

### Minor Changes

- [`6f93643f9e844`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6f93643f9e844) -
  [ux] Addition of Tile component for Forge UIKit

### Patch Changes

- Updated dependencies

## 0.52.2

### Patch Changes

- [`baaa9523c646c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/baaa9523c646c) -
  Update Lozenge and Badge prop types

## 0.52.1

### Patch Changes

- Updated dependencies

## 0.52.0

### Minor Changes

- [`324a6ff3651be`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/324a6ff3651be) -
  Changes unreleased property name margin -> plotMargin and adds new property showBorder to UI Kit
  chart components

### Patch Changes

- Updated dependencies

## 0.51.1

### Patch Changes

- Updated dependencies

## 0.51.0

### Minor Changes

- [`dc680829838d5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dc680829838d5) -
  Add new margin properties to ui-kit BarChart, HorizontalBarChart, HorizontalStackBarChart,
  StackBarChart, LineChart

## 0.50.0

### Minor Changes

- [`79061bc1ac5a7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/79061bc1ac5a7) -
  Migrate emotion Pressable into forge-ui library

## 0.49.2

### Patch Changes

- [`891214b90e1f9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/891214b90e1f9) -
  Add eslint-warn rule to codegen components with XCSS

## 0.49.1

### Patch Changes

- [`088c1edf2e05e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/088c1edf2e05e) -
  Fix icon type definition to re-sync exported icon types

## 0.49.0

### Minor Changes

- [`e45f66913297e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e45f66913297e) -
  Import emotion box into Forge UI Kit library

### Patch Changes

- Updated dependencies

## 0.48.0

### Minor Changes

- [`671e0e819f9ae`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/671e0e819f9ae) -
  Support borderWidth and borderRadius tokens in xcss

## 0.47.2

### Patch Changes

- Updated dependencies

## 0.47.1

### Patch Changes

- [`4e9eb6e62cb01`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4e9eb6e62cb01) -
  Update FileCard and FilePicker props and add adaptEventHandler
- Updated dependencies

## 0.47.0

### Minor Changes

- [`1696da6220e23`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1696da6220e23) -
  Add textAlign to xcss

### Patch Changes

- Updated dependencies

## 0.46.3

### Patch Changes

- [`9e501a31036fc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9e501a31036fc) -
  Update FilePicker onChange type to support async handlers

## 0.46.2

### Patch Changes

- Updated dependencies

## 0.46.1

### Patch Changes

- [`5424277535660`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5424277535660) -
  Adds tests and testId prop to UI Kit FilePicker component

## 0.46.0

### Minor Changes

- [`0cfb7e145638f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0cfb7e145638f) -
  Add file card component

## 0.45.0

### Minor Changes

- [`084bdadef716f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/084bdadef716f) -
  Adds new FilePicker UI Kit component

### Patch Changes

- Updated dependencies

## 0.44.2

### Patch Changes

- Updated dependencies

## 0.44.1

### Patch Changes

- Updated dependencies

## 0.44.0

### Minor Changes

- [`ddf4ed66f2763`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ddf4ed66f2763) -
  Add new icon glyph types to forge/react button icon types

### Patch Changes

- Updated dependencies

## 0.43.0

### Minor Changes

- [`6662b74dfa76b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6662b74dfa76b) -
  Regenerating Icon glyphs and updating button icon types

### Patch Changes

- Updated dependencies

## 0.42.22

### Patch Changes

- Updated dependencies

## 0.42.21

### Patch Changes

- Updated dependencies

## 0.42.20

### Patch Changes

- [`7037485636590`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7037485636590) -
  Add TopNavEnd to FDAS
- Updated dependencies

## 0.42.19

### Patch Changes

- [`d194627d3b571`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d194627d3b571) -
  Add TopNavMiddle to FDAS

## 0.42.18

### Patch Changes

- [`7f44653010732`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7f44653010732) -
  Add TopNavStart to FDAS
- Updated dependencies

## 0.42.17

### Patch Changes

- [`91479b396011c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/91479b396011c) -
  Add TopNav to FDAS

## 0.42.16

### Patch Changes

- Updated dependencies

## 0.42.15

### Patch Changes

- [`c3685aa4e6cc0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c3685aa4e6cc0) -
  Add LinkMenuItem
- Updated dependencies

## 0.42.14

### Patch Changes

- [`7afc6234d7f52`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7afc6234d7f52) -
  Re-generate CodeBlock
- Updated dependencies

## 0.42.13

### Patch Changes

- Updated dependencies

## 0.42.12

### Patch Changes

- [#194776](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/194776)
  [`1c63f9affc2c1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1c63f9affc2c1) -
  Improve uikit component codegen and refresh generated types

## 0.42.11

### Patch Changes

- Updated dependencies

## 0.42.10

### Patch Changes

- [#186460](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/186460)
  [`a06d9cf8482bf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a06d9cf8482bf) -
  Improve prop types for Checkbox, EmptyState, ErrorMessage, and Lozenge components
- Updated dependencies

## 0.42.9

### Patch Changes

- [#184873](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/184873)
  [`44824b4477fc0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/44824b4477fc0) -
  Improve @atlaskit/forge-react-types for Calendar, Bleed, Code, Heading, and Range components.

## 0.42.8

### Patch Changes

- [#183733](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/183733)
  [`a0bd63639d169`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a0bd63639d169) -
  Fix types for code and codeblock components

## 0.42.7

### Patch Changes

- [#183155](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/183155)
  [`0da1030d5f383`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0da1030d5f383) -
  Remove @atlaskit/code dependency from @atlaskit/forge-react-types

## 0.42.6

### Patch Changes

- [#182163](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/182163)
  [`28a10175a3cae`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/28a10175a3cae) -
  Add internal documentWithoutMedia prop to AdfRendererProps in @atlaskit/forge-react-types

## 0.42.5

### Patch Changes

- [#181844](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/181844)
  [`96c8f11408c6e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/96c8f11408c6e) -
  Remove @atlaskit/renderer dependency from @atlaskit/forge-react-types
- Updated dependencies

## 0.42.4

### Patch Changes

- Updated dependencies

## 0.42.3

### Patch Changes

- Updated dependencies

## 0.42.2

### Patch Changes

- Updated dependencies

## 0.42.1

### Patch Changes

- Updated dependencies

## 0.42.0

### Minor Changes

- [#163500](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/163500)
  [`130f9d3d1f5f0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/130f9d3d1f5f0) -
  Clean up color prop mapping in UI Kit Heading Component

## 0.41.25

### Patch Changes

- Updated dependencies

## 0.41.24

### Patch Changes

- Updated dependencies

## 0.41.23

### Patch Changes

- Updated dependencies

## 0.41.22

### Patch Changes

- Updated dependencies

## 0.41.21

### Patch Changes

- Updated dependencies

## 0.41.20

### Patch Changes

- [#138617](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/138617)
  [`111489e503116`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/111489e503116) -
  Update workspace protocol

## 0.41.19

### Patch Changes

- Updated dependencies

## 0.41.18

### Patch Changes

- Updated dependencies

## 0.41.17

### Patch Changes

- Updated dependencies

## 0.41.16

### Patch Changes

- Updated dependencies

## 0.41.15

### Patch Changes

- Updated dependencies

## 0.41.14

### Patch Changes

- Updated dependencies

## 0.41.13

### Patch Changes

- [#137738](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/137738)
  [`42dc749c502ba`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/42dc749c502ba) -
  Export types
- Updated dependencies

## 0.41.12

### Patch Changes

- Updated dependencies

## 0.41.11

### Patch Changes

- [#136342](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/136342)
  [`6d88cf7078624`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6d88cf7078624) -
  Update Comment props

## 0.41.10

### Patch Changes

- Updated dependencies

## 0.41.9

### Patch Changes

- Updated dependencies

## 0.41.8

### Patch Changes

- Updated dependencies

## 0.41.7

### Patch Changes

- Updated dependencies

## 0.41.6

### Patch Changes

- Updated dependencies

## 0.41.5

### Patch Changes

- Updated dependencies

## 0.41.4

### Patch Changes

- Updated dependencies

## 0.41.3

### Patch Changes

- Updated dependencies

## 0.41.2

### Patch Changes

- Updated dependencies

## 0.41.1

### Patch Changes

- Updated dependencies

## 0.41.0

### Minor Changes

- [#129564](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/129564)
  [`803baa6281f4d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/803baa6281f4d) -
  Add Editor component

## 0.40.1

### Patch Changes

- Updated dependencies

## 0.40.0

### Minor Changes

- [#128054](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/128054)
  [`2bac28d495a29`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2bac28d495a29) -
  Added Comment component from Atlaskit into Forge UI Kit 2

## 0.39.1

### Patch Changes

- Updated dependencies

## 0.39.0

### Minor Changes

- [#130095](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/130095)
  [`5cbce3c0a85b2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5cbce3c0a85b2) -
  Update props for chart components to remove showBorder and colors props. Add prop types for
  DonutChart component

### Patch Changes

- Updated dependencies

## 0.38.0

### Minor Changes

- [#130951](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/130951)
  [`2741aeb65fe46`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2741aeb65fe46) -
  Allow xcss in Pressable

### Patch Changes

- Updated dependencies

## 0.37.14

### Patch Changes

- Updated dependencies

## 0.37.13

### Patch Changes

- [#128027](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/128027)
  [`db90756a95fcf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/db90756a95fcf) -
  Update component JSDoc comment to include link to forge component documentation
- Updated dependencies

## 0.37.12

### Patch Changes

- [#124902](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/124902)
  [`c4efc9298dbec`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c4efc9298dbec) -
  Remove (most) workarounds on Text component

## 0.37.11

### Patch Changes

- Updated dependencies

## 0.37.10

### Patch Changes

- [#123531](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/123531)
  [`661b1bc0352d1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/661b1bc0352d1) -
  Exposing UIKit JSDoc enabled chart component types
- Updated dependencies

## 0.37.9

### Patch Changes

- [#123324](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/123324)
  [`f5904f3eb2d35`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f5904f3eb2d35) -
  Export UI Kit Component types for Charts with JSDoc comments

## 0.37.8

### Patch Changes

- [#122965](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/122965)
  [`398f570fbc446`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/398f570fbc446) -
  Export UI Kit Component types with JSDoc comments

## 0.37.7

### Patch Changes

- Updated dependencies

## 0.37.6

### Patch Changes

- [#120533](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/120533)
  [`f1bec731e278f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f1bec731e278f) -
  Adds a `sideEffects` field to ensure this package does not have Compiled styles tree-shaken in the
  future to avoid an accidental regression.

  This is related to
  https://community.developer.atlassian.com/t/rfc-73-migrating-our-components-to-compiled-css-in-js/85953

## 0.37.5

### Patch Changes

- Updated dependencies

## 0.37.4

### Patch Changes

- Updated dependencies

## 0.37.3

### Patch Changes

- Updated dependencies

## 0.37.2

### Patch Changes

- Updated dependencies

## 0.37.1

### Patch Changes

- Updated dependencies

## 0.37.0

### Minor Changes

- [#116826](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/116826)
  [`8c12c6e2b3efe`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8c12c6e2b3efe) -
  Add props for "Text" component

## 0.36.0

### Minor Changes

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

## 0.35.12

### Patch Changes

- [#115727](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/115727)
  [`a3b72fca5d164`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a3b72fca5d164) -
  Fix ui kit form onsubmit type

## 0.35.11

### Patch Changes

- Updated dependencies

## 0.35.10

### Patch Changes

- Updated dependencies

## 0.35.9

### Patch Changes

- Updated dependencies

## 0.35.8

### Patch Changes

- Updated dependencies

## 0.35.7

### Patch Changes

- Updated dependencies

## 0.35.6

### Patch Changes

- [#112145](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/112145)
  [`f4270a2af5cb7`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f4270a2af5cb7) -
  Fix form component onSubmit behaviour in jira assets import module

## 0.35.5

### Patch Changes

- Updated dependencies

## 0.35.4

### Patch Changes

- Updated dependencies

## 0.35.3

### Patch Changes

- Updated dependencies

## 0.35.2

### Patch Changes

- [#110234](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/110234)
  [`392d8be5ada29`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/392d8be5ada29) -
  Allow overflow property in xcss, correct Icon type

## 0.35.1

### Patch Changes

- Updated dependencies

## 0.35.0

### Minor Changes

- [#109060](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/109060)
  [`4660ec858a305`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4660ec858a305) -
  Update `React` from v16 to v18

### Patch Changes

- Updated dependencies

## 0.34.16

### Patch Changes

- [#108316](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/108316)
  [`8e8eed0bdc006`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8e8eed0bdc006) -
  Migrate radio, range, section message, spinner, stack, tabs, tag, tag group, time picker, toggle,
  tooltip to using props config

## 0.34.15

### Patch Changes

- [#107926](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/107926)
  [`78e2651afa16d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/78e2651afa16d) -
  Migrate grid, heading, inline, lozenge, modal, progress bar, and progress tracker to using
  component props config

## 0.34.14

### Patch Changes

- [#107697](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/107697)
  [`e674161f3c419`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e674161f3c419) -
  Migrate Box, Code, DatePicker, DynamicTable, EmptyState, Flex, and Form to using component props
  config
- [#107336](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/107336)
  [`1648368ec825d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1648368ec825d) -
  Migrate UIKit component codegen prop config setup
- Updated dependencies

## 0.34.13

### Patch Changes

- Updated dependencies

## 0.34.12

### Patch Changes

- [#106527](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/106527)
  [`8f869826facf6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8f869826facf6) -
  Improve prop config in forge uikit component codegen

## 0.34.11

### Patch Changes

- Updated dependencies

## 0.34.10

### Patch Changes

- Updated dependencies

## 0.34.9

### Patch Changes

- Updated dependencies

## 0.34.8

### Patch Changes

- Updated dependencies

## 0.34.7

### Patch Changes

- Updated dependencies

## 0.34.6

### Patch Changes

- Updated dependencies

## 0.34.5

### Patch Changes

- Updated dependencies

## 0.34.4

### Patch Changes

- Updated dependencies

## 0.34.3

### Patch Changes

- Updated dependencies

## 0.34.2

### Patch Changes

- Updated dependencies

## 0.34.1

### Patch Changes

- Updated dependencies

## 0.34.0

### Minor Changes

- [#173211](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/173211)
  [`45299814f499e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/45299814f499e) -
  Add documentWithoutMedia to ADFRenderer

## 0.33.2

### Patch Changes

- [#172124](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/172124)
  [`55dc6e0a2ee3d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/55dc6e0a2ee3d) -
  Revert removing deprecated props
- Updated dependencies

## 0.33.1

### Patch Changes

- Updated dependencies

## 0.33.0

### Minor Changes

- [#172352](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/172352)
  [`b4e5a04b0a7b1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b4e5a04b0a7b1) -
  Removes deprecated props from UI Kit components

### Patch Changes

- Updated dependencies

## 0.32.3

### Patch Changes

- Updated dependencies

## 0.32.2

### Patch Changes

- Updated dependencies

## 0.32.1

### Patch Changes

- Updated dependencies

## 0.32.0

### Minor Changes

- [#169638](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/169638)
  [`1aeeddb9199eb`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1aeeddb9199eb) -
  Add grow prop to Inline, expose additional style properties to Box

### Patch Changes

- Updated dependencies

## 0.31.2

### Patch Changes

- Updated dependencies

## 0.31.1

### Patch Changes

- Updated dependencies

## 0.31.0

### Minor Changes

- [#168779](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/168779)
  [`21af8728a17db`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/21af8728a17db) -
  Add isRequired prop to DatePicker

## 0.30.1

### Patch Changes

- Updated dependencies

## 0.30.0

### Minor Changes

- [#164977](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/164977)
  [`3a8e7f8f2dee3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3a8e7f8f2dee3) -
  Add internal UI Kit 2 component AdfRenderer

### Patch Changes

- Updated dependencies

## 0.29.1

### Patch Changes

- Updated dependencies

## 0.29.0

### Minor Changes

- [#165221](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/165221)
  [`8cb74aed6daf4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8cb74aed6daf4) -
  Changes to Heading component props. The `color` prop now accepts colors represented as tokens:
  `color.text` (default), `color.text.inverse` and `color.text.warning.inverse`.

## 0.28.0

### Minor Changes

- [#158509](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/158509)
  [`8e9a4bf40930a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8e9a4bf40930a) -
  Clean up banner from forge ui kit components

## 0.27.25

### Patch Changes

- Updated dependencies

## 0.27.24

### Patch Changes

- [#156934](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/156934)
  [`1833a87214a2e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1833a87214a2e) -
  Update UI Kit TimePicker component props

## 0.27.23

### Patch Changes

- Updated dependencies

## 0.27.22

### Patch Changes

- Updated dependencies

## 0.27.21

### Patch Changes

- Updated dependencies

## 0.27.20

### Patch Changes

- Updated dependencies

## 0.27.19

### Patch Changes

- Updated dependencies

## 0.27.18

### Patch Changes

- Updated dependencies

## 0.27.17

### Patch Changes

- [#144783](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/144783)
  [`5edbcec532188`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5edbcec532188) -
  Fix Select dropdown menu not showing ontop of ModalBody
- Updated dependencies

## 0.27.16

### Patch Changes

- Updated dependencies

## 0.27.15

### Patch Changes

- Updated dependencies

## 0.27.14

### Patch Changes

- Updated dependencies

## 0.27.13

### Patch Changes

- Updated dependencies

## 0.27.12

### Patch Changes

- Updated dependencies

## 0.27.11

### Patch Changes

- Updated dependencies

## 0.27.10

### Patch Changes

- [#135350](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/135350)
  [`00d47c94219ee`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/00d47c94219ee) -
  Fix InlineEdit onChange type

## 0.27.9

### Patch Changes

- [#134882](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/134882)
  [`ee43e2aa5cd29`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ee43e2aa5cd29) -
  Update InlineEdit types

## 0.27.8

### Patch Changes

- [#133339](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/133339)
  [`eb8297ababb74`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/eb8297ababb74) -
  Update datepicker usage to match new refactored API.
- Updated dependencies

## 0.27.7

### Patch Changes

- [#133080](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/133080)
  [`99d1f02563769`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/99d1f02563769) -
  Fix input component types, fix controlled states losing cursor state for Textfield and Textarea

## 0.27.6

### Patch Changes

- [#128880](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/128880)
  [`eb643a54fc192`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/eb643a54fc192) -
  Migrated usages of depracated `link` and `subtle-link` appearances and `none` spacing.
- Updated dependencies

## 0.27.5

### Patch Changes

- Updated dependencies

## 0.27.4

### Patch Changes

- Updated dependencies

## 0.27.3

### Patch Changes

- Updated dependencies

## 0.27.2

### Patch Changes

- [#124462](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/124462)
  [`d513f8364519d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d513f8364519d) -
  Component directory refactors

## 0.27.1

### Patch Changes

- [#123440](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/123440)
  [`664b4a312b787`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/664b4a312b787) -
  Add additional prop support for calendar, inlineedit, select, textarea, textfield

## 0.27.0

### Minor Changes

- [#116956](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/116956)
  [`968939ae640cf`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/968939ae640cf) -
  Updates types for Popup, InlineEdit and Timepicker

## 0.26.0

### Minor Changes

- [#121529](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/121529)
  [`792ec81a6083d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/792ec81a6083d) -
  Export InlineEdit and Popup prop types

### Patch Changes

- Updated dependencies

## 0.25.0

### Minor Changes

- [#121002](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/121002)
  [`bbb23b698c493`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/bbb23b698c493) -
  Add Popup component

## 0.24.0

### Minor Changes

- [#119932](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/119932)
  [`798a9f4b8913d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/798a9f4b8913d) -
  Add TimePicker component and types. Update DatePicker type

### Patch Changes

- Updated dependencies

## 0.23.0

### Minor Changes

- [#117808](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/117808)
  [`bf24f053d5b93`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/bf24f053d5b93) -
  Add InlineEdit Component

## 0.22.4

### Patch Changes

- Updated dependencies

## 0.22.3

### Patch Changes

- Updated dependencies

## 0.22.2

### Patch Changes

- [#115072](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/115072)
  [`c5449a8a22317`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c5449a8a22317) -
  Revert color prop to be optional in UI Kit Heading component props

## 0.22.1

### Patch Changes

- Updated dependencies

## 0.22.0

### Minor Changes

- [#114728](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/114728)
  [`624681820dace`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/624681820dace) -
  colorAccessor is now a mandatory prop for StackBarChart and HorizontalStackBarChart
- [#114508](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/114508)
  [`7760a71229d04`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7760a71229d04) -
  Add chart color token support to UI Kit charts.

## 0.21.0

### Minor Changes

- [#113502](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/113502)
  [`a6b334ccc7d63`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a6b334ccc7d63) -
  Add PieChart component to UI Kit

## 0.20.1

### Patch Changes

- Updated dependencies

## 0.20.0

### Minor Changes

- [#113460](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/113460)
  [`b375e07bd430a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b375e07bd430a) -
  Add Single Value Chart into UI Kit

### Patch Changes

- Updated dependencies

## 0.19.0

### Minor Changes

- [#105555](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/105555)
  [`db7ba9676c4d9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/db7ba9676c4d9) -
  Added line chart component

### Patch Changes

- Updated dependencies

## 0.18.0

### Minor Changes

- [#110807](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/110807)
  [`d591152369810`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d591152369810) -
  added horizontal stack bar chart to UI Kit

## 0.17.0

### Minor Changes

- [#111262](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/111262)
  [`373f957f5ab2c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/373f957f5ab2c) -
  Added Horizontal Bar Chart to UI Kit

### Patch Changes

- Updated dependencies

## 0.16.0

### Minor Changes

- [#110801](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/110801)
  [`72b94db2b5e62`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/72b94db2b5e62) -
  added stack bar chart to UI Kit

## 0.15.1

### Patch Changes

- Updated dependencies

## 0.15.0

### Minor Changes

- [#103763](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/103763)
  [`84c41016e8cb0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/84c41016e8cb0) -
  Added Bar Chart component to UI Kit, updated Forge sandbox UI Kit names

## 0.14.2

### Patch Changes

- Updated dependencies

## 0.14.1

### Patch Changes

- Updated dependencies

## 0.14.0

### Minor Changes

- [#98693](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/98693)
  [`a278560b9ca0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a278560b9ca0) -
  Added patch fix to List component to comply with design standards

## 0.13.0

### Minor Changes

- [#100583](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/100583)
  [`61afef7676a3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/61afef7676a3) -
  Added EmptyState component via codegen to UI Kit

### Patch Changes

- Updated dependencies

## 0.12.1

### Patch Changes

- Updated dependencies

## 0.12.0

### Minor Changes

- [#98956](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/98956)
  [`90fe0e7d1f6a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/90fe0e7d1f6a) -
  Add calendar codegen component to UI Kit 2

## 0.11.2

### Patch Changes

- Updated dependencies

## 0.11.1

### Patch Changes

- Updated dependencies

## 0.11.0

### Minor Changes

- [#93340](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/93340)
  [`51927c4876c9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/51927c4876c9) -
  Add checkboxGroup component for UI Kit

## 0.10.1

### Patch Changes

- Updated dependencies

## 0.10.0

### Minor Changes

- [#95210](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/95210)
  [`93c93ee71c2f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/93c93ee71c2f) -
  export has been added for the new banner component in forge ui kit

### Patch Changes

- Updated dependencies

## 0.9.0

### Minor Changes

- [#92742](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/92742)
  [`940b5ee54a41`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/940b5ee54a41) -
  Created List Component

## 0.8.3

### Patch Changes

- Updated dependencies

## 0.8.2

### Patch Changes

- [#92007](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/92007)
  [`85525725cb0d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/85525725cb0d) -
  Migrated to the new button component
- Updated dependencies

## 0.8.1

### Patch Changes

- [#92426](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/92426)
  [`32c76c7c225c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/32c76c7c225c) -
  Bump adf-schema to 35.9.2 to support table alignment options
- Updated dependencies

## 0.8.0

### Minor Changes

- [#80869](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/80869)
  [`ba240057876f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ba240057876f) -
  Add primaryColor and secondaryColor props for Icon component

### Patch Changes

- Updated dependencies

## 0.7.1

### Patch Changes

- Updated dependencies

## 0.7.0

### Minor Changes

- [#83443](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/83443)
  [`3571db765403`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3571db765403) -
  Add code generated Banner for UI Kit 2

## 0.6.1

### Patch Changes

- [#83116](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/83116)
  [`8d4e99057fe0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8d4e99057fe0) -
  Upgrade Typescript from `4.9.5` to `5.4.2`
- Updated dependencies

## 0.6.0

### Minor Changes

- [#80613](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/80613)
  [`83fc29f5e92c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/83fc29f5e92c) -
  Add href prop to Tag component

### Patch Changes

- Updated dependencies

## 0.5.6

### Patch Changes

- Updated dependencies

## 0.5.5

### Patch Changes

- [#81644](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/81644)
  [`8ab7a816dca7`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8ab7a816dca7) -
  Revert input border change from the previous version

## 0.5.4

### Patch Changes

- [#81281](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/81281)
  [`3a0d03ab0b76`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3a0d03ab0b76) -
  Updated form props

## 0.5.3

### Patch Changes

- [#80805](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/80805)
  [`6fa3baec6116`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6fa3baec6116) -
  [ux] Update input field border from 2px to 1px with darker color to meet 3:1 contrast requirement
- Updated dependencies

## 0.5.2

### Patch Changes

- Updated dependencies

## 0.5.1

### Patch Changes

- Updated dependencies

## 0.5.0

### Minor Changes

- [#76719](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/76719)
  [`938f20d0d68e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/938f20d0d68e) -
  Make spacing and animated properties optional in UIKit ProgressTracker component

## 0.4.0

### Minor Changes

- [#75522](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/75522)
  [`202e7032a684`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/202e7032a684) -
  Reduce XCSS support scope on border-radius and border-width props

### Patch Changes

- Updated dependencies

## 0.3.0

### Minor Changes

- [#74137](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/74137)
  [`7e2066b045f7`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/7e2066b045f7) -
  Update types for event handler

## 0.2.1

### Patch Changes

- [#73546](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/73546)
  [`99cb74ecf428`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/99cb74ecf428) -
  Update eslint level for signed-source violation to warn for UIKit2 codegen

## 0.2.0

### Minor Changes

- [#72888](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/72888)
  [`3bf03a46894c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3bf03a46894c) -
  Add icon props to ButtonProps

### Patch Changes

- Updated dependencies

## 0.1.1

### Patch Changes

- [#72257](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/72257)
  [`08729b392d3b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/08729b392d3b) -
  Export all UI Kit 2 code generated component types.

## 0.1.0

### Minor Changes
