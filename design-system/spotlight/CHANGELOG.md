# @atlaskit/spotlight

## 4.2.21

### Patch Changes

- [`3d5578fce2bcd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3d5578fce2bcd) -
  Behind the platform-dst-focus-ring-inverse-on-bold feature gate, use the
  `color.border.focused.inverse` focus ring where the ring sits on a bold background, so it meets
  3:1 non-text contrast: Spotlight actions, links and controls on the card, inverse Link, and
  actions on bold error, info and success Flags. Warning flags keep the default ring for now.

## 4.2.20

### Patch Changes

- Updated dependencies

## 4.2.19

### Patch Changes

- Updated dependencies

## 4.2.18

### Patch Changes

- [`d335cad9b36fe`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d335cad9b36fe) -
  Cleanup `feature_gate` `platform-dst-motion-uplift-spotlight`. Spotlight motion uplift is now
  permanently enabled.

## 4.2.17

### Patch Changes

- Updated dependencies

## 4.2.16

### Patch Changes

- Updated dependencies

## 4.2.15

### Patch Changes

- [`da6a7e3eff7e8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/da6a7e3eff7e8) -
  Make top-layer Spotlight positioning permanent, remove the retired Popper implementation, and
  preserve initial focus when motion is enabled. Update downstream tests and visual baselines for
  top-layer spotlights.

## 4.2.14

### Patch Changes

- Updated dependencies

## 4.2.13

### Patch Changes

- [`3a5e8151d0fa3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3a5e8151d0fa3) -
  Fix caret positioning for centred inline fallbacks in top-layer spotlights. Public placement
  options and fallback ordering are unchanged.

## 4.2.12

### Patch Changes

- [`d4b310c8f9c92`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d4b310c8f9c92) -
  Behind platform-dst-top-layer, an Escape while a tooltip or other layer inside the menu or
  spotlight is open closes that layer first, and an Escape during IME composition is ignored.
- Updated dependencies

## 4.2.11

### Patch Changes

- [`668fece1df7e1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/668fece1df7e1) -
  Cleanup `feature_gate` `platform_spotlight_card_fit_content_anchor`. `SpotlightCard` now always
  renders inside a `fit-content` anchor wrapper.

## 4.2.10

### Patch Changes

- [`34d6cd041f793`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/34d6cd041f793) -
  Cleanup `feature_gate` `platform-dst-motion-uplift-custom-button`. The design system motion uplift
  for custom buttons and `Pressable` primitives is now permanently enabled: the gated motion styles
  are applied unconditionally and the pre-uplift transition styles have been removed.

## 4.2.9

### Patch Changes

- Updated dependencies

## 4.2.8

### Patch Changes

- Updated dependencies

## 4.2.7

### Patch Changes

- Updated dependencies

## 4.2.6

### Patch Changes

- Updated dependencies

## 4.2.5

### Patch Changes

- [`a7ec100f7d560`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a7ec100f7d560) -
  The top-layer code path now uses `@atlaskit/top-layer`'s `useAnchoredPopover`, so these popovers
  are capped to the viewport and one too wide for the space beside its trigger moves to a roomier
  side rather than wrapping into it. No public API change. Behind the `platform-dst-top-layer` gate
  (`platform-dst-top-layer-tooltip` for `@atlaskit/tooltip`, `platform-dst-top-layer-spotlight` for
  `@atlaskit/spotlight`); legacy (flag-off) behaviour is unchanged.
- Updated dependencies

## 4.2.4

### Patch Changes

- [`724fabad010d6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/724fabad010d6) -
  Cleaned up new shape theme styles, making new border and radius values the default.
- Updated dependencies

## 4.2.3

### Patch Changes

- [`bcfe498b206d5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bcfe498b206d5) -
  Adopt button and list-item motion tokens behind the use-pressable-motion rollout.

## 4.2.2

### Patch Changes

- [`44a80d90ea61d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/44a80d90ea61d) -
  Migrate Pressable hover and pressed colour transitions to semantic motion tokens behind
  platform-dst-motion-uplift-custom-button.

## 4.2.1

### Patch Changes

- Use `@atlassian/testing-library` exclusively in unit tests.
- Updated dependencies

## 4.2.0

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

## 4.1.0

### Minor Changes

- [`0075efb228821`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0075efb228821) -
  Autofix: barrel removal (imports + exports)
- [`005037db2dcaa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/005037db2dcaa) -
  Autofix: update cross-package imports away from barrel entries

### Patch Changes

- Updated dependencies

## 4.0.1

### Patch Changes

- Updated dependencies

## 4.0.0

### Major Changes

