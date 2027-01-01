# @atlaskit/react-select

## 4.14.2

### Patch Changes

- [`17c455b91ade7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/17c455b91ade7) -
  [ux] With `platform-dst-tokens-finesse` enabled, the Select dropdown indicator chevron uses the
  `color.icon` token instead of `color.icon.subtle`, so it appears slightly darker and matches the
  Figma component. The chevron also keeps its icon colour on hover, instead of switching to a text
  token. The clear indicator is unchanged. With the gate off, nothing changes.

## 4.14.1

### Patch Changes

- [`3e852d2ceb37a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3e852d2ceb37a) -
  Name the UFO hold registered by the loading indicator's spinner `select-loading-indicator`, so it
  is no longer reported as `unknown`. Behind platform_ufo_name_spinner_holds.

## 4.14.0

### Minor Changes

- [`89c0b993e9c67`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/89c0b993e9c67) -
  Flatten StylesConfig, ClassNamesConfig, SelectComponentsConfig, StateManagerProps, and
  AtlaskitSelectProps to concrete types to improve TypeScript typechecking performance.

### Patch Changes

- Updated dependencies

## 4.13.10

### Patch Changes

- [`b1561b42ae287`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b1561b42ae287) -
  Adopt strict Design System CSS imports while preserving compiled output.
- Updated dependencies

## 4.13.9

### Patch Changes

- Updated dependencies

## 4.13.8

### Patch Changes

- [`59fae1693a927`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/59fae1693a927) -
  Behind `platform_dst_select_listbox_name`, the menu listbox gets the same accessible name as its
  combobox (`aria-label`/`label`, `aria-labelledby`/`labelId`), so screen readers announce what the
  options are for.

## 4.13.7

### Patch Changes

- [`22353d11e988e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/22353d11e988e) -
  Make built-in dropdown chevrons decorative behind itsm_fy26_non_text_content_a11y_issues_fix.
- Updated dependencies

## 4.13.6

### Patch Changes

- [`8ad29dca32333`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8ad29dca32333) -
  With `platform-dst-top-layer`, a menu wider than its control (such as the date picker calendar)
  now stays on screen.

## 4.13.5

### Patch Changes

- [`364aba30c5a12`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/364aba30c5a12) -
  With `platform-dst-top-layer` enabled, pressing Escape in a closed Select preserves its value and
  allows an enclosing layer to dismiss, even when `escapeClearsValue` is set.

## 4.13.4

### Patch Changes

- Updated dependencies

## 4.13.3

### Patch Changes

- [`8552b2f1d41c5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8552b2f1d41c5) -
  Remove platform_dst_select_menu_close_on_blur and only request menu closure on blur while the menu
  is open.

## 4.13.2

### Patch Changes

- [`541e40d7dc862`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/541e40d7dc862) -
  Remove platform_fix_autocomplete_aria_for_select and make the corrected aria-autocomplete behavior
  permanent.

## 4.13.1

### Patch Changes

- [`d2d28a9303775`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d2d28a9303775) -
  Behind `platform-dst-top-layer`, the Escape that clears the value (`escapeClearsValue`) no longer
  also closes the layer around the select.
- Updated dependencies

## 4.13.0

### Minor Changes

- [`f1623e52268a3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f1623e52268a3) -
  Add the optional shouldFocusOptionOnOpen prop. Setting it to false keeps the search input active
  while showing options, until the user interacts. Existing option focus remains the default.

### Patch Changes

- Updated dependencies

## 4.12.18

### Patch Changes

- [`f62e4025832ef`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f62e4025832ef) -
  Remove the platform_dst_select_dropdown_voice_control feature gate and make its disabled behavior
  permanent, keeping the decorative dropdown indicator hidden from assistive technology.

## 4.12.17

### Patch Changes

- [`5112a7e8b7851`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5112a7e8b7851) -
  Cleanup `feature_gate` `platform_dst_select_disabled_a11y_fix`. Make disabled Select accessibility
  behavior permanent, including combobox disabled state, tab order, and value description.

## 4.12.16

### Patch Changes

- [`4f0a3357f6299`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4f0a3357f6299) -
  Cleanup `feature_gate` `select_issearchable_aria-readonly_fix`. Non-searchable selects no longer
  set `aria-readonly` on the combobox input.
- Updated dependencies

## 4.12.15

### Patch Changes

- [`9091431abbf3e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9091431abbf3e) -
  On the top layer, the input and its menu are now one field for focus, so Tab can reach content in
  the menu without closing it.
- Updated dependencies

## 4.12.14

### Patch Changes

- Updated dependencies

## 4.12.13

### Patch Changes

- [`1e59671698fcd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1e59671698fcd) -
  Add semantic spacing style overrides for select behind platform-semantic-spacing. Existing numeric
  styles remain when the feature flag is off.

## 4.12.12

### Patch Changes

- Updated dependencies

## 4.12.11

### Patch Changes

- [`29ee4d305fa27`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/29ee4d305fa27) -
  Behind `platform-dst-top-layer`, a closed Select no longer renders a second time after mount.
- [`29ee4d305fa27`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/29ee4d305fa27) -
  Deprecate `shouldPreventEscapePropagation`. It does nothing behind `platform-dst-top-layer`, where
  the open menu is its own layer and Escape closes only the menu.
- [`9c17ba44aa91f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9c17ba44aa91f) -
  Enable Select menu opening and closing animations when platform-dst-top-layer is enabled.

## 4.12.10

### Patch Changes

- [`60b28ae0201d7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/60b28ae0201d7) -
  Behind `platform-dst-top-layer`, focus returns to the opener when the menu closes with focus
  inside it.
- Updated dependencies

## 4.12.9

### Patch Changes

- [`e6810f6d54e5a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e6810f6d54e5a) -
  Restore mousedown opening so controlled Select consumers receive menu-open callbacks before
  updating visibility. Let Select handle Escape without blurring UserPicker inputs on the top-layer
  path.

