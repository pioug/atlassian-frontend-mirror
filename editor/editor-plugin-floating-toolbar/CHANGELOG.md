# @atlaskit/editor-plugin-floating-toolbar

## 44.0.0

### Patch Changes

- Updated dependencies

## 43.0.2

### Patch Changes

- Updated dependencies

## 43.0.1

### Patch Changes

- Updated dependencies

## 43.0.0

### Patch Changes

- Updated dependencies

## 42.0.1

### Patch Changes

- Updated dependencies

## 42.0.0

### Patch Changes

- Updated dependencies

## 41.0.4

### Patch Changes

- Updated dependencies

## 41.0.3

### Patch Changes

- [`f1bf16af9e4d3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f1bf16af9e4d3) -
  Use ADS Popup for the new Editor toolbar’s Emoji button and the panel toolbar’s Add emoji button
  when `platform-dst-top-layer` is enabled. Set `hasOwningPopup` on EmojiPicker when its popup
  provides the dialog semantics and manages initial focus.
- Updated dependencies

## 41.0.2

### Patch Changes

- Updated dependencies

## 41.0.1

### Patch Changes

- [`9bf3b9cc35b8b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9bf3b9cc35b8b) -
  Enable noUncheckedIndexedAccess in the Editor packages used by the leaf test workspaces.
- Updated dependencies

## 41.0.0

### Patch Changes

- Updated dependencies

## 40.0.10

### Patch Changes

- Updated dependencies

## 40.0.9

### Patch Changes

- [`53b182d344e6a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/53b182d344e6a) -
  [ux] Use the top layer for Editor panel and extension colour pickers and media and native embed
  border pickers behind `platform-dst-top-layer`.
- Updated dependencies

## 40.0.8

### Patch Changes

- [`b0970cb34e5e8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b0970cb34e5e8) -
  Updated dropdown menus to use the ADS dropdown menu behind `platform-dst-new-menu`. Use the danger
  appearance for "Delete" items in the Code block, Layout, Native embed, Panel, Divider, Synced
  block, and composable table View more menus behind `platform-dst-new-menu`.

  Use radio menu items for image border color swatches in the ADS dropdown menu, open border
  submenus with Right Arrow, and restore focus to the trigger after selecting a border option.

  Use smaller icons and ADS shortcut hints in the embed card alignment menu behind
  `platform-dst-new-menu`.

- Updated dependencies

## 40.0.7

### Patch Changes

- [`8601cd7d62e7c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8601cd7d62e7c) -
  Keep node toolbar menu options mounted during the top-layer exit animation.
- Updated dependencies

## 40.0.6

### Patch Changes

- Updated dependencies

## 40.0.5

### Patch Changes

- Updated dependencies

## 40.0.4

### Patch Changes

- Updated dependencies

## 40.0.3

### Patch Changes

- Updated dependencies

## 40.0.2

### Patch Changes

- Updated dependencies

## 40.0.1

### Patch Changes

- Updated dependencies

## 40.0.0

### Patch Changes

- Updated dependencies

## 39.0.3

### Patch Changes

- Updated dependencies

## 39.0.2

### Patch Changes

- Updated dependencies

## 39.0.1

### Patch Changes

- Updated dependencies

## 39.0.0

### Patch Changes

- [`ca71fcd5115ed`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ca71fcd5115ed) -
  Clean up experiment platform_editor_improve_inp
- Updated dependencies

## 38.1.1

### Patch Changes

- Updated dependencies

## 38.1.0

### Minor Changes

- [`15a50d90e18cf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/15a50d90e18cf) -
  [ux] Use the new ADS dropdown menu instead of custom menu implementations. Keep focus in the
  editor after closing a floating toolbar menu with the mouse, and show block menu dividers only
  between sections. Changes are behind `platform-dst-new-menu`.

### Patch Changes

- Updated dependencies

## 38.0.3

### Patch Changes

- [`dab1c369766c9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dab1c369766c9) -
  Use React.lazy with explicit loading and error boundaries when
  platform_editor_loosely_lazy_migration is enabled. Keep existing loaders when the experiment is
  disabled. Report lazy-render errors through the Editor analytics API.
- Updated dependencies

## 38.0.2

### Patch Changes

- Updated dependencies

## 38.0.1

### Patch Changes

- Updated dependencies

## 38.0.0

### Patch Changes

- Updated dependencies

## 37.0.4

### Patch Changes

- Updated dependencies

## 37.0.3

### Patch Changes

- Updated dependencies

## 37.0.2

### Patch Changes

- Updated dependencies

## 37.0.1

### Patch Changes

- Updated dependencies

## 37.0.0

### Patch Changes

- Updated dependencies

## 36.0.14

### Patch Changes

- Updated dependencies

## 36.0.13

### Patch Changes

- Updated dependencies

## 36.0.12

### Patch Changes

- Updated dependencies

## 36.0.11

### Patch Changes

- Updated dependencies

## 36.0.10

### Patch Changes

- Updated dependencies

## 36.0.9

### Patch Changes

- Updated dependencies

## 36.0.8

### Patch Changes

- Updated dependencies

## 36.0.7

### Patch Changes

- Updated dependencies

## 36.0.6

### Patch Changes

- Updated dependencies

## 36.0.5

### Patch Changes

- Updated dependencies

## 36.0.4

### Patch Changes

- Updated dependencies

## 36.0.3

### Patch Changes

- Updated dependencies

## 36.0.2

### Patch Changes

- Updated dependencies

## 36.0.1

### Patch Changes

- Updated dependencies

## 36.0.0

### Patch Changes

- Updated dependencies

## 35.0.6

### Patch Changes

- Updated dependencies

## 35.0.5

### Patch Changes

- Updated dependencies

## 35.0.4

### Patch Changes

- Updated dependencies

## 35.0.3

### Patch Changes

- Updated dependencies

## 35.0.2

### Patch Changes

- Updated dependencies

## 35.0.1

### Patch Changes

- Updated dependencies

## 35.0.0

### Patch Changes

- [`cabf3c7e59b8d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cabf3c7e59b8d) -
  Remove internal uses of the always-true `areToolbarFlagsEnabled` helper and delete legacy toolbar
  code that only rendered when it returned false (`ScrollButtons`, `LinkToolbarAppearance`,
  `HyperlinkToolbarAppearance` and the media `LayoutGroup`).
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

- [`cf5488765ee65`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cf5488765ee65) -
  Remove the `control` branches of experiment `platform_editor_controls`; the editor controls
  (`variant1`) experience is now permanent.
- Updated dependencies

## 33.0.1

### Patch Changes

- [`7c695374786dc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7c695374786dc) -
  Ship the enabled path while cleaning up platform_editor_ai_remix_toolbar in Editor packages.
- Updated dependencies

## 33.0.0

### Patch Changes

- Updated dependencies

## 32.0.20

### Patch Changes

- Updated dependencies

## 32.0.19

### Patch Changes

- Updated dependencies

## 32.0.18

### Patch Changes

- Updated dependencies

## 32.0.17

### Patch Changes

- Updated dependencies

## 32.0.16

### Patch Changes

- Updated dependencies

## 32.0.15

### Patch Changes

- Updated dependencies

## 32.0.14

### Patch Changes

- Updated dependencies

## 32.0.13

### Patch Changes

- Updated dependencies

## 32.0.12

### Patch Changes

- Updated dependencies

## 32.0.11

### Patch Changes

- Updated dependencies

## 32.0.10

### Patch Changes

- Updated dependencies

## 32.0.9

### Patch Changes

- Updated dependencies

## 32.0.8

### Patch Changes

- Updated dependencies

## 32.0.7

### Patch Changes

- Updated dependencies

## 32.0.6

### Patch Changes

- [`8f9c12c0398d2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8f9c12c0398d2) -
  Delete unreachable internal source files
- Updated dependencies

## 32.0.5

### Patch Changes

- Updated dependencies

## 32.0.4

### Patch Changes

- Updated dependencies

## 32.0.3

### Patch Changes

- [`946472ca53135`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/946472ca53135) -
  Behind platform_editor_improve_inp, memoize historical floating-toolbar shared-state reads inside
  getSharedState. Keep current editor-state reads fresh, avoid adding public plugin APIs, and
  release cached results when the editor view is destroyed.
- Updated dependencies

## 32.0.2

### Patch Changes

- Updated dependencies

## 32.0.1

### Patch Changes

- Updated dependencies

## 32.0.0

### Minor Changes

- [`69a94a43a77b2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/69a94a43a77b2) -
  Add a `focusOutsideEditor` user intent that consumers can use to suppress editor toolbars and
  selection markers while focus is on a related surface outside ProseMirror.

### Patch Changes

- Updated dependencies

## 31.0.5

### Patch Changes

- Updated dependencies

## 31.0.4

### Patch Changes

- Updated dependencies

## 31.0.3

### Patch Changes

- [`f268dee2526f7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f268dee2526f7) -
  Migrate Smart Card registration and removal from transactions to editor actions behind
  `platform_editor_reduce_forced_layout_2`. Remove unused card overlay registration behind
  `platform_editor_reduce_forced_layout_2`.
- Updated dependencies

## 31.0.2

### Patch Changes

- Updated dependencies

## 31.0.1

### Patch Changes

- Updated dependencies

## 31.0.0

### Patch Changes

- Updated dependencies

## 30.0.2

### Patch Changes

- Updated dependencies

## 30.0.1

### Patch Changes

- Updated dependencies

## 30.0.0

### Patch Changes

- Updated dependencies

## 29.0.6

### Patch Changes

- Updated dependencies

## 29.0.5

### Patch Changes

- Updated dependencies

## 29.0.4

### Patch Changes

- Updated dependencies

## 29.0.3

### Patch Changes

- Updated dependencies

## 29.0.2

### Patch Changes

- Updated dependencies

## 29.0.1

### Patch Changes