- [`f6328151ae86c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f6328151ae86c) -
  Apply Volt entry-point and multi-export standards via `volt-migrate-package`. This is a **major**
  change to `@atlaskit/spotlight`: the package `exports` map has been restructured so every public
  subpath now resolves **directly** to its `./src/*` implementation instead of going through an
  intermediate `./src/entry-points/*` re-export. No public subpaths were removed.

  ### Why this is breaking

  Because each subpath now points straight at its implementation module, a subpath and the package
  root can resolve to the **same module instance**. Consumers that deep-import the internal
  `entry-points/*` files, or that `jest.mock()` a specific subpath, may observe changed
  resolution/behaviour and need updating.

  ### Migration — public imports are unchanged

  Importing the published subpaths continues to work as before:

  ```ts
  // Still valid — no change required
  import { SpotlightCard } from '@atlaskit/spotlight/card';
  ```

  If you were reaching into the internal entry-point modules, switch to the public subpath:

  ```diff
  -import { SpotlightCard } from '@atlaskit/spotlight/entry-points/card';
  +import { SpotlightCard } from '@atlaskit/spotlight/card';
  ```

  ### Before / after `exports` map

  ```diff
    "exports": {
  -   "./actions": "./src/entry-points/actions.tsx",
  +   "./actions": "./src/ui/actions/index.tsx",
  -   "./body": "./src/entry-points/body.tsx",
  +   "./body": "./src/ui/body/index.tsx",
  -   "./card": "./src/entry-points/card.tsx",
  +   "./card": "./src/ui/card/index.tsx",
  -   "./controls": "./src/entry-points/controls.tsx",
  +   "./controls": "./src/ui/controls/index.tsx",
  -   "./dismiss-control": "./src/entry-points/dismiss-control.tsx",
  +   "./dismiss-control": "./src/ui/dismiss-control/index.tsx",
  -   "./footer": "./src/entry-points/footer.tsx",
  +   "./footer": "./src/ui/footer/index.tsx",
  -   "./header": "./src/entry-points/header.tsx",
  +   "./header": "./src/ui/header/index.tsx",
  -   "./headline": "./src/entry-points/headline.tsx",
  +   "./headline": "./src/ui/headline/index.tsx",
  -   "./media": "./src/entry-points/media.tsx",
  +   "./media": "./src/ui/media/index.tsx",
  -   "./popover-content": "./src/entry-points/popover-content.tsx",
  +   "./popover-content": "./src/ui/popover-content/index.tsx",
  -   "./popover-provider": "./src/entry-points/popover-provider.tsx",
  +   "./popover-provider": "./src/ui/popover-provider/index.tsx",
  -   "./popover-target": "./src/entry-points/popover-target.tsx",
  +   "./popover-target": "./src/ui/popover-target/index.tsx",
  -   "./primary-action": "./src/entry-points/primary-action.tsx",
  +   "./primary-action": "./src/ui/primary-action/index.tsx",
  -   "./primary-link": "./src/entry-points/primary-link.tsx",
  +   "./primary-link": "./src/ui/primary-link/index.tsx",
  -   "./secondary-action": "./src/entry-points/secondary-action.tsx",
  +   "./secondary-action": "./src/ui/secondary-action/index.tsx",
  -   "./secondary-link": "./src/entry-points/secondary-link.tsx",
  +   "./secondary-link": "./src/ui/secondary-link/index.tsx",
  -   "./show-more-control": "./src/entry-points/show-more-control.tsx",
  +   "./show-more-control": "./src/ui/show-more-control/index.tsx",
  -   "./spotlight-context-provider": "./src/entry-points/spotlight-context-provider.tsx",
  +   "./spotlight-context-provider": "./src/controllers/context.tsx",
  -   "./step-count": "./src/entry-points/step-count.tsx",
  +   "./step-count": "./src/ui/step-count/index.tsx",
  -   "./types": "./src/entry-points/types.tsx",
  +   "./types": "./src/types.tsx",
  -   "./update-on-change": "./src/entry-points/update-on-change.tsx",
  +   "./update-on-change": "./src/ui/UNSAFE_update-on-change/index.tsx",
  -   "./use-preload-media": "./src/entry-points/use-preload-media.tsx",
  +   "./use-preload-media": "./src/utils/use-preload-media/index.tsx",
    }
  ```

  Because each subpath now exposes its whole implementation module, some subpaths expose additional
  symbols that the old shims filtered out — for example `SpotlightContext` from
  `./spotlight-context-provider`, and `PositionArea` from `./types`.

### Patch Changes

- Updated dependencies

## 3.0.11

### Patch Changes

- [`d2e8200fe66f3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d2e8200fe66f3) -
  Experimental React 19 peer dependency support. This patch widens the peer range; CI coverage is
  partial.

## 3.0.10

### Patch Changes

- Updated dependencies

## 3.0.9

### Patch Changes

- Updated dependencies

## 3.0.8

### Patch Changes

- Updated dependencies

## 3.0.7

### Patch Changes

- Updated dependencies

## 3.0.6

### Patch Changes

- Updated dependencies

## 3.0.5

### Patch Changes

- Updated dependencies

## 3.0.4

### Patch Changes

- [`86ab2b717de75`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/86ab2b717de75) -
  Handle browsers that expose `computedStyleMap` but throw when reading `position-area` by falling
  back to `getComputedStyle`.

## 3.0.3

### Patch Changes

- Updated dependencies

## 3.0.2

### Patch Changes

- Updated dependencies

## 3.0.1

### Patch Changes

- Updated dependencies

## 3.0.0

### Major Changes

- [`f2ec2ee8b495e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f2ec2ee8b495e) - ##
  Breaking change: barrel file (root entry point) removed from `@atlaskit/spotlight`

  The main entry point (`@atlaskit/spotlight`) has been removed. Every named export now lives in its
  own dedicated sub-path entry-point to reduce bundle size, improve build times, and minimise the
  package's overall footprint.

  ### Why we're doing this

  Large barrel files (a single `index` that re-exports everything) force bundlers to load the entire
  package even when only a small subset is used. By splitting exports into individual entry-points,
  consumers can import only what they need, leading to:
  - Faster build and typecheck times
  - Smaller production bundles
  - Clearer dependency boundaries

  ### What's changed

  Previously you could import anything from the root:

  ```ts
  import {
  	SpotlightCard,
  	SpotlightHeader,
  	PopoverContent,
  	usePreloadMedia,
  	type Placement,
  } from '@atlaskit/spotlight';
  ```

  The root entry point no longer exists — every export must now be imported from its own
  entry-point:

  ```ts
  import { SpotlightCard } from '@atlaskit/spotlight/card';
  import { SpotlightHeader } from '@atlaskit/spotlight/header';
  import { PopoverContent } from '@atlaskit/spotlight/popover-content';
  import { usePreloadMedia } from '@atlaskit/spotlight/use-preload-media';
  import type { Placement } from '@atlaskit/spotlight/types';
  ```

  ### Full entry-point reference

  | Export(s)                                                   | New import path                         |
  | ----------------------------------------------------------- | --------------------------------------- |
  | `SpotlightCard`, `SpotlightCardProps`                       | `@atlaskit/spotlight/card`              |
  | `SpotlightBody`, `SpotlightBodyProps`                       | `@atlaskit/spotlight/body`              |
  | `SpotlightHeader`, `SpotlightHeaderProps`                   | `@atlaskit/spotlight/header`            |
  | `SpotlightHeadline`, `SpotlightHeadlineProps`               | `@atlaskit/spotlight/headline`          |
  | `SpotlightFooter`, `SpotlightFooterProps`                   | `@atlaskit/spotlight/footer`            |
  | `SpotlightActions`, `SpotlightActionsProps`                 | `@atlaskit/spotlight/actions`           |
  | `SpotlightStepCount`, `SpotlightStepCountProps`             | `@atlaskit/spotlight/step-count`        |
  | `SpotlightPrimaryAction`, `SpotlightPrimaryActionProps`     | `@atlaskit/spotlight/primary-action`    |
  | `SpotlightPrimaryLink`, `SpotlightPrimaryLinkProps`         | `@atlaskit/spotlight/primary-link`      |
  | `SpotlightSecondaryAction`, `SpotlightSecondaryActionProps` | `@atlaskit/spotlight/secondary-action`  |
  | `SpotlightSecondaryLink`, `SpotlightSecondaryLinkProps`     | `@atlaskit/spotlight/secondary-link`    |
  | `SpotlightControls`, `SpotlightControlsProps`               | `@atlaskit/spotlight/controls`          |
  | `SpotlightDismissControl`, `SpotlightDismissControlProps`   | `@atlaskit/spotlight/dismiss-control`   |
  | `SpotlightShowMoreControl`, `SpotlightShowMoreControlProps` | `@atlaskit/spotlight/show-more-control` |
  | `SpotlightMedia`, `SpotlightMediaProps`                     | `@atlaskit/spotlight/media`             |
  | `PopoverProvider`                                           | `@atlaskit/spotlight/popover-provider`  |
  | `PopoverContent`, `PopoverContentProps`                     | `@atlaskit/spotlight/popover-content`   |
  | `PopoverTarget`                                             | `@atlaskit/spotlight/popover-target`    |
  | `UNSAFE_UpdateOnChange`                                     | `@atlaskit/spotlight/update-on-change`  |
  | `usePreloadMedia`                                           | `@atlaskit/spotlight/use-preload-media` |
  | `Placement`, `DismissEvent`                                 | `@atlaskit/spotlight/types`             |

  ### Automated migration with codemod

  A codemod ships with this package to automatically update your imports. Run it with
  `@atlaskit/codemod-cli`, passing the version you are upgrading _from_:

  ```bash
  npx @atlaskit/codemod-cli --packages @atlaskit/spotlight@2.1.1 <path-to-your-source>
  ```

  For example, to migrate all files in your `src/` directory:

  ```bash
  npx @atlaskit/codemod-cli --packages @atlaskit/spotlight@2.1.1 ./src
  ```

  The codemod will:
  - Split every `@atlaskit/spotlight` import out to its appropriate entry-point
  - Preserve type-only imports (`import type`) and per-specifier type modifiers
  - Preserve import aliases (e.g. `import { SpotlightCard as Card }`)
  - Group multiple imports that share the same entry-point into a single declaration

### Patch Changes

- Updated dependencies

## 2.1.2

### Patch Changes

- Updated dependencies

## 2.1.1

### Patch Changes

- [`820f00bd7db09`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/820f00bd7db09) -
  Enable platform-dst-motion-uplift-button by default in constellation examples so button motion is
  previewed in component demos. Docs/examples-only; no change to shipped component behaviour.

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

## 2.0.0

### Major Changes

- [`33235dd71a9df`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/33235dd71a9df) -
  This package is now marked for general availability and is no longer considered experimental.
  While the API is likely to be stable, we reserve the right to make changes if required. This
  version bump contains no changes whatsoever.

### Patch Changes

- [`ee28cf33718b0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ee28cf33718b0) -
  Add @atlaskit/react-compiler-gating as a runtime dependency to enable React Compiler platform
  gating.
- [`56e9fd64a1333`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/56e9fd64a1333) -
  Remove beta label. This change is non-functional.
- Updated dependencies

## 1.0.1

### Patch Changes

- [`ea69f44d1d210`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ea69f44d1d210) -
  Undeprecate `offset` prop.

## 1.0.0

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

## 0.15.7

### Patch Changes

- Updated dependencies

## 0.15.6

### Patch Changes

- Updated dependencies

## 0.15.5

### Patch Changes

- [`6d0485dce81c4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6d0485dce81c4) -
  Internal: updated to the new `@atlaskit/top-layer` `Popover`/`Dialog` behaviour where the host
  element unmounts after the exit animation completes. No consumer action required.
- Updated dependencies

## 0.15.4

### Patch Changes

- [`e5b4070f51a93`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e5b4070f51a93) -
  Remove Top Layer compatibility aliases and expose close-event helpers from the `dialog` and
  `popover` entry points.
- Updated dependencies

## 0.15.3

### Patch Changes

- Updated dependencies

## 0.15.2

### Patch Changes

- Updated dependencies

## 0.15.1

### Patch Changes

- [`f7c1be45b8989`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f7c1be45b8989) -
  Split `@atlaskit/top-layer` migration out from main `platform-dst-top-layer` FG to
  `platform-dst-top-layer-spotlight` FG. This should be a noop for functionality.

## 0.15.0

### Minor Changes

- [`e09d8bc884f22`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e09d8bc884f22) -
  Add a new `@atlaskit/spotlight/spotlight-context-provider` entry point that exports
  `SpotlightContextProvider`. The provider accepts an optional `targetRef` prop which, when
  supplied, is used as the anchor element for `PopoverContent`'s positioning — letting
  `PopoverContent` be rendered in a React subtree that doesn't share a `PopoverProvider` /
  `PopoverTarget` with its visual anchor (for example, when the content is mounted by an external
  system but the anchor is owned by the host app).

## 0.14.14

### Patch Changes

- Updated dependencies

## 0.14.13

### Patch Changes

- Updated dependencies

## 0.14.12

### Patch Changes

- Updated dependencies

## 0.14.11

### Patch Changes

- Updated dependencies

## 0.14.10

### Patch Changes

- Updated dependencies

## 0.14.9

### Patch Changes

- Updated dependencies

## 0.14.8

### Patch Changes

- Updated dependencies

## 0.14.7

### Patch Changes

- Updated dependencies

## 0.14.6

### Patch Changes

- [`570302d63431d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/570302d63431d) -
  Automatic arrow placement on popover reposition as part of top-layer integration. Changes are
  behind `platform-dst-top-layer` feature flag.

## 0.14.5

### Patch Changes

- [`25115a2ad97bf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/25115a2ad97bf) -
  Add `appearance` prop to `SpotlightPrimaryAction` and `SpotlightPrimaryLink`. Available prop
  values are `outline` (default), and `primary`.

## 0.14.4

### Patch Changes

- [`7250582895c0b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7250582895c0b) -
  Top-layer adoption work behind the `platform-dst-top-layer` feature flag. Public adopter APIs are
  intentionally kept narrow while the top-layer API surface settles, with one exception called out
  below.

  Highlights:
  - Pass the full `[along, away]` legacy popper offset through to the new top-layer
    `placement.offset` API (via `fromLegacyPlacement`). Previously only the `away` axis was
    forwarded, which dropped the `along` offset for consumers of `Popup`, `PopupSelect`,
    `Spotlight`, and `Tooltip` when `platform-dst-top-layer` is enabled.
  - Fix broken import of `dialogHeight` and `dialogWidth` from the removed utils module in
    `@atlaskit/modal-dialog`.

  Public API:
  - **`@atlaskit/tooltip`** (`minor`): add an optional `testId?: string` field to `TriggerProps`.
    This is additive (no existing prop changes shape). Required because `@atlaskit/button/new` (and
    other `Pressable`-backed primitives) overwrite `data-testid` from spread, so the legacy
    `(triggerProps as any)['data-testid']` workaround is silently absorbed by those consumers. A
    typed `testId` field flows through their own `testId` destructure instead, restoring
    `data-testid` propagation onto the rendered trigger element.
  - **`@atlaskit/popup`**, **`@atlaskit/dropdown-menu`** (`patch`): no public type changes. Wider
    `aria-haspopup` unions that the FF-on path produces are bridged at the package boundary into
    `@atlaskit/top-layer` with localised `FUDGE(top-layer-api)` casts, documented in
    `packages/design-system/top-layer/notes/decisions/migration-roadmap.md` ("Open API decisions
    deferred to a follow-up PR"). They will be widened in a follow-up `minor` PR once the top-layer
    API is committed.
  - **`@atlaskit/modal-dialog`**, **`@atlaskit/select`**, **`@atlaskit/spotlight`**
    (`patch`/`minor`): no public type changes; bug fixes only.

  Merge-readiness fixes (FF-on test wiring + adopter behavior):
  - **`@atlaskit/popup`** (`minor`): wire the compositional `PopupContent` to delegate to
    `PopupContentTopLayer` when `platform-dst-top-layer` is enabled. Previously only the legacy
    `Popup` component had the FF branch, leaving consumers of the compositional API on the legacy
    popper path.
  - **`@atlaskit/select`** (`minor`): add an `onClick` handler to the `PopupSelect` top-layer
    trigger so clicks open/close the menu (mirrors the legacy global click handler in
    `popup-select.tsx`). Add explicit Escape handling on the menu's `onKeyDown` so the menu closes
    and focus returns to the trigger.
  - **`@atlaskit/top-layer`** (`patch`): the `<dialog>` rendered by the Dialog primitive now sets
    `aria-modal="true"` explicitly. Modern browsers infer modal semantics from `.showModal()` but
    some assistive tech still keys off the explicit attribute.
  - **`@atlaskit/top-layer`** (`patch`): guard `use-anchor-positioning` against environments where
    `ResizeObserver` is not defined (e.g. jest's `node` environment, used by the post-office test
    suite). The observer is used to wait for the popover's first valid layout before measuring;
    consumers in non-DOM jest environments now get a no-op observer and the scroll/resize listeners
    still apply if the host environment polyfills `showPopover`. Real browsers always have
    `ResizeObserver`.
  - **`@atlaskit/modal-dialog`** (`patch`): on the FF-on path, drop the `tabIndex={-1}` (and unused
    `:focus-visible` outline) from the modal content wrapper. The native `<dialog>.showModal()`
    focus-delegate algorithm picks the first focusable descendant (including `tabindex=-1`), and the
    wrapper was hijacking initial focus from the close button. Also honor `shouldReturnFocus={ref}`
    on the FF-on path (an unmount-cleanup focuses the ref after `dialog.close()` so it overrides the
    browser's automatic return-to-trigger). Boolean `shouldReturnFocus={false}` is not yet honored
    on the FF-on path — see `top-layer/notes/merge-blockers.md`.
  - **`@atlaskit/datetime-picker`** (`patch`): on the FF-on path, set `mode="manual"` on the
    `Popup.Content` rendered by both `internal/menu-top-layer.tsx` (date-picker calendar) and
    `internal/fixed-layer-menu-top-layer.tsx` (time-picker menu). With the default `mode="auto"`,
    the same click event that opens the menu (which targets the react-select combobox input —
    outside the popover element) bubbles to the browser's native popover light-dismiss handler and
    immediately closes the menu. react-select / DateTimePicker already own outside-click and Esc
    dismissal via their own state, so opting out of the native auto-dismiss is the correct
    integration. Also extend the existing Esc → trigger-focus restoration in
    `components/date-picker.tsx` to the FF-on path (manual mode disables the browser's built-in
    focus return, and the legacy code path was already handling this for itself behind an FF
    negation).
  - **`@atlaskit/popup`** (no public API change): no source changes — only FF-on Playwright
    spec/example fixes drove the suite from 21/3/2 to 27/0/0. Notable: the two `test.fixme`'d
    nested-popover cases were not browser limitations; `popover="auto"` chains correctly via DOM
    ancestry (the original fixmes had the wrong testId selector). Added `testId` props to two
    examples (`16-popup-with-a11y-props`, `18-should-fit-container`) so default-shape tests can
    reach the trigger.
  - Test alignment for FF-on Playwright suites across `popup`, `select`, `datetime-picker`,
    `inline-dialog`, `inline-message`, and `modal-dialog`: selector updates to match the new
    top-layer testId convention (`${testId}--content`, `[role="dialog"][aria-label="calendar"]`),
    per-spec `skipAxeCheck()` for example-level color-contrast violations unrelated to the
    migration, and focus assertions adjusted to match native `<dialog>` / `Popup.Content` auto-focus
    semantics (focus lands on the first focusable child, not the dialog container itself).
  - **`@atlassian/capacity-planning-capacity-graph`**, **`@atlaskit/color-picker`**,
    **`@atlassian/timeline-table`**, **`@atlassian/global-side-navigation`** (`patch`): scope `fg`
    mocks in unit tests so `platform-dst-top-layer` returns `false`. JSDOM does not implement the
    native Popover API (`showPopover`/`hidePopover`/`toggle` events), so leaving the gate ON in unit
    tests caused popover content to remain in the DOM after close and broke close-behaviour
    assertions. Browser coverage for the FF-on path is provided by the Playwright suites listed
    above.
  - **`@atlaskit/dropdown-menu`** (no public API change): test/example-only fixes for the FF-on
    Playwright suite. Added `role="menuitem"` to the nested-trigger `ButtonItem` in
    `examples/93-testing-nested-keyboard-navigation-top-layer.tsx` to satisfy axe's
    `aria-required-children` rule on the parent menu. Added a `test.beforeEach(skipAxeCheck)` to
    `dropdown-menu.spec.tsx` (FF-on suite) for example-level `color-contrast` violations on the
    pre-existing `color.text.selected`/`color.background.selected` token pair (3.91:1). Replaced a
    deadlocking `await expect(moveItem).not.toBeFocused()` pre-open assertion (Playwright's
    auto-wait blocks 5s on the absent element) with `await expect(moveItem).not.toBeVisible()`.
    Suite result: 22/22 passing.

- Updated dependencies

## 0.14.3

### Patch Changes

- [`8f22e8eba4151`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8f22e8eba4151) -
  Changed the motion uplift feature gate for Spotlight from `platform-dst-motion-uplift` to
  `platform-dst-motion-uplift-spotlight`

## 0.14.2

### Patch Changes

- [`2bed6255731de`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2bed6255731de) -
  Top-layer adoption work behind the `platform-dst-top-layer` feature flag. Public adopter APIs are
  intentionally kept narrow while the top-layer API surface settles, with one exception called out
  below.

  Highlights:
  - Pass the full `[along, away]` legacy popper offset through to the new top-layer
    `placement.offset` API (via `fromLegacyPlacement`). Previously only the `away` axis was
    forwarded, which dropped the `along` offset for consumers of `Popup`, `PopupSelect`,
    `Spotlight`, and `Tooltip` when `platform-dst-top-layer` is enabled.
  - Fix broken import of `dialogHeight` and `dialogWidth` from the removed utils module in
    `@atlaskit/modal-dialog`.

  Public API:
  - **`@atlaskit/tooltip`** (`minor`): add an optional `testId?: string` field to `TriggerProps`.
    This is additive (no existing prop changes shape). Required because `@atlaskit/button/new` (and
    other `Pressable`-backed primitives) overwrite `data-testid` from spread, so the legacy
    `(triggerProps as any)['data-testid']` workaround is silently absorbed by those consumers. A
    typed `testId` field flows through their own `testId` destructure instead, restoring
    `data-testid` propagation onto the rendered trigger element.
  - **`@atlaskit/popup`**, **`@atlaskit/dropdown-menu`** (`patch`): no public type changes. Wider
    `aria-haspopup` unions that the FF-on path produces are bridged at the package boundary into
    `@atlaskit/top-layer` with localised `FUDGE(top-layer-api)` casts, documented in
    `packages/design-system/top-layer/notes/decisions/migration-roadmap.md` ("Open API decisions
    deferred to a follow-up PR"). They will be widened in a follow-up `minor` PR once the top-layer
    API is committed.
  - **`@atlaskit/modal-dialog`**, **`@atlaskit/select`**, **`@atlaskit/spotlight`**
    (`patch`/`minor`): no public type changes; bug fixes only.

  Merge-readiness fixes (FF-on test wiring + adopter behavior):
  - **`@atlaskit/popup`** (`minor`): wire the compositional `PopupContent` to delegate to
    `PopupContentTopLayer` when `platform-dst-top-layer` is enabled. Previously only the legacy
    `Popup` component had the FF branch, leaving consumers of the compositional API on the legacy
    popper path.
  - **`@atlaskit/select`** (`minor`): add an `onClick` handler to the `PopupSelect` top-layer
    trigger so clicks open/close the menu (mirrors the legacy global click handler in
    `popup-select.tsx`). Add explicit Escape handling on the menu's `onKeyDown` so the menu closes
    and focus returns to the trigger.
  - **`@atlaskit/top-layer`** (`patch`): the `<dialog>` rendered by the Dialog primitive now sets
    `aria-modal="true"` explicitly. Modern browsers infer modal semantics from `.showModal()` but
    some assistive tech still keys off the explicit attribute.
  - **`@atlaskit/top-layer`** (`patch`): guard `use-anchor-positioning` against environments where
    `ResizeObserver` is not defined (e.g. jest's `node` environment, used by the post-office test
    suite). The observer is used to wait for the popover's first valid layout before measuring;
    consumers in non-DOM jest environments now get a no-op observer and the scroll/resize listeners
    still apply if the host environment polyfills `showPopover`. Real browsers always have
    `ResizeObserver`.
  - **`@atlaskit/modal-dialog`** (`patch`): on the FF-on path, drop the `tabIndex={-1}` (and unused
    `:focus-visible` outline) from the modal content wrapper. The native `<dialog>.showModal()`
    focus-delegate algorithm picks the first focusable descendant (including `tabindex=-1`), and the
    wrapper was hijacking initial focus from the close button. Also honor `shouldReturnFocus={ref}`
    on the FF-on path (an unmount-cleanup focuses the ref after `dialog.close()` so it overrides the
    browser's automatic return-to-trigger). Boolean `shouldReturnFocus={false}` is not yet honored
    on the FF-on path — see `top-layer/notes/merge-blockers.md`.
  - **`@atlaskit/datetime-picker`** (`patch`): on the FF-on path, set `mode="manual"` on the
    `Popup.Content` rendered by both `internal/menu-top-layer.tsx` (date-picker calendar) and
    `internal/fixed-layer-menu-top-layer.tsx` (time-picker menu). With the default `mode="auto"`,
    the same click event that opens the menu (which targets the react-select combobox input —
    outside the popover element) bubbles to the browser's native popover light-dismiss handler and
    immediately closes the menu. react-select / DateTimePicker already own outside-click and Esc
    dismissal via their own state, so opting out of the native auto-dismiss is the correct
    integration. Also extend the existing Esc → trigger-focus restoration in
    `components/date-picker.tsx` to the FF-on path (manual mode disables the browser's built-in
    focus return, and the legacy code path was already handling this for itself behind an FF
    negation).
  - **`@atlaskit/popup`** (no public API change): no source changes — only FF-on Playwright
    spec/example fixes drove the suite from 21/3/2 to 27/0/0. Notable: the two `test.fixme`'d
    nested-popover cases were not browser limitations; `popover="auto"` chains correctly via DOM
    ancestry (the original fixmes had the wrong testId selector). Added `testId` props to two
    examples (`16-popup-with-a11y-props`, `18-should-fit-container`) so default-shape tests can
    reach the trigger.
  - Test alignment for FF-on Playwright suites across `popup`, `select`, `datetime-picker`,
    `inline-dialog`, `inline-message`, and `modal-dialog`: selector updates to match the new
    top-layer testId convention (`${testId}--content`, `[role="dialog"][aria-label="calendar"]`),
    per-spec `skipAxeCheck()` for example-level color-contrast violations unrelated to the
    migration, and focus assertions adjusted to match native `<dialog>` / `Popup.Content` auto-focus
    semantics (focus lands on the first focusable child, not the dialog container itself).
  - **`@atlassian/capacity-planning-capacity-graph`**, **`@atlaskit/color-picker`**,
    **`@atlassian/timeline-table`**, **`@atlassian/global-side-navigation`** (`patch`): scope `fg`
    mocks in unit tests so `platform-dst-top-layer` returns `false`. JSDOM does not implement the
    native Popover API (`showPopover`/`hidePopover`/`toggle` events), so leaving the gate ON in unit
    tests caused popover content to remain in the DOM after close and broke close-behaviour
    assertions. Browser coverage for the FF-on path is provided by the Playwright suites listed
    above.
  - **`@atlaskit/dropdown-menu`** (no public API change): test/example-only fixes for the FF-on
    Playwright suite. Added `role="menuitem"` to the nested-trigger `ButtonItem` in
    `examples/93-testing-nested-keyboard-navigation-top-layer.tsx` to satisfy axe's
    `aria-required-children` rule on the parent menu. Added a `test.beforeEach(skipAxeCheck)` to
    `dropdown-menu.spec.tsx` (FF-on suite) for example-level `color-contrast` violations on the
    pre-existing `color.text.selected`/`color.background.selected` token pair (3.91:1). Replaced a
    deadlocking `await expect(moveItem).not.toBeFocused()` pre-open assertion (Playwright's
    auto-wait blocks 5s on the absent element) with `await expect(moveItem).not.toBeVisible()`.
    Suite result: 22/22 passing.

- Updated dependencies

## 0.14.1

### Patch Changes

- Updated dependencies

## 0.14.0

### Minor Changes

- [`651ab3c79c1b4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/651ab3c79c1b4) -
  [ux] Add a feature-gated top-layer positioning path for Spotlight.

## 0.13.0

### Minor Changes

- [`aef119573f01b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/aef119573f01b) -
  Autofix: add explicit package exports (barrel removal)

### Patch Changes

- Updated dependencies

## 0.12.2

### Patch Changes

- Updated dependencies

## 0.12.1

### Patch Changes

- Updated dependencies

## 0.12.0

### Minor Changes

- [`856de5254340b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/856de5254340b) -
  [ux] Added motion on open and close of Spotlight behind fg platform-dst-motion-uplift

## 0.11.3

### Patch Changes

- Updated dependencies

## 0.11.2

### Patch Changes

- [`02483200273ec`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/02483200273ec) -
  Enrol all Design System UI packages into the React Compiler with platform gating via
  isReactCompilerActivePlatform.
- Updated dependencies

## 0.11.1

### Patch Changes

- Updated dependencies

## 0.11.0

### Minor Changes

- [`58f8502090976`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/58f8502090976) -
  Expose `placement` prop on `SpotlightCard`. `SpotlightCard` is now better supported to render
  outside of a `PopoverProvider`.

## 0.10.10

### Patch Changes

- Updated dependencies

## 0.10.9

### Patch Changes

- Updated dependencies

## 0.10.8

### Patch Changes

- Updated dependencies

## 0.10.7

### Patch Changes

- [`5db9e3f21a52f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5db9e3f21a52f) -
  Internal refactoring
- Updated dependencies

## 0.10.6

### Patch Changes

- [`9b038ce3c261e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9b038ce3c261e) -
  Create `SpotlightPrimaryLink` and `SpotlightSecondaryLink` components.

## 0.10.5

### Patch Changes

- Updated dependencies

## 0.10.4

### Patch Changes

- Updated dependencies

## 0.10.3

### Patch Changes

- Updated dependencies

## 0.10.2

### Patch Changes

- Updated dependencies

## 0.10.1

### Patch Changes

- Updated dependencies

## 0.10.0

### Minor Changes

- [`51928601f0216`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/51928601f0216) -
  Updated border radius values behind a feature gate `platform-dst-shape-theme-default`.

### Patch Changes

- Updated dependencies

## 0.9.8

### Patch Changes

- [`14e6e700928ef`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/14e6e700928ef) -
  Internal changes to how border width and radius are applied.
- Updated dependencies

## 0.9.7

### Patch Changes

- Updated dependencies

## 0.9.6

### Patch Changes

- Updated dependencies

## 0.9.5

### Patch Changes

- [`e0d5103c4e6cd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e0d5103c4e6cd) -
  Expose `strategy` prop on `PopoverContent` which is passed through to the underlying
  `react-popper`.

## 0.9.4

### Patch Changes

- [`063f646d9daec`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/063f646d9daec) -
  Added `usePreloadMedia` hook to preload video and image assets before they are rendered in the
  DOM.

  This hook is useful in the context of `@atlaskit/spotlight` where by default media will only load
  when `PopoverContent.isVisible` is set to true. `usePreloadMedia` preloads the assets for better
  performance and user experience. The hook accepts a source URL and a MIME type, creates a
  temporary media element to trigger browser caching, and the cached asset will be used when the
  actual media element is rendered.

  Supported MIME types:
  - Videos: `video/mp4`, `video/webm`, `video/ogg`, `video/mpeg`, `video/x-matroska`
  - Images: `image/jpeg`, `image/png`, `image/gif`, `image/webp`, `image/svg+xml`

  Example usage: usePreloadMedia(videoSrc, { mimetype: 'video/mp4' });

## 0.9.3

### Patch Changes

- Updated dependencies

## 0.9.2

### Patch Changes

- [`80f0a09eede30`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/80f0a09eede30) -
  Fix bug where PopoverContent initially renders in the default position before updating to user
  supplied position.

## 0.9.1

### Patch Changes

- Updated dependencies

## 0.9.0

### Minor Changes

- [`e84be109faebe`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e84be109faebe) -
  Apply `overflow: hidden` on `SpotlightMedia`.

### Patch Changes

- Updated dependencies

## 0.8.0

### Minor Changes

- [`2a1e06ea7c3d7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2a1e06ea7c3d7) -
  Expose `offset` prop on `PopoverContent`. `PopoverContent` can now be manually positioned anywhere
  within the viewport.

## 0.7.2

### Patch Changes

- [`ccbe07df5c620`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ccbe07df5c620) -
  Update documentation to include motion example.

## 0.7.1

### Patch Changes

- [`991d1598db6d6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/991d1598db6d6) -
  Documentation for upcoming beta release.

## 0.7.0

### Minor Changes

- [`6e38d616cae8e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6e38d616cae8e) -
  Allow back, next, done actions to be passed into PopoverContent. These actions will be used if no
  onClick handler is passed to SpotlightSecondaryAction, SpotlightPrimaryAction. If onClick handlers
  are provided to the specific components, then they will take preference over what is passed to
  PopoverContent.

## 0.6.4

### Patch Changes

- Updated dependencies

## 0.6.3

### Patch Changes

- [`1b4bf57dec49e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1b4bf57dec49e) -
  Make 'click-outside-to-dismiss' functionality optional.
- Updated dependencies

## 0.6.2

### Patch Changes

- Updated dependencies

## 0.6.1

### Patch Changes

- [`598872f9c6e06`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/598872f9c6e06) -
  Spotlight now dismisses on user click-outside.

## 0.6.0

### Minor Changes

- [`c43cbdde6f08c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c43cbdde6f08c) -
  `PopoverContent` `dismiss` prop is now required.

## 0.5.1

### Patch Changes

- [`4f9f525caaa13`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4f9f525caaa13) -
  Implement 'dismiss on escape key press' functionality. Escape will cause the current spotlight to
  call the `dismiss` function passed to `PopoverContent`. Implementation of the `dismiss` function
  is up to the consumer of the package.
- Updated dependencies

## 0.5.0

### Minor Changes

- [`72526321aecd0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/72526321aecd0) -
  Create UNSAFE_UpdateOnChange component to test strategies for recalculating PopoverContent
  position when the DOM changes.

## 0.4.1

### Patch Changes

- [`499c871b73060`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/499c871b73060) -
  Exports the PopoverContentProps

## 0.4.0

### Minor Changes

- [`07392017dde4f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/07392017dde4f) -
  Remove `width: fit-content` styling from `PopoverTarget`.

## 0.3.5

### Patch Changes

- [`39e543109ec09`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/39e543109ec09) -
  add type info to forwardRef components
- Updated dependencies

## 0.3.4

### Patch Changes

- [`cc92031710191`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cc92031710191) -
  `SpotlightDismissControl` now applies `autofocus` when it is mounted.

## 0.3.3

### Patch Changes

- [`bd8e43d78afb8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/bd8e43d78afb8) - -
  Add `role="dialog"` to PopoverContent. `aria-labelledby` is internally managed by
  `SpotlightContext`.
  - Add `aria-label='Dismiss'` to `SpotlightDismissControl`.
  - Add `aria-label'` prop to `SpotlightPrimaryAction`.
  - Add `aria-label'` prop to `SpotlightSecondaryAction`.

## 0.3.2

### Patch Changes

- [`ec2250eef3ec9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ec2250eef3ec9) -
  Spotlight now accepts `top-center` and `bottom-center` placements to ensure SpotlightCard content
  can be seen on small viewports.

## 0.3.1

### Patch Changes

- [`89687a02d7e6b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/89687a02d7e6b) -
  Internal changes to support @compiled/react.

## 0.3.0

### Minor Changes

- [`7e3c08df816e2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7e3c08df816e2) - -
  Apply `z-index: 700` to caret to fix a bug with box-shadow in dark mode.
  - Apply `color: var(--ds-color-text-inverse)` to `SpotlightCard` so consumers get inverse color
    styles without needing to use `Text`.
  - Remove `SpotlightShowMoreControl` references in examples and documentation. Functionality
    remains unchanged.

## 0.2.6

### Patch Changes

- [`918be17f9334c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/918be17f9334c) -
  Vertically align heading to caret.

## 0.2.5

### Patch Changes

- [`568c26a3efec9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/568c26a3efec9) -
  Apply elevation.shadow.overflow box-shadow to SpotlightCard.

## 0.2.4

### Patch Changes

- Updated dependencies

## 0.2.3

### Patch Changes

- Updated dependencies

## 0.2.2

### Patch Changes

- [`23bcc5bbc9cee`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/23bcc5bbc9cee) -
  Internal changes to how border radius is applied.
- Updated dependencies

## 0.2.1

### Patch Changes

- [`3b5b4a919aaaf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3b5b4a919aaaf) -
  Internal changes to how border radius is applied.
- Updated dependencies

## 0.2.0

### Minor Changes

- [`7663adf335f3f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7663adf335f3f) -
  Rename `Spotlight` to `SpotlightCard`. Removed `TourContext` - please use `useState` to manage
  Spotlight visibility instead.

## 0.1.0

### Minor Changes

- [`0bc8c3d1f15ee`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0bc8c3d1f15ee) -
  Apply `flex-direction: row-reverse;` to `SpotlightControls` to make `SpotlightDismissControl` the
  first focusable element in `Spotlight`.

### Patch Changes

- [`6fa400e1910b7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6fa400e1910b7) -
  Styling update to `PopoverContent` to set `z-index: 700` to ensure `Spotlight` displays correctly
  on top of Atlassian layering elements.
- Updated dependencies

## 0.0.18

### Patch Changes

- [`24f083242a2df`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/24f083242a2df) -
  Styling update to `PopoverTarget` to set `width: fit-content` to ensure `PopoverContent` displays
  correctly in relation to target element.
- Updated dependencies

## 0.0.17

### Patch Changes

- Updated dependencies

## 0.0.16

### Patch Changes

- [`13c698778e3c6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/13c698778e3c6) -
  [ux] Atlaspack version bump

## 0.0.15

### Patch Changes

- [`5d9897e6c4558`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5d9897e6c4558) -
  Temporary styling update to SpotlightPrimaryAction, SpotlightSecondaryAction,
  SpotlightDismissControl, SpotlightShowMoreControl to more closely match design ahead of visually
  refreshed tokens.

## 0.0.14

### Patch Changes

- [`85a83a17c7d56`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/85a83a17c7d56) -
  Tweak offset of caret positioning so as not to overlap the target component.
- Updated dependencies

## 0.0.13

### Patch Changes

- [`15963c2a4fb01`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/15963c2a4fb01) -
  Create StepCount component.

## 0.0.12

### Patch Changes

- [`7121a32fb1613`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7121a32fb1613) -
  Create ShowMoreControl component.

## 0.0.11

### Patch Changes

- [#200012](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/200012)
  [`fa829c42fc74f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fa829c42fc74f) -
  Create SpotlightMedia component.

## 0.0.10

### Patch Changes

- [#198989](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/198989)
  [`c4a86f623352d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c4a86f623352d) -
  Allow Spotlight to be dismissed. Implement basic Spotlight Tour functionality.

## 0.0.9

### Patch Changes

- [`d972e69e6461e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d972e69e6461e) -
  Create Body component. Rework spacing of Spotlight card. Minor refactoring.

## 0.0.8

### Patch Changes

- [`9d9570259070a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9d9570259070a) -
  Create PopoverProvider, PopoverTarget, PopoverContent components.
- [`9d9570259070a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9d9570259070a) -
  Create Caret component. Positions the Spotlight UI card in relation to the Caret component, and
  positions the Caret component in relation to the PopoverTarget element.

## 0.0.7

### Patch Changes

- [#197821](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/197821)
  [`f9dbe2c16f7e0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f9dbe2c16f7e0) -
  Create PopoverProvider, PopoverTarget, PopoverContent components.

## 0.0.6

### Patch Changes

- [`11c7c29e7cff4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/11c7c29e7cff4) -
  Create Controls, and DismissControl components.

## 0.0.5

### Patch Changes

- [`d63550f8e338a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d63550f8e338a) -
  Create Footer, Actions, PrimaryAction, SecondaryAction components.

## 0.0.4

### Patch Changes

- Updated dependencies

## 0.0.3

### Patch Changes

- [#193958](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/193958)
  [`6fb7706c6ce32`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6fb7706c6ce32) -
  Create Header and Headline components.
- Updated dependencies

## 0.0.2

### Patch Changes

- [#189418](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/189418)
  [`3f609b46c1aec`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3f609b46c1aec) -
  Create initial @atlaskit/spotlight package scaffold.