## 4.12.8

### Patch Changes

- [`d4b310c8f9c92`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d4b310c8f9c92) -
  Behind platform-dst-top-layer, an Escape while a tooltip or other layer inside the menu or
  spotlight is open closes that layer first, and an Escape during IME composition is ignored.
- Updated dependencies

## 4.12.7

### Patch Changes

- [`0cc2e73141eea`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0cc2e73141eea) -
  Behind the `platform-dst-top-layer` feature gate, no longer uses `@atlaskit/layering`. Open
  overlays are found with the `@atlaskit/top-layer/page-surface` entry points instead
  (`platform-dst-top-layer-tooltip` for tooltip). Behaviour with the gate off is unchanged.
- Updated dependencies

## 4.12.6

### Patch Changes

- [`11945c84f474d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/11945c84f474d) -
  Fix duplicated option names in multi-select remove button labels without changing Tag label
  behavior.
- Updated dependencies

## 4.12.5

### Patch Changes

- [`45ba618a887fd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/45ba618a887fd) -
  When `platform-dst-top-layer` is enabled, keep select menus within the viewport by sizing the
  anchored host to the menu and constraining the scrolling list to available space.

  When `platform-dst-top-layer` is enabled, use Select's top-layer menu positioning for TimePicker
  instead of nesting a second popover.

- Updated dependencies

## 4.12.4

### Patch Changes

- [`6fa49845aae2e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6fa49845aae2e) -
  Cleanup `feature_gate` `platform-dst-motion-uplift-list-item`. List item hover, pressed and
  selected motion transitions are now applied unconditionally across breadcrumbs, calendar dates,
  links, menu items, select options and side navigation items.

## 4.12.3

### Patch Changes

- [`94195fa850094`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/94195fa850094) -
  Apply `radius.large` to the Select menu list so scrolling options stay clipped within the menu
  shadow.
- Updated dependencies

## 4.12.2

### Patch Changes

- [`1f977e39e116e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1f977e39e116e) -
  [ux] Add Select control hover, focus, blur, and invalid-state motion behind the
  `platform-dst-motion-uplift-input` feature gate.

## 4.12.1

### Patch Changes

- Updated dependencies

## 4.12.0

### Minor Changes

- [`cebce7abdca6e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cebce7abdca6e) -
  [ux] Removes the `platform-dst-lozenge-tag-badge-visual-uplifts` feature gate and permanently
  enables the refreshed tag-style rendering for multi-value selections. Custom multi-value
  components remain supported, and removing a value preserves select focus.

## 4.11.0

### Minor Changes

- [`13d8f062d3a04`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/13d8f062d3a04) -
  [ux] Removes the `platform-dst-lozenge-tag-badge-visual-uplifts` feature gate and permanently
  enables the refreshed tag-style rendering for multi-value selections. Custom multi-value
  components remain supported, and removing a value preserves select focus.

### Patch Changes

- [`0a7c952be5cf0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0a7c952be5cf0) -
  Fix settled-width truncation measurement for custom multi-value labels and preserve exiting tags
  through picker rerenders behind platform-dst-motion-uplift-labels.
- Updated dependencies

## 4.10.1

### Patch Changes

- [`70faba3ff157d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/70faba3ff157d) -
  Fix issue in which fontsize would be too large on small non-mobile viewports.
- Updated dependencies

## 4.10.0

### Minor Changes

- [`38dbf5a2b937f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/38dbf5a2b937f) -
  Use a manual popover for Select's built-in menu on the platform-dst-top-layer path so input and
  menu interactions do not dismiss it. The menu owns Escape dismissal even when focus is outside
  Select, and leaves already-cancelled Escape events alone. Custom menu portals retain ownership of
  their dismissal. DatePicker defers top-layer Escape dismissal to Select, then restores focus after
  the menu closes so an enclosing popup remains open.

  Add `additionalInsideElementRefs` to Select and `useSimpleLightDismiss` so detached controls can
  participate in a menu's light-dismiss boundary.

### Patch Changes

- Updated dependencies

## 4.9.9

### Patch Changes

- [`78264aeafd321`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/78264aeafd321) -
  Add an onStart lifecycle callback to useMotion so Tag, Select, and User Picker consumers can
  determine settled truncation before tokenized grid-column motion runs behind
  platform-dst-motion-uplift-labels.
- Updated dependencies

## 4.9.8

### Patch Changes

- Updated dependencies

## 4.9.7

### Patch Changes

- Updated dependencies

## 4.9.6

### Patch Changes

- [`a7ec100f7d560`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a7ec100f7d560) -
  The top-layer code path now uses `@atlaskit/top-layer`'s `useAnchoredPopover`, so these popovers
  are capped to the viewport and one too wide for the space beside its trigger moves to a roomier
  side rather than wrapping into it. No public API change. Behind the `platform-dst-top-layer` gate
  (`platform-dst-top-layer-tooltip` for `@atlaskit/tooltip`, `platform-dst-top-layer-spotlight` for
  `@atlaskit/spotlight`); legacy (flag-off) behaviour is unchanged.
- Updated dependencies

## 4.9.5

### Patch Changes

- [`47d46618708c3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/47d46618708c3) -
  Removed the indicator bar from hovered and keyboard-active Select options when
  `platform-dst-tokens-finesse` is enabled.

## 4.9.4

### Patch Changes

- [`13fcd5b800ea9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/13fcd5b800ea9) -
  Cleaned up new shape theme styles, making new border and radius values the default.

## 4.9.3

### Patch Changes

- [`261fd53b131ba`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/261fd53b131ba) -
  Cleaned up new shape theme styles, making new border and radius values the default.

## 4.9.2

### Patch Changes

- [`34127bf96b9db`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/34127bf96b9db) -
  Improved the contrast of placeholder text and input indicator icons, gated behind
  `platform-dst-tokens-finesse`.

