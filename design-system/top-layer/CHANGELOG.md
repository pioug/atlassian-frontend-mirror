# @atlaskit/top-layer

## 9.1.3

### Patch Changes

- [`95d21d326fb20`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/95d21d326fb20) -
  Deduplicate getComputedStyle ancestor walks in the toBeVisible testing matcher.
- [`17d924d052fce`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/17d924d052fce) -
  Add O(1) fast-path in testing polyfill when no top-layer elements are open

## 9.1.2

### Patch Changes

- [`737c957497b7e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/737c957497b7e) -
  The `testing/polyfill` `getComputedStyle()` patch no longer writes `pointer-events` with
  `setProperty()`, which throws on the read-only computed declaration that jsdom 28.1+ returns. It
  defines the overridden `pointer-events` on that declaration instead.

## 9.1.1

### Patch Changes

- [`93315b4021ee9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/93315b4021ee9) -
  In a dialog, Tab reaches a scroll container with no controls in it, as the browser does.

## 9.1.0

### Minor Changes

- [`362fc7307fc2d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/362fc7307fc2d) -
  Added `@atlaskit/top-layer/host-aui-layers-over-modal-dialog`, which keeps an AUI layer usable
  when it opens over a top-layer modal.

### Patch Changes

- [`cbc21d2e753fc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cbc21d2e753fc) -
  A popover on a trigger inside an `<svg>` now stays on its trigger while it closes.

## 9.0.1

### Patch Changes

- [`809d39b0a37bb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/809d39b0a37bb) -
  `Popover` now returns focus when it unmounts while it is open, and when it is nested in another
  popover.
- Updated dependencies

## 9.0.0

### Major Changes

- [`b236367732213`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b236367732213) -
  `Dialog` and `Popover` now keep their `children` as they were while they close. To show other
  content for the close, render the change first, and set `isOpen={false}` in a later render.

## 8.4.2

### Patch Changes

- [`561c5108d4c33`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/561c5108d4c33) -
  Anchored popovers now open next to a trigger that is inside an SVG, such as in a `foreignObject`.

## 8.4.1

### Patch Changes

- [`e9d62b99e736e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e9d62b99e736e) -
  Keep shifted anchored popovers inside the viewport when using native CSS anchor positioning.

## 8.4.0

### Minor Changes

- [`00a9cf66f019a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/00a9cf66f019a) -
  Renames `useCloseOnUnclaimedEscape` to `useUnclaimedEscape` (`onClose` is now `onEscape`, and
  `shouldClose` is now `shouldHandle`). The old name is deprecated.

### Patch Changes

- Updated dependencies

## 8.3.3

### Patch Changes

- [`4ce1f20b1d563`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4ce1f20b1d563) -
  `shouldPreserveInlineSize` now also leaves the element's own `max-width` in place.

## 8.3.2

### Patch Changes

- [`76b39d0b65fc9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/76b39d0b65fc9) -
  The Tab focus wrap of a `Dialog` (and a `role="dialog"` `Popover`) now skips a Tab that an earlier
  listener cancelled, as the browser does (not behind a feature gate).

## 8.3.1

### Patch Changes

- [`16b69aa0a3136`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/16b69aa0a3136) -
  `DialogScrollLock` is now safe when more than one lock is active: the page stays locked until the
  last lock is released, in any order.

## 8.3.0

### Minor Changes

- [`0fcd76de6e0e6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0fcd76de6e0e6) -
  New optional hook `useDisableDraggingToCrossOriginIFrames`
  (`@atlaskit/top-layer/use-disable-dragging-to-cross-origin-iframes`): the `ModalDialog` workaround
  for drag and drop over an iframe of another origin in Chrome.

## 8.2.5

### Patch Changes

- [`3fba82631ce0b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3fba82631ce0b) -
  `Dialog` now returns focus just after the React commit that closes it, so React sees the focus
  event (not behind a feature gate).

## 8.2.4

### Patch Changes

- [`5594c87820c41`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5594c87820c41) -
  In Chrome, a `Dialog` with a scroll container before its first control now focuses that control
  when it opens, as in Firefox and Safari. Not behind a feature gate.

## 8.2.3

### Patch Changes

- [`cb2ef9a069d1c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cb2ef9a069d1c) -
  Border radius has been updated to `radius.xlarge` behind the `platform-dst-new-menu` feature gate.

## 8.2.2

### Patch Changes

- [`acb4b205aeb5d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/acb4b205aeb5d) -
  JSDoc only: say that the `auto` legacy placements open below the trigger, with no behaviour
  change.

## 8.2.1

### Patch Changes

- [`635cb5c51ff00`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/635cb5c51ff00) -
  Closing a `Dialog` also closes the open dialogs inside it, so no hidden modal keeps the page inert
  (in `ModalDialog` behind `platform-dst-top-layer`).
- [`e0bf86dfda27b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e0bf86dfda27b) -
  Ungated: `useCloseOnUnclaimedEscape` no longer binds a `document` listener while `isEnabled` is
  `false`.
- [`5e85f934c6515`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/5e85f934c6515) -
  Anchored popovers now keep a 5px gap to the viewport edge. This change is not behind a feature
  flag.

## 8.2.0

### Minor Changes

- [`2f176ea8ff558`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2f176ea8ff558) -
  Add `overlap-start`, `overlap-center`, and `overlap-end` as placement edges. They align a popover
  over its anchor and shift it into view without flipping. For these edges, the gap defaults to zero
  and positive gaps move the popover toward the logical end of the placement axis. Browsers without
  native anchor positioning and sizing use an adjacent edge.

### Patch Changes

- [`d2f0edbbf35c2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d2f0edbbf35c2) -
  `Dialog` resets the browser outline on its `<dialog>`, so its consumer draws the focus ring.

## 8.1.3

### Patch Changes

- [`ff204d5191915`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ff204d5191915) -
  A `manual` `Popover` returns focus and hides the popovers inside it as it hides, as an `auto` one
  does; `useManualLightDismiss` asks about an outside press after its `click`; `useArrowNavigation`
  acts on one menu level per key.

## 8.1.2

### Patch Changes