- [`be1dd1cd5c9e2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/be1dd1cd5c9e2) -
  Forward leading icons for extension contextual toolbar dropdowns.
- Updated dependencies

## 29.0.0

### Patch Changes

- Updated dependencies

## 28.0.8

### Patch Changes

- Updated dependencies

## 28.0.7

### Patch Changes

- Updated dependencies

## 28.0.6

### Patch Changes

- Updated dependencies

## 28.0.5

### Patch Changes

- Updated dependencies

## 28.0.4

### Patch Changes

- Updated dependencies

## 28.0.3

### Patch Changes

- Updated dependencies

## 28.0.2

### Patch Changes

- Updated dependencies

## 28.0.1

### Patch Changes

- Updated dependencies

## 28.0.0

### Patch Changes

- Updated dependencies

## 27.0.3

### Patch Changes

- Updated dependencies

## 27.0.2

### Patch Changes

- Updated dependencies

## 27.0.1

### Patch Changes

- Updated dependencies

## 27.0.0

### Patch Changes

- Updated dependencies

## 26.0.4

### Patch Changes

- [`042fa402a6460`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/042fa402a6460) -
  Clean up experiment `platform_editor_august_a11y`
- Updated dependencies

## 26.0.3

### Patch Changes

- Updated dependencies

## 26.0.2

### Patch Changes

- Updated dependencies

## 26.0.1

### Patch Changes

- Updated dependencies

## 26.0.0

### Patch Changes

- Updated dependencies

## 25.0.2

### Patch Changes

- [`01a66c61973bc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/01a66c61973bc) -
  Remove lazy-loaded components from SSR bundle.
- Updated dependencies

## 25.0.1

### Patch Changes

- [`457c77d8f6992`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/457c77d8f6992) -
  Behind `platform-dst-top-layer-tooltip`: tooltips whose content changes on press (for example
  "Copy" to "Copied!") stay open to show the new content. `@atlaskit/editor-common` floating toolbar
  buttons and `@atlaskit/smart-card` stack-item actions add an optional
  `hasNewContentOnTriggerClick` prop.
- Updated dependencies

## 25.0.0

### Patch Changes

- [`281a2188b8d83`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/281a2188b8d83) -
  [ux] [EDITOR-8348] this change adds a color picker to the divider floating toolbar behind
  `platform_editor_lovability_dividers`. the selected color is applied behind
  `platform_editor_lovability_dividers_attributes`.
- Updated dependencies

## 24.0.9

### Patch Changes

- Updated dependencies

## 24.0.8

### Patch Changes

- Updated dependencies

## 24.0.7

### Patch Changes

- Updated dependencies

## 24.0.6

### Patch Changes

- Updated dependencies

## 24.0.5

### Patch Changes

- Updated dependencies

## 24.0.4

### Patch Changes

- Updated dependencies

## 24.0.3

### Patch Changes

- Updated dependencies

## 24.0.2

### Patch Changes

- Updated dependencies

## 24.0.1

### Patch Changes

- Updated dependencies

## 24.0.0

### Patch Changes

- Updated dependencies

## 23.0.4

### Patch Changes

- Updated dependencies

## 23.0.3

### Patch Changes

- Updated dependencies

## 23.0.2

### Patch Changes

- Updated dependencies

## 23.0.1

### Patch Changes

- Updated dependencies

## 23.0.0

### Patch Changes

- Updated dependencies

## 22.0.0

### Patch Changes

- Updated dependencies

## 21.3.3

### Patch Changes

- Updated dependencies

## 21.3.2

### Patch Changes

- Updated dependencies

## 21.3.1

### Patch Changes

- Updated dependencies

## 21.3.0

### Minor Changes

- [`c4d3272bbafce`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c4d3272bbafce) -
  Add an opt-in LinkPickerOptions.popupContainerSurface ('default' | 'none') that lets a custom link
  picker component (e.g. RovoLinkPicker) suppress the editor's floating toolbar popup surface
  (background, box-shadow, border-radius, padding) when it renders its own complete surface.
  Threaded through FloatingToolbarConfig/Toolbar's new containerSurface prop. Defaults to the
  existing wrapper surface; only a caller that explicitly opts in is affected.

### Patch Changes

- Updated dependencies

## 21.2.0

### Minor Changes

- [`9df8889f51f21`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9df8889f51f21) -
  Add an opt-in LinkPickerOptions.popupContainerSurface ('default' | 'none') that lets a custom link
  picker component (e.g. RovoLinkPicker) suppress the editor's floating toolbar popup surface
  (background, box-shadow, border-radius, padding) when it renders its own complete surface.
  Threaded through FloatingToolbarConfig/Toolbar's new containerSurface prop. Defaults to the
  existing wrapper surface; only a caller that explicitly opts in is affected.

### Patch Changes

- Updated dependencies

## 21.1.1

### Patch Changes

- Updated dependencies

## 21.1.0

### Minor Changes

- [`21d8655ca13bf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/21d8655ca13bf) -
  Migrate the editor floating toolbar's lazy-loaded extension controls to react-loosely-lazy behind
  the `platform_editor_loosely_lazy_migration` experiment.

### Patch Changes

- [`8d37dc7e55d62`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8d37dc7e55d62) -
  Clean up shipped experiment `platform_editor_block_menu`
- Updated dependencies

## 21.0.0

### Patch Changes

- Updated dependencies

## 20.0.12

### Patch Changes

- Updated dependencies

## 20.0.11

### Patch Changes

- Updated dependencies

## 20.0.10

### Patch Changes

- Updated dependencies

## 20.0.9

### Patch Changes

- Updated dependencies

## 20.0.8

### Patch Changes

- Updated dependencies

## 20.0.7

### Patch Changes

- Updated dependencies

## 20.0.6

### Patch Changes

- Updated dependencies

## 20.0.5

### Patch Changes

- Updated dependencies

## 20.0.4

### Patch Changes

- Updated dependencies

## 20.0.3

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

## 19.0.9

### Patch Changes

- Updated dependencies

## 19.0.8

### Patch Changes

- Updated dependencies

## 19.0.7

### Patch Changes

- Updated dependencies

## 19.0.6

### Patch Changes

- Updated dependencies

## 19.0.5

### Patch Changes

- Updated dependencies

## 19.0.4

### Patch Changes

- Updated dependencies

## 19.0.3

### Patch Changes

- Updated dependencies

## 19.0.2

### Patch Changes

- Updated dependencies

## 19.0.1

### Patch Changes

- Updated dependencies

## 19.0.0

### Patch Changes

- Updated dependencies

## 18.1.10

### Patch Changes

- Updated dependencies

## 18.1.9

### Patch Changes

- Updated dependencies

## 18.1.8

### Patch Changes

- Updated dependencies

## 18.1.7

### Patch Changes

- Updated dependencies

## 18.1.6

### Patch Changes

- Updated dependencies

## 18.1.5

### Patch Changes

- Updated dependencies

## 18.1.4

### Patch Changes

- Updated dependencies

## 18.1.3

### Patch Changes

- Updated dependencies

## 18.1.2

### Patch Changes

- Updated dependencies

## 18.1.1

### Patch Changes

- Updated dependencies

## 18.1.0

### Minor Changes

- [`bd2c5b0112185`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bd2c5b0112185) -
  Remove stale API report artifacts from published Platform packages.

### Patch Changes

- Updated dependencies

## 18.0.8

### Patch Changes

- [`c4385174a8662`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c4385174a8662) -
  Clean up experiment `editor_a11y_role_textbox`.
- Updated dependencies

## 18.0.7

### Patch Changes

- Updated dependencies

## 18.0.6

### Patch Changes

- Updated dependencies

## 18.0.5

### Patch Changes

- Updated dependencies

## 18.0.4

### Patch Changes

- Updated dependencies

## 18.0.3

### Patch Changes

- Updated dependencies

## 18.0.2

### Patch Changes

- Updated dependencies

## 18.0.1

### Patch Changes

- Updated dependencies

## 18.0.0

### Patch Changes

- Updated dependencies

## 17.0.15

### Patch Changes

- Updated dependencies

## 17.0.14

### Patch Changes

- [`656801b9e097c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/656801b9e097c) -
  VOLTC-331 - Migrate updated package usage in platform/editor: rewrite barrel imports of
  voltCompliant provider packages to deep/subpath imports (consumer-side debarrel). No public API
  changes.
- Updated dependencies

## 17.0.13

### Patch Changes

- Updated dependencies

## 17.0.12

### Patch Changes

