# @atlaskit/media-avatar-picker

## 28.5.2

### Patch Changes

- [`6c55ce030f259`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6c55ce030f259) -
  Remove unused lint disable directives.
- Updated dependencies

## 28.5.1

### Patch Changes

- [`d137497cb91f6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d137497cb91f6) -
  Enable noUncheckedIndexedAccess in 72 Platform follow-up workspaces.

## 28.5.0

### Minor Changes

- [`8eab568b4ea98`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8eab568b4ea98) -
  Add optional `closeButtonLabel` prop to AvatarPickerDialog

## 28.4.0

### Minor Changes

- [`64220598bf687`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/64220598bf687) -
  ImageNavigator now moves focus to the image cropper after an image is chosen with the "Upload a
  photo" button, behind the platform_media_a11y_avatar_picker_focus_return feature gate; with the
  gate off, behaviour is unchanged (focus is dropped to the document body).

  ImageCropper accepts a new optional `cropAreaRef` prop that receives its keyboard-operable crop
  area element.

## 28.3.14

### Patch Changes

- [`9e60c43de0bd4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9e60c43de0bd4) -
  Avatar picker dialog no longer reloads the page when it opens inside a form with the top layer on.

## 28.3.13

### Patch Changes

- [`d20557d75f5af`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d20557d75f5af) -
  Remove the fully rolled-out max image size feature gate; AvatarPickerDialog always forwards
  maxImageSize to ImageNavigator.

## 28.3.12

### Patch Changes

- [`a3ec50b5d6a18`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a3ec50b5d6a18) -
  [ux] A11Y-41990: Avatar radio buttons in the expanded predefined avatar view
  (`PredefinedAvatarView`, reached via "Show more") that have no name of their own now expose a
  positional accessible name (e.g. "Default avatar option 1") so screen reader users can identify
  each option. Gated behind `platform_media_a11y_avatar_view_radio_label`.

## 28.3.11

### Patch Changes

- Updated dependencies

## 28.3.10

### Patch Changes

- [`a425f6a65688c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a425f6a65688c) -
  ImageNavigator now returns focus to the "Upload a photo" button after an image is removed, behind
  the platform_media_a11y_avatar_picker_focus_return feature gate; with the gate off, behaviour is
  unchanged (focus is dropped to the document body).

## 28.3.9

### Patch Changes

- [`cedb206f14c1e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cedb206f14c1e) -
  Add symmetric spacing between the image navigator zoom slider and its zoom icons, and centre the
  zoom icons in their buttons.
- Updated dependencies

## 28.3.8

### Patch Changes

- Updated dependencies

## 28.3.7

### Patch Changes

- [`97d6202707031`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/97d6202707031) -
  Avatar picker: when no default avatars are provided, the save error asks the user to upload a
  photo instead of mentioning default options.
- Updated dependencies

## 28.3.6

### Patch Changes

- [`cabdc28eee7be`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cabdc28eee7be) -
  AvatarPickerDialog now forwards its maxImageSize prop to ImageNavigator behind the
  platform_media_avatar_picker_max_image_size feature gate; with the gate off, behaviour is
  unchanged (prop ignored, 10 MB default).

## 28.3.5

### Patch Changes

- [`db4ffeaeaec78`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/db4ffeaeaec78) -
  Avatar picker dialog now keeps its 470px preferred height as a minimum and grows to fit the submit
  error flag, so the Save and Cancel buttons stay within the modal.

## 28.3.4

### Patch Changes

- Updated dependencies

## 28.3.3

### Patch Changes

- Updated dependencies

## 28.3.2

### Patch Changes

- Updated dependencies

## 28.3.1

### Patch Changes

- Updated dependencies

## 28.3.0

### Minor Changes

- [`bd2c5b0112185`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bd2c5b0112185) -
  Remove stale API report artifacts from published Platform packages.

### Patch Changes

- Updated dependencies

## 28.2.0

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

## 28.1.10

### Patch Changes

- Updated dependencies

## 28.1.9

### Patch Changes

- Updated dependencies

## 28.1.8

### Patch Changes

- Updated dependencies

## 28.1.7

### Patch Changes

- Updated dependencies

## 28.1.6

### Patch Changes

- Updated dependencies

## 28.1.5

### Patch Changes

- Updated dependencies

## 28.1.4

### Patch Changes

- Updated dependencies

## 28.1.3

### Patch Changes

- [`8215497858752`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8215497858752) -
  [ux] A11Y-41990: Predefined avatar radio buttons without their own name now expose a positional
  accessible name (e.g. "Default avatar option 1") so screen reader users can identify each option.
  Gated behind `platform_media_a11y_avatar_radio_label`.
- Updated dependencies

## 28.1.2

### Patch Changes

- Updated dependencies

## 28.1.1

### Patch Changes

- [`dbc145df6b864`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dbc145df6b864) -
  Clean up feature gate `platform_media_package_react19_lifecycle_fix`. The React 19-safe lifecycle
  behaviour is now permanent: prop-change reactions run in `componentDidUpdate` and the legacy
  `UNSAFE_componentWillReceiveProps` paths have been removed.

## 28.1.0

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

## 28.0.1

### Patch Changes

- [`ee28cf33718b0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ee28cf33718b0) -
  Add @atlaskit/react-compiler-gating as a runtime dependency to enable React Compiler platform
  gating.
- Updated dependencies

## 28.0.0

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

## 27.1.3

### Patch Changes

- Updated dependencies

## 27.1.2

### Patch Changes

- [`2fe9a9909d2ac`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2fe9a9909d2ac) -
  Enrol media packages into the React Compiler with platform gating via
  isReactCompilerActivePlatform
- Updated dependencies

## 27.1.1

### Patch Changes

- Updated dependencies

## 27.1.0

### Minor Changes

- [`818d7e656a226`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/818d7e656a226) -
  Autofix: add explicit package exports (barrel removal)

### Patch Changes

- Updated dependencies

## 27.0.1

### Patch Changes

- [`e3d1ec1074c7e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e3d1ec1074c7e) -
  Removing UNSAFE_componentWillReceiveProps from media-picker, media-avatar-picker and media-viewer
  package to support React19 migration

## 27.0.0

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

## 26.4.13

### Patch Changes

- Updated dependencies

## 26.4.12

### Patch Changes

- Updated dependencies

## 26.4.11

### Patch Changes

- Updated dependencies

## 26.4.10

### Patch Changes

- [`715629fc18fc8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/715629fc18fc8) -
  Internal changes to remove unnecessary token fallbacks and imports from `@atlaskit/theme`
- Updated dependencies

## 26.4.9

### Patch Changes

- Updated dependencies

## 26.4.8

### Patch Changes

- Updated dependencies

## 26.4.7

### Patch Changes

- Updated dependencies

## 26.4.6

### Patch Changes

- [`5fb7e85e19555`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5fb7e85e19555) -
  Migrate tests from mountWithIntlContext (Enzyme) to renderWithIntl (RTL)
- Updated dependencies

## 26.4.5

### Patch Changes

- Updated dependencies

## 26.4.4

### Patch Changes

- Updated dependencies

## 26.4.3

### Patch Changes

- [`bb6505fd63e90`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bb6505fd63e90) -
  Add @atlassian/a11y-jest-testing to devDependencies.

## 26.4.2

### Patch Changes

- Updated dependencies

## 26.4.1

### Patch Changes

- Updated dependencies

## 26.4.0

### Minor Changes

- [`87b12e64ff750`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/87b12e64ff750) -
  Removed usages of LEGACY icon props

### Patch Changes

- Updated dependencies

## 26.3.15

### Patch Changes

- [`7b2a6c98563cb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7b2a6c98563cb) -
  Icon entry point migration update
- Updated dependencies

## 26.3.14

### Patch Changes

- [`6a82d7964a37b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6a82d7964a37b) -
  Icon entrypoint migration
- Updated dependencies

## 26.3.13

### Patch Changes

- Updated dependencies

## 26.3.12

### Patch Changes

- Updated dependencies

## 26.3.11

### Patch Changes

- [`d9471960330dd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d9471960330dd) -
  Remove duplicated inert `aria-required` attribute from Field components.