- [`76c81dc43fef7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/76c81dc43fef7) -
  A `manual` `Popover` returns focus and hides the popovers inside it as it hides, as an `auto` one
  does; `useManualLightDismiss` asks about an outside press after its `click`; `useArrowNavigation`
  acts on one menu level per key.

## 8.1.1

### Patch Changes

- [`6beaa0621181d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6beaa0621181d) -
  Replace ds-lib keyboard constant imports with their native KeyboardEvent values. Keyboard handling
  is unchanged.
- Updated dependencies

## 8.1.0

### Minor Changes

- [`6594fc2cf92b4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6594fc2cf92b4) -
  `Popover` and `Dialog` now show before their content's effects run, so content `autoFocus` and
  `focus()` calls work, and `applyInitialFocus` keeps focus that is already inside, also over an
  `initialFocusRef` target.

### Patch Changes

- Updated dependencies

## 8.0.1

### Patch Changes

- [`9091431abbf3e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9091431abbf3e) -
  On the top layer, Tab in a dialog now moves through open nested menus and popups, unless they are
  dialogs themselves.

## 8.0.0

### Major Changes

- [`6281b902bcd93`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6281b902bcd93) -
  Removes the unused `placement.minSize` option. To upgrade, remove `minSize` from your `placement`
  objects.

### Minor Changes

- [`f75b2f92210a0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f75b2f92210a0) -
  New entry point `@atlaskit/top-layer/dialog-aware-portal`: `DialogAwarePortal` portals its
  children into the `Dialog` that is topmost when it mounts, so that the dialog does not make them
  inert. With no `Dialog` open, it renders them in place. A `Dialog` makes everything outside it
  inert, popovers too, so use it for a layer that must stay usable over a `Dialog`. It does not move
  into a `Dialog` that opens later, or in the same commit. When its `Dialog` closes, it picks again.

## 7.2.2

### Patch Changes

- [`1dfc8d07647c2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1dfc8d07647c2) -
  Fitting popovers now keep their content size in Chrome instead of a 150px minimum, and flip to a
  side that holds them. Safari and Firefox are unchanged.

## 7.2.1

### Patch Changes

- [`22e433775315e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/22e433775315e) -
  `Dialog` and `Popover`: a layer that opens in the same commit as the layer around it (for example
  after a Suspense reveal) now shows on top of it and takes focus, instead of being covered or
  closed by it. A `Popover` that React shows again while it stays open also takes initial focus
  again, as a `Dialog` already does.

## 7.2.0

### Minor Changes

- [`0fab8f25318c2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0fab8f25318c2) -
  Add the `install-aui-top-layer-interop` entrypoint for product bootstrap to initialize AUI Escape
  compatibility. When AUI has no open layers, its handler no longer prevents native Escape
  dismissal. Jira and Confluence enable the utility behind
  `platform-dst-top-layer-legacy-interop-1`; layer components do not initialize it.

## 7.1.6

### Patch Changes

- [`7a0dc47e62ccc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7a0dc47e62ccc) -
  `useArrowNavigation` ignores keys pressed in a nested layer, such as a dialog opened from a menu.
- Updated dependencies

## 7.1.5

### Patch Changes

- [`707b02e5709b3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/707b02e5709b3) -
  `Popover` reports an Escape close as `escape` wherever focus is. An Escape that did not close the
  popover, for example one that its content prevented, no longer makes its next close report
  `escape`.

## 7.1.4

### Patch Changes

- [`60b28ae0201d7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/60b28ae0201d7) -
  `Popover` no longer returns focus to an element inside itself, and `useManualLightDismiss` blurs
  focus that an outside press left inside the popover, as native light dismiss does.

## 7.1.3

### Patch Changes

- [`02a0137756e67`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/02a0137756e67) -
  Support :modal and :popover-open in querySelector, querySelectorAll, closest, and matches in the
  testing polyfill, including selector arrays and other stringifiable arguments.
- [`31390e24dc3be`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/31390e24dc3be) -
  `@atlaskit/top-layer/testing/polyfill`: `getComputedStyle()` now reports `pointer-events: auto`
  for an open popover or dialog host, and for content in it that would otherwise inherit `none` from
  outside the layer. `Popover` and `Dialog` reset `pointer-events` on the host with a `:defined`
  rule, which jsdom does not support, so `user-event` could not click a layer inside a
  `pointer-events: none` ancestor.

## 7.1.2

### Patch Changes

- [`11262f27dd429`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/11262f27dd429) -
  Support :modal and :popover-open in querySelector, querySelectorAll, closest, and matches in the
  top-layer testing polyfill.

## 7.1.1

### Patch Changes

- [`68f5ce4eb8181`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/68f5ce4eb8181) -
  Testing polyfill (`@atlaskit/top-layer/testing/polyfill`): an open popover, and its content, now
  report `pointer-events: auto` from `getComputedStyle()` where they inherit `none` from outside the
  popover. This matches the `Popover` host reset, which jsdom cannot apply, so `user-event` can
  click in the surface. The polyfill also keeps the `MutationObserver` that exists when it loads, so
  a test that stubs `MutationObserver` later no longer stops the dialog and popover removing steps.
- Updated dependencies

## 7.1.0

### Minor Changes

- [`2980f0f050276`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2980f0f050276) -
  Add `UNSAFE__disableAutoFocusForAsyncWrapper` to `ModalDialog` and `Popup` to support deferred
  focus when asynchronous entry point content loads. Add the
  `@atlaskit/top-layer/apply-initial-focus` entrypoint for applying initial focus after that content
  is available.

## 7.0.1

### Patch Changes

- [`40c5d9bbd2458`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/40c5d9bbd2458) -
  Internal: clearer names and comments in the Escape ownership helpers and page surface utilities.
  No behaviour change.
- [`e5c287a1e1c0a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e5c287a1e1c0a) -
  Internal: clearer names and comments in the anchored popover hooks, placement resolution and
  placement map. No behaviour change.
- [`e67336cf23135`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e67336cf23135) -
  Internal: clearer names and comments in the focus management module. No behaviour change.
- [`54c9fe881d31b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/54c9fe881d31b) -
  Internal: clearer names and comments in the popover module. No behaviour change.
- [`56553906f13c5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/56553906f13c5) -
  Internal: clearer names and comments in the testing utilities. No behaviour change.