## 4.9.1

### Patch Changes

- [`fae4f6a53e4be`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fae4f6a53e4be) -
  Render label enter and exit animations through `cssMap` in Tag, React Select, Select, and User
  Picker. Motion now measures concurrent CSS animation lists correctly so the label scale and fade
  animations complete together.
- Updated dependencies

## 4.9.0

### Minor Changes

- [`ef98af289c49b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ef98af289c49b) -
  Add motion to Tag, AvatarTag, TagDropdownTrigger, Tag Group, Select, React Select, and User Picker
  tag values. Tags use `motion.label.enter` and `motion.label.exit` for entry and exit, while
  interactive tags and dropdown triggers use the button hover and pressed motion tokens; Tag
  Dropdown Trigger also fades between its content and loading spinner. The remove control is removed
  when exit begins so it cannot linger while the tag collapses.

  Motion is gated by `platform-dst-motion-uplift-labels`. Compatibility and adoption paths for the
  visually uplifted Tag, Tag Group, Select, React Select, and User Picker additionally remain behind
  `platform-dst-lozenge-tag-badge-visual-uplifts`.

  `@atlaskit/react-select` also adds an optional `onMotionFinish` callback to the exported
  `MultiValueProps` interface so the Select can restore its placeholder after the final multi-value
  exit completes.

  ```tsx
  import Tag from '@atlaskit/tag/new';

  <Tag text="Status" />;
  ```

### Patch Changes

- Updated dependencies

## 4.8.1

### Patch Changes

- [`a7e63cfd84876`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a7e63cfd84876) -
  [ux] When `platform-dst-top-layer` is enabled, Select menus now use the native Popover API to
  handle Escape and light-dismiss before synchronizing `menuIsOpen` through `onMenuClose`. This
  ensures Escape dismisses a nested Select menu without also dismissing its containing popup.

  Existing public props keep their behavior. The top-layer `Popover` implementation gains an
  internal `source` prop for imperative native popover invokers. The public runtime differences
  behind the feature gate are:
  - Select no longer calls `preventDefault()` or `stopPropagation()` for Escape on the top-layer
    path, whether its menu is open or closed. Successive Escape presses can therefore dismiss the
    Select menu and then its containing native popover.
  - `onMenuClose` is called from the native popover close lifecycle rather than synchronously during
    Select's Escape `keydown` handler.
  - `shouldPreventEscapePropagation` no longer stops Escape propagation while a top-layer menu is
    open; its legacy-path behavior is unchanged.
  - Top-layer Escape invokes `onInputChange` with the `menu-close` action once, after native
    dismissal, instead of the legacy path's two calls.
  - Controlled Selects must continue updating `menuIsOpen` to `false` in response to `onMenuClose`.
  - `PopupSelect` delegates Escape dismissal and focus restoration to its native popover. A consumer
    `onKeyDown` handler can therefore prevent the native dismissal with `preventDefault()`;
    previously, `PopupSelect` closed before forwarding the event.
  - DatePicker's top-layer calendar now uses the Select menu portal's native popover instead of
    creating a nested manual popover.
  - The internal Popover forwarding API accepts a native `source` element so imperative Select
    popovers retain their trigger relationship for light-dismiss behavior.

- Updated dependencies

## 4.8.0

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

## 4.7.3

### Patch Changes

- Updated dependencies

## 4.7.2

### Patch Changes

- [`9356675edac18`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9356675edac18) -
  Replace generated `./src/*` subpath export keys with lint-safe equivalents. The de-barreling
  migration produced export keys containing a `src` segment (e.g. `@atlaskit/select`
  `"./src/select"`), which are forbidden by `no-restricted-imports` (`@atlaskit/*/src/*`) in
  downstream products.

  Renamed keys:
  - `@atlaskit/select`: `./src/select` → `./default`
  - `@atlaskit/icon`: `./src/constants` → `./constants/default`
  - `@atlaskit/react-select`: `./src/async` → `./async/default`, `./src/creatable` →
    `./creatable/default`
  - `@atlaskit/heading`: `./src/heading-context` → `./heading-context/default`
  - `@atlaskit/flag`: removed the redundant `./src/flag-group` key (duplicate of the existing
    `./flag-group` export)

  The underlying source targets are unchanged.

- Updated dependencies

## 4.7.1

### Patch Changes

- Updated dependencies

## 4.7.0

### Minor Changes

- [`900ca737aff91`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/900ca737aff91) -
  Fix Select dropdown chevron drifting to the middle of the control when the
  `platform_dst_select_dropdown_voice_control` gate is on. The voice-control indicator button now
  pins its own size inline so consumer global `button` selectors (e.g. a `button { min-width }`
  rule) can no longer stretch it, keeping the chevron right-aligned.

## 4.6.1

### Patch Changes

- Updated dependencies

## 4.6.0

### Minor Changes

- [`370265cbabcc4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/370265cbabcc4) -
  Expose additional APIs via package subpath exports (debarrelling) instead of the root barrel file

## 4.5.6

### Patch Changes

- Updated dependencies

## 4.5.5

### Patch Changes

- [`44cfa83f61092`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/44cfa83f61092) -
  Correct the list item motion transition timing. A CSS transition is governed by the timing
  declared on the state being transitioned **into**, so the pressed timing
  (`motion.listitem.pressed`, 100ms) belongs on `:active`, not `:hover`. Declaring it on `:hover`
  made `normal → hover` (and `selected → hover`) animate at 100ms instead of the intended 50ms. The
  `:hover` state now uses `motion.listitem.hovered` (50ms) across all list item consumers so both
  hovering and unhovering animate at 50ms, while `:active` keeps `motion.listitem.pressed` (100ms)
  and selected variants rest at `motion.listitem.selected` (100ms). Behaviour remains behind the
  `platform-dst-motion-uplift-list-item` feature gate.
- Updated dependencies

## 4.5.4

### Patch Changes

- [`6490d22c0d837`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6490d22c0d837) -
  Fix list item pressed motion so the hover to pressed transition uses `motion.listitem.pressed`
  (100ms) instead of the hover timing (50ms). The pressed timing is now declared on the `:hover`
  state so the transition into the pressed state animates correctly. Behaviour remains behind the
  `platform-dst-motion-uplift-list-item` feature gate.
- Updated dependencies

## 4.5.3

### Patch Changes

- Updated dependencies

## 4.5.2

### Patch Changes

- Updated dependencies

## 4.5.1

### Patch Changes

- Updated dependencies

## 4.5.0

### Minor Changes

- [`92dd044d3bd44`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/92dd044d3bd44) -
  Add motion to select/dropdown-kind list items (hover, pressed, and selected interaction states)
  behind the `platform-dst-motion-uplift-list-item` feature gate. This covers the shared menu item
  primitive (`@atlaskit/menu`, which also drives Dropdown menu and the date/time picker menus) and
  the `@atlaskit/select` / `@atlaskit/react-select` options (including checkbox and radio options).
  Rendering is unchanged when the gate is off. Motion honours `prefers-reduced-motion` and focus
  rings remain immediate.

### Patch Changes

- Updated dependencies

## 4.4.0

### Minor Changes

- [`e8071bab93879`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e8071bab93879) -
  Refactor packages with custom root `src/index` barrel logic to use dedicated entry modules (for
  example `main`, `types`, `constants`, `screen`, and package-specific entrypoints) while keeping
  public exports stable. This aligns the packages with barrel-file ratcheting by reducing custom
  logic in root barrels and removing now-safe packages from the prohibited barrel-file list.

### Patch Changes

- Updated dependencies

## 4.3.0

### Minor Changes

- [`5fb4f1f2962b1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5fb4f1f2962b1) -
  Fix React 19 type incompatibilities and add React 19 as a supported peer dependency.

## 4.2.1

### Patch Changes

- [`e4d8c83fbe0b3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e4d8c83fbe0b3) -
  Fix the accessibility of disabled Select components so screen readers correctly announce the
  disabled state and selected value. This fix is currently behind a feature flag.

## 4.2.0

### Minor Changes

- [`20d2823db303b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/20d2823db303b) -
  [ux] Wraps the dropdown indicator chevron in a transparent `<button>` with `tabIndex={-1}` and
  `aria-label="toggle select menu"` so voice control users can target it to open or close the menu
  (e.g. "click toggle select menu"). Keyboard tab order is unchanged because the button is not
  focusable. Visual appearance is unchanged because the button uses an `appearance: none` reset and
  inherits color/padding from the existing dropdown indicator. The icon's `label` is cleared in this
  mode to avoid duplicate accessibility-tree announcements. Behaviour is gated on
  `platform_dst_select_dropdown_voice_control`; when the gate is off, the legacy
  `aria-hidden="true"` wrapper continues to render.

## 4.1.1

### Patch Changes

- Updated dependencies

## 4.1.0

### Minor Changes

- [`642a4ddbce9f4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/642a4ddbce9f4) -
  [ux] The Select menu is being migrated to the browser top layer. The new behaviour is gated behind
  the `platform-dst-top-layer` feature flag and ships dark; there are no public API changes for
  `@atlaskit/react-select` or `@atlaskit/select`.

  Internal-only improvements to support consumer migrations:
  - Polyfilled the `:popover-open` CSS pseudo-class in the jsdom test polyfill so consumers can
    assert on popover open state in unit tests without a browser.
  - Removed a defensive `try/catch` around `element.matches()` in `Popover` that was only needed to
    work around the missing pseudo-class.
  - Clarified, via an inline comment in `use-initial-focus`, why the combobox carve-out is kept
    role-specific (menu / listbox) rather than hoisted above all role checks.
  - Fixed a unit test for `PopupSelect` top-layer trigger click that incorrectly called `failGate`
    in `afterEach`, which conflicted with the auto-reset behaviour of
    `@atlassian/feature-flags-test-utils/mock-gates` and caused the suite to fail.

  No public API or runtime behaviour changes for existing consumers.

### Patch Changes

- Updated dependencies

## 4.0.2

### Patch Changes

- [`61f82ad80594c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/61f82ad80594c) -
  Removed OKLCH / `color-mix()` runtime colour transformations from the tag-like multi-value
  rendering (behind the `platform-dst-lozenge-tag-badge-visual-uplifts` feature gate). The
  decorative border colour now comes directly from the `color.border.accent.*.subtle` tokens
  (introduced in `@atlaskit/tokens@13.2.0`) instead of being derived at runtime, matching the new
  Tag component's border logic.

## 4.0.1

### Patch Changes

- [`0f8f79a02f3d5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0f8f79a02f3d5) -
  Fix `MultiValueContainer` component override being silently ignored when the
  `platform-dst-lozenge-tag-badge-visual-uplifts` feature gate is enabled.

  When the gate is on, `MultiValue` previously bypassed the `Container` (i.e. `MultiValueContainer`)
  component entirely and rendered a `<Tag>` or tag-like `<div>` directly, causing consumers who use
  `MultiValueContainer: () => null` to suppress selected tag display to see broken dropdown
  positioning.

  The fix detects when `Container` has been overridden and falls back to the default
  `Container`-based render path, restoring the expected suppression behaviour.

## 4.0.0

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

## 3.16.2

### Patch Changes

- [`6622a9a9710ad`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6622a9a9710ad) -
  [ux] Fix for select not detecting a case of custom styling and overwriting styles behind a ff.

## 3.16.1

### Patch Changes

- Updated dependencies

## 3.16.0

### Minor Changes

- [`aef119573f01b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/aef119573f01b) -
  Autofix: add explicit package exports (barrel removal)

### Patch Changes

- Updated dependencies

## 3.15.5

### Patch Changes

- [`7c17bccdb5fb8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7c17bccdb5fb8) -
  [ux] Fixes bug where tags were overlapping in multi-select in smaller screen sizes.
- Updated dependencies

## 3.15.4

### Patch Changes

- [`c23fa87416661`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c23fa87416661) -
  [ux] Fixes bug where tags were overlapping in multi-select in smaller screen sizes.
- Updated dependencies

## 3.15.3

### Patch Changes

- [`ea970883e4943`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ea970883e4943) -
  [ux] Fixes bug where tags were overlapping in multi-select in smaller screen sizes.
- Updated dependencies

## 3.15.2

### Patch Changes

- Updated dependencies

## 3.15.1

### Patch Changes

- Updated dependencies

## 3.15.0

### Minor Changes

- [`31cb79d51457a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/31cb79d51457a) -
  Remove prop shouldKeepInputOnSelect to clean up stale flag

## 3.14.5

### Patch Changes

- [`e2085d35701ca`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e2085d35701ca) -
  Internal changes to remove unnecessary token fallbacks and imports from `@atlaskit/theme`
- Updated dependencies

## 3.14.4

### Patch Changes

- [`1b79e1553a7ce`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1b79e1553a7ce) -
  [ux] Bug fix for elemBefore in select options. ElemBefore should also show in the dropdown in
  cases where the formatOptionLabel or custom Option is not provided.

## 3.14.3

### Patch Changes

- Updated dependencies

## 3.14.2

### Patch Changes

- [`fd726869d6207`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fd726869d6207) -
  Fix incorrect aria-readonly attribute when isSearchable={false}. Behind feature gate
  'select_issearchable_aria-readonly_fix'.

## 3.14.1

### Patch Changes

- Updated dependencies

## 3.14.0

### Minor Changes

- [`749ca42d5f314`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/749ca42d5f314) -
  [ux] Updating multiselect to use ADS tags.

## 3.13.8

### Patch Changes

- Updated dependencies

## 3.13.7

### Patch Changes

- [`3752ebde7865b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3752ebde7865b) -
  Removes redundant internal barrel file in favour of directly importing modules

## 3.13.6

### Patch Changes

- Updated dependencies

## 3.13.5

### Patch Changes

- [`7a8cc71136f51`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7a8cc71136f51) -
  Set role as listitem when UNSAFE_is_experimental_generic is true to align with role list

## 3.13.4

### Patch Changes

- Updated dependencies

## 3.13.3

### Patch Changes

- Updated dependencies

## 3.13.2

### Patch Changes

- [`4f5ed62b70ffb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4f5ed62b70ffb) -
  Exported type `SelectComponents`

## 3.13.1

### Patch Changes

- Updated dependencies

## 3.13.0

### Minor Changes

- [`87b12e64ff750`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/87b12e64ff750) -
  Removed usages of LEGACY icon props

## 3.12.2

### Patch Changes

- Updated dependencies

## 3.12.1

### Patch Changes

- [`d14ea5f60b689`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d14ea5f60b689) -
  chore: migrate platform UI & component libraries icon imports from migration paths to core

## 3.12.0

### Minor Changes

- [`fea5206ef4f36`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fea5206ef4f36) -
  Updated border radius values behind a feature gate `platform-dst-shape-theme-default`.

### Patch Changes

- Updated dependencies

## 3.11.0

### Minor Changes

- [`762b79e21f96a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/762b79e21f96a) -
  Migrated and cleaned up legacy iconography usage.

### Patch Changes

- Updated dependencies

## 3.10.0

### Minor Changes

- [`b867e641d818d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b867e641d818d) -
  Updated border radius values behind a feature gate `platform-dst-shape-theme-default`.

## 3.9.2

### Patch Changes

- [`a60a82196851a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a60a82196851a) -
  Internal refactors to remove unused variables. No functional or public changes.
- Updated dependencies

## 3.9.1

### Patch Changes

- [`062b55b337dd8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/062b55b337dd8) -
  aria-autocomplete is omitted when isSearchable is false.

## 3.9.0

### Minor Changes

- [`2568622464f45`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2568622464f45) -
  release previously feature-gated change to textfield, textarea, and select to increase font size
  to 16px on mobile

## 3.8.9

### Patch Changes

- [`7264c5e8ee76b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7264c5e8ee76b) -
  export additional type

## 3.8.8

### Patch Changes

- Updated dependencies

## 3.8.7

### Patch Changes

- Updated dependencies

## 3.8.6

### Patch Changes

- [`e02c11e7be73c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e02c11e7be73c) -
  types made more explicit

## 3.8.5

### Patch Changes

- [`2c386d1fc1477`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2c386d1fc1477) -
  ts-ignore added as a workaround for help-center local consumption

## 3.8.4

### Patch Changes

- Updated dependencies

## 3.8.3

### Patch Changes

- Updated dependencies

## 3.8.2

### Patch Changes

- Updated dependencies

## 3.8.1

### Patch Changes

- [`7368596d0c740`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7368596d0c740) -
  Typescript updates

## 3.8.0

### Minor Changes

- [`a3ea761f650bb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a3ea761f650bb) -
  [ux] Updates react-select styles to reflect our new visual design language. These changes were
  previously behind a feature flag and are now fully rolled out.

## 3.7.1

### Patch Changes

- [`437668dfbdec9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/437668dfbdec9) -
  Add explicit types to a number of DST components
- Updated dependencies

## 3.7.0

### Minor Changes

- [`b19759f83390f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b19759f83390f) -
  [ux] Updates react-select styles to reflect our new visual design language. These changes were

### Patch Changes

- Updated dependencies

## 3.6.1

### Patch Changes

- [`248faa32d4835`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/248faa32d4835) -
  Internal changes to how borders are applied.
- Updated dependencies

## 3.6.0

### Minor Changes

- [`153fad932190f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/153fad932190f) -
  [ux] Added a new prop shouldKeepInputOnSelect to the select component to prevent clearing the
  input when isMulti is true

## 3.5.4

### Patch Changes

- [`f0662cd7a143e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f0662cd7a143e) -
  Internal changes to how borders are applied.
- Updated dependencies

## 3.5.3

### Patch Changes

- [`255837cfba315`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/255837cfba315) -
  Internal changes to how border radius is applied.
- Updated dependencies

## 3.5.2

### Patch Changes

- [`23bcc5bbc9cee`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/23bcc5bbc9cee) -
  Internal changes to how border radius is applied.
- Updated dependencies

## 3.5.1

### Patch Changes

- [`d281a835c4897`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d281a835c4897) -
  [ux]
  - `TeamCreateDialog`
    - Fixed incorrect ariaDescribedBy identifier so that VoiceOver can read out the error message.
    - Programmatically focus the input on submit when there is an error.

- Updated dependencies

## 3.5.0

### Minor Changes

- [`782e1924230d5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/782e1924230d5) -
  Introduced new optional "shouldPreventEscapePropagation" prop to prevent Escape keydown event
  propagation

## 3.4.5

### Patch Changes

- Updated dependencies

## 3.4.4

### Patch Changes

- [`4129d4df5bb4d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4129d4df5bb4d) -
  Revert the changes done to add prop hasOtherFocusableElements flag

## 3.4.3

### Patch Changes

- [#200709](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/200709)
  [`4e4c55892eecf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4e4c55892eecf) -
  [ux] Prevent input from being cleared from selecting an option with multi-select enabled and fix
  cursor in search field
- Updated dependencies

## 3.4.2

### Patch Changes

- [#199732](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/199732)
  [`6a3dc4b33b338`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6a3dc4b33b338) -
  Clean up label property in css

## 3.4.1

### Patch Changes

- Updated dependencies

## 3.4.0

### Minor Changes

- [#192272](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/192272)
  [`94b0093816679`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/94b0093816679) -
  conditionally handle the blur & menu close for the select based on the focusable elements other
  than options

### Patch Changes

- Updated dependencies

## 3.3.1

### Patch Changes

- Updated dependencies

## 3.3.0

### Minor Changes

- [#190303](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/190303)
  [`ad9134117de54`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ad9134117de54) -
  Deprecation of the `styles` prop. For styling purposes, use the `components` API with the `xcss`
  prop.

### Patch Changes

- [#190337](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/190337)
  [`d94e09ebf7502`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d94e09ebf7502) -
  Clean up unused compiled-react-select feature flag

## 3.2.1

### Patch Changes

- Updated dependencies

## 3.2.0

### Minor Changes

- [#175869](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/175869)
  [`e7f822af7edc1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e7f822af7edc1) -
  Updated usages of deprecated icons with replacement icons

### Patch Changes

- Updated dependencies

## 3.1.0

### Minor Changes

- [#180250](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/180250)
  [`105957fce131e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/105957fce131e) -
  Deprecation of the `className` prop. If `className` is used for testing purposes, you should use
  `testId` as an appropriate locator. If using `className` for styling purposes, use the
  `components` API with the `xcss` prop.

## 3.0.2

### Patch Changes

- [#178284](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/178284)
  [`1c7de1d8fc547`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1c7de1d8fc547) -
  Remove emotion dependency

## 3.0.1

### Patch Changes

- [#178086](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/178086)
  [`40baa376a7a68`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/40baa376a7a68) -
  Clean up emotion components

## 3.0.0

### Major Changes

- [#155023](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/155023)
  [`7a305b4f49968`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7a305b4f49968) -
  [ux] Migrated underlying `react-select` implementation from `@emotion/react` to `@compiled/react`
  to improve performance, align with the rest of the Atlaskit tech stack, and support React 18
  Streaming SSR. Style customization should now be applied via the `components` prop with the new
  `xcss` prop, which allows for safe and bounded style overrides. The `styles` prop is still
  supported for most inline styles, but pseudo-classes and advanced selectors are no longer
  supported and will be ignored.

  If you use the `styles` prop with selectors like `:hover`, `:focus`, `:active`, `:disabled`,
  `:before`, `:after`, attribute selectors, combinators, at-rules, or similar, you must migrate to
  the new `components` API and use the `xcss` prop. See the
  [examples](https://atlassian.design/components/eslint-plugin-design-system/enforce-inline-styles-in-select/usage)
  for details.

  This is a breaking change for any consumers relying on advanced selectors in the `styles` prop.

### Patch Changes

- Updated dependencies

## 2.7.6

### Patch Changes

- [#175058](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/175058)
  [`cfb3a1596d972`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cfb3a1596d972) -
  Add same class names in emotion compoent as compiled select for GA
- Updated dependencies

## 2.7.5

### Patch Changes

- [#173706](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/173706)
  [`a37d69dbb048b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a37d69dbb048b) -
  Remove onMenuClose call when input is blur

## 2.7.4

### Patch Changes

- Updated dependencies

## 2.7.3

### Patch Changes

- [#169844](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/169844)
  [`5d93bf6663968`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5d93bf6663968) -
  Set compiled menuPortal to 1 as the same as emotion menuPortal

## 2.7.2

### Patch Changes

- [#168875](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/168875)
  [`b118c9669e117`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b118c9669e117) -
  Clean up design-system-select-fix-placement
- Updated dependencies

## 2.7.1

### Patch Changes

- Updated dependencies

## 2.7.0

### Minor Changes

- [#155546](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/155546)
  [`4133da7ce5d92`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4133da7ce5d92) -
  This cleans up the feature flag references for assistive technology improvements, making them
  fully available to all people.

## 2.6.6

### Patch Changes

- [#167524](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/167524)
  [`c1abb6d08436a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c1abb6d08436a) -
  Prepare changes for compiled react-select

## 2.6.5

### Patch Changes

- [#166244](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/166244)
  [`be0b732d3b803`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/be0b732d3b803) -
  Prepare changes for compiled react-select

## 2.6.4

### Patch Changes

- Updated dependencies

## 2.6.3

### Patch Changes

- [#161473](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/161473)
  [`fe691319dea70`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fe691319dea70) -
  Update value container class name to -value-container

## 2.6.2

### Patch Changes

- [#161448](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/161448)
  [`7926a078306bf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7926a078306bf) -
  Update accessibility for description

## 2.6.1

### Patch Changes

- [#159414](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/159414)
  [`51ab2e7b0a12d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/51ab2e7b0a12d) -
  Added aria label for options dialog

## 2.6.0

### Minor Changes

- [#158127](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/158127)
  [`b7989ac128aef`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b7989ac128aef) -
  Added "shouldOmitDefaultDescription" prop for `Select` to omit default description being set for
  "aria-describedby" attribute

## 2.5.0

### Minor Changes

- [#155681](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/155681)
  [`679a437d9a866`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/679a437d9a866) -
  The feature flag for registering `Select` and `PopupSelect` with the experimental open layer
  observer has now been cleaned up.

### Patch Changes

- Updated dependencies

## 2.4.10

### Patch Changes

- [#157159](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/157159)
  [`8da004db78761`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8da004db78761) -
  Migrate menuPortal inline styles to compiled styles

## 2.4.9

### Patch Changes

- [#156309](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/156309)
  [`684b2b1960644`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/684b2b1960644) -
  Remove all possible CSS selector patterns that would be invalid in inline styles

## 2.4.8

### Patch Changes

- Updated dependencies

## 2.4.7

### Patch Changes

- [#150364](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/150364)
  [`8b38cbb81c263`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8b38cbb81c263) -
  Add emotion class on compiled components to continue support of class queries temporarily, please
  avoid using any class to style or query'

## 2.4.6

### Patch Changes

- [#149640](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/149640)
  [`0f41428da5608`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0f41428da5608) -
  Remove label in compiled styles

## 2.4.5

### Patch Changes

- [#146587](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/146587)
  [`f296c108b483f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f296c108b483f) -
  Filter out unsupported styles from styles props under feature flag

## 2.4.4

### Patch Changes

- [#142181](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/142181)
  [`d6934885b334e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d6934885b334e) -
  Fixed some new icons that were enabled with the incorrect feature flag.

## 2.4.3

### Patch Changes

- [#143201](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/143201)
  [`8995008d9cff5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8995008d9cff5) -
  Improve assistive technology support for Async loading.

## 2.4.2

### Patch Changes

- [#140048](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/140048)
  [`f05dae04933f3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f05dae04933f3) -
  Improve assistive technology support for removing selected values with Multiselect.

## 2.4.1

### Patch Changes

- [#141760](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/141760)
  [`2df2e25329cb8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2df2e25329cb8) -
  [ux] Resolved issue where group `Heading` component would render even when no labels were provided

## 2.4.0

### Minor Changes

- [#141922](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/141922)
  [`a48b38cffa7e6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a48b38cffa7e6) -
  Create a compiled select and use feature flag to toggle it

### Patch Changes

- [#141922](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/141922)
  [`a48b38cffa7e6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a48b38cffa7e6) -
  Migrate emotion components to compiled components under compiled folder

## 2.3.0

### Minor Changes

- [#140608](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/140608)
  [`572d25e55053e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/572d25e55053e) -
  Create a compiled select and use feature flag to toggle it

### Patch Changes

- [#140608](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/140608)
  [`fe641f68c1d27`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fe641f68c1d27) -
  Migrate emotion components to compiled components under compiled folder
- Updated dependencies

## 2.2.1

### Patch Changes

- [#140556](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/140556)
  [`5f8b3f708ef6f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5f8b3f708ef6f) -
  Create emotion version of components under emotion folder

## 2.2.0

### Minor Changes

- [#137501](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/137501)
  [`fb85ce5c05391`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fb85ce5c05391) -
  Testing unsafe experimental options, to be removed at a later time.

## 2.1.0

### Minor Changes

- [#135853](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/135853)
  [`37d9e41733fc5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/37d9e41733fc5) -
  Select components now sync with the experimental open layer observer, using the
  useNotifyOpenLayerObserver hook.

  This is used to close any open select menus when page layout slots are resized.

  These changes are behind feature flags.

## 2.0.7

### Patch Changes

- [#131835](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/131835)
  [`11b3a9f6a407e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/11b3a9f6a407e) -
  [Popup Select] Improve assistive technology support by reducing reliance on live regions.

## 2.0.6

### Patch Changes

- [#123298](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/123298)
  [`8a9b860d5da36`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8a9b860d5da36) -
  [ux] Improved accessibility for selected values

## 2.0.5

### Patch Changes

- Updated dependencies

## 2.0.4

### Patch Changes

- [#122557](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/122557)
  [`d8b5709e3f003`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d8b5709e3f003) -
  Fix aria-label on multi select remove button to support non-string content

## 2.0.3

### Patch Changes

- [#120299](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/120299)
  [`8e94f6d9a4d9f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8e94f6d9a4d9f) -
  Remove unused internal exports and functions and update dependencies.

## 2.0.2

### Patch Changes

- [#119038](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/119038)
  [`5c68906e5ab22`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5c68906e5ab22) -
  [ux] Update accessible description for when multiple selections are available

## 2.0.1

### Patch Changes

- [#119843](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/119843)
  [`7bd0d851d1c39`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7bd0d851d1c39) -
  [ux] Clean up ARIA props that are no longer needed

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

## 1.7.5

### Patch Changes

- [#114403](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/114403)
  [`73c26a58b3d36`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/73c26a58b3d36) -
  Update rendering of multiselect description to support SSR

## 1.7.4

### Patch Changes

- [#114436](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/114436)
  [`bbcb49e3d0f31`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/bbcb49e3d0f31) -
  Clean up extra testId

## 1.7.3

### Patch Changes

- [#106179](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/106179)
  [`84a6c5a582438`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/84a6c5a582438) -
  Add support for testId to Select

## 1.7.2

### Patch Changes

- Updated dependencies

## 1.7.1

### Patch Changes

- [#108838](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/108838)
  [`6afd2ca314368`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6afd2ca314368) -
  Replace the helper to verify devices with ds-lib util

## 1.7.0

### Minor Changes

- [#109060](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/109060)
  [`4660ec858a305`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4660ec858a305) -
  Update `React` from v16 to v18

### Patch Changes

- Updated dependencies

## 1.6.4

### Patch Changes

- Updated dependencies

## 1.6.3

### Patch Changes

- [#103999](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/103999)
  [`9f62ecec4d422`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9f62ecec4d422) -
  Update dependencies.

## 1.6.2

### Patch Changes

- [#102821](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/102821)
  [`911b2ffd1013f`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/911b2ffd1013f) -
  Remove stopPropagation call in Escape key press events

## 1.6.1

### Patch Changes

- Updated dependencies

## 1.6.0

### Minor Changes

- [#177875](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/177875)
  [`d0c3d27216b7c`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/d0c3d27216b7c) -
  Remove theme prop and merge customized components for performance

## 1.5.2

### Patch Changes

- [#167291](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/167291)
  [`4645a4d115b15`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4645a4d115b15) -
  Fix the calculation of scroll space below to place menu bottom as much as possible

## 1.5.1

### Patch Changes

- [#174296](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/174296)
  [`b9f79083be192`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/b9f79083be192) -
  Adding extra semantics to listbox

## 1.5.0

### Minor Changes

- [#173737](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/173737)
  [`667640085e5c7`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/667640085e5c7) -
  Update the font size for the textarea and select components at the `xs` breakpoint. The font size
  will be increased to 16px to prevent IOS Safari from zooming in on the text field when it is
  focused. Styles for larger breakpoints will remain unchanged.

  Apply a fix to the textfield component to ensure monospace is correctly applied to the input at
  the `media.above.xs` breakpoint.

  These changes are currently behind a feature gate and will be evaluated for effectiveness. If
  successful, they will be included in a future release.

## 1.4.2

### Patch Changes

- [#172260](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/172260)
  [`9934fe89f1e6a`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/9934fe89f1e6a) -
  Improving assisstive technology support by adding better semantics and reducing live region usage

## 1.4.1

### Patch Changes

- [#167336](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/167336)
  [`ddb0846c39a88`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/ddb0846c39a88) -
  Integrate styles of select and react-select in a single place

## 1.4.0

### Minor Changes

- [#166811](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/166811)
  [`6bfa3f552b209`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/6bfa3f552b209) -
  Remove unstyled prop

## 1.3.3

### Patch Changes

- [#165531](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/165531)
  [`57f451bda8919`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/57f451bda8919) -
  Adds side-effect config to support Compiled css extraction in third-party apps

## 1.3.2

### Patch Changes

- [#163217](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/163217)
  [`560d23ab4dfbe`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/560d23ab4dfbe) -
  Add null check on safari for SSR

## 1.3.1

### Patch Changes

- [#162105](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/162105)
  [`4edf9a851c491`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/4edf9a851c491) -
  Improve the aria live for searching and reduce the live message when menu is open

## 1.3.0

### Minor Changes

- [#160447](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/160447)
  [`515ed7a31a9fb`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/515ed7a31a9fb) -
  Make async select by default in select

## 1.2.0

### Minor Changes

- [#157818](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/157818)
  [`87c14ad1a3efa`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/87c14ad1a3efa) -
  Use semantic tags and arias for combobox and listbox and reduce aria-live

## 1.1.0

### Minor Changes

- [#156026](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/156026)
  [`709b9c76673df`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/709b9c76673df) -
  add clearControlLabel prop to pass aria-label to clear icon button

## 1.0.6

### Patch Changes

- [#154659](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/154659)
  [`110ee6d55bdb1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/110ee6d55bdb1) -
  Remove ts-ignore comments

## 1.0.5

### Patch Changes

- [#150547](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/150547)
  [`e26194391b9dd`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/e26194391b9dd) -
  Add react18 support

## 1.0.4

### Patch Changes

- [#150410](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/150410)
  [`010ae8c2986e6`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/010ae8c2986e6) -
  If select is within react-beatiful-dnd, don't prevent onMouseDown event to fix select is not
  clickable in dnd

## 1.0.3

### Patch Changes

- [#143559](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/143559)
  [`56dfbfe361f96`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/56dfbfe361f96) -
  Upgrade react-select from 5.4 to 5.8 and replace it with internal atlaskit/react-select

## 1.0.2

### Patch Changes

- Updated dependencies

## 1.0.1

### Patch Changes

- [#140869](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/140869)
  [`f08b672eb884b`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/f08b672eb884b) -
  Add back removed props as deprecated for easier migration

## 1.0.0

### Major Changes

- [#139777](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/139777)
  [`79c93576c6fff`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/79c93576c6fff) -
  Delete/deprecate props that are unused, used incorrectly, or bad for accessibility.

## 0.0.2

### Patch Changes

- [#135374](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/135374)
  [`c7db6f8caf0cd`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c7db6f8caf0cd) -
  Export async creatable API

## 0.0.1

### Patch Changes

- [#132974](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/pull-requests/132974)
  [`c515f82f96ef1`](https://stash.atlassian.com/projects/CONFCLOUD/repos/confluence-frontend/commits/c515f82f96ef1) -
  Initial fork of react-select