## 26.3.10

### Patch Changes

- Updated dependencies

## 26.3.9

### Patch Changes

- [`7cfa4a9ffdf8d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7cfa4a9ffdf8d) -
  Suppress i18n eslint errors
- Updated dependencies

## 26.3.8

### Patch Changes

- Updated dependencies

## 26.3.7

### Patch Changes

- Updated dependencies

## 26.3.6

### Patch Changes

- Updated dependencies

## 26.3.5

### Patch Changes

- Updated dependencies

## 26.3.4

### Patch Changes

- Updated dependencies

## 26.3.3

### Patch Changes

- Updated dependencies

## 26.3.2

### Patch Changes

- Updated dependencies

## 26.3.1

### Patch Changes

- Updated dependencies

## 26.3.0

### Minor Changes

- [`a18b8f793d71c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a18b8f793d71c) -
  Updated icon sizing for unlink icon to third party connectors

### Patch Changes

- Updated dependencies

## 26.2.10

### Patch Changes

- [`5d0b8ba5e6f7f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5d0b8ba5e6f7f) -
  Internal changes to how borders are applied.
- Updated dependencies

## 26.2.9

### Patch Changes

- Updated dependencies

## 26.2.8

### Patch Changes

- [`beaa6ee463aa8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/beaa6ee463aa8) -
  Internal changes to how border radius is applied.
- Updated dependencies

## 26.2.7

### Patch Changes

- [`e5001e144b74e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e5001e144b74e) -
  Internal changes to how border radius is applied.
- Updated dependencies

## 26.2.6

### Patch Changes

- [`69c6b5b0da1e6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/69c6b5b0da1e6) -
  Internal changes to how border radius is applied.

## 26.2.5

### Patch Changes

- Updated dependencies

## 26.2.4

### Patch Changes

- [`68012a7424ed5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/68012a7424ed5) -
  Bring the focus to the Go Back icon when coming to Predefined Avatars List view

## 26.2.3

### Patch Changes

- Updated dependencies

## 26.2.2

### Patch Changes

- [`74d396b482233`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/74d396b482233) -
  Bring back the focus to the Show More icon when coming back from Avatars List
- Updated dependencies

## 26.2.1

### Patch Changes

- Updated dependencies

## 26.2.0

### Minor Changes

- [#192283](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/192283)
  [`7caa838fc933e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7caa838fc933e) -
  fixing some ts typecheck errors

### Patch Changes

- Updated dependencies

## 26.1.11

### Patch Changes