- [`11afe38a2daa6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/11afe38a2daa6) -
  Internal: clearer names and comments in arrow navigation, manual light dismiss and trigger ARIA.
  No behaviour change.
- [`cfc3dc78b631a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cfc3dc78b631a) -
  Internal: clearer names and comments in the dialog module. No behaviour change.
- [`f2d6d73f04081`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f2d6d73f04081) -
  Internal: clearer comments in the anchored popover size and CSS helper modules. No behaviour
  change.
- [`d58c0cbb04513`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d58c0cbb04513) -
  Internal: clearer names and comments in the animated visibility lifecycle hook and reduced motion
  helper. No behaviour change.
- [`c311070f21fc5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c311070f21fc5) -
  Internal: clearer names and comments in the JavaScript positioning fallback. No behaviour change.

## 7.0.0

### Major Changes

- [`d4b310c8f9c92`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d4b310c8f9c92) -
  Light dismiss for `popover="manual"` elements and page surfaces now matches the browser.
  - `useSimpleLightDismiss` is removed. Use `useManualLightDismiss` from
    `@atlaskit/top-layer/use-manual-light-dismiss` with the same options. For an element that is not
    in the top layer (a drawer or a side panel), pass `mode: 'page-surface'`.
  - An outside press dismisses when it ends outside, as native light dismiss does.
  - One Escape closes one layer, the topmost first, as with native close watchers. `Dialog`,
    `useManualLightDismiss` and `useCloseOnUnclaimedEscape` share this rule.
    `useCloseOnUnclaimedEscape` gains a `surfaceRef` option.

## 6.7.0

### Minor Changes

- [`36a41f480cf20`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/36a41f480cf20) -
  Disambiguate canonical module suffixes while preserving existing public import paths. Share
  existing entrypoints where aliases normalize to the same name; preserve implementations and rename
  the less-used private file only where needed.

## 6.6.1

### Patch Changes

- [`b3d0e852d470c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b3d0e852d470c) -
  Testing `toBeVisible()` patch: an element inside an open popover or dialog is no longer reported
  as visible when its own style, or an ancestor's, hides it. Only the top-layer host rules are
  replaced: a closed popover or dialog hides its content, and an open one is not hidden by its own
  style.
- [`b3d0e852d470c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b3d0e852d470c) -
  Testing polyfill: run the Escape dismissal when the keydown dispatch returns, after every keydown
  listener, instead of in a later task. This matches browsers, where close watchers run in the same
  task as the keydown. A layer is now closed right after `fireEvent.keyDown()`; `toggle` and `close`
  still fire in later tasks.
- [`b3d0e852d470c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b3d0e852d470c) -
  Testing `toBeVisible()` patch: an ancestor's `opacity: 0` above an open popover or modal dialog no
  longer hides it, as in a browser, where a top-layer element is painted outside its ancestors'
  opacity. `display: none`, `visibility` and `hidden` above the host still hide it.

## 6.6.0

### Minor Changes

- [`0cc2e73141eea`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0cc2e73141eea) -
  Adds three entry points: `@atlaskit/top-layer/page-surface/has-open-dialog-or-popover`
  (`hasOpenDialogOrPopover`), `@atlaskit/top-layer/page-surface/request-close-popovers`
  (`requestClosePopovers`) and `@atlaskit/top-layer/page-surface/use-close-on-unclaimed-escape`
  (`useCloseOnUnclaimedEscape`). They are for page surfaces (for example a side panel or a grid)
  that must work alongside top-layer surfaces, and they replace the `@atlaskit/layering` open layer
  observer with DOM queries. `useCloseOnUnclaimedEscape` closes a page surface on Escape, unless an
  open dialog or popover claimed the Escape. Only an open `<dialog>`, or an open `Popover` that has
  an `onClose`, counts. `Popover` and `Dialog` no longer register with the open layer observer, and
  `@atlaskit/top-layer` no longer depends on `@atlaskit/layering`.

### Patch Changes

- Updated dependencies

## 6.5.1

### Patch Changes

- [`a93f58326250f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a93f58326250f) -
  `Popover` moves initial focus in a layout effect, so focus lands before the browser paints.

## 6.5.0

### Minor Changes

- [`25dc3ae9b98d3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/25dc3ae9b98d3) -
  `Popover` accepts `initialFocusRef` to choose the element that takes focus on open, for roles that
  move focus.

## 6.4.0

### Minor Changes

- [`f026aadea067f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f026aadea067f) -
  `Dialog` now asks before it closes. Escape or a backdrop click calls `onClose`, and the dialog
  closes only when `isOpen` becomes `false`. Other close requests (for example Android back) do not
  close the dialog. Do not close the native dialog directly (`dialog.close()` or a
  `<form method="dialog">` submit): if it closes while `isOpen` is `true`, `Dialog` shows it again.

  In tests, press Escape with a `keydown`, and click the backdrop with `userEvent`.

### Patch Changes

- [`f026aadea067f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f026aadea067f) -
  The jsdom polyfill (`@atlaskit/top-layer/testing/polyfill`) now follows browsers more closely for
  dialog and popover focus, modal inertness, popover hiding and `dialog.requestClose()`. Tests that
  relied on the old leniency may need updates.

## 6.3.1

### Patch Changes

- [`d99b2b7a494fa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/d99b2b7a494fa) -
  Update PopoverSurface to use radius.large without an explicit fallback.

## 6.3.0

### Minor Changes

- [`2d838c26559c5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2d838c26559c5) -
  `getAriaForTrigger` now accepts no `role`, which gives no `aria-haspopup`; Popup uses it on the
  top-layer path.

### Patch Changes

- [`2d838c26559c5`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2d838c26559c5) -
  `Popover`: a `dialog` or `alertdialog` popover no longer takes focus when a focused combobox or
  text input outside it controls it. This matches `menu` and `listbox`.
- Updated dependencies

## 6.2.7

### Patch Changes

- [`84ee5cdcaa178`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/84ee5cdcaa178) -
  Defer testing polyfill Escape dismissal until keydown handlers have run, then select the current
  layer. Hide open popovers synchronously when their popover attribute changes state.