- [`424cc3975b0eb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/424cc3975b0eb) -
  Clean up experiment `platform_editor_lovability_suppress_toolbar_event`
- Updated dependencies

## 17.0.11

### Patch Changes

- Updated dependencies

## 17.0.10

### Patch Changes

- Updated dependencies

## 17.0.9

### Patch Changes

- Updated dependencies

## 17.0.8

### Patch Changes

- Updated dependencies

## 17.0.7

### Patch Changes

- Updated dependencies

## 17.0.6

### Patch Changes

- Updated dependencies

## 17.0.5

### Patch Changes

- Updated dependencies

## 17.0.4

### Patch Changes

- Updated dependencies

## 17.0.3

### Patch Changes

- Updated dependencies

## 17.0.2

### Patch Changes

- Updated dependencies

## 17.0.1

### Patch Changes

- Updated dependencies

## 17.0.0

### Patch Changes

- Updated dependencies

## 16.0.5

### Patch Changes

- Updated dependencies

## 16.0.4

### Patch Changes

- Updated dependencies

## 16.0.3

### Patch Changes

- Updated dependencies

## 16.0.2

### Patch Changes

- Updated dependencies

## 16.0.1

### Patch Changes

- Updated dependencies

## 16.0.0

### Patch Changes

- Updated dependencies

## 15.1.1

### Patch Changes

- Updated dependencies

## 15.1.0

### Minor Changes

- [`234fda770bd2b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/234fda770bd2b) -
  [ux] Fixed unsafe styles that distorted the inline (top-layer) tooltip/popover by excluding
  top-layer elements from the offending selectors via `:not(:where([popover], dialog))` (and
  `:nth-last-child(... of ...)` for positional selectors). The `:where()` wrapper keeps the guard at
  zero specificity, so matching is otherwise unchanged, and the guards are no-ops for the legacy
  portalled tooltip.

  `@atlassian/gemini` additionally ignores Emotion's `":nth-last-child"` server-side-rendering
  console warning, which it already ignored for `":first-child"` and `":nth-child"`
  (emotion-js/emotion#1105).

### Patch Changes

- Updated dependencies

## 15.0.3

### Patch Changes

- Updated dependencies

## 15.0.2

### Patch Changes

- Updated dependencies

## 15.0.1

### Patch Changes

- Updated dependencies

## 15.0.0

### Patch Changes

- Updated dependencies

## 14.1.4

### Patch Changes

- Updated dependencies

## 14.1.3

### Patch Changes

- Updated dependencies

## 14.1.2

### Patch Changes

- Updated dependencies

## 14.1.1

### Patch Changes

- [`3b0816741523c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3b0816741523c) -
  Add lime, orange, and magenta colors to table cell background color palette
- Updated dependencies

## 14.1.0

### Minor Changes

- [`51c33ef5349b6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/51c33ef5349b6) -
  Enable compatibility with React 19.2.0

### Patch Changes

- Updated dependencies

## 14.0.37

### Patch Changes

- Updated dependencies

## 14.0.36

### Patch Changes

- [`9291603af8830`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9291603af8830) -
  Upgrade types to be compatible with React 19.

  This was done with the official React codemod: https://github.com/eps1lon/types-react-codemod/

- Updated dependencies

## 14.0.35

### Patch Changes

- Updated dependencies

## 14.0.34

### Patch Changes

- [`303fe94433905`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/303fe94433905) -
  [ux] Hide node floating toolbars while an AI Suggested Edits card is open, so they no longer
  overlap or mis-position against the suggestion card / diff decorations. On opening a suggestion
  the ai-suggestions plugin sets a new `reviewing` user intent, which the floating-toolbar plugin
  already treats as a toolbar-suppressing intent.
- Updated dependencies

## 14.0.33

### Patch Changes

- Updated dependencies

## 14.0.32

### Patch Changes

- Updated dependencies

## 14.0.31

### Patch Changes

- Updated dependencies

## 14.0.30

### Patch Changes

- Updated dependencies

## 14.0.29

### Patch Changes

- Updated dependencies

## 14.0.28

### Patch Changes

- Updated dependencies

## 14.0.27

### Patch Changes

- Updated dependencies

## 14.0.26

### Patch Changes

- Updated dependencies

## 14.0.25

### Patch Changes

- Updated dependencies

## 14.0.24

### Patch Changes

- Updated dependencies

## 14.0.23

### Patch Changes

- Updated dependencies

## 14.0.22

### Patch Changes

- Updated dependencies

## 14.0.21

### Patch Changes

- Updated dependencies

## 14.0.20

### Patch Changes

- Updated dependencies

## 14.0.19

### Patch Changes

- Updated dependencies

## 14.0.18

### Patch Changes

- Updated dependencies

## 14.0.17

### Patch Changes

- Updated dependencies

## 14.0.16

### Patch Changes

- Updated dependencies

## 14.0.15

### Patch Changes

- Updated dependencies

## 14.0.14

### Patch Changes

- Updated dependencies

## 14.0.13

### Patch Changes

- Updated dependencies

## 14.0.12

### Patch Changes

- Updated dependencies

## 14.0.11

### Patch Changes

- Updated dependencies

## 14.0.10

### Patch Changes

- Updated dependencies

## 14.0.9

### Patch Changes

- Updated dependencies

## 14.0.8

### Patch Changes

- Updated dependencies

## 14.0.7

### Patch Changes

- Updated dependencies

## 14.0.6

### Patch Changes

- Updated dependencies

## 14.0.5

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

- Updated dependencies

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

## 13.0.16

### Patch Changes

- Updated dependencies

## 13.0.15

### Patch Changes

- Updated dependencies

## 13.0.14

### Patch Changes

- Updated dependencies

## 13.0.13

### Patch Changes

- Updated dependencies

## 13.0.12

### Patch Changes

- Updated dependencies

## 13.0.11

### Patch Changes

- Updated dependencies

## 13.0.10

### Patch Changes

- Updated dependencies

## 13.0.9

### Patch Changes

- Updated dependencies

## 13.0.8

### Patch Changes

- Updated dependencies

## 13.0.7

### Patch Changes

- Updated dependencies

## 13.0.6

### Patch Changes

- Updated dependencies

## 13.0.5

### Patch Changes

- Updated dependencies

## 13.0.4

### Patch Changes

- Updated dependencies

## 13.0.3

### Patch Changes

- [`7a682c6422bb3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7a682c6422bb3) -
  MAUI-590 hide floating toolbar after start remix

## 13.0.2

### Patch Changes

- Updated dependencies

## 13.0.1

### Patch Changes

- Updated dependencies

## 13.0.0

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

- Updated dependencies

## 12.2.1

### Patch Changes

- Updated dependencies

## 12.2.0

### Minor Changes

- [`6644994a61d9c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6644994a61d9c) -
  Add editor-positioned dropdown support for custom floating toolbar items

### Patch Changes

- Updated dependencies

## 12.1.3

### Patch Changes

- Updated dependencies

## 12.1.2

### Patch Changes

- Updated dependencies

## 12.1.1

### Patch Changes

- Updated dependencies

## 12.1.0

### Minor Changes

- [`acbb2aa5cc917`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/acbb2aa5cc917) -
  Autofix: add explicit package exports (barrel removal)

### Patch Changes

- Updated dependencies

## 12.0.20

### Patch Changes

- Updated dependencies

## 12.0.19

### Patch Changes

- Updated dependencies

## 12.0.18

### Patch Changes

- Updated dependencies

## 12.0.17

### Patch Changes

- Updated dependencies

## 12.0.16

### Patch Changes

- Updated dependencies

## 12.0.15

### Patch Changes

- Updated dependencies

## 12.0.14

### Patch Changes

- Updated dependencies

## 12.0.13

### Patch Changes

- Updated dependencies

## 12.0.12

### Patch Changes

- Updated dependencies

## 12.0.11

### Patch Changes

- [`b3e797be9eed5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b3e797be9eed5) -
  Clean up platform_editor_floating_toolbar_button_aria_label experiment.
  - Remove expValEquals gate in editor-plugin-floating-toolbar Toolbar.tsx, always pass
    ariaLabel={item?.ariaLabel}
  - Remove expValEquals gate in editor-plugin-ai floating-toolbar-button.tsx, always set ariaLabel
    to formatted message
  - Remove type definition and createBooleanExperiment config entry from tmp-editor-statsig
    experiments-config.ts

- Updated dependencies

## 12.0.10

### Patch Changes

- Updated dependencies

## 12.0.9

### Patch Changes

- Updated dependencies

## 12.0.8

### Patch Changes

- Updated dependencies

## 12.0.7

### Patch Changes

- Updated dependencies

## 12.0.6

### Patch Changes

- Updated dependencies

## 12.0.5

### Patch Changes

- Updated dependencies

## 12.0.4

### Patch Changes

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

## 10.0.35

### Patch Changes

- Updated dependencies

## 10.0.34

### Patch Changes

- [`73b2fc243f544`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/73b2fc243f544) -
  Cleaning up getBrowserInfo which was behind experiment platform_editor_hydratable_ui and is now
  rolled out
- Updated dependencies

## 10.0.33

### Patch Changes

- Updated dependencies

## 10.0.32

### Patch Changes

- [`3da5fc5ff18bc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3da5fc5ff18bc) -
  Update README.md and 0-intro.tsx
- Updated dependencies

## 10.0.31

### Patch Changes

- Updated dependencies

## 10.0.30

### Patch Changes

- Updated dependencies

## 10.0.29

### Patch Changes

- Updated dependencies

## 10.0.28

### Patch Changes

- Updated dependencies

## 10.0.27

### Patch Changes

- Updated dependencies

## 10.0.26

### Patch Changes

- Updated dependencies

## 10.0.25

### Patch Changes

- [`36aa4e6236ba8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/36aa4e6236ba8) -
  Migrate @atlaskit/onboarding to @atlaskit/spotlight, gate pulse removal behind
  platform_editor_spotlight_migration experiment. Remove dead spotlight config code from floating
  toolbar.
- Updated dependencies

## 10.0.24

### Patch Changes

- [`2e8697decd076`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2e8697decd076) -
  Migrate @atlaskit/onboarding to @atlaskit/spotlight, gate pulse removal behind
  platform_editor_spotlight_migration experiment. Remove dead spotlight config code from floating
  toolbar.
- Updated dependencies

## 10.0.23

### Patch Changes

- Updated dependencies

## 10.0.22

### Patch Changes

- [`3f10d190b50a6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3f10d190b50a6) -
  Clean up platform_editor_a11y_add_role_to_popup
- Updated dependencies

## 10.0.21

### Patch Changes

- Updated dependencies

## 10.0.20

### Patch Changes

- Updated dependencies

## 10.0.19

### Patch Changes

- Updated dependencies

## 10.0.18

### Patch Changes

- Updated dependencies

## 10.0.17

### Patch Changes

- [`88a7ee0806123`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/88a7ee0806123) -
  Mechanical type-import autofix for block, layout, and control packages.
- Updated dependencies

## 10.0.16

### Patch Changes

- Updated dependencies

## 10.0.15

### Patch Changes

- [`5892e575833a1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5892e575833a1) -
  Internal changes to remove unnecessary token fallbacks and imports from `@atlaskit/theme`
- Updated dependencies

## 10.0.14

### Patch Changes

- Updated dependencies

## 10.0.13

### Patch Changes

- Updated dependencies

## 10.0.12

### Patch Changes

- Updated dependencies

## 10.0.11

### Patch Changes

- [`9ed32aea2c1d3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9ed32aea2c1d3) -
  Replace feature experiment util with cross platform alternative for platform_editor_block_menu
- Updated dependencies

## 10.0.10

### Patch Changes

- Updated dependencies

## 10.0.9

### Patch Changes

- Updated dependencies

## 10.0.8

### Patch Changes

- Updated dependencies

## 10.0.7

### Patch Changes

- Updated dependencies

## 10.0.6

### Patch Changes

- Updated dependencies

## 10.0.5

### Patch Changes

- Updated dependencies

## 10.0.4

### Patch Changes

- Updated dependencies

## 10.0.3

### Patch Changes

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

## 9.2.0

### Minor Changes

- [`dd5154ad0dec5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dd5154ad0dec5) -
  [A11Y-10416] Don't render announcer for floating toolbar when a component has another method of
  announcing (codeclocks only)

### Patch Changes

- Updated dependencies

## 9.1.28

### Patch Changes

- Updated dependencies

## 9.1.27

### Patch Changes

- Updated dependencies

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

- Updated dependencies

## 9.1.18

### Patch Changes

- Updated dependencies

## 9.1.17

### Patch Changes

- Updated dependencies

## 9.1.16

### Patch Changes

- [`7ef3027df8198`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7ef3027df8198) -
  remove platform_editor_lovability_user_intent experiment
- Updated dependencies

## 9.1.15

### Patch Changes

- [`34c3a60cb9325`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/34c3a60cb9325) -
  Cleanup FG platform_editor_fix_confirm_table_removal

## 9.1.14

### Patch Changes

- Updated dependencies

## 9.1.13

### Patch Changes

- Updated dependencies

## 9.1.12

### Patch Changes

- Updated dependencies

## 9.1.11

### Patch Changes

- Updated dependencies

## 9.1.10

### Patch Changes

- Updated dependencies

## 9.1.9

### Patch Changes

- Updated dependencies

## 9.1.8

### Patch Changes

- Updated dependencies

## 9.1.7

### Patch Changes

- Updated dependencies

## 9.1.6

### Patch Changes

- Updated dependencies

## 9.1.5

### Patch Changes

- Updated dependencies

## 9.1.4

### Patch Changes

- [`e00b363b9fa30`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e00b363b9fa30) -
  [ux] EDITOR-4481 Clean up platform_editor_toolbar_aifc_user_intent_fix
- Updated dependencies

## 9.1.3

### Patch Changes

- Updated dependencies

## 9.1.2

### Patch Changes

- Updated dependencies

## 9.1.1

### Patch Changes

- [`c4a774ad462fb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c4a774ad462fb) -
  EDITOR-2477 Clean up remaining usages of `platform_editor_use_nested_table_pm_nodes` which are no
  longer needed now that `isNestedTablesSupported` is fully rolled out.

## 9.1.0

### Minor Changes

- [`00e69e0b7c839`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/00e69e0b7c839) -
  Clean up and removal of the `platform-visual-refresh-icons` feature flag.

### Patch Changes

- Updated dependencies

## 9.0.0

### Patch Changes

- Updated dependencies

## 8.3.2

### Patch Changes

- Updated dependencies

## 8.3.1

### Patch Changes

- Updated dependencies

## 8.3.0

### Minor Changes

- [`762b79e21f96a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/762b79e21f96a) -
  Migrated and cleaned up legacy iconography usage.

### Patch Changes

- Updated dependencies

## 8.2.24

### Patch Changes

- [`90abe9b926a6f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/90abe9b926a6f) -
  Icon entrypoint migration
- Updated dependencies

## 8.2.23

### Patch Changes

- Updated dependencies

## 8.2.22

### Patch Changes

- [`55920a92e882a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/55920a92e882a) -
  tsignores added for help-center local consumpton removed
- Updated dependencies

## 8.2.21

### Patch Changes

- Updated dependencies

## 8.2.20

### Patch Changes

- [`4d676bbdb3ce6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4d676bbdb3ce6) -
  ts-ignore added temporarily to unblock local consumption for help-center, will be removed once
  project refs are setup
- Updated dependencies

## 8.2.19

### Patch Changes

- [`24092f8832d34`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/24092f8832d34) -
  [EDITOR-3321] Clean up platform_editor_update_modal_close_button
- Updated dependencies

## 8.2.18

### Patch Changes

- [`695e971dbebd6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/695e971dbebd6) -
  FG cleanup platform_editor_block_menu_hide_floating_toolbar
- Updated dependencies

## 8.2.17

### Patch Changes

- Updated dependencies

## 8.2.16

### Patch Changes

- Updated dependencies

## 8.2.15

### Patch Changes

- [`c094becfaeeaa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c094becfaeeaa) -
  EDITOR-2476 Introduce new utility method to check if nested tables is supported in the schema to
  facilitate removal of gate `platform_editor_use_nested_table_pm_nodes`
- Updated dependencies

## 8.2.14

### Patch Changes

- [`e3336879840a4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e3336879840a4) -
  [ux] EDITOR-2620 Toggle contextual menu when drag menu is opened
- Updated dependencies

## 8.2.13

### Patch Changes

- [`29d0693bd5373`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/29d0693bd5373) -
  EDITOR-2581 Fire event for suppressAllToolbars api being used
- Updated dependencies

## 8.2.12

### Patch Changes

- [`e727490d9f62f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e727490d9f62f) -
  [ux] EDITOR-2572 Hide floating toolbar when status picker is open
- Updated dependencies

## 8.2.11

### Patch Changes

- [`28ba94dae8f9a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/28ba94dae8f9a) -
  [ux] EDITOR-2458 Replace usage of \_\_suppressAllToolbars with userIntentPlugin
- Updated dependencies

## 8.2.10

### Patch Changes

- [`9842848622554`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9842848622554) -
  ENGHEALTH-23797:Fixed aria prohibited attr from selection marker
- Updated dependencies

## 8.2.9

### Patch Changes

- [`4f5569bde5e64`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4f5569bde5e64) -
  Add new 'dragHandleSelected' user intent, use this to control table toolbar when drag handle is
  selected
- Updated dependencies

## 8.2.8

### Patch Changes

- [`c73240f29d437`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c73240f29d437) -
  upgrade use of browser util

## 8.2.7

### Patch Changes

- Updated dependencies

## 8.2.6

### Patch Changes

- Updated dependencies

## 8.2.5

### Patch Changes

- Updated dependencies

## 8.2.4

### Patch Changes

- [`ef001bf65d48f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ef001bf65d48f) -
  Remove usage of `platform_editor_toolbar_aifc` inside editor packages - instead rely on checking
  for new toolbar plugin option, make `enableNewToolbarExperience` mandatory for consumers to opt in
  to new toolbar experience
- Updated dependencies

## 8.2.3

### Patch Changes

- [`ff53e1bfc6c25`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ff53e1bfc6c25) -
  [ED-29482] clean up references to platform_editor_toolbar_rerender_optimization_exp
- [`663926469ec70`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/663926469ec70) -
  Switch to use fg() to check feature gate platform_editor_update_modal_close_button
- Updated dependencies

## 8.2.2

### Patch Changes

- [`94b21013815ad`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/94b21013815ad) -
  [ux] ensure confirmation is required when removing a table with an associated chart (fixes bug
  when platform_editor_controls is set to variant1)
- Updated dependencies

## 8.2.1

### Patch Changes

- [`5292689cffab1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5292689cffab1) -
  fix/ignore minor eslint issues ahead of bug fix for confirming the removal of tables
- Updated dependencies

## 8.2.0

### Minor Changes

- [`4ad69354a021d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4ad69354a021d) -
  Remove references to platform_editor_toolbar_aifc_patch_1 experiment, remove
  useToolbarDropdownMenuOld export from @atlaskit/editor-toolbar package

### Patch Changes

- Updated dependencies

## 8.1.1

### Patch Changes

- Updated dependencies

## 8.1.0

### Minor Changes

- [`6e2b6f72d4bc2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6e2b6f72d4bc2) -
  Added floating toolbar for sync block

### Patch Changes

- Updated dependencies

## 8.0.1

### Patch Changes

- [`3313b6542c788`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3313b6542c788) -
  [ux] [ENGHEALTH-30483] use `hasCloseButton` or CloseButton for ModalHeader
- Updated dependencies

## 8.0.0

### Patch Changes

- Updated dependencies

## 7.0.3

### Patch Changes

- [`2475c192d69b0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2475c192d69b0) -
  [ux] Hide floating toolbar when block menu is open
- Updated dependencies

## 7.0.2

### Patch Changes

- [`6fb79942fc3a5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6fb79942fc3a5) -
  Internal changes to how borders are applied.
- Updated dependencies

## 7.0.1

### Patch Changes

- Updated dependencies

## 7.0.0

### Patch Changes

- Updated dependencies

## 6.1.0

### Minor Changes

- [`c0113eeccb2df`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c0113eeccb2df) -
  [ux] ED-29120 add a new config option for default editor preset
  (`toolbar.enableNewToolbarExperience`) which allows the new toolbar to be disabled. This is needed
  for editors that can't be excluded at the experiment level.

### Patch Changes

- Updated dependencies

## 6.0.2

### Patch Changes

- [`db97eb262cc5a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/db97eb262cc5a) -
  replace platform_editor_toolbar_aifc with separate experiements for jira and confluence
- Updated dependencies

## 6.0.1

### Patch Changes

- [`255837cfba315`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/255837cfba315) -
  Internal changes to how border radius is applied.
- Updated dependencies

## 6.0.0

### Patch Changes

- [`0fda385059db0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0fda385059db0) -
  PR to cleanup platform_editor_usesharedpluginstatewithselector for `collab-edit`,
  `floating-toolbar`, `grid` and `guideline`
- Updated dependencies

## 5.2.4

### Patch Changes

- [`bacdc0ed302a6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bacdc0ed302a6) -
  [ED-29067] Fix a bug where link picker is not shown when texts are selected and link button is
  clicked
- Updated dependencies

## 5.2.3

### Patch Changes

- [`20a5aa8c4e7a0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/20a5aa8c4e7a0) -
  Removed gridSize import. No visual changes.

## 5.2.2

### Patch Changes

- Updated dependencies

## 5.2.1

### Patch Changes

- [`265c1bf0cefa4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/265c1bf0cefa4) -
  Sorted type and interface props to improve Atlaskit docs
- Updated dependencies

## 5.2.0

### Minor Changes

- [`e73faa5a52300`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e73faa5a52300) -
  [ux] ED-28735 Fix selection toolbar opening and closing state

### Patch Changes

- Updated dependencies

## 5.1.12

### Patch Changes

- [`31fc6b9e10762`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/31fc6b9e10762) -
  [ux] ED-28592 ED-28592:Add copy block menu item to block menu
- Updated dependencies

## 5.1.11

### Patch Changes

- Updated dependencies

## 5.1.10

### Patch Changes

- Updated dependencies

## 5.1.9

### Patch Changes

- [#199297](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/199297)
  [`db78bb9b404cc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/db78bb9b404cc) -
  ED-28967 cleanup platform_editor_floating_toolbar_padding_fix
- Updated dependencies

## 5.1.8

### Patch Changes

- [#197019](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/197019)
  [`a0cb47e879f31`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a0cb47e879f31) -
  ENGHEALTH-32239 Only group as radio button if not explicitly set to false behind FG
- Updated dependencies

## 5.1.7

### Patch Changes

- [`558ab977a6b1c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/558ab977a6b1c) -
  Remove feature gate: platform_editor_overflow_dropdown_click_analytics
- Updated dependencies

## 5.1.6

### Patch Changes

- [#195965](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/195965)
  [`7fda5827b37c1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7fda5827b37c1) -
  ENGHEALTH-32254 Add aria-label to dropdownButtonItem so that ariaLabel from ai button will be
  passed in
- Updated dependencies

## 5.1.5

### Patch Changes

- Updated dependencies

## 5.1.4

### Patch Changes

- [`e8620c2d72167`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e8620c2d72167) -
  [ux] [ED-28572] Explicitly set overflow dropdown to right aligned with main floating toolbar to
  ensure consistency position across products
- Updated dependencies

## 5.1.3

### Patch Changes

- [#192710](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/192710)
  [`b3b30f3bc4453`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b3b30f3bc4453) -
  Internal changes to how border radius and border width values are applied. No visual change.

## 5.1.2

### Patch Changes

- [#189903](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/189903)
  [`f5ccd32e607db`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f5ccd32e607db) -
  [ED-28567] Add/remove missing/extra separators in media, table and panel toolbars shown in Jira
- Updated dependencies

## 5.1.1

### Patch Changes

- [#189045](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/189045)
  [`66b7ad7a0630e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/66b7ad7a0630e) -
  disable dynamic import for floating toolbar

## 5.1.0

### Minor Changes

- [#189314](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/189314)
  [`22c6251496010`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/22c6251496010) -
  Exported missing types that were already being inferred from existing exports

### Patch Changes

- Updated dependencies

## 5.0.6

### Patch Changes

- [#188597](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/188597)
  [`4de5a96f3e24c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4de5a96f3e24c) -
  [ED-28523] Enable new editor element toolbars UI for Jira
- Updated dependencies

## 5.0.5

### Patch Changes

- Updated dependencies

## 5.0.4

### Patch Changes

- [#185723](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/185723)
  [`751aeb4580469`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/751aeb4580469) -
  ED-28315 clean up fg platform_editor_controls_patch_13
- Updated dependencies

## 5.0.3

### Patch Changes

- Updated dependencies

## 5.0.2

### Patch Changes

- [#182839](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/182839)
  [`81f1c3383bdab`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/81f1c3383bdab) -
  refactor: use useSharedPluginStateWithSelector instead of useSharedPluginStateSelector
- Updated dependencies

## 5.0.1

### Patch Changes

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

## 4.3.1

### Patch Changes

- [#181594](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/181594)
  [`f7fa55cd505ce`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f7fa55cd505ce) -
  Avoid using tables commands directly in floating toolbar plugin.
- Updated dependencies

## 4.3.0

### Minor Changes

- [#180495](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/180495)
  [`eb0bc71e25f89`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/eb0bc71e25f89) -
  Cleaned up floating toolbar in ssr experiment

### Patch Changes

- Updated dependencies

## 4.2.9

### Patch Changes

- [#180346](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/180346)
  [`d00d1d362bd18`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d00d1d362bd18) -
  ED-28086 Clean up platform_editor_no_cursor_on_live_doc_init

## 4.2.8

### Patch Changes

- [#175339](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/175339)
  [`d4115e4055a0a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d4115e4055a0a) -
  ED-28314 Cleanup platform_editor_controls_patch_12
- Updated dependencies

## 4.2.7

### Patch Changes

- [#173895](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/173895)
  [`6e123631d7c26`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6e123631d7c26) -
  Clean up platform_editor_interaction_api_refactor
- Updated dependencies

## 4.2.6

### Patch Changes

- Updated dependencies

## 4.2.5

### Patch Changes

- Updated dependencies

## 4.2.4

### Patch Changes

- [#170734](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/170734)
  [`85e062c13a08a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/85e062c13a08a) -
  [ED-28213] Clean up platform_editor_user_intent_plugin and
  platform_editor_user_intent_plugin_follow_up

## 4.2.3

### Patch Changes

- Updated dependencies

## 4.2.2

### Patch Changes

- [#170385](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/170385)
  [`f7c9e4e0133f0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f7c9e4e0133f0) -
  [ux] ED-27236: Added separator in the table overflow dropdown
- Updated dependencies

## 4.2.1

### Patch Changes

- Updated dependencies

## 4.2.0

### Minor Changes

- [#164841](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/164841)
  [`9c4d557d5f6b5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9c4d557d5f6b5) -
  Update floating toolbar plugin to dispatch analytics events on dropdown click.

### Patch Changes

- Updated dependencies

## 4.1.19

### Patch Changes

- Updated dependencies

## 4.1.18

### Patch Changes

- [#165113](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/165113)
  [`867bcb05452bf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/867bcb05452bf) -
  Cleaned up platform_editor_controls_patch_analytics and platform_editor_controls_patch_analytics_2
- Updated dependencies

## 4.1.17

### Patch Changes

- [#165950](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/165950)
  [`39b41cc2930ca`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/39b41cc2930ca) -
  [ux] [ED-28185] Force panel emoji picker to go below toolbar when there isn't enough space above
  or below to fit whole picker

## 4.1.16

### Patch Changes

- [#156549](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/156549)
  [`82ccacbc259a8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/82ccacbc259a8) -
  Remove autoconvert feature flagged code
- Updated dependencies

## 4.1.15

### Patch Changes

- [#164168](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/164168)
  [`d8a91ac7d6399`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d8a91ac7d6399) -
  Revert to using useSharedPluginState in `floatingToolbarPlugin`
- Updated dependencies

## 4.1.14

### Patch Changes

- [#161914](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/161914)
  [`b1a7ef0ae8d44`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b1a7ef0ae8d44) -
  Switches text formatting options optimisation from FG to Experiment flag
- Updated dependencies

## 4.1.13

### Patch Changes

- Updated dependencies

## 4.1.12

### Patch Changes

- [#160940](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/160940)
  [`d63ae1c3f13d9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d63ae1c3f13d9) -
  Hide loading of floating toolbar in SSR environment
- Updated dependencies

## 4.1.11

### Patch Changes

- [#159090](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/159090)
  [`9cbae97c20f84`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9cbae97c20f84) -
  Reduces rerenders of text formatting options and the toolbar when it is docked to top.
- Updated dependencies

## 4.1.10

### Patch Changes

- [#159655](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/159655)
  [`24f8c627d50f2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/24f8c627d50f2) - ##
  WHAT? Remove experimental graceful edit mode from view mode plugin and associated props.

  ## WHY?

  This experiment is being cleaned up and we are no longer proceeding in this direction.

  ## HOW to adjust?

  This experiment was only enabled for Confluence and should not have been enabled in other places.
  If for some reason any of the following props/state/methdos were used please remove them:
  - isConsumption
  - contentMode
  - initialContentMode
  - updateContentMode

- Updated dependencies

## 4.1.9

### Patch Changes

- Updated dependencies

## 4.1.8

### Patch Changes

- [#157322](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/157322)
  [`0e61040734cef`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0e61040734cef) -
  [ED-27842] Consolidate extraneous no_cursor flags into one flag for full rollout
- Updated dependencies

## 4.1.7

### Patch Changes

- Updated dependencies

## 4.1.6

### Patch Changes

- Updated dependencies

## 4.1.5

### Patch Changes

- [#147357](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/147357)
  [`1eab8cfeaf029`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1eab8cfeaf029) -
  Migrate extensions and floating toolbar plugins to use useSharedPluginStateSelector hook
- Updated dependencies

## 4.1.4

### Patch Changes

- Updated dependencies

## 4.1.3

### Patch Changes

- Updated dependencies

## 4.1.2

### Patch Changes

- [#151316](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/151316)
  [`a690cef2c18f0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a690cef2c18f0) -
  [ux] Uses aria-expanded for floating toolbar dropdowns with where trigger button has an icon.

## 4.1.1

### Patch Changes

- [#150643](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/150643)
  [`ac4a612b39bbf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ac4a612b39bbf) -
  [ux] Sets aria-expanded and aria-haspopup for the dropdown-overflow following a11y best practice

## 4.1.0

### Minor Changes

- [#149482](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/149482)
  [`1f1f73876c3c8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1f1f73876c3c8) -
  ED-27860 Add analytics for copy and delete button in floating toolbars

### Patch Changes

- Updated dependencies

## 4.0.8

### Patch Changes

- [#149852](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/149852)
  [`62fbcc86c35ba`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/62fbcc86c35ba) -
  clean up platform_editor_fix_floating_toolbar_scrollbar
- Updated dependencies

## 4.0.7

### Patch Changes

- Updated dependencies

## 4.0.6

### Patch Changes

- Updated dependencies

## 4.0.5

### Patch Changes

- [#145321](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/145321)
  [`2798c91b69bd9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2798c91b69bd9) -
  [ux] ED-27537 Update dropdown to take in shouldFitContainer prop to fix dropdown content not
  fitting for layout dropdown and add vr tests
- Updated dependencies

## 4.0.4

### Patch Changes

- [#145307](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/145307)
  [`64c485e3d2d32`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/64c485e3d2d32) -
  [ux] Group AI buttons in Editor floating toolbar
- Updated dependencies

## 4.0.3

### Patch Changes

- [#142352](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/142352)
  [`05903fde6d94d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/05903fde6d94d) -
  Internal change to use Compiled variant of `@atlaskit/primitives`.
- [#141455](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/141455)
  [`8a8bd624345b5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8a8bd624345b5) -
  [ED-27542] Clean up platform_editor_controls_patch_2 used for floating toolbar scroll left/right
  buttons
- Updated dependencies

## 4.0.2

### Patch Changes

- [#143960](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/143960)
  [`e1bf8964b3cf8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e1bf8964b3cf8) -
  Adding press interaction performance tracking to Comment action in floating toolbar. No UI change.
- Updated dependencies

## 4.0.1

### Patch Changes

- [#140969](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/140969)
  [`b4ac22e73d43c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b4ac22e73d43c) -
  [ux] [ED-27253] hide selection states until editor has been interacted with
- Updated dependencies

## 4.0.0

### Major Changes

- [#141095](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/141095)
  [`c12941b65dc2a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c12941b65dc2a) -
  **WHAT**: Remove `@atlaskit/editor-plugin-block-controls` as a dependency from
  `@atlaskit/editor-plugin-floating-toolbar`. Add `@atlaskit/editor-plugin-user-intent` as a
  dependency and replace isDragging check from block controls with this user intention current
  intention check.

### Patch Changes

- Updated dependencies

## 3.6.1

### Patch Changes

- [#139216](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/139216)
  [`e8f596d2b1910`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e8f596d2b1910) -
  [ux] Cleaned up platform_editor_controls_patch_1 FG
- Updated dependencies

## 3.6.0

### Minor Changes

- [#139053](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/139053)
  [`c1c6278a78c4a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c1c6278a78c4a) -
  [ux] Adds a new temporary floating toolbar's config option to hide any toolbars when any table's
  menu is opend.

### Patch Changes

- Updated dependencies

## 3.5.0

### Minor Changes

- [#138977](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/138977)
  [`3d812d3a14c39`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3d812d3a14c39) -
  [ux] Revert "Adds a new temporary floating toolbar's config option to hide any toolbars when any
  table's menu is opened."

### Patch Changes

- Updated dependencies

## 3.4.0

### Minor Changes

- [#138280](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/138280)
  [`f2eac0d6772c2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f2eac0d6772c2) -
  [ux] Adds a new temporary floating toolbar's config option to hide any toolbars when any table's
  menu is opened.

### Patch Changes

- Updated dependencies

## 3.3.7

### Patch Changes

- Updated dependencies

## 3.3.6

### Patch Changes

- [#135586](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/135586)
  [`3aeba66081612`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3aeba66081612) -
  ED-26593 Add missing i18n for editor control
- Updated dependencies

## 3.3.5

### Patch Changes

- [#134885](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/134885)
  [`0d61709802162`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0d61709802162) -
  [ux] [ED-27312] Implement new scroll left/right buttons for scrollable floating toolbars

## 3.3.4

### Patch Changes

- Updated dependencies

## 3.3.3

### Patch Changes

- [#132712](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/132712)
  [`03a53eb22fbba`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/03a53eb22fbba) -
  [ED-27288] Hide horizontal scrollbar for floating toolbar in narrow editor (e.g. inline comment)
- Updated dependencies

## 3.3.2

### Patch Changes

- Updated dependencies

## 3.3.1

### Patch Changes

- [#128123](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/128123)
  [`ab71af4c9be90`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ab71af4c9be90) -
  Remove extraneous icon label
- Updated dependencies

## 3.3.0

### Minor Changes

- [#127253](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/127253)
  [`a2593d5c73ccb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a2593d5c73ccb) -
  [ux] Table overflow menu on floating toolbar

### Patch Changes

- Updated dependencies

## 3.2.5

### Patch Changes

- [#128611](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/128611)
  [`428548761fab9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/428548761fab9) -
  [ux] ED-27133 fix toolbar link button
- Updated dependencies

## 3.2.4

### Patch Changes

- [#127441](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/127441)
  [`f2f4b5971e0b2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f2f4b5971e0b2) -
  [ux] Updates Text Formatting toolbar separators, active option style and removes range selection
  when the toolbar is docked to top.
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

- [#122181](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/122181)
  [`cf759849b38dc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cf759849b38dc) -
  [ux] Added dropdown menu in floating toolbar for autoconverted extensions

### Patch Changes

- Updated dependencies

## 3.1.5

### Patch Changes

- Updated dependencies

## 3.1.4

### Patch Changes

- Updated dependencies

## 3.1.3

### Patch Changes

- [#122186](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/122186)
  [`c629cdfe00a84`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c629cdfe00a84) -
  migrated icons to new design systems library
- Updated dependencies

## 3.1.2

### Patch Changes

- [#122243](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/122243)
  [`cd1572955dd3b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cd1572955dd3b) -
  FD-80149: cleans up platform_editor_react18_phase2_v2 in floating toolbar
- Updated dependencies

## 3.1.1

### Patch Changes

- Updated dependencies

## 3.1.0

### Minor Changes

- [#121533](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/121533)
  [`9efef36af09aa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9efef36af09aa) -
  Wire up the copy functionality in floating toolbar overflow menu

### Patch Changes

- [#121662](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/121662)
  [`9b32bffcee007`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9b32bffcee007) -
  [ux] [ED-26870] Allow toolbar height to expand
- Updated dependencies

## 3.0.2

### Patch Changes

- [#121092](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/121092)
  [`8cd08b738070d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8cd08b738070d) -
  [ux] Implemented full height separator as per design for media and card
- [#121249](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/121249)
  [`d14ccaecc153a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d14ccaecc153a) -
  ED-26862 contextual toolbar minor updates

## 3.0.1

### Patch Changes

- [#120533](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/120533)
  [`f1bec731e278f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f1bec731e278f) -
  Adds a `sideEffects` field to ensure this package does not have Compiled styles tree-shaken in the
  future to avoid an accidental regression.

  This is related to
  https://community.developer.atlassian.com/t/rfc-73-migrating-our-components-to-compiled-css-in-js/85953

## 3.0.0

### Major Changes

- [#119765](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/119765)
  [`328d167524d8d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/328d167524d8d) -
  WHAT Removed `contextualToolbar` from floating toolbar plugin, which removes `contextualToolbar`
  from `sharedState`, removes `updateContextualToolbar` from commands. WHY These properties were
  supporting experimental features for new editor controls which will not be released and is no
  longer needed. HOW These properties where not exposed on the default types and were only used
  internally to the plugin, this should not create any friction or issues

### Patch Changes

- Updated dependencies

## 2.0.4

### Patch Changes

- Updated dependencies

## 2.0.3

### Patch Changes

- Updated dependencies

## 2.0.2

### Patch Changes

- [#118581](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/118581)
  [`8e3b48ccfe22f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8e3b48ccfe22f) -
  Persist block menu while mouse moving
- Updated dependencies

## 2.0.1

### Patch Changes

- [#117485](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/117485)
  [`e9a8d9ba26963`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e9a8d9ba26963) -
  Reorder icons, and remove some based on new editor controls. Changes under
  `editor_plugin_controls` experiment.
- [#118657](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/118657)
  [`849aa409da86d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/849aa409da86d) -
  [ux] ED-26673 Toolbar overflow menu shows active docking preference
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

## 1.20.1

### Patch Changes

- [#117370](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/117370)
  [`bdcaab521f1ee`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/bdcaab521f1ee) -
  Make logic for collapse toolbar dynamic, apply only to card elements for now
- Updated dependencies

## 1.20.0

### Minor Changes

- [#117197](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/117197)
  [`d6202c120a039`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d6202c120a039) -
  Remove @atlaskit/heading import which broke previous versions, replace with HeadingItem

## 1.19.0

### Minor Changes

- [#115259](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/115259)
  [`a3150808f308a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a3150808f308a) -
  Add new forceStaticToolbar config option to floating toolbar and add it to panel and table. Add
  new contextual toolbar plugin which controls expand and collapse logic for toolbar options.

### Patch Changes

- Updated dependencies

## 1.18.1

### Patch Changes

- Updated dependencies

## 1.18.0

### Minor Changes

- [#113466](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/113466)
  [`756bb7e35a24d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/756bb7e35a24d) -
  Add new FloatingToolbarOverflowDropdown item to floating toolbar config to support new editor
  controls, add config in selection-toolbar plugin to add new button to text selection

### Patch Changes

- Updated dependencies

## 1.17.0

### Minor Changes

- [#105322](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/105322)
  [`8876083532adc`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8876083532adc) -
  Bumped editor-prosemirror version to 7.0.0

### Patch Changes

- Updated dependencies

## 1.16.3

### Patch Changes

- Updated dependencies

## 1.16.2

### Patch Changes

- Updated dependencies

## 1.16.1

### Patch Changes

- Updated dependencies

## 1.16.0

### Minor Changes

- [#109060](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/109060)
  [`4660ec858a305`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4660ec858a305) -
  Update `React` from v16 to v18

### Patch Changes

- Updated dependencies

## 1.15.0

### Minor Changes

- [#107473](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/107473)
  [`962b3297548df`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/962b3297548df) -
  [ux] Implement variation 2 for editor contextual toolbar formatting experiment

## 1.14.18

### Patch Changes

- [#100802](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/100802)
  [`1506550eef60f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1506550eef60f) -
  [ux] [ED-25647] this PR is disabling the confluence referentiality and charts extension from the
  floating toolbar for tables nested in tables

## 1.14.17

### Patch Changes

- Updated dependencies

## 1.14.16

### Patch Changes

- [#99080](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/99080)
  [`8b2f0af25c400`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8b2f0af25c400) -
  [ux] ED-26062: Removed icon blue borders when selected

## 1.14.15

### Patch Changes

- Updated dependencies

## 1.14.14

### Patch Changes

- [#98013](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/98013)
  [`bb6c1ba86750c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/bb6c1ba86750c) -
  ED-25541 update floating toolbar padding to stop content being pushed outside of boundaries
- Updated dependencies

## 1.14.13

### Patch Changes

- Updated dependencies

## 1.14.12

### Patch Changes

- [`c8de60de91ead`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c8de60de91ead) -
  Select: Update use of deprecated props
- Updated dependencies

## 1.14.11

### Patch Changes

- Updated dependencies

## 1.14.10

### Patch Changes

- [#174525](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/174525)
  [`d9ad30f6ed76a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d9ad30f6ed76a) -
  [ux] Editor toolbar delete icon color fix
- Updated dependencies

## 1.14.9

### Patch Changes

- Updated dependencies

## 1.14.8

### Patch Changes

- Updated dependencies

## 1.14.7

### Patch Changes

- [#171014](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/171014)
  [`6163248356c63`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6163248356c63) -
  [ED-25833] Replace the following FGs with experiment `platform_editor_advanced_layouts`
  - platform_editor_advanced_layouts_breakout_resizing
  - platform_editor_advanced_layouts_pre_release_1
  - platform_editor_advanced_layouts_pre_release_2

## 1.14.6

### Patch Changes

- Updated dependencies

## 1.14.5

### Patch Changes

- Updated dependencies

## 1.14.4

### Patch Changes

- [#161539](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/161539)
  [`a3538a83b5e02`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a3538a83b5e02) -
  set floating toolbar icon color when active

## 1.14.3

### Patch Changes

- [#159777](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/159777)
  [`e708d0a9e4b36`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e708d0a9e4b36) -
  Refactoring plugins to meet folder standards.
- Updated dependencies

## 1.14.2

### Patch Changes

- [`ccf61c525278a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ccf61c525278a) -
  fix floating toolbar spacing and legacy icon issues

## 1.14.1

### Patch Changes

- Updated dependencies

## 1.14.0

### Minor Changes

- [#157867](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/157867)
  [`8398a1f0013fc`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8398a1f0013fc) -
  [ux] ED-25331-add-spotlight-to-inline-comment-button

### Patch Changes

- Updated dependencies

## 1.13.21

### Patch Changes

- [#155668](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/155668)
  [`f948f63ced742`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f948f63ced742) -
  We are testing replacing findDOMNode with an explicit ref behind a feature flag. If this fix is
  successful it will be available in a later release.
- Updated dependencies

## 1.13.20

### Patch Changes

- [#155293](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/155293)
  [`28161e3c04419`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/28161e3c04419) -
  [ux] Implement toolbar options on layout for setting number of columns
- Updated dependencies

## 1.13.19

### Patch Changes

- [#155735](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/155735)
  [`1beeeda29023a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1beeeda29023a) -
  Upgrades editor packages to react 18
- Updated dependencies

## 1.13.18

### Patch Changes

- Updated dependencies

## 1.13.17

### Patch Changes

- Updated dependencies

## 1.13.16

### Patch Changes

- [`d59aa1fbf1da3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d59aa1fbf1da3) -
  [ux] Migrate renderer, editor-plugin-type-ahead, editor-plugin-floating-toolbar packages
- Updated dependencies

## 1.13.15

### Patch Changes

- [#152823](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/152823)
  [`0ec705650807f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0ec705650807f) -
  [ux] ED-25090: ED-25090: Migrated link toolbar and panel toolbar to use the new icons

## 1.13.14

### Patch Changes

- [#152594](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/152594)
  [`4f17733c95c94`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4f17733c95c94) -
  [ux] ED-25093: Migrated media toolbar to use the new icons

## 1.13.13

### Patch Changes

- [#152399](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/152399)
  [`fbd7217f0cb51`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/fbd7217f0cb51) -
  [ux] ED-25092: Migrated table toolbar icons
- Updated dependencies

## 1.13.12

### Patch Changes

- [#151620](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/151620)
  [`d8b4e8466f2a8`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d8b4e8466f2a8) -
  Refactor Input in floating toolbar to functional component to remove UNSAFE lifecycle method

## 1.13.11

### Patch Changes

- [#151707](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/151707)
  [`b6edd84148f5e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b6edd84148f5e) -
  [ux] ED-25089: Migrated layout toolbar icons
- Updated dependencies

## 1.13.10

### Patch Changes

- [#150384](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/150384)
  [`d3dad252dbe46`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d3dad252dbe46) -
  [EDF-1177](https://product-fabric.atlassian.net/browse/EDF-1177) - add pulse effect support into
  editor floating toolbar

## 1.13.9

### Patch Changes

- [#150050](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/150050)
  [`b846e550df2ac`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b846e550df2ac) -
  update logic for supportsViewMode in floating toolbar plugin to handle all toolbar item types

## 1.13.8

### Patch Changes

- Updated dependencies

## 1.13.7

### Patch Changes

- Updated dependencies

## 1.13.6

### Patch Changes

- Updated dependencies

## 1.13.5

### Patch Changes

- [#146966](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/146966)
  [`ee4562a10804e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ee4562a10804e) -
  cleaned up platform_editor_get_emoji_provider_from_config feature flag

## 1.13.4

### Patch Changes

- Updated dependencies

## 1.13.3

### Patch Changes

- Updated dependencies

## 1.13.2

### Patch Changes

- Updated dependencies

## 1.13.1

### Patch Changes

- Updated dependencies

## 1.13.0

### Minor Changes

- [#140163](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/140163)
  [`8393ffa4eb45a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8393ffa4eb45a) -
  PGEXP-275 Extend floating toolbar API to pass config list

### Patch Changes

- Updated dependencies

## 1.12.4

### Patch Changes

- [#139334](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/139334)
  [`30793649657c0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/30793649657c0) -
  [HOT-111629] We had an incident where the last character disappears when hitting the enter key on
  windows OS for Korean characters. Bumping to prosemirror-view@1.34.2 for the fix.

## 1.12.3

### Patch Changes

- Updated dependencies

## 1.12.2

### Patch Changes

- [#137865](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/137865)
  [`d392fecac5384`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d392fecac5384) -
  [EDF-1247] Added beta label to proactive ai experience, patched editor floating toolbar to support
  a new footer component if parsed in

## 1.12.1

### Patch Changes

- [`1269ffa635367`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1269ffa635367) -
  Cleanup FF platform_editor_get_card_provider_from_config

## 1.12.0

### Minor Changes

- [#136891](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/136891)
  [`388780c6348e9`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/388780c6348e9) -
  Pass emoji provider via preset

### Patch Changes

- Updated dependencies

## 1.11.2

### Patch Changes

- Updated dependencies

## 1.11.1

### Patch Changes

- Updated dependencies

## 1.11.0

### Minor Changes

- [#130825](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/130825)
  [`d8a00de5637ff`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d8a00de5637ff) -
  ENGHEALTH-9890: Bumps React peer dependency for Lego editor plugins

### Patch Changes

- Updated dependencies

## 1.10.3

### Patch Changes

- Updated dependencies

## 1.10.2

### Patch Changes

- Updated dependencies

## 1.10.1

### Patch Changes

- Updated dependencies

## 1.10.0

### Minor Changes

- [`3ac0ae73c0d52`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3ac0ae73c0d52) -
  [ED-24499] Add Turn into dropdown button to text selection toolbar for
  platform_editor_basic_text_transformations experiment. This button will be used to provide options
  to transform selected texts/inline nodes into other elements (e.g. expand) containing the content.

### Patch Changes

- [#126418](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/126418)
  [`dc10688cd20b6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/dc10688cd20b6) -
  [ux] Migrate typography with new ADS token and primitive
- Updated dependencies

## 1.9.2

### Patch Changes

- [#125082](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/125082)
  [`ba605ab4da0e1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ba605ab4da0e1) -
  [ED-23977] This change cleans up the use of the feature flag
  'platform.editor.a11y-main-toolbar-navigation_osrty'.
- Updated dependencies

## 1.9.1

### Patch Changes

- Updated dependencies

## 1.9.0

### Minor Changes

- [#124209](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/124209)
  [`8aa1792f12ed3`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8aa1792f12ed3) -
  bump @atlaskit/editor-prosemirror to 5.0.0, bump @atlaskit/adf-schema to 40.1.0

### Patch Changes

- Updated dependencies

## 1.8.0

### Minor Changes

- [#123058](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/123058)
  [`2f8d14c320506`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2f8d14c320506) -
  ED-24314 Adds new analytics event that fires editors inline comment selection dialog comment
  button appears

### Patch Changes

- Updated dependencies

## 1.7.11

### Patch Changes

- Updated dependencies

## 1.7.10

### Patch Changes

- Updated dependencies

## 1.7.9

### Patch Changes

- Updated dependencies

## 1.7.8

### Patch Changes

- [#116612](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/116612)
  [`51b4df656c8d0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/51b4df656c8d0) -
  Floating toolbar radiogroup markup, feature flag removal

## 1.7.7

### Patch Changes

- Updated dependencies

## 1.7.6

### Patch Changes

- [#116062](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/116062)
  [`1c26d1ee6fb25`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1c26d1ee6fb25) -
  Migrated to new atlaskit Buttons.
- Updated dependencies

## 1.7.5

### Patch Changes

- Updated dependencies

## 1.7.4

### Patch Changes

- [#110942](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/110942)
  [`aa339aee9aa7d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/aa339aee9aa7d) -
  [ED-23431] Fix EditorPluginAPI type system
- Updated dependencies

## 1.7.3

### Patch Changes

- Updated dependencies

## 1.7.2

### Patch Changes

- [#110582](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/110582)
  [`8846a40609a0e`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8846a40609a0e) -
  remove platform.editor.a11y-table-floating-toolbar-dropdown-menu_zkb33 ff
- Updated dependencies

## 1.7.1

### Patch Changes

- Updated dependencies

## 1.7.0

### Minor Changes

- [#111788](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/111788)
  [`5a286a37540ff`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/5a286a37540ff) -
  [ux] [EDF-770] Show agents in the floating toolbar dropdown

### Patch Changes

- Updated dependencies

## 1.6.0

### Minor Changes

- [#108718](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/108718)
  [`1aad4f15416c2`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1aad4f15416c2) -
  [EDF-737] Add content warning to the floating toolbar of the ai panels, extended extensions
  floating toolbar API to allow custom JSX

### Patch Changes

- Updated dependencies

## 1.5.0

### Minor Changes

- [#108458](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/108458)
  [`66522b500303c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/66522b500303c) -
  [ED-23469] Add featureFlag plugin as optional plugin dependency and switch to read
  platform_editor_element_drag_and_drop gate value

### Patch Changes

- Updated dependencies

## 1.4.8

### Patch Changes

- Updated dependencies

## 1.4.7

### Patch Changes

- [#103640](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/103640)
  [`8efbf0dd0174`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8efbf0dd0174) -
  Hide floating toolbar on dragging

## 1.4.6

### Patch Changes

- Updated dependencies

## 1.4.5

### Patch Changes

- Updated dependencies

## 1.4.4

### Patch Changes

- [#98137](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/98137)
  [`b1ddc8df2070`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b1ddc8df2070) -
  [ED-23195] Refactor React components to use useRef inside functional components
- Updated dependencies

## 1.4.3

### Patch Changes

- [#97698](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/97698)
  [`1c7b378c0d3b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/1c7b378c0d3b) -
  [HOT-108999] We had an incident where the cursor jumps back a character in table headers for any
  language triggering composition on an empty line.This was fixed in a patch bump of
  prosemirror-view. https://github.com/ProseMirror/prosemirror-view/compare/1.33.4...1.33.5
- Updated dependencies

## 1.4.2

### Patch Changes

- Updated dependencies

## 1.4.1

### Patch Changes

- Updated dependencies

## 1.4.0

### Minor Changes

- [#91653](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/91653)
  [`57a3511f76c1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/57a3511f76c1) -
  ECA11Y-203: Added cursor back to the cell, after changing cell background

### Patch Changes

- Updated dependencies

## 1.3.1

### Patch Changes

- [#92007](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/92007)
  [`85525725cb0d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/85525725cb0d) -
  Migrated to the new button component

## 1.3.0

### Minor Changes

- [#91934](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/91934)
  [`b76a78c6a199`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b76a78c6a199) -
  bumped editor-prosemirror version to 4.0.0

### Patch Changes

- Updated dependencies

## 1.2.3

### Patch Changes

- [#80728](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/80728)
  [`aac7ad9bb32d`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/aac7ad9bb32d) -
  [ux] The table's floating toolbar dropdown menu a11y annnouncement.

## 1.2.2

### Patch Changes

- [#83116](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/83116)
  [`8d4e99057fe0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/8d4e99057fe0) -
  Upgrade Typescript from `4.9.5` to `5.4.2`
- Updated dependencies

## 1.2.1

### Patch Changes

- [#81374](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/81374)
  [`ae662e160a10`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ae662e160a10) -
  React 18 types for editor-plugin-floating-toolbar

## 1.2.0

### Minor Changes

- [#70153](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/70153)
  [`3a34e7545f18`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/3a34e7545f18) -
  ECA11Y-36: Flaoting toolbar group buttons into radiogroup buttons structure

### Patch Changes

- Updated dependencies

## 1.1.1

### Patch Changes

- [#73177](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/73177)
  [`22452599ed8f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/22452599ed8f) -
  Move styling for certain packages to tokens.

## 1.1.0

### Minor Changes

- [#72122](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/72122)
  [`c3186450404a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c3186450404a) -
  Breaking change:

  ## WHAT?:

  Removing feature flags:
  - singleLayout
  - newInsertionBehaviour
  - interactiveExpand
  - findReplace
  - findReplaceMatchCase
  - extendFloatingToolbar

  ## WHY?:

  Because the flags and props are unused/by default active. Removing them will reduce our
  maintenance burden

  ## HOW to update your code:
  - If you were using the feature flag - the behaviour is now default and you can remove the flags
  - If you were not using the feature flag - the behaviour is now default.
  - If you have opted out of using the feature flag - we have been careful to ensure no-one has
    opted out of the behaviours. If you do have an issue please reach out to #help-editor.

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

## 0.9.3

### Patch Changes

- [#68572](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/68572)
  [`15d407fe5143`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/15d407fe5143) -
  Upgrading @atlaskit/editor-prosemirror dependency

## 0.9.2

### Patch Changes

- [#70152](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/70152)
  [`53ed3673df28`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/53ed3673df28) -
  Updating adf-schema version to 35.5.1
- Updated dependencies

## 0.9.1

### Patch Changes

- Updated dependencies

## 0.9.0

### Minor Changes

- [#68824](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/68824)
  [`2ce43bd09627`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/2ce43bd09627) -
  [ux] When editor is in view mode, only show "Comment" floating toolbar item

## 0.8.0

### Minor Changes

- [#68277](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/68277)
  [`fe0abf4abc01`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/fe0abf4abc01) -
  Enable the selection toolbar to work with live pages view mode

## 0.7.29

### Patch Changes

- [#67948](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/67948)
  [`28fcdf6793a4`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/28fcdf6793a4) -
  Expand/collapse for panel and table color pickers

## 0.7.28

### Patch Changes

- Updated dependencies

## 0.7.27

### Patch Changes

- Updated dependencies

## 0.7.26

### Patch Changes

- Updated dependencies

## 0.7.25

### Patch Changes

- Updated dependencies

## 0.7.24

### Patch Changes

- [#67238](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/67238)
  [`40533849b2ec`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/40533849b2ec) -
  [ED-21835] Change EditorAPI type to always union with undefined

## 0.7.23

### Patch Changes

- [#66457](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/66457)
  [`9f8373f6ddb7`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9f8373f6ddb7) -
  Move tests to @atlaskit/editor-plugin-floating-toolbar-tests

## 0.7.22

### Patch Changes

- Updated dependencies

## 0.7.21

### Patch Changes

- [#65031](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/65031)
  [`a00094111b5a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a00094111b5a) -
  ED-21609 Update adf-schema to 35.3.0
- Updated dependencies

## 0.7.20

### Patch Changes

- [#61923](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/61923)
  [`04e38cfe9e90`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/04e38cfe9e90) -
  Remove legacy theming logic from all Editor plugin packages. Theming is still available via the
  @atlaskit/tokens package.
- Updated dependencies

## 0.7.19

### Patch Changes

- [#62165](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/62165)
  [`b44ac0968d79`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b44ac0968d79) -
  [ED-21562] Bump @atlaskit/adf-schema to 35.2.0 for border mark update

## 0.7.18

### Patch Changes

- Updated dependencies

## 0.7.17

### Patch Changes

- [#60808](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/60808)
  [`f509a21be124`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f509a21be124) -
  ED-21506: @atlaskit/adf-schema upgraded to 35.1.1 to support renderer for MBE

## 0.7.16

### Patch Changes

- [#58246](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/58246)
  [`a381b2599716`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/a381b2599716) -
  ED-21371 Update adf-schema to 35.1.0

## 0.7.15

### Patch Changes

- [#60029](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/60029)
  [`b9826ea49c47`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b9826ea49c47) -
  Update dependencies that were impacted by HOT-106483 to latest.

## 0.7.14

### Patch Changes

- [#59147](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/59147)
  [`f12e489f23b0`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f12e489f23b0) -
  Re-build and deploy packages to NPM to resolve React/Compiled not found error (HOT-106483).
- [#56822](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/56822)
  [`77f4fbf44e93`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/77f4fbf44e93) -
  ECA11Y-78: Added announce for the selected file

## 0.7.13

### Patch Changes

- [#58763](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/58763)
  [`0fdbd64522bf`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/0fdbd64522bf) -
  update ADF schema

## 0.7.12

### Patch Changes

- [#56790](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/56790)
  [`ff577a7969d4`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ff577a7969d4) -
  ED-21266: Updated @atlaskit/adf-schema to 34.0.1

## 0.7.11

### Patch Changes

- [#43825](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43825)
  [`135446e0465`](https://bitbucket.org/atlassian/atlassian-frontend/commits/135446e0465) -
  [ED-20885] Add setTimeout to make sure a tooltip for a dropdown item renders at the correct
  position

## 0.7.10

### Patch Changes

- [#43646](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43646)
  [`d43f8e9402f`](https://bitbucket.org/atlassian/atlassian-frontend/commits/d43f8e9402f) - Make
  feature flags plugin optional in all plugins including:
  - analytics
  - base
  - card
  - code-block
  - expand
  - extension
  - floating-toolbar
  - hyperlink
  - insert-block
  - layout
  - layout
  - list
  - media
  - paste
  - rule
  - table
  - tasks-and-decisions

  We already treat it as optional in the plugins, so this is just ensuring that the plugin is not
  mandatory to be added to the preset.

## 0.7.9

### Patch Changes

- [#43417](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43417)
  [`3f3c17f0273`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3f3c17f0273) - ED-20971
  Upgrade adf-schema package to ^34.0.0

## 0.7.8

### Patch Changes

- Updated dependencies

## 0.7.7

### Patch Changes

- [#43379](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43379)
  [`482c025520d`](https://bitbucket.org/atlassian/atlassian-frontend/commits/482c025520d) - ED-20763
  Upgrade ADF schema version to 33.2.3 for MBE nodes.
- Updated dependencies

## 0.7.6

### Patch Changes

- Updated dependencies

## 0.7.5

### Patch Changes

- Updated dependencies

## 0.7.4

### Patch Changes

- Updated dependencies

## 0.7.3

### Patch Changes

- [#43032](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/43032)
  [`c85584cce3e`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c85584cce3e) -
  [ED-20835] Add aria label to emoji button inside panel floating toolbar
- Updated dependencies

## 0.7.2

### Patch Changes

- [#42995](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/42995)
  [`a527682dee6`](https://bitbucket.org/atlassian/atlassian-frontend/commits/a527682dee6) - add in
  missing dependencies for imported types
- Updated dependencies

## 0.7.1

### Patch Changes

- Updated dependencies

## 0.7.0

### Minor Changes

- [#39920](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39920)
  [`c08ab6beb65`](https://bitbucket.org/atlassian/atlassian-frontend/commits/c08ab6beb65) - [ux]
  Adding new plugin for paste options toolbar. Also making required changes for the new toolbar in
  folating-toolbar plugin and paste plugin.

### Patch Changes

- Updated dependencies

## 0.6.4

### Patch Changes

- Updated dependencies

## 0.6.3

### Patch Changes

- Updated dependencies

## 0.6.2

### Patch Changes

- Updated dependencies

## 0.6.1

### Patch Changes

- [#39749](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39749)
  [`e6b69f455c3`](https://bitbucket.org/atlassian/atlassian-frontend/commits/e6b69f455c3) - Connect
  yarn changeset to packages, upgrade adf-schema

## 0.6.0

### Minor Changes

- [#40754](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40754)
  [`fc1c299c926`](https://bitbucket.org/atlassian/atlassian-frontend/commits/fc1c299c926) - ED-20017
  Extract Floating toolbar plugin to its own package

## 0.5.1

### Patch Changes

- Updated dependencies

## 0.5.0

### Minor Changes

- [#40092](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/40092)
  [`9f2365fabcc`](https://bitbucket.org/atlassian/atlassian-frontend/commits/9f2365fabcc) -
  ED-19617 - Initial creation of editor-plugin-copy-button package

### Patch Changes

- Updated dependencies

## 0.4.4

### Patch Changes

- Updated dependencies

## 0.4.3

### Patch Changes

- [#39989](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39989)
  [`308ead2410b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/308ead2410b) - add
  missing dependency to @atlaskit/editor-plugin-floating-toolbar

## 0.4.2

### Patch Changes

- [#39743](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39743)
  [`da629b62ef9`](https://bitbucket.org/atlassian/atlassian-frontend/commits/da629b62ef9) - ED-19617
  Refactor actions to remove createExtenstionAPI and call it instead during initialisation

## 0.4.1

### Patch Changes

- Updated dependencies

## 0.4.0

### Minor Changes

- [#39325](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39325)
  [`ad3c5c21079`](https://bitbucket.org/atlassian/atlassian-frontend/commits/ad3c5c21079) - Updating
  all plugins with minor version to correct issue with semver.

### Patch Changes

- Updated dependencies

## 0.3.3

### Patch Changes

- [#39177](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/39177)
  [`24e27147cbd`](https://bitbucket.org/atlassian/atlassian-frontend/commits/24e27147cbd) - Added
  atlaskit docs to all existing plugins.

## 0.3.2

### Patch Changes

- Updated dependencies

## 0.3.1

### Patch Changes

- [#38389](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/38389)
  [`3413f770f2b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/3413f770f2b) - Moving
  references to floating-toolbar types to `editor-common`

## 0.3.0

### Minor Changes

- [#37702](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37702)
  [`31405891e32`](https://bitbucket.org/atlassian/atlassian-frontend/commits/31405891e32) - Extract
  editor disabled plugin as separate package.

### Patch Changes

- Updated dependencies

## 0.2.3

### Patch Changes

- [#37785](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/37785)
  [`4e6f1bf8511`](https://bitbucket.org/atlassian/atlassian-frontend/commits/4e6f1bf8511) -
  [ED-19233] Import prosemirror libraries from internal facade package

## 0.2.2

### Patch Changes

- [#35782](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/35782)
  [`73b5128036b`](https://bitbucket.org/atlassian/atlassian-frontend/commits/73b5128036b) -
  [ED-17082] Mark package as a singleton one
- Updated dependencies

## 0.2.1

### Patch Changes

- [#35475](https://bitbucket.org/atlassian/atlassian-frontend/pull-requests/35475)
  [`87366c84531`](https://bitbucket.org/atlassian/atlassian-frontend/commits/87366c84531) - Extract
  context panel plugin to new package @atlaskit/editor-plugin-context-panel
- Updated dependencies