- [#192828](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/192828)
  [`a798dd56b4aba`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a798dd56b4aba) -
  Fixes A11Y issues

## 26.1.10

### Patch Changes

- Updated dependencies

## 26.1.9

### Patch Changes

- [#188952](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/188952)
  [`1a88e6e2601ae`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1a88e6e2601ae) -
  Migrated usage of renamed/deprecated icons
- Updated dependencies

## 26.1.8

### Patch Changes

- Updated dependencies

## 26.1.7

### Patch Changes

- Updated dependencies

## 26.1.6

### Patch Changes

- Updated dependencies

## 26.1.5

### Patch Changes

- Updated dependencies

## 26.1.4

### Patch Changes

- Updated dependencies

## 26.1.3

### Patch Changes

- Updated dependencies

## 26.1.2

### Patch Changes

- [#148734](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/148734)
  [`f64d4fd0fb594`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f64d4fd0fb594) -
  Label content update for the zoom in/out button for image cropping functionality
- Updated dependencies

## 26.1.1

### Patch Changes

- [#148201](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/148201)
  [`8e811f1840de7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8e811f1840de7) -
  Either actively or pre-emptively fixes a bug with keyframe animations in CJS and ESM distribution
  targets for packages using Compiled CSS-in-JS. This may not affect this package, but the change
  was made so a future migration does not accidentally break it.
- Updated dependencies

## 26.1.0

### Minor Changes

- [#141250](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/141250)
  [`97fb574ab2188`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/97fb574ab2188) -
  Keyboard only & screen reader navigation support for avatar image cropping functionality & added
  a11y label for the zoom-in & zoom-out buttons

### Patch Changes

- Updated dependencies

## 26.0.8

### Patch Changes

- Updated dependencies

## 26.0.7

### Patch Changes

- Updated dependencies

## 26.0.6

### Patch Changes

- Updated dependencies

## 26.0.5

### Patch Changes

- [#129972](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/129972)
  [`b2d69a39e6687`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b2d69a39e6687) -
  Update `@compiled/react` dependency for improved type checking support.
- Updated dependencies

## 26.0.4

### Patch Changes

- Updated dependencies

## 26.0.3

### Patch Changes

- [#124281](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/124281)
  [`f70a31c4fdf67`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f70a31c4fdf67) -
  Updated scale image icons sources
- Updated dependencies

## 26.0.2

### Patch Changes

- Updated dependencies

## 26.0.1

### Patch Changes

- Updated dependencies

## 26.0.0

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

## 25.2.0

### Minor Changes

- [#116138](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/116138)
  [`b50c5d5d65ae2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b50c5d5d65ae2) -
  Bump to the latest version of @compiled/react

### Patch Changes

- Updated dependencies

## 25.1.3

### Patch Changes

- Updated dependencies

## 25.1.2

### Patch Changes

- Updated dependencies

## 25.1.1

### Patch Changes

- Updated dependencies

## 25.1.0

### Minor Changes

- [#109060](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/109060)
  [`4660ec858a305`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4660ec858a305) -
  Update `React` from v16 to v18

### Patch Changes

- Updated dependencies

## 25.0.7

### Patch Changes

- Updated dependencies

## 25.0.6

### Patch Changes

- Updated dependencies

## 25.0.5

### Patch Changes

- Updated dependencies

## 25.0.4

### Patch Changes

- Updated dependencies

## 25.0.3

### Patch Changes

- Updated dependencies

## 25.0.2

### Patch Changes

- Updated dependencies

## 25.0.1

### Patch Changes

- [#169432](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/169432)
  [`1138249832644`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1138249832644) -
  [ux] Fixes alignment of ellipsis in predefined avatar list
- Updated dependencies

## 25.0.0

### Major Changes

- [#163285](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/163285)
  [`8227541db679d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8227541db679d) -
  Migrates Avatar Picker from Emotion to Compiled CSS

## 24.10.5

### Patch Changes

- [`8409cdfa1a7b4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8409cdfa1a7b4) -
  React 18 strict mode fix

## 24.10.4

### Patch Changes

- [#160682](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/160682)
  [`5237432b2a106`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5237432b2a106) -
  Fix React 18 strict mode issues

## 24.10.3

### Patch Changes

- Updated dependencies

## 24.10.2

### Patch Changes

- Updated dependencies

## 24.10.1

### Patch Changes

- Updated dependencies

## 24.10.0

### Minor Changes

- [#147918](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/147918)
  [`69a0b2ce324dd`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/69a0b2ce324dd) -
  Export ImageCropper, Slider, Viewport, exportCroppedImage, and checkeredBg

## 24.9.1

### Patch Changes

- Updated dependencies

## 24.9.0

### Minor Changes

- [#141754](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/141754)
  [`71bcccc5aa956`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/71bcccc5aa956) -
  Enable new icons behind a feature flag.

### Patch Changes

- Updated dependencies

## 24.8.0

### Minor Changes

- [#140915](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/140915)
  [`36b5acc412af5`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/36b5acc412af5) -
  Design system typography uplift

### Patch Changes

- Updated dependencies

## 24.7.0

### Minor Changes

- [#136440](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/136440)
  [`57f424ae5180e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/57f424ae5180e) -
  Added compatibility with React 18

### Patch Changes

- Updated dependencies

## 24.6.16

### Patch Changes

- [#136850](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/136850)
  [`ab4eafe4e3806`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ab4eafe4e3806) -
  Added test id to internal DOM elements

## 24.6.15

### Patch Changes

- Updated dependencies

## 24.6.14

### Patch Changes

- Updated dependencies

## 24.6.13

### Patch Changes

- Updated dependencies

## 24.6.12

### Patch Changes

- [#127749](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/127749)
  [`01fcd7f133844`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/01fcd7f133844) -
  Added testid to internal DOM elemements

## 24.6.11

### Patch Changes

- Updated dependencies

## 24.6.10

### Patch Changes

- Updated dependencies

## 24.6.9

### Patch Changes

- Updated dependencies

## 24.6.8

### Patch Changes

- Updated dependencies

## 24.6.7

### Patch Changes

- Updated dependencies

## 24.6.6

### Patch Changes

- Updated dependencies

## 24.6.5

### Patch Changes

- Updated dependencies

## 24.6.4

### Patch Changes

- [#99695](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/99695)
  [`8b3a1570b50d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8b3a1570b50d) -
  Sets avatar list images alt attribute to empty string and adds aria-label attribute to input
  options to make list accessible when navigationg between avatars

## 24.6.3

### Patch Changes

- Updated dependencies

## 24.6.2

### Patch Changes

- [#98265](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/98265)
  [`e979069904be`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e979069904be) -
  Sets media avatar picker drop zone image alt to empty string, for text content below the image to
  be accessible
- Updated dependencies

## 24.6.1

### Patch Changes

- Updated dependencies

## 24.6.0

### Minor Changes

- [#96679](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/96679)
  [`81020c4ccb1a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/81020c4ccb1a) -
  [ux] allow custom aria labels for select avatar and avatars show more button

## 24.5.1

### Patch Changes

- [#92007](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/92007)
  [`85525725cb0d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/85525725cb0d) -
  Migrated to the new button component
- Updated dependencies

## 24.5.0

### Minor Changes

- [#90463](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/90463)
  [`17ecf8ca6f92`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/17ecf8ca6f92) -
  Small fixes to internal functionality and docs update

## 24.4.0

### Minor Changes

- [#86221](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/86221)
  [`3d897cbc0397`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3d897cbc0397) -
  [ux] Adds a mechanism for user to enter alt text in avatar picker

### Patch Changes

- Updated dependencies

## 24.3.27

### Patch Changes

- [#84563](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/84563)
  [`8f8efba47b22`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8f8efba47b22) -
  a11y fix - updated heading markup

## 24.3.26

### Patch Changes

- [#83297](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/83297)
  [`6b1707c169e0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6b1707c169e0) -
  The internal composition of this component has changed. There is no expected change in behaviour.

## 24.3.25

### Patch Changes

- [#83116](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/83116)
  [`8d4e99057fe0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8d4e99057fe0) -
  Upgrade Typescript from `4.9.5` to `5.4.2`

## 24.3.24

### Patch Changes

- Updated dependencies

## 24.3.23

### Patch Changes

- [#78361](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/78361)
  [`195d62082a3a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/195d62082a3a) -
  CXP-3050 Enforced design tokens and primitives

## 24.3.22

### Patch Changes

- [#71706](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/71706)
  [`9f5b710e6a66`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9f5b710e6a66) -
  [ux] fix dialog header style

## 24.3.21

### Patch Changes

- [#68062](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/68062)
  [`16de4d766f9c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/16de4d766f9c) -
  [ux] fix dialog heading typography
- Updated dependencies

## 24.3.20

### Patch Changes

- [#67778](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/67778)
  [`70c7f71eb643`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/70c7f71eb643) -
  [ux] fix missing modal heading

## 24.3.19

### Patch Changes

- Updated dependencies

## 24.3.18

### Patch Changes

- [#57473](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/57473)
  [`100f90575744`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/100f90575744) -
  Remove legacy theming logic from @atlaskit/media-avatar-picker, @atlaskit/media-card,
  @atlaskit/media-ui and @atlaskit/media-viewer.

## 24.3.17

### Patch Changes

- [#43370](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43370)
  [`27164a3be23`](https://bitbucket.org/atlassian/atlassian-frontend/commits/27164a3be23) - Fix
  imports for atlaskit buttons

## 24.3.16

### Patch Changes

- Updated dependencies

## 24.3.15

### Patch Changes

- Updated dependencies

## 24.3.14

### Patch Changes

- [#40009](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40009)
  [`dcef48fcb56`](https://bitbucket.org/atlassian/atlassian-frontend/commits/dcef48fcb56) -
  Dependency for @types/enzyme set as static as the following patch version contains a breaking
  change

## 24.3.13

### Patch Changes

- Updated dependencies

## 24.3.12

### Patch Changes

- [#39787](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39787)
  [`6900f89eb0e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6900f89eb0e) - Internal
  changes to use space tokens. There is no expected visual or behaviour change.

## 24.3.11

### Patch Changes

- [#39754](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39754)
  [`f64b71e6a69`](https://bitbucket.org/atlassian/atlassian-frontend/commits/f64b71e6a69) - [ux]
  [MEX-2586] Bug fix: prevent the entire page from scrolling when opening the list of predefined
  avatars from media avatar picker
- Updated dependencies

## 24.3.10

### Patch Changes

- [#39372](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39372)
  [`3322bd8d915`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3322bd8d915) - fix the
  atlaskit:src path

## 24.3.9

### Patch Changes

- [#39307](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39307)
  [`c64e32714b0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c64e32714b0) - [ux] Bug
  fix: Prevent Media Avatar Picker form from incorrectly causing a GET request on submit. Instead,
  the form should trigger the appropriate callbacks provided in the props (i.e. onImagePicked,
  onImagePickedDataURI, onAvatarPicked) on submit.

  Additionally, if there are no selected inputs on submit, the form will render an error prompting
  the user to do so.

- Updated dependencies

## 24.3.8

### Patch Changes

- Updated dependencies

## 24.3.7

### Patch Changes

- [#38162](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38162)
  [`fd6bb9c9184`](https://bitbucket.org/atlassian/atlassian-frontend/commits/fd6bb9c9184) - Delete
  version.json
- Updated dependencies

## 24.3.6

### Patch Changes

- [#36363](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/36363)
  [`9435778d504`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9435778d504) - [ux]
  MEX-2482 Improve accessibility of avatar picker by converting it into a form; enforcing
  appropriate announcements to screen readers; and preventing the submit button from being disabled.
- Updated dependencies

## 24.3.5

### Patch Changes

- [#35725](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/35725)
  [`a67386c9448`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a67386c9448) - add
  missing label for media avatar picker back button
- Updated dependencies

## 24.3.4

### Patch Changes

- [#33728](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33728)
  [`48e4a655534`](https://bitbucket.org/atlassian/atlassian-frontend/commits/48e4a655534) - Internal
  change to enforce token usage for spacing properties. There is no expected visual or behaviour
  change.

## 24.3.3

### Patch Changes

- [#33793](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33793)
  [`9d00501a414`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9d00501a414) - Ensure
  legacy types are published for TS 4.5-4.8

## 24.3.2

### Patch Changes

- Updated dependencies

## 24.3.1

### Patch Changes

- [#33649](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33649)
  [`41fae2c6f68`](https://bitbucket.org/atlassian/atlassian-frontend/commits/41fae2c6f68) - Upgrade
  Typescript from `4.5.5` to `4.9.5`

## 24.3.0

### Minor Changes

- [#33258](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/33258)
  [`56507598609`](https://bitbucket.org/atlassian/atlassian-frontend/commits/56507598609) - Skip
  minor dependency bump

### Patch Changes

- Updated dependencies

## 24.2.5

### Patch Changes

- [#32171](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/32171)
  [`daefffa7e1a`](https://bitbucket.org/atlassian/atlassian-frontend/commits/daefffa7e1a) - Migrated
  use of `gridSize` to space tokens where possible. There is no expected visual or behaviour change.

## 24.2.4

### Patch Changes

- [#30248](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/30248)
  [`d820dfd611c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d820dfd611c) - Fixed
  show more button flicker on mouse hover
- Updated dependencies

## 24.2.3

### Patch Changes

- [#29671](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/29671)
  [`785ebcec1b3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/785ebcec1b3) - Fixed
  image button border on focus

## 24.2.2

### Patch Changes

- Updated dependencies

## 24.2.1

### Patch Changes

- [#28932](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/28932)
  [`564b251839c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/564b251839c) - [ux]
  Fixed avatar picker not showing correct orientation for images with exif data
- Updated dependencies

## 24.2.0

### Minor Changes

- [#28090](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/28090)
  [`ba83d964c58`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ba83d964c58) - [ux] Add
  keyboard navigation support to select an image on the media-avatar-picker package

## 24.1.2

### Patch Changes

- Updated dependencies

## 24.1.1

### Patch Changes

- Updated dependencies

## 24.1.0

### Minor Changes

- [#26712](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/26712)
  [`1f299384778`](https://bitbucket.org/atlassian/atlassian-frontend/commits/1f299384778) - [ux]
  Instrumented `@atlaskit/media-avatar-picker` with the new theming package, `@atlaskit/tokens`.

  New tokens will be visible only in applications configured to use the new Tokens API (currently in
  alpha). These changes are intended to be interoperable with the legacy theme implementation.
  Legacy dark mode users should expect no visual or breaking changes.

### Patch Changes

- Updated dependencies

## 24.0.3

### Patch Changes

- Updated dependencies

## 24.0.2

### Patch Changes

- [#24874](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24874)
  [`8cc2f888c83`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8cc2f888c83) - Upgrade
  Typescript from `4.3.5` to `4.5.5`

## 24.0.1

### Patch Changes

- [#24492](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/24492)
  [`8d4228767b0`](https://bitbucket.org/atlassian/atlassian-frontend/commits/8d4228767b0) - Upgrade
  Typescript from `4.2.4` to `4.3.5`.

## 24.0.0

### Major Changes

- [#22642](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/22642)
  [`c251c5d890c`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c251c5d890c) -
  [MEX-1026] Migrated from styled-components library to @emotion/react in
  @atlaskit/media-avatar-picker

## 23.2.2

### Patch Changes

- Updated dependencies

## 23.2.1

### Patch Changes

- [#20650](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20650)
  [`cb2392f6d33`](https://bitbucket.org/atlassian/atlassian-frontend/commits/cb2392f6d33) - Upgrade
  to TypeScript 4.2.4
- Updated dependencies

## 23.2.0

### Minor Changes

- [#20033](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/20033)
  [`306b52fd9ca`](https://bitbucket.org/atlassian/atlassian-frontend/commits/306b52fd9ca) - [ux]
  MEX-1467 - The optional paramater maxImageSize for the media-avatar-picker can be used to modify
  the max file size of the image

### Patch Changes

- Updated dependencies

## 23.1.2

### Patch Changes

- Updated dependencies

## 23.1.1

### Patch Changes

- Updated dependencies

## 23.1.0

### Minor Changes

- [#16752](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/16752)
  [`6c6bd435635`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6c6bd435635) - TC-2422:
  add the ability for avatars to have different output sizes

### Patch Changes

- Updated dependencies

## 23.0.0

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

## 22.3.0

### Minor Changes

- [#14777](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/14777)
  [`e01dd6e92ec`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e01dd6e92ec) - Made
  component ImageNavigator publicly available

### Patch Changes

- Updated dependencies

## 22.2.1

### Patch Changes

- Updated dependencies

## 22.2.0

### Minor Changes

- [#13864](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/13864)
  [`5e6fa1c70a5`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5e6fa1c70a5) - fix unit
  tests for modal dialog
- [`9c0241362a6`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9c0241362a6) - [ux]
  Upgrade to the latest version of @atlaskit/modal-dialog. This change includes shifting the primary
  button in the footer of the modal to be on the right instead of the left.

### Patch Changes

- Updated dependencies

## 22.1.8

### Patch Changes

- Updated dependencies

## 22.1.7

### Patch Changes

- [#10569](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/10569)
  [`d61fa7df04b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d61fa7df04b) - [ux]
  Removes unnecessary scroll in media's avatar picker dialog.
- Updated dependencies

## 22.1.6

### Patch Changes

- [#10230](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/10230)
  [`277ed9667b2`](https://bitbucket.org/atlassian/atlassian-frontend/commits/277ed9667b2) - Fixed
  media bundle names following atlassian-frontend linting rules
- Updated dependencies

## 22.1.5

### Patch Changes

- Updated dependencies

## 22.1.4

### Patch Changes

- Updated dependencies

## 22.1.3

### Patch Changes

- [#5857](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/5857)
  [`d3265f19be`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d3265f19be) - Transpile
  packages using babel rather than tsc

## 22.1.2

### Patch Changes

- [#5497](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/5497)
  [`5f58283e1f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/5f58283e1f) - Export
  types using Typescript's new "export type" syntax to satisfy Typescript's --isolatedModules
  compiler option. This requires version 3.8 of Typescript, read more about how we handle Typescript
  versions here: https://atlaskit.atlassian.com/get-started Also add `typescript` to
  `devDependencies` to denote version that the package was built with.

## 22.1.1

### Patch Changes

- Updated dependencies

## 22.1.0

### Minor Changes

- [#4749](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/4749)
  [`7d831363d9`](https://bitbucket.org/atlassian/atlassian-frontend/commits/7d831363d9) - Migrated
  to declarative entry points

### Patch Changes

- Updated dependencies

## 22.0.3

### Patch Changes

- Updated dependencies

## 22.0.2

### Patch Changes

- [#3885](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/3885)
  [`6c525a8229`](https://bitbucket.org/atlassian/atlassian-frontend/commits/6c525a8229) - Upgraded
  to TypeScript 3.9.6 and tslib to 2.0.0

  Since tslib is a dependency for all our packages we recommend that products also follow this tslib
  upgrade to prevent duplicates of tslib being bundled.

## 22.0.1

### Patch Changes

- [#3823](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/3823)
  [`fa6fb5dfbb`](https://bitbucket.org/atlassian/atlassian-frontend/commits/fa6fb5dfbb) - Removing
  unused code to be published
- [`861d585ba8`](https://bitbucket.org/atlassian/atlassian-frontend/commits/861d585ba8) - Changed
  mediaSingle to now render it's child adf nodes using nodeviews rather than directly with react
- Updated dependencies

## 22.0.0

### Major Changes

- [#3335](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/3335)
  [`87f4720f27`](https://bitbucket.org/atlassian/atlassian-frontend/commits/87f4720f27) - Officially
  dropping IE11 support, from this version onwards there are no warranties of the package working in
  IE11. For more information see:
  https://community.developer.atlassian.com/t/atlaskit-to-drop-support-for-internet-explorer-11-from-1st-july-2020/39534

### Patch Changes

- Updated dependencies

## 21.2.9

### Patch Changes

- Updated dependencies

## 21.2.8

### Patch Changes

- Updated dependencies

## 21.2.7

### Patch Changes

- [patch][d7ed7b1513](https://bitbucket.org/atlassian/atlassian-frontend/commits/d7ed7b1513):

  Remove export \* from media components- Updated dependencies
  [66dcced7a0](https://bitbucket.org/atlassian/atlassian-frontend/commits/66dcced7a0):

- Updated dependencies
  [dda84ee26d](https://bitbucket.org/atlassian/atlassian-frontend/commits/dda84ee26d):
- Updated dependencies
  [fd5292fd5a](https://bitbucket.org/atlassian/atlassian-frontend/commits/fd5292fd5a):
- Updated dependencies
  [196500df34](https://bitbucket.org/atlassian/atlassian-frontend/commits/196500df34):
- Updated dependencies
  [77474b6821](https://bitbucket.org/atlassian/atlassian-frontend/commits/77474b6821):
- Updated dependencies
  [d7ed7b1513](https://bitbucket.org/atlassian/atlassian-frontend/commits/d7ed7b1513):
- Updated dependencies
  [41a2496393](https://bitbucket.org/atlassian/atlassian-frontend/commits/41a2496393):
- Updated dependencies
  [fd5292fd5a](https://bitbucket.org/atlassian/atlassian-frontend/commits/fd5292fd5a):
- Updated dependencies
  [bbf5eb8824](https://bitbucket.org/atlassian/atlassian-frontend/commits/bbf5eb8824):
- Updated dependencies
  [eea5e9bd8c](https://bitbucket.org/atlassian/atlassian-frontend/commits/eea5e9bd8c):
- Updated dependencies
  [6b06a7baa9](https://bitbucket.org/atlassian/atlassian-frontend/commits/6b06a7baa9):
- Updated dependencies
  [fd5292fd5a](https://bitbucket.org/atlassian/atlassian-frontend/commits/fd5292fd5a):
- Updated dependencies
  [8b34c7371d](https://bitbucket.org/atlassian/atlassian-frontend/commits/8b34c7371d):
  - @atlaskit/docs@8.4.0
  - @atlaskit/media-ui@12.0.0
  - @atlaskit/icon@20.1.0
  - @atlaskit/media-test-helpers@27.0.0
  - @atlaskit/media-core@31.0.5
  - @atlaskit/button@13.3.9
  - @atlaskit/modal-dialog@10.5.4
  - @atlaskit/spinner@12.1.6

## 21.2.6

### Patch Changes

- [patch][6548261c9a](https://bitbucket.org/atlassian/atlassian-frontend/commits/6548261c9a):

  Remove namespace imports from React, ReactDom, and PropTypes- Updated dependencies
  [6548261c9a](https://bitbucket.org/atlassian/atlassian-frontend/commits/6548261c9a):
  - @atlaskit/docs@8.3.2
  - @atlaskit/button@13.3.7
  - @atlaskit/icon@20.0.1
  - @atlaskit/modal-dialog@10.5.2
  - @atlaskit/page@11.0.12
  - @atlaskit/range@3.0.12
  - @atlaskit/spinner@12.1.4
  - @atlaskit/theme@9.5.1
  - @atlaskit/media-core@31.0.4
  - @atlaskit/media-test-helpers@26.1.1
  - @atlaskit/media-ui@11.8.3

## 21.2.5

### Patch Changes

- Updated dependencies
  [fe4eaf06fc](https://bitbucket.org/atlassian/atlassian-frontend/commits/fe4eaf06fc):
- Updated dependencies
  [c0102a3ea2](https://bitbucket.org/atlassian/atlassian-frontend/commits/c0102a3ea2):
- Updated dependencies
  [555818c33a](https://bitbucket.org/atlassian/atlassian-frontend/commits/555818c33a):
  - @atlaskit/media-test-helpers@26.1.0
  - @atlaskit/icon@20.0.0
  - @atlaskit/media-ui@11.8.2
  - @atlaskit/modal-dialog@10.5.1
  - @atlaskit/docs@8.3.1
  - @atlaskit/button@13.3.6
  - @atlaskit/page@11.0.11

## 21.2.4

### Patch Changes

- Updated dependencies
  [966622bd45](https://bitbucket.org/atlassian/atlassian-frontend/commits/966622bd45):
- Updated dependencies
  [d2b8166208](https://bitbucket.org/atlassian/atlassian-frontend/commits/d2b8166208):
- Updated dependencies
  [6ee177aeb4](https://bitbucket.org/atlassian/atlassian-frontend/commits/6ee177aeb4):
  - @atlaskit/media-test-helpers@26.0.0
  - @atlaskit/docs@8.3.0
  - @atlaskit/media-core@31.0.3
  - @atlaskit/media-ui@11.8.1

## 21.2.3

- Updated dependencies
  [24b8ea2667](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/24b8ea2667):
  - @atlaskit/media-test-helpers@25.2.2
  - @atlaskit/media-core@31.0.0

## 21.2.2

### Patch Changes

- [patch][35d2229b2a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/35d2229b2a):

  Adding missing license to packages and update to Copyright 2019 Atlassian Pty Ltd.

## 21.2.1

### Patch Changes

- [patch][fc79969f86](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/fc79969f86):

  Update all the theme imports in media to use multi entry points

## 21.2.0

### Minor Changes

- [minor][c6efb2f5b6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c6efb2f5b6):

  Prefix the legacy lifecycle methods with UNSAFE\_\* to avoid warning in React 16.9+

  More information about the deprecation of lifecycles methods can be found here:
  https://reactjs.org/blog/2018/03/29/react-v-16-3.html#component-lifecycle-changes

## 21.1.5

### Patch Changes

- [patch][097b696613](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/097b696613):

  Components now depend on TS 3.6 internally, in order to fix an issue with TS resolving
  non-relative imports as relative imports

## 21.1.4

### Patch Changes

- [patch][ecca4d1dbb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ecca4d1dbb):

  Upgraded Typescript to 3.3.x

## 21.1.3

- Updated dependencies
  [69586b5353](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/69586b5353):
  - @atlaskit/media-core@30.0.10
  - @atlaskit/media-ui@11.5.2
  - @atlaskit/media-test-helpers@25.0.0

## 21.1.2

### Patch Changes

- [patch][6ad542fe85](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6ad542fe85):

  Adding try/catch in async imports for @atlaskit/media-avatar-picker, @atlaskit/media-card,
  @atlaskit/media-editor, @atlaskit/media-viewer

## 21.1.1

### Patch Changes

- [patch][688f2957ca](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/688f2957ca):

  Fixes various TypeScript errors which were previously failing silently

## 21.1.0

### Minor Changes

- [minor][ad020848a9](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ad020848a9):

  Allow to pass placeholder to MediaAvatarPicker to render a custom component while it loads

  ```
  import {AvatarPickerDialog} from '@atlaskit/media-avatar-loader'
  ```

<AvatarPickerDialog placeholder={<div>Avatar picker is loading...</div>} />

```

Otherwise still defaults to the existing `ModalSpinner` component

## 21.0.11

### Patch Changes

- [patch][6742fbf2cc](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6742fbf2cc):

bugfix, fixes missing version.json file

## 21.0.10

### Patch Changes

- [patch][18dfac7332](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/18dfac7332):

In this PR, we are:

- Re-introducing dist build folders
- Adding back cjs
- Replacing es5 by cjs and es2015 by esm
- Creating folders at the root for entry-points
- Removing the generation of the entry-points at the root
  Please see this [ticket](https://product-fabric.atlassian.net/browse/BUILDTOOLS-118) or this [page](https://hello.atlassian.net/wiki/spaces/FED/pages/452325500/Finishing+Atlaskit+multiple+entry+points) for further details

## 21.0.9

- Updated dependencies [06326ef3f7](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/06326ef3f7):
- @atlaskit/docs@8.1.3
- @atlaskit/button@13.0.9
- @atlaskit/modal-dialog@10.0.7
- @atlaskit/media-test-helpers@24.1.2
- @atlaskit/media-ui@11.4.1
- @atlaskit/icon@19.0.0

## 21.0.8

- Updated dependencies [4a08d1912e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4a08d1912e):
- @atlaskit/range@3.0.0

## 21.0.7

- Updated dependencies [cfc3c8adb3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/cfc3c8adb3):
- @atlaskit/docs@8.1.2
- @atlaskit/button@13.0.8
- @atlaskit/modal-dialog@10.0.4
- @atlaskit/media-test-helpers@24.0.3
- @atlaskit/media-ui@11.2.8
- @atlaskit/field-range@7.0.4
- @atlaskit/icon@18.0.0

## 21.0.6

- [patch][b0ef06c685](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b0ef06c685):

- This is just a safety release in case anything strange happened in in the previous one. See Pull Request #5942 for details

## 21.0.5

- [patch][92381960e9](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/92381960e9):

- Updated types to support modal-dialog typescript conversion

- Updated dependencies [215688984e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/215688984e):
- Updated dependencies [06c5cccf9d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/06c5cccf9d):
- Updated dependencies [9ecfef12ac](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9ecfef12ac):
- @atlaskit/button@13.0.4
- @atlaskit/media-ui@11.2.5
- @atlaskit/spinner@12.0.0
- @atlaskit/icon@17.1.2
- @atlaskit/modal-dialog@10.0.0
- @atlaskit/media-core@30.0.3
- @atlaskit/media-test-helpers@24.0.0

## 21.0.4

- Updated dependencies [3af5a7e685](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3af5a7e685):
- @atlaskit/media-ui@11.2.4
- @atlaskit/page@11.0.0

## 21.0.3

- [patch][76ebbc0130](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/76ebbc0130):

- Fix panning and zooming with avatar picker using new viewport.

## 21.0.2

- [patch][6f712416f4](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6f712416f4):

- Removing dependency of media-core on media-avatar-picker

## 21.0.1

- Updated dependencies [ed3f034232](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ed3f034232):
- @atlaskit/media-core@30.0.1
- @atlaskit/media-ui@11.1.1
- @atlaskit/media-test-helpers@23.0.0

## 21.0.0

- [major][7c17b35107](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7c17b35107):

- Updates react and react-dom peer dependencies to react@^16.8.0 and react-dom@^16.8.0. To use this package, please ensure you use at least this version of react and react-dom.

- Updated dependencies [7c17b35107](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7c17b35107):
- @atlaskit/docs@8.0.0
- @atlaskit/button@13.0.0
- @atlaskit/field-range@7.0.0
- @atlaskit/icon@17.0.0
- @atlaskit/modal-dialog@9.0.0
- @atlaskit/page@10.0.0
- @atlaskit/spinner@11.0.0
- @atlaskit/theme@9.0.0
- @atlaskit/media-core@30.0.0
- @atlaskit/media-test-helpers@22.0.0
- @atlaskit/media-ui@11.0.0

## 20.0.0

- Updated dependencies [a1192ef860](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a1192ef860):
- @atlaskit/media-test-helpers@21.4.0
- @atlaskit/media-core@29.3.0

## 19.0.0

- Updated dependencies [e7292ab444](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e7292ab444):
- @atlaskit/media-test-helpers@21.3.0
- @atlaskit/media-core@29.2.0

## 18.0.3

- [patch][0a4ccaafae](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0a4ccaafae):

- Bump tslib

## 18.0.2

- Updated dependencies [9c0b4744be](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9c0b4744be):
- @atlaskit/docs@7.0.3
- @atlaskit/button@12.0.3
- @atlaskit/field-range@6.0.4
- @atlaskit/icon@16.0.9
- @atlaskit/modal-dialog@8.0.7
- @atlaskit/spinner@10.0.7
- @atlaskit/media-ui@10.1.5
- @atlaskit/theme@8.1.7

## 18.0.1

- Updated dependencies [1e826b2966](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1e826b2966):
- @atlaskit/docs@7.0.2
- @atlaskit/icon@16.0.8
- @atlaskit/modal-dialog@8.0.6
- @atlaskit/page@9.0.3
- @atlaskit/spinner@10.0.5
- @atlaskit/theme@8.1.6
- @atlaskit/media-core@29.1.4
- @atlaskit/media-ui@10.1.3
- @atlaskit/field-range@6.0.3
- @atlaskit/button@12.0.0

## 18.0.0

- Updated dependencies [c2c36de22b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c2c36de22b):
- @atlaskit/media-test-helpers@21.1.0
- @atlaskit/media-core@29.1.0

## 17.0.2

- [patch][730d7657fc](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/730d7657fc):

- Support images with EXIF orientation tag

## 17.0.1

- [patch][1bcaa1b991](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1bcaa1b991):

- Add npmignore for index.ts to prevent some jest tests from resolving that instead of index.js

## 17.0.0

- [major][9d5cc39394](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9d5cc39394):

- Dropped ES5 distributables from the typescript packages

- Updated dependencies [9d5cc39394](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9d5cc39394):
- @atlaskit/docs@7.0.1
- @atlaskit/icon@16.0.5
- @atlaskit/modal-dialog@8.0.2
- @atlaskit/page@9.0.1
- @atlaskit/spinner@10.0.1
- @atlaskit/theme@8.0.1
- @atlaskit/field-range@6.0.1
- @atlaskit/button@11.0.0
- @atlaskit/media-core@29.0.0
- @atlaskit/media-test-helpers@21.0.0
- @atlaskit/media-ui@10.0.0

## 16.0.0

- Updated dependencies [7ab3e93996](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7ab3e93996):
- @atlaskit/media-test-helpers@20.1.8
- @atlaskit/media-core@28.0.0

## 15.0.1

- Updated dependencies [76299208e6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/76299208e6):
- @atlaskit/button@10.1.3
- @atlaskit/icon@16.0.4
- @atlaskit/media-core@27.2.3
- @atlaskit/media-ui@9.2.1
- @atlaskit/media-test-helpers@20.1.7
- @atlaskit/docs@7.0.0
- @atlaskit/field-range@6.0.0
- @atlaskit/modal-dialog@8.0.0
- @atlaskit/page@9.0.0
- @atlaskit/spinner@10.0.0
- @atlaskit/theme@8.0.0

## 15.0.0

- Updated dependencies [4aee5f3cec](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4aee5f3cec):
- @atlaskit/media-test-helpers@20.1.6
- @atlaskit/media-core@27.2.0

## 14.0.0

- Updated dependencies [fc6164c8c2](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/fc6164c8c2):
- @atlaskit/media-test-helpers@20.1.5
- @atlaskit/media-core@27.1.0

## 13.0.2

- [patch][87a9c70162](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/87a9c70162):

- Update use of ModalSpinner component

- Updated dependencies [d5bce1ea15](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d5bce1ea15):
- @atlaskit/media-test-helpers@20.1.2
- @atlaskit/media-ui@9.0.0

## 13.0.1

- [patch][ef469cbb0b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ef469cbb0b):

- MS-357 replaced @atlaskit/util-shared-styles from media components by @atlaskit/theme

## 13.0.0

- [major][a0972d484a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a0972d484a):

- Remove from export everything but AvatarPickerDialog and Avatar (which is TS interface)

## 12.1.12

- Updated dependencies [69c8d0c19c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/69c8d0c19c):
- @atlaskit/media-test-helpers@20.1.0
- @atlaskit/media-core@27.0.0

## 12.1.11

- Updated dependencies [07a187bb30](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/07a187bb30):
- @atlaskit/media-core@26.2.1
- @atlaskit/media-ui@8.2.6
- @atlaskit/media-test-helpers@20.0.0

## 12.1.10

- Updated dependencies [d7ef59d432](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d7ef59d432):
- @atlaskit/docs@6.0.1
- @atlaskit/button@10.1.2
- @atlaskit/modal-dialog@7.2.1
- @atlaskit/media-test-helpers@19.1.1
- @atlaskit/media-ui@8.2.5
- @atlaskit/field-range@5.0.14
- @atlaskit/icon@16.0.0

## 12.1.9

- Updated dependencies [3ad16f3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3ad16f3):
- @atlaskit/media-core@26.1.0
- @atlaskit/media-ui@8.2.4
- @atlaskit/media-test-helpers@19.0.0

## 12.1.8

- [patch][6855bec](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6855bec):

- Updated internal use of ModalDialog to use new composition API

## 12.1.7

- [patch][e6516fb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e6516fb):

- Move media mocks into right location to prevent them to be included in dist

## 12.1.6

- Updated dependencies [cbb8cb5](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/cbb8cb5):
- @atlaskit/media-test-helpers@18.9.1
- @atlaskit/media-core@26.0.0

## 12.1.5

- Updated dependencies [72d37fb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/72d37fb):
- @atlaskit/media-core@25.0.0
- @atlaskit/media-test-helpers@18.9.0

## 12.1.4

- [patch][ca16fa9](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ca16fa9):

- Add SSR support to media components

## 12.1.3

- Updated dependencies [58b84fa](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/58b84fa):
- @atlaskit/button@10.1.1
- @atlaskit/field-range@5.0.12
- @atlaskit/icon@15.0.2
- @atlaskit/modal-dialog@7.1.1
- @atlaskit/page@8.0.12
- @atlaskit/spinner@9.0.13
- @atlaskit/media-core@24.5.2
- @atlaskit/media-ui@8.1.2
- @atlaskit/docs@6.0.0

## 12.1.2

- [patch][e375b42](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e375b42):

- Update props description

## 12.1.1

- Updated dependencies [5de3574](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/5de3574):
- @atlaskit/media-test-helpers@18.5.2
- @atlaskit/media-ui@8.0.0

## 12.1.0

- [minor][87fe781](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/87fe781):

# Productionise ImagePlacer component

The ImagePlacer component provides a polished and flexible solution when
users require placement of an image inside a fixed area, such as avatar or header image selection.
The component is designed to work with mouse and touch events, respond to wheel events, is optimised
to handle large images, and can also respect Exif orientation values.

## 12.0.3

- [patch][5a6de24](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/5a6de24):

- translate component properties in media components

## 12.0.2

- Updated dependencies [ab9b69c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ab9b69c):
- @atlaskit/docs@5.2.2
- @atlaskit/button@10.0.1
- @atlaskit/modal-dialog@7.0.13
- @atlaskit/media-test-helpers@18.3.1
- @atlaskit/media-ui@7.6.2
- @atlaskit/icon@15.0.0

## 12.0.1

- Updated dependencies [6998f11](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/6998f11):
- @atlaskit/docs@5.2.1
- @atlaskit/icon@14.6.1
- @atlaskit/modal-dialog@7.0.12
- @atlaskit/spinner@9.0.11
- @atlaskit/media-ui@7.6.1
- @atlaskit/field-range@5.0.9
- @atlaskit/button@10.0.0

## 12.0.0

- [major][b758737](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b758737):

- add i18n support to media-avatar-picker

## 11.0.5

- [patch] Updated dependencies [ced32d0](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ced32d0)
- @atlaskit/media-test-helpers@18.2.10
- @atlaskit/media-ui@7.0.0

## 11.0.4

- [patch] Updated dependencies [65c6514](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/65c6514)
- @atlaskit/docs@5.0.8
- @atlaskit/button@9.0.13
- @atlaskit/modal-dialog@7.0.2
- @atlaskit/media-test-helpers@18.2.1
- @atlaskit/media-ui@6.0.1
- @atlaskit/icon@14.0.0

## 11.0.3

- [patch] Updated dependencies [dae7792](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/dae7792)
- @atlaskit/media-test-helpers@18.2.0
- @atlaskit/media-ui@6.0.0

## 11.0.2

- [patch] Updated dependencies [927ae63](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/927ae63)
- @atlaskit/media-test-helpers@18.0.0

## 11.0.1

- [patch] Update TS to 3.0 [f68d367](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f68d367)
- [none] Updated dependencies [f68d367](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f68d367)
- @atlaskit/media-test-helpers@17.0.2

## 11.0.0

- [major] Changes the pattern for using dialogs. Adds ModalTransition component to @atlaskit/modal-dialog. See the [migration guide](http://atlaskit.atlassian.com/packages/core/modal-dialog/docs/migration) for more information. [d5a043a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d5a043a)

## 10.0.3

- [patch] Updated dependencies [911a570](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/911a570)
- @atlaskit/media-test-helpers@17.0.0

## 10.0.2

- [patch] Updated dependencies [b12f7e6](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/b12f7e6)
- @atlaskit/media-ui@5.1.2

## 10.0.1

- [patch] Use Camera class in avatar picker [335ab1e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/335ab1e)
- [patch] Updated dependencies [335ab1e](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/335ab1e)
- @atlaskit/media-ui@5.1.0

## 10.0.0

- [major] Updated dependencies [d02746f](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d02746f)
- @atlaskit/media-test-helpers@16.0.0

## 9.2.1

- [patch] Updated dependencies [acd86a1](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/acd86a1)
- @atlaskit/media-ui@5.0.2
- @atlaskit/icon@13.2.2
- @atlaskit/button@9.0.4
- @atlaskit/media-test-helpers@15.2.1
- @atlaskit/field-range@5.0.2
- @atlaskit/spinner@9.0.4
- @atlaskit/docs@5.0.2
- @atlaskit/modal-dialog@6.0.5

## 9.2.0

- [patch] Updated dependencies [fa6f865](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/fa6f865)
- @atlaskit/media-ui@5.0.0
- @atlaskit/media-test-helpers@15.1.0
- [patch] Updated dependencies [fdd03d8](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/fdd03d8)
- @atlaskit/media-ui@5.0.0
- @atlaskit/media-test-helpers@15.1.0
- [patch] Updated dependencies [49c8425](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/49c8425)
- @atlaskit/media-ui@5.0.0
- @atlaskit/media-test-helpers@15.1.0
- [minor] Updated dependencies [3476e01](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/3476e01)
- @atlaskit/media-ui@5.0.0

## 9.1.0

- [minor] fix panning and origin problems. minor visual improvements. [2045263](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/2045263)

## 9.0.0

- [major] Updates to React ^16.4.0 [7edb866](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7edb866)
- [major] Updated dependencies [563a7eb](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/563a7eb)
- @atlaskit/modal-dialog@6.0.0
- @atlaskit/button@9.0.0
- @atlaskit/media-ui@4.0.0
- @atlaskit/media-test-helpers@15.0.0
- @atlaskit/field-range@5.0.0
- @atlaskit/spinner@9.0.0
- @atlaskit/docs@5.0.0
- @atlaskit/icon@13.0.0
- [major] Updated dependencies [7edb866](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/7edb866)
- @atlaskit/media-ui@4.0.0
- @atlaskit/media-test-helpers@15.0.0
- @atlaskit/modal-dialog@6.0.0
- @atlaskit/button@9.0.0
- @atlaskit/field-range@5.0.0
- @atlaskit/spinner@9.0.0
- @atlaskit/docs@5.0.0
- @atlaskit/icon@13.0.0

## 8.1.3

- [patch] Updated dependencies [cdba8b3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/cdba8b3)
- @atlaskit/spinner@8.0.0
- @atlaskit/button@8.2.3

## 8.1.2

- [patch] Clean Changelogs - remove duplicates and empty entries [e7756cd](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e7756cd)
- [none] Updated dependencies [e7756cd](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/e7756cd)
- @atlaskit/media-ui@3.1.2
- @atlaskit/media-test-helpers@14.0.3
- @atlaskit/modal-dialog@5.2.2
- @atlaskit/button@8.1.2
- @atlaskit/field-range@4.0.3
- @atlaskit/spinner@7.0.2
- @atlaskit/icon@12.1.2

## 8.1.1

- [patch] Update changelogs to remove duplicate [cc58e17](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/cc58e17)
- [none] Updated dependencies [cc58e17](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/cc58e17)
- @atlaskit/media-ui@3.1.1
- @atlaskit/media-test-helpers@14.0.2
- @atlaskit/spinner@7.0.1
- @atlaskit/modal-dialog@5.1.1
- @atlaskit/icon@12.1.1
- @atlaskit/button@8.1.1
- @atlaskit/docs@4.1.1

## 8.1.0

- [patch] Updated dependencies [9d20f54](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9d20f54)
- @atlaskit/spinner@7.0.0
- @atlaskit/modal-dialog@5.1.0
- @atlaskit/icon@12.1.0
- @atlaskit/media-ui@3.1.0
- @atlaskit/docs@4.1.0
- @atlaskit/media-test-helpers@14.0.1
- @atlaskit/field-range@4.0.2
- @atlaskit/button@8.1.0

## 8.0.1

- [patch] Updated dependencies [223cd67](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/223cd67)
- @atlaskit/modal-dialog@5.0.1
- @atlaskit/icon@12.0.1
- @atlaskit/button@8.0.1
- @atlaskit/field-range@4.0.1
- @atlaskit/spinner@6.0.1
- @atlaskit/docs@4.0.1

## 8.0.0

- [major] makes styled-components a peer dependency and upgrades version range from 1.4.6 - 3 to ^3.2.6 [1e80619](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1e80619)
- [patch] Updated dependencies [1e80619](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1e80619)
- @atlaskit/media-ui@3.0.0
- @atlaskit/media-test-helpers@14.0.0
- @atlaskit/modal-dialog@5.0.0
- @atlaskit/icon@12.0.0
- @atlaskit/button@8.0.0
- @atlaskit/field-range@4.0.0
- @atlaskit/spinner@6.0.0
- @atlaskit/docs@4.0.0

## 7.1.3

- [patch] Updated dependencies [bd26d3c](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/bd26d3c)
- @atlaskit/media-test-helpers@13.0.1

## 7.1.2

- [patch] Updated dependencies [84f6f91](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/84f6f91)
- @atlaskit/media-test-helpers@13.0.0
- [patch] Updated dependencies [9041d71](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9041d71)
- @atlaskit/media-test-helpers@13.0.0

## 7.1.1

- [patch] Updated dependencies [d662caa](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d662caa)
- @atlaskit/icon@11.3.0
- @atlaskit/media-ui@2.1.1
- @atlaskit/modal-dialog@4.0.5
- @atlaskit/media-test-helpers@12.0.4
- @atlaskit/button@7.2.5
- @atlaskit/field-range@3.0.2
- @atlaskit/spinner@5.0.2
- @atlaskit/docs@3.0.4

## 7.1.0

- [minor] Allow to customize default avatar list text [d2a7642](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/d2a7642)

## 7.0.1

- [patch] Added missing dependencies and added lint rule to catch them all [0672503](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/0672503)

## 7.0.0

- [major] Bump to React 16.3. [4251858](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/4251858)

## 6.0.6

- [patch] Add "sideEffects: false" to AKM2 packages to allow consumer's to tree-shake [c3b018a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c3b018a)

## 5.4.3

- [patch] Remove TS types that requires styled-components v3 [836e53b](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/836e53b)

## 5.4.1

- [patch] Clean up avatar picker dependencies, update readme [a98a141](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/a98a141)

## 5.4.0

- [minor] implement loading state in media-avatar-picker [13f9d50](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/13f9d50)

## 5.3.0

- [minor] Update styled-components dependency to support versions 1.4.6 - 3 [ceccf30](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/ceccf30)

## 5.2.0

- [minor][msw-418] add error state to avatar picker [19c9e98](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/19c9e98)

## 5.1.1

- [patch] AvatarPickerDialog: Hide avatar list if avatars prop is empty. Vertically center dialog contents [9d496ad](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9d496ad)

## 5.1.0

- [minor] AvatarPickerDialog: added onImagePickedDataURI prop. The callback will be passed the base64 data URI of the cropped image as a string. onImagePickedDataURI is now optional [eacb1d3](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/eacb1d3)

## 5.0.2

- [patch] updated the repository url to https://bitbucket.org/atlassian/atlaskit-mk-2 [1e57e5a](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/1e57e5a)

## 4.6.0

- [minor][msw-338] feat - ability to remove [9905003](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/9905003)

## 4.5.0

- [minor] Add React 16 support. [12ea6e4](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/12ea6e4)

## 4.4.3

- [patch] Fix console error when running under a React 16 environment. [36d5c0d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/36d5c0d)

## 4.4.2

- [patch] Update dependencies [623f8ca](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/623f8ca)

## 4.4.0

- [minor] update avatar picker to latest design specs, add snapshot tests [bb4b25d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/bb4b25d)

## 4.3.11

- [patch] apply prettier to avatar picker source to reduce noise on future PRs [cc618e4](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/cc618e4)

## 4.3.7

- [patch] Ensure avatar picker with source submits default image [f8c957f](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f8c957f)

## 4.3.5

- [patch] apply pretty printing to avatar picker src [fb77dce](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/fb77dce)

## 4.3.1

- [patch] fix onClick events not firing in media-avatar-picker dialog [cb54328](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/cb54328)

## 4.2.0

- [minor][msw-339] customise avatar picker dialog labels [c9686ad](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c9686ad)

## 4.1.1

- [patch] fix broken syntax in avatar example [c7cc95d](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/c7cc95d)

## 4.0.1

- [patch] expose Avatar type, fix broken example deps [f3f4bec](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f3f4bec)

## 4.0.0

- [major] fix selection of predefined avatars. breaking changes, reduced public interface to only expose AvatarPickerDialog. [f76449f](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/f76449f)

## 3.3.5

- [patch] bump icon dependency [da14956](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/da14956)
- [patch] bump icon dependency [da14956](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/da14956)

## 3.3.2

- [patch] Dont render AvatarList when image is selected [25c2253](https://bitbucket.org/atlassian/atlaskit-mk-2/commits/25c2253)

## 3.3.1

- [patch] Use correct dependencies [7b178b1](7b178b1)
- [patch] Use correct dependencies [7b178b1](7b178b1)
- [patch] Adding responsive behavior to the editor. [e0d9867](e0d9867)
- [patch] Adding responsive behavior to the editor. [e0d9867](e0d9867)

## 3.3.0

- [minor] Bump media-avatar-picker [36d89f0](36d89f0)

## 3.2.0

- [minor] Upgrade Media Editor packages [193c8a0](193c8a0)

## 3.1.0 (2017-11-16)

- feature; contrain media-avatar-picker panning and zooming ([be3a131](https://bitbucket.org/atlassian/atlaskit/commits/be3a131))

## 3.0.1 (2017-09-18)

- bug fix; update media-core and media-test-helpers version ([00108cf](https://bitbucket.org/atlassian/atlaskit/commits/00108cf))

## 3.0.0 (2017-09-11)

- bug fix; ensures boolean value for hasRenderedImage variable ([a9d53e2](https://bitbucket.org/atlassian/atlaskit/commits/a9d53e2))
- bug fix; renames AvatarPickerDialog props and adds more descriptive variable names and comment ([f323500](https://bitbucket.org/atlassian/atlaskit/commits/f323500))
- breaking; new required props for AvatarPickerDialog and ImageNavigator ([f119bfe](https://bitbucket.org/atlassian/atlaskit/commits/f119bfe))
- breaking; adds onSaveAvatar, onSaveImage and onCancel props to AvatarPickerDialog ([f119bfe](https://bitbucket.org/atlassian/atlaskit/commits/f119bfe))

## 2.3.0 (2017-08-11)

- feature; bump :allthethings: ([f4b1375](https://bitbucket.org/atlassian/atlaskit/commits/f4b1375))

## 2.2.4 (2017-08-03)

- bug fix; fixes broken storybooks due to ED-2389 ([184d93a](https://bitbucket.org/atlassian/atlaskit/commits/184d93a))

## 2.2.3 (2017-08-01)

- bug fix; bumping media-core ([6488cfc](https://bitbucket.org/atlassian/atlaskit/commits/6488cfc))

## 2.2.1 (2017-07-21)

- fix; use class transform in loose mode in babel to improve load performance in apps ([fde719a](https://bitbucket.org/atlassian/atlaskit/commits/fde719a))
- fix; remove SC from peerDependencies to dependencies ([568161b](https://bitbucket.org/atlassian/atlaskit/commits/568161b))

## 2.2.0 (2017-07-10)

- feature; use [@atlaskit](https://github.com/atlaskit)/slider instead of the one from [@atlaskit](https://github.com/atlaskit)/media-avatar-picker ([10aee5d](https://bitbucket.org/atlassian/atlaskit/commits/10aee5d))

## 2.1.0 (2017-06-08)

- fix; remove media-test-helpers from avatar-picker src ([1c80d71](https://bitbucket.org/atlassian/atlaskit/commits/1c80d71))
- feature; add image uploader feature to avatar-picker ([d159185](https://bitbucket.org/atlassian/atlaskit/commits/d159185))
- feature; allow drag files into avatar-picker uploader ([0b5503f](https://bitbucket.org/atlassian/atlaskit/commits/0b5503f))

## 2.0.2 (2017-04-27)

- fix; update legal copy to be more clear. Not all modules include ADG license. ([f3a945e](https://bitbucket.org/atlassian/atlaskit/commits/f3a945e))

## 2.0.1 (2017-04-26)

- fix; update legal copy and fix broken links for component README on npm. New contribution and ([0b3e454](https://bitbucket.org/atlassian/atlaskit/commits/0b3e454))

## 1.0.0 (2017-04-19)

- feature; add export functionality to ImageNavigator component ([7c08a4e](https://bitbucket.org/atlassian/atlaskit/commits/7c08a4e))
```