## 6.2.6

### Patch Changes

- [`3d511c4ee8f8e`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3d511c4ee8f8e) -
  Set `code` to `Escape` on synthetic dialog and popover Escape close events so legacy consumers
  checking `event.code` recognize keyboard dismissal.

## 6.2.5

### Patch Changes

- [`b82a5dc33d636`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b82a5dc33d636) -
  The testing polyfill now fires a cancelable cancel event when Escape targets a dialog. Unless
  keydown or cancel is prevented, the dialog closes and emits its existing closing beforetoggle,
  toggle and close events. Escape respects closedby and dialog/popover opening order.

## 6.2.4

### Patch Changes

- [`4247678302a95`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4247678302a95) -
  Fixed server-side rendering errors and warnings in the top-layer popover, dialog and popper paths
  (`platform-dst-top-layer`).
- Updated dependencies

## 6.2.3

### Patch Changes

- [`aaf461aabb51c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/aaf461aabb51c) -
  `Popover` and `Dialog` now use the default text colour (`color.text`). Before, the browser gave
  them its own default (`CanvasText`). This only affects content that does not set its own text
  colour. In light and dark mode, that content now looks the same as content rendered in a portal
  under `<body>`.

## 6.2.2

### Patch Changes

- [`481f10d4007ce`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/481f10d4007ce) -
  Popover and Dialog surfaces are now protected from most consumer styles that target them.

## 6.2.1

### Patch Changes

- [`26ee4b1f57a30`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/26ee4b1f57a30) -
  Fix nested-menu detection and read arrow-navigation focus from the container's document.

## 6.2.0

### Minor Changes

- [`fd59fcdb03cf1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/fd59fcdb03cf1) -
  `Popover` registers with the open layer observer only when it has an `onClose`, and manual popover
  props now accept `onClose`.

## 6.1.1

### Patch Changes

- [`1849f66e0bf17`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/1849f66e0bf17) -
  Remove an unused internal focus helper and fix stale README examples and import paths.
- Updated dependencies

## 6.1.0

### Minor Changes

- [`457c77d8f6992`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/457c77d8f6992) -
  Adds a `@atlaskit/top-layer/testing/flush-popover-exit` entrypoint exporting `flushPopoverExit()`,
  a Jest helper for jsdom. Top-layer settles a `Popover` exit in a native promise microtask after
  the closed `toggle`, which Jest fake timers do not drain, so a synchronous
  `act(() => jest.runOnlyPendingTimers())` returns before `onExitFinish` fires and the host
  unmounts. `await flushPopoverExit()` runs the pending fake timers and yields once inside an async
  `act` (or waits one real task when fake timers are off) so tests can assert the closed state.
  Requires React 18.3 or newer. Browser behaviour is unchanged.

### Patch Changes

- [`457c77d8f6992`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/457c77d8f6992) -
  `Popover` and `Dialog` no longer keep their exit styles when they reopen straight after a browser
  dismiss, or when React StrictMode runs effects twice.
- Updated dependencies

## 6.0.0

### Major Changes

- [`0c7c7be927bde`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0c7c7be927bde) -
  Remove deprecated Volt re-export shims from public package entry points. Consumers should import
  from the replacement subpaths or implementation entry points instead.

### Patch Changes

- Updated dependencies

## 5.1.0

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

## 5.0.4

### Patch Changes

- Updated dependencies

## 5.0.3

### Patch Changes

- [`c441257918c88`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c441257918c88) -
  Extract and document the popover focus restoration fallback without changing behavior.

## 5.0.2

### Patch Changes

- [`e8dcde6cc4e85`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e8dcde6cc4e85) -
  Anchored Popovers now always stay visible, even if the element they are anchored to is invisible

## 5.0.1

### Patch Changes

- [`7ab1bd8a22db7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7ab1bd8a22db7) -
  Preserve focus moved outside a popover before or during closing. Restore focus based on whether
  the popover held focus, rather than its role.
- Updated dependencies

## 5.0.0

### Major Changes

- [`a7ec100f7d560`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a7ec100f7d560) -
  **Breaking:** `useAnchorPosition`, `useAnchorPositionAtPoint` and `useWidthFromAnchor` are
  replaced by `useAnchoredPopover` and `useAnchoredPopoverAtPoint`, which own positioning and
  anchor-relative sizing together. The `./use-anchor-position`, `./use-anchor-position-at-point` and
  `./use-width-from-anchor` entry points are removed with no aliases; `./use-anchored-popover` and
  `./use-anchored-popover-at-point` are added. Every consumer in the monorepo is migrated: the
  `platform/packages/design-system` components, and kitsune's idea-select menu portal.

  ```tsx
  import { useAnchoredPopover } from '@atlaskit/top-layer/use-anchored-popover';

  useAnchoredPopover({
  	anchorRef: triggerRef,
  	popoverRef,
  	placement,
  	isOpen,
  	// `useWidthFromAnchor`'s `mode`, now per axis:
  	// 'content' | 'match-anchor' | 'min-anchor' | 'max-available'
  	inlineSize: 'match-anchor',
  	blockSize: 'max-available',
  });
  ```

  `useAnchoredPopoverAtPoint` takes `getPoint: () => { x, y } | null` in place of `anchorRef`. Both
  axes are now always capped to the viewport, and asking either axis to fit also applies a minimum
  size of up to 150px along the placement axis, so the popover flips to a roomier side rather than
  shrinking in place. Rationale and rejected alternatives: `notes/decisions/fit-available-space.md`.

  The `anchor-name` the hook mints is still `--anchor-{useId()}`. A host that hydrates several React
  roots from the same markup must give each a distinct `identifierPrefix`, as it already must for
  every other id the design system mints; the hook's JSDoc now says so.

### Patch Changes

- [`50733a142e6d4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/50733a142e6d4) -
  Narrow the `aria-haspopup` type returned by `getAriaForTrigger` to the supplied popover role.

## 4.4.5

### Patch Changes

- [`4aa51e925cecb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/4aa51e925cecb) -
  Handle environments that do not support matching the `:popover-open` selector during close
  settlement.

## 4.4.4

### Patch Changes

- [`610d564dbc5dd`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/610d564dbc5dd) -
  Behind `platform-dst-top-layer`, harden the Popover and Dialog animation lifecycle state machine
  and completion callbacks, restore focus before controlled Popover closure removes native
  listeners, and preserve Modal Dialog open-complete callbacks across reopen cycles.

## 4.4.3

### Patch Changes

- [`25d19b9cc0200`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/25d19b9cc0200) -
  Handle non-tabbable focus origins and skip hidden, disabled, or inert elements when wrapping focus

## 4.4.2

### Patch Changes

- Use `@atlassian/testing-library` exclusively in unit tests.

## 4.4.1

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

## 4.4.0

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

## 4.3.0

### Minor Changes

- [`0820680739c12`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/0820680739c12) -
  VOLTC-16 - run on @atlaskit/top-layer
- [`005037db2dcaa`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/005037db2dcaa) -
  Autofix: update cross-package imports away from barrel entries

## 4.2.5

### Patch Changes

- [`836061d9becda`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/836061d9becda) -
  Only set `aria-controls` while popup content is mounted and clarify the top-layer trigger helper
  documentation.

## 4.2.4

### Patch Changes

- [`41f64e5df21c7`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/41f64e5df21c7) -
  `useWidthFromAnchor` now sizes against `anchor-size(self-inline)` rather than
  `anchor-size(width)`, so an anchor-relative popover width is measured on the same axis as the
  property it is set on. No change in a horizontal writing mode.

## 4.2.3

### Patch Changes

- [`3f3fc95b7af6b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3f3fc95b7af6b) -
  Fixed `offset.crossAxisShift` moving the popover the wrong distance or direction in some
  placements, and restored the documented `useWidthFromAnchor({ mode: 'min-anchor' })` width
  behaviour.

## 4.2.2

### Patch Changes

- [`c3cae446aea72`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c3cae446aea72) -
  Only set `aria-controls` while popup content is mounted and clarify the top-layer trigger helper
  documentation.

## 4.2.1

### Patch Changes

- [`b348503c8c9cb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b348503c8c9cb) -
  Use the Web Animations API to wait for all active top-layer animations before completing
  visibility callbacks.

## 4.2.0

### Minor Changes

- [`e825821c5493d`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e825821c5493d) -
  Reset inherited `pointer-events` on Dialog and Popover top-layer surfaces so their content remains
  interactive inside non-interactive overlay containers.

## 4.1.0

### Minor Changes

- [`ccb9237bc10d9`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ccb9237bc10d9) -
  Add the `dismissedBy` API to control Dialog dismissal consistently across browsers. Align Dialog
  with Popover by notifying `onClose` after native dismissal, ensure both primitives unmount after
  native dismissal, and simplify Modal close handling behind `platform-dst-top-layer`.

## 4.0.0

### Major Changes

- [`eff4aad608ff2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/eff4aad608ff2) -
  Remove the obsolete `@atlaskit/top-layer/animations` entry point and simplify internal helpers.
  Use the built-in `shouldAnimate` behavior on `Popover` and `Dialog`, with phase-specific xcss
  overrides when customization is required.

## 3.2.0

### Minor Changes

- [`2857e277050c6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2857e277050c6) -
  Behind the `platform-dst-top-layer` feature gate, `@atlaskit/popper/unsafe-imperative`'s
  `createPopper` now renders and positions in the browser top layer via `@atlaskit/top-layer`
  instead of running the Popper.js engine. Positioning and teardown are applied asynchronously, as
  Popper.js' own first update is. Flag-off behaviour is unchanged.

  `@atlaskit/top-layer`: the JavaScript positioning fallback no longer clears a consumer's own
  inline positioning and visibility styles.

### Patch Changes

- Updated dependencies

## 3.1.0

### Minor Changes

- [`a50c282feb7d3`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a50c282feb7d3) -
  Widens the `xcss` types accepted by Dialog to include `scrollbarGutter` and `overflow` properties.

### Patch Changes

- Updated dependencies

## 3.0.0

### Major Changes

- [`30abd36d3c8d6`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/30abd36d3c8d6) -
  Removes the `onOpenChange` prop from Popover. This prop was not being relied on, and created a
  divergence between the Dialog and Popover APIs.

### Patch Changes

- [`c0874b1b13309`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c0874b1b13309) -
  Refactor popover motion styles and rename `getPlacement` to `resolvePlacement`.

## 2.0.0

### Major Changes

- [`3f6f3bd7da074`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/3f6f3bd7da074) -
  Updates the Top Layer animation API:
  - Renames `animate` to `shouldAnimate` and simplifies the type to just `boolean`, removing unused
    config type
  - Custom animation overrides should now be applied via the `enteringAnimationXcss` and
    `exitingAnimationXcss` props.

## 1.10.1

### Patch Changes

- Updated dependencies

## 1.10.0

### Minor Changes

- [`c5a6b4e6c8a7c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c5a6b4e6c8a7c) -
  `PopoverSurface` now sets a default text color so content no longer inherits ambient text color.
  This restores parity with the legacy popup surface and fixes the top-layer paths of Popup, Select,
  DateTimePicker, and AvatarGroup, which relied on the surface for their text color.

## 1.9.0

### Minor Changes

- [`690a0ff95cbac`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/690a0ff95cbac) -
  Reset inherited text-layout styles (e.g. `white-space`) on the `Popover` and `Dialog` surfaces.

## 1.8.1

### Patch Changes

- Updated dependencies

## 1.8.0

### Minor Changes

- [`7793dc62dd564`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7793dc62dd564) -
  Changing how animations work. Removing `/animations` entry point

## 1.7.0

### Minor Changes

- [`406346f89178f`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/406346f89178f) -
  Fix a Safari (WebKit) layout bug where `Popover` content could collapse to `0px`. When a
  `max-height: 100%` flex column with a `flex: 1 1 auto; overflow: auto` child is placed inside a
  popover, the user-agent `height: fit-content` default (an indefinite block size) makes the column
  collapse on WebKit. The `Popover` reset now sets `height: auto` to remove the indefinite block
  size; width is left unchanged so anchor-width matching is unaffected.

  The `Dialog` primitive is intentionally left unchanged for that reset: applying the same reset
  there would stretch the modal `<dialog>` to fill the viewport and force a layout-centering opinion
  onto an otherwise unopinionated primitive. See `notes/decisions/safari-popover-flex-collapse.md`.

  Also fix a Safari (WebKit) bug where pressing `Escape` while a `popover="auto"` (for example a
  menu) is open inside a modal `Dialog` closed the entire dialog instead of only the popover. On
  WebKit the same Escape also fires the dialog's native `cancel` event. The `Dialog` primitive now
  snapshots — at Escape keydown, before the browser's close action — whether a light-dismissable
  (`auto`/`hint`) popover is open inside it, and if so keeps the dialog open so only the popover is
  dismissed, matching Chromium and Firefox. See
  `notes/decisions/safari-escape-nested-popover-in-dialog.md`.

## 1.6.1

### Patch Changes

- [`650f4c7ce7fb2`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/650f4c7ce7fb2) -
  Type-only fixes for TypeScript 7 (tsgo) compatibility with the updated DOM lib. No runtime or
  public API changes.

## 1.6.0

### Minor Changes

- [`530dfb5aee695`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/530dfb5aee695) -
  Improves animation preset typing and makes animations more consistent by aligning timings and
  introducing tokens.

## 1.5.0

### Minor Changes

- [`2f56c78f969b8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2f56c78f969b8) -
  Update i18n NPM package versions for teamwork-graph (Group 16)

### Patch Changes

- Updated dependencies

## 1.4.0

### Minor Changes

- [`608d20a3ca772`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/608d20a3ca772) -
  Migrate top layer animation presets to Compiled CSS

## 1.3.0

### Minor Changes

- [`e297058763bc0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e297058763bc0) -
  Add an `onEnterFinish` lifecycle callback to `Dialog`, and scope its Escape (cancel) handling to
  the dialog the event targets.

### Patch Changes

- Updated dependencies

## 1.2.0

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

## 1.1.0

### Minor Changes

- [`ff76ce8167751`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ff76ce8167751) -
  Internal refactoring. No behaviour change.

## 1.0.2

### Patch Changes

- [`ee28cf33718b0`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/ee28cf33718b0) -
  Add @atlaskit/react-compiler-gating as a runtime dependency to enable React Compiler platform
  gating.
- Updated dependencies

## 1.0.1

### Patch Changes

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

## 0.18.0

### Minor Changes

- [`b7ed2b39d3ef8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/b7ed2b39d3ef8) -
  Internal: align code with package conventions. No functional changes

## 0.17.0

### Minor Changes

- [`2fd74328732bf`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/2fd74328732bf) -
  Add dialogMotion animation preset with token-based motion values and backdrop animation

## 0.16.0

### Minor Changes

- [`6d0485dce81c4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6d0485dce81c4) -
  `Popover` and `Dialog` now unmount their host element after the exit animation completes, instead
  of leaving an empty `role` / `aria-*` element in the accessibility tree.

  Other small changes that fall out of this:
  - The popover/dialog `id` stays stable across opens.
  - `ref.current` is only populated while the host element is rendered. Read the ref inside
    `onOpenChange` / `onEnterFinish`, or gate the read on `isOpen`.
  - `onEnterFinish` and `onExitFinish` now fire before the internal phase transition that drives the
    unmount, so consumers reading the host element (or a forwarded ref) inside those callbacks
    always see it attached to the DOM, regardless of React batching semantics.
  - `getAriaForTrigger` returns `aria-controls: undefined` while `isOpen` is `false`; spreading the
    result onto a JSX element strips the attribute from the DOM and avoids a dangling reference.
  - `useAnchorPosition`, `useAnchorPositionAtPoint`, and `useWidthFromAnchor` now require `isOpen`
    so positioning re-runs against the freshly mounted host element on each open.
    `useWidthFromAnchor` also requires `anchorRef`.
  - `DialogScrollLock` now requires an `isOpen` prop so the scroll lock is released the moment
    `isOpen` flips to `false`, regardless of React's unmount timing.
  - `useInitialFocus` now follows the WAI-ARIA APG Combobox Pattern: when a `menu` or `listbox`
    popup is controlled by a focused combobox-like textbox whose `aria-controls` (or legacy
    `aria-owns`) references the popup, initial focus stays on the textbox instead of moving into the
    popup. Navigation is expected to be proxied via `aria-activedescendant`. Both variants are
    detected:
    - **In-popup combobox**: the focused textbox lives inside the popup.
    - **External combobox**: the focused textbox is rendered OUTSIDE the popup (for example
      `react-select`-style menus that portal the listbox). The carve-out also accepts the case where
      the textbox's `aria-controls` references a DESCENDANT of the popup host (such as
      react-select's inner `MenuList` element). Without this carve-out, moving focus into the
      listbox would blur the external textbox and cause libraries like `react-select` to close the
      menu on the same interaction that opened it.

    Popups that are not opened from a combobox-like trigger continue to receive their
    role-appropriate initial focus.

## 0.15.0

### Minor Changes

- [`e5b4070f51a93`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/e5b4070f51a93) -
  Remove Top Layer compatibility aliases and expose close-event helpers from the `dialog` and
  `popover` entry points.

## 0.14.0

### Minor Changes

- [`021a645c6f39a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/021a645c6f39a) -
  Remove the `Popup` compound and `PopupSurface`; use `Popover`, `PopoverSurface`,
  `useAnchorPosition`, `useWidthFromAnchor`, `usePopoverId`, and `getAriaForTrigger` instead.

  Nested-popover focus restoration is now automatic: `Popover` snapshots `document.activeElement` in
  `beforetoggle` (newState='open') and restores it on close for focus-capturing roles (`dialog`,
  `alertdialog`, `menu`, `listbox`, `tree`, `grid`) when the close reason is Escape or programmatic.
  Click-outside (light dismiss) intentionally does not restore focus, matching the HTML Popover
  spec's `focusPreviousElement=false` rule. This fixes a Firefox bug where nested popovers left
  focus on `<body>` after dismiss.

## 0.13.0

### Minor Changes

- [`cf4af9aa9a2fe`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cf4af9aa9a2fe) -
  Fix tooltip with `position="mouse-x"` / `position="mouse-y"` not respecting the `mousePosition`
  prop when the `platform-dst-top-layer` feature flag is enabled.

  The cursor-anchored tooltip is now positioned via a new `useAnchorPositionAtPoint` hook in
  `@atlaskit/top-layer`, which delegates to `useAnchorPosition` against a hidden anchor element
  placed once at the cursor location at show time. The popover stays anchored at that location and
  does not follow subsequent pointer movement.

  `useAnchorPosition` now also accepts an optional `isEnabled` prop (defaults to `true`); when
  `false`, the hook is a no-op.

## 0.12.2

### Patch Changes

- [`7210e88c14f95`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/7210e88c14f95) -
  Internal: align package with house authoring rules (style-only refactors).

## 0.12.1

### Patch Changes

- [`c3913985e2415`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c3913985e2415) -
  Internal: remove unused `src/arrow/` module. The `arrow()` preset and `TArrowPreset` type were
  never exported from `package.json` and had no consumers in the codebase.

## 0.12.0

### Minor Changes

- [`cc76d2e733b71`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cc76d2e733b71) - -
  The prop `onEnterFinish` has been added to `Popup.Content` and `Popover`, for lifecycle
  coordination after the entry animation completes.
  - The prop `onExitFinish` has been added to `Popup.Content`, for lifecycle coordination after the
    exit animation completes. `Popover` already exposed this prop.

  - Updates the popup trigger's `aria-expanded` attribute, so it stays `"true"` for the full
    duration of the popup's open and close animations, only going `false` after the exit animation
    completes.

  - Internal refactor to the popup context to use a string union for state.

## 0.11.0

### Minor Changes

- [`c54bd48a31fbb`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/c54bd48a31fbb) -
  The slide and fade animation now supports right-to-left text direction.

## 0.10.0

### Minor Changes

- [`dec4f3444bce8`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/dec4f3444bce8) -
  Hardens Popup, Popover, and Dialog through stricter typed contracts, focus-management fixes, and
  clearer entry points.
  - **Stricter API contracts.** Popup, Popover, and Dialog props are now discriminated unions, so
    misuse (manual mode with `onClose`, dialogs without a label, popovers without an accessible name
    for their role) fails at compile time.
  - **Better defaults.** `Popup`'s `placement` prop now defaults to "below trigger, centered, with
    `space.100` gap", removing the awkward `placement={{}}` boilerplate.
  - **Focus-management fixes.** Empty/loading dialogs no longer trap Tab on `<body>`; rapid
    open/close/open sequences no longer focus a torn-down popover; nested top-layer popovers stay in
    their own focus scope.
  - **Cleaner entry points.** `createCloseEvent` is now available as per-primitive subpaths
    (`@atlaskit/top-layer/dialog/create-close-event` and
    `@atlaskit/top-layer/popover/create-close-event`); the combined entry point is deprecated. The
    placement-map entry point now exposes a public `LEGACY_PLACEMENTS` const for migration
    consumers.
  - **Per-primitive data attributes.** Animation hooks now emit `data-ds-popover-*` for Popover and
    `data-ds-dialog-*` for Dialog, preventing cross-primitive selector collisions.
  - **Performance and internal correctness.** `setStyle` snapshots and restores prior inline values;
    CSS-length resolution is memoised and probes inside the popover for correct token scope;
    placement resolution is stable across renders.

## 0.9.0

### Minor Changes

- [`8e9ab10567283`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/8e9ab10567283) -
  When `platform-dst-top-layer` is enabled, the open layer observer registration now happens inside
  the `Dialog` and `Popover` primitives directly, so `popup`, `modal-dialog`, and `tooltip` no
  longer register with the open layer observer separately (avoiding double-counting).
  - `Dialog` registers as `type: 'modal'`, with a no-op `onClose`, as there is no current use case
    for programmatic close of modals via the open layer observer.
  - `Popover` registers as `type: 'popup'` for interactive overlay roles (`dialog`, `alertdialog`,
    `menu`, `listbox`, `tree`, `grid`) and omits `type` for other roles (e.g. `tooltip`).
  - A new `programmatic` value has been added to `TPopoverCloseReason` to distinguish programmatic
    closes, such as those from the open layer observer's `closeLayers()` calls.

## 0.8.0

### Minor Changes

- [`cce485619197c`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/cce485619197c) -
  Remove arrow() implementation, as there are currently no consumers of it.

## 0.7.1

### Patch Changes

- Updated dependencies

## 0.7.0

### Minor Changes

- [`43e486948865a`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/43e486948865a) -
  Added a new `useWidthFromAnchor` hook exported from `@atlaskit/top-layer/use-width-from-anchor`,
  for setting the width of a popover element relative to its anchor trigger. Supports three modes:
  `'none'` (no width constraint), `'match-anchor'` (popover matches anchor width exactly), and
  `'min-anchor'` (popover is at least as wide as the anchor).

  Renamed the `width` prop on `Popup.Content` to `widthFromAnchor`, and updated its type from a
  string enum `'content' | 'trigger' | 'min-trigger'` to `'none' | 'match-anchor' | 'min-anchor'` to
  match the new hook.

## 0.6.3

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

## 0.6.2

### Patch Changes

- [`9d77f6602f870`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/9d77f6602f870) -
  Fix two CSS anchor positioning bugs for aligned placements (align-start/align-end):
  1. Popups at viewport corners now correctly fall back to the diagonally opposite corner when their
     preferred placement has no space, rather than remaining partially off-screen.

  2. Popups near a single viewport edge now correctly trigger position fallbacks when their content
     is wider than the available space, rather than wrapping content into a narrow column.

## 0.6.1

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

## 0.6.0

### Minor Changes

- [`a75acf807a927`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/a75acf807a927) -
  The public APIs for the Open Layer Observer from @atlaskit/layering have been re-exported from the
  @atlaskit/top-layer package. The long term vision is for all layering concerns to come from the
  top-layer package.

## 0.5.1

### Patch Changes

- [`693551fc3e8c4`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/693551fc3e8c4) -
  useAnchorPosition no longer re-runs its positioning effect when a fresh placement object reference
  with the same resolved shape is passed (eg an inline literal on every render). The hook
  structurally compares the resolved placement and reuses the previous reference when the shape is
  unchanged.

## 0.5.0

### Minor Changes

- [`6e656fce5ceee`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/6e656fce5ceee) -
  Fix anchor positioning so multiple popovers can share the same trigger element. Previously the
  second `useAnchorPosition` call on the same trigger would overwrite the first call's `anchor-name`
  style, leaving the first popover unpositioned.

## 0.4.0

### Minor Changes

- [`58c9d421e96b1`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/58c9d421e96b1) -
  Improves the jsdom test polyfill (`testing/polyfill`) to better match WHATWG popover spec
  semantics:
  - Adds the `el.popover` IDL getter/setter so feature-detection (`supportsPopoverHint()` etc) works
    in jsdom and `popover="hint"` is exercised in tests rather than silently falling back to
    `popover="auto"`.
  - Implements a separate hint stack so opening a `hint` does not close open `auto` popovers;
    opening an `auto` closes all hints; light-dismiss and Escape walk both stacks per spec.
  - Implements proper "topmost popover ancestor" lookup that walks both DOM ancestry and the invoker
    chain (via `popovertarget`), so opening a popover from a button inside another popover does not
    close the parent.
  - Light-dismiss now uses pointerdown + pointerup (with `mousedown` + `mouseup` fallback) and a
    same-target check so drag-out and drag-in gestures do not dismiss popovers.
  - `togglePopover()` now returns the actual resulting open state.
  - Per-method patching (`showPopover` / `hidePopover` / `togglePopover`) so partial native support
    in future jsdom versions still patches the missing methods.
  - Disconnected popovers are pruned from the open stacks (defends against test-pollution).
  - Clears any inline `opacity: 0` set by callers (such as `use-anchor-positioning`'s
    "hide-until-measured" guard) once the open toggle fires, since jsdom does not deliver
    `ResizeObserver` callbacks.
  - Treats `popover=""` (empty value) as `auto` per spec.

## 0.3.0

### Minor Changes

- [`60e2bb08cd411`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/60e2bb08cd411) -
  Expose Popover API and HTMLDialogElement jsdom polyfill (and toBeVisible patch) via new
  testing/polyfill and testing/to-be-visible subpath exports. Adopters can now opt in to the
  polyfill in their jest setup with a single import.

## 0.2.0

### Minor Changes

- [`997849983979b`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/997849983979b) -
  Add `placement.offset = { gap, crossAxisShift }`.
  - `gap` is the distance from the trigger along the placement axis (default
    `token('space.100', '8px')`).
  - `crossAxisShift` is a perpendicular nudge with `{ value, direction: 'forwards' | 'backwards' }`.
  - Both accept numbers or CSS length strings (tokens, `calc()`, `var()`, etc).

  The JS fallback path now also honours `gap` and `crossAxisShift`. CSS length strings are resolved
  to pixels per measurement via a hidden DOM probe (the popover stays at `opacity: 0` until the
  first measurement completes, so there is no flash). Previously, the JS fallback applied a fixed
  8px gap and ignored `crossAxisShift`.

  The standalone `Popup.Content` `offset` prop is removed in favour of `placement.offset`.
  `fromLegacyPlacement` continues to accept a popper-style `[along, away]` tuple for migrations and
  now produces the new field names internally.

### Patch Changes

- Updated dependencies

## 0.1.5

### Patch Changes

- [`034e29787df79`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/034e29787df79) -
  Fix arrow tips being squared off instead of coming to a point by changing clip-path inset from 1px
  to 0px

## 0.1.4

### Patch Changes

- [`f4eca31807dcc`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f4eca31807dcc) -
  Add new xcss on popover to support customize background color and address arrow style issue

## 0.1.3

### Patch Changes

- Updated dependencies

## 0.1.2

### Patch Changes

- Updated dependencies

## 0.1.1

### Patch Changes

- [`02483200273ec`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/02483200273ec) -
  Enrol all Design System UI packages into the React Compiler with platform gating via
  isReactCompilerActivePlatform.
- Updated dependencies

## 0.1.0

### Minor Changes

- [`f0bc04c9aec75`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f0bc04c9aec75) -
  Creation of `@atlaskit/top-layer` — low-level layering primitives built on native browser APIs.

  Provides three core building blocks for layered UI:
  - **`Popover`** — Wraps the native Popover API (`popover="auto"`). Manages visibility, animation,
    focus wrapping, and initial focus.
  - **`Dialog`** — Wraps the native `<dialog>` element. Manages `showModal()`/`close()`, animation,
    focus trapping, Escape handling, and backdrop click detection.
  - **`Popup`** — Compound component (`Popup` + `Popup.Trigger` + `Popup.Content` + `Popup.Surface`)
    composing Popover with CSS Anchor Positioning, trigger wiring, and automatic ARIA attributes.

  Key design decisions:
  - Browser-native first: Popover API and `<dialog>` instead of portals, z-index, and custom
    layering
  - CSS-first positioning: CSS Anchor Positioning with a JS fallback for older browsers
  - CSS-first animation: `@starting-style` for entry, `transition-behavior: allow-discrete` for exit
  - Accessibility by construction: TypeScript discriminated unions enforce WCAG 4.1.2 at compile
    time
  - Entry-point friendly for Volt: each primitive available via its own entry point

### Patch Changes

- [`f0bc04c9aec75`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f0bc04c9aec75) -
  Fix JS fallback positioning in Firefox: defer position calculation to requestAnimationFrame in the
  toggle event handler, since Firefox fires the toggle event synchronously during showPopover()
  before layout runs, causing offsetWidth/offsetHeight to be 0. Also remove the unnecessary initial
  update() call that ran while the popover was still hidden. Fix VR tests to actually open the popup
  before taking snapshots (they were previously only capturing the closed trigger button). Add
  additional JS fallback VR tests for align-end and inline-end alignment variants.
- [`f0bc04c9aec75`](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/commits/f0bc04c9aec75) -
  Defer useAnchorPosition cleanup via queueMicrotask to prevent one-frame position jump during exit
  animations

## 0.0.1

### Patch Changes

- Initial release of `@atlaskit/top-layer`.
