# Dropdown Menu Migration

> What changed when migrating `@atlaskit/dropdown-menu` to use `@atlaskit/top-layer`, behind the
> `platform-dst-top-layer` feature flag.

---

## What was done

### Feature-flagged branch in `dropdown-menu.tsx`

The `DropdownMenu` component has a feature-flagged early-return (`platform-dst-top-layer`) at the
top of the component body. When enabled, it renders `DropdownMenuTopLayer` — a separate component
file that replaces the entire legacy rendering pipeline with native `popover="auto"` via the `Popup`
compound component from `@atlaskit/top-layer`.

**Legacy path:**

```
SelectionStore → Popup (@atlaskit/popup, Popper.js + Portal + z-index) → FocusManager (ref registration) → MenuWrapper (MenuGroup + focus init) → children
```

**Top-layer path:**

```
SelectionStore → Popup (@atlaskit/top-layer, popover="auto" + CSS Anchor Positioning) → Popup.TriggerFunction (render prop) → Popup.Content (role="menu") → MenuGroup → children
```

### What was replaced

| Legacy mechanism                                   | Native replacement                                                                      |
| -------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `@atlaskit/popup` (Popper.js + Portal)             | `Popup` compound from `@atlaskit/top-layer` (`popover="auto"` + CSS Anchor Positioning) |
| `@atlaskit/portal` (z-index rendering)             | `popover="auto"` renders in the browser's top layer                                     |
| `@atlaskit/layering` (`useLayering`, nesting)      | Browser handles `popover="auto"` nesting automatically                                  |
| z-index stacking (`layers.modal()` = 510)          | Top layer insertion order                                                               |
| `FocusManager` + ref registration pattern          | `useArrowNavigation` hook (DOM-query based, no registration)                            |
| `handle-focus.tsx` (manual arrow key handler)      | `useArrowNavigation` hook                                                               |
| `Popup trigger` render prop (from @atlaskit/popup) | `Popup.TriggerFunction` (render prop, no cloneElement)                                  |
| Popper.js fallback placements                      | CSS Anchor Positioning with JS fallback                                                 |
| `shouldFlip` + Popper flip modifier                | CSS `position-try-fallbacks` (automatic)                                                |

### New top-layer primitives built for this migration

#### `useArrowNavigation` hook

A generic arrow-key navigation hook for `role="menu"` containers. Lives in `@atlaskit/top-layer`
with its own entry point (`@atlaskit/top-layer/use-arrow-navigation`).

- **DOM-query based:** Discovers focusable menu items via CSS selectors at event time — no
  registration pattern needed. This eliminates the `FocusManager` +
  `useRegisterItemWithFocusManager` complexity.
- **Handles:** ArrowDown/Up (next/prev with wrap), Home/End (first/last), Tab (close menu).
- **Skips:** disabled elements, `aria-disabled="true"`, `tabindex="-1"`.
- **42 unit tests** covering all navigation patterns, disabled items, edge cases.

#### `Popup.TriggerFunction`

A render-prop alternative to `Popup.Trigger`. Exposes
`{ ref, isOpen, popoverId, toggle, ariaAttributes }` to the render function. Used by dropdown-menu
because the legacy component uses a render-prop trigger pattern — `Popup.Trigger` (which uses
`cloneElement`) cannot support this.

**Note:** Not compatible with React Server Components (RSC) due to the render-prop pattern. Must be
used inside a client component boundary. JSDoc warns about this.

#### `Popover.onClose({ reason })`

Extended the `Popover` primitive's `onClose` callback from `() => void` to
`(args: { reason: PopoverCloseReason }) => void` where reason is `'escape' | 'light-dismiss'`.

- Uses a capture-phase `keydown` listener for Escape on the popover element, firing before the
  browser's toggle event.
- Consistent with Dialog's existing `onClose({ reason })` pattern.
- Propagated through the full Popup compound: `PopupProps.onClose`, `PopupContentProps.onClose`,
  `PopupContextValue.onClose`.

### Trigger handling

Custom triggers use `Popup.TriggerFunction`:

```tsx
<Popup.TriggerFunction>
	{({ ref, toggle, ariaAttributes }) => {
		if (typeof trigger === 'function') {
			return trigger({
				...ariaAttributes,
				...bindFocus,
				triggerRef: mergeRefs([ref, triggerRef]),
				isSelected: isLocalOpen,
				onClick: handleTriggerClicked,
				testId: testId && `${testId}--trigger`,
			});
		}
		return (
			<Button ref={mergeRefs([ref, triggerRef])} {...ariaAttributes} onClick={handleTriggerClicked}>
				{trigger}
			</Button>
		);
	}}
</Popup.TriggerFunction>
```

The `toggle()` function from `TriggerFunction` is available but `handleTriggerClicked` is used
instead to preserve the keyboard-vs-mouse detection logic for auto-focus behavior.

### Focus management

**Auto-focus:** On every open, pointer or keyboard, the first non-disabled menu item is focused
synchronously by `useInitialFocus` on the `closed → entering` phase transition (the instant the host
element mounts and `showPopover()` has run). Focus follows the role (decision 11 (b) in
`flag-on-all-tests/REPORT.md`, `decisions/role-and-focus.md`), so `autoFocus` changes nothing on
this path. Legacy focused the menu wrapper on a pointer open. See `notes/architecture/focus.md` for
the timing rationale.

**Arrow navigation:** `useArrowNavigation` binds on the menu popover, where focus is, so tests send
keys to the focused item. ArrowDown on the trigger opens a closed menu; it does nothing while the
menu is open. Initial focus happens only on the open. Items that mount after the open (an entry
point, or `isLoading` content) do not get focus from the menu: the entry point code handles deferred
focus. ArrowDown/Up cycle through focusable items, Home/End jump to first/last, Tab triggers close.

**Focus return on close:** focus returns as the browser returns it for an `auto` popover. The menu
is a `manual` popover that asks first (see
[`../decisions/wrappers-ask-first-close.md`](../decisions/wrappers-ask-first-close.md)), so
`Popover` (`mode="manual"`) returns focus after the commit that hides it. There is no other focus
code for a close, apart from an item select (below).

- Escape, Tab and Left arrow → focus returns to the element that had focus when the menu opened
  (usually the trigger). Tab and Shift+Tab then move on from it.
- Item select → the menu focuses the trigger in the click (`handleMenuClick`), also after a mouse
  open that did not focus it. If the item's handler moved focus out of the menu, focus stays there.
- Mouse open, then Escape (accepted 27 Nov) → focus returns to the element that had focus when the
  menu opened, which is not always the trigger. Legacy `handleTriggerClicked` focused the trigger on
  a pointer click. The top-layer one does not. So when the trigger cancels `mousedown`, the press
  does not focus it, and Escape returns focus to the element that had it before. Example: the editor
  toolbar text colour menu returns focus to the editor. A Safari mouse open is the same (see
  "Keyboard versus pointer activation (Safari)" in
  [`../architecture/focus.md`](../architecture/focus.md)). No code. At rollout, its informational VR
  test opens the menu with the keyboard or expects focus in the editor. Measured for the text colour
  menu only. With the gate on, Escape does not close that menu on master: its swatch cancels Escape.
  The gated `editor-toolbar` fix for that is not on master yet.
- Mouse open, then Tab or Shift+Tab (accepted 4 Dec) → the same cause. When the trigger cancels
  `mousedown`, Tab and Shift+Tab move on from the element that had focus before the press, not from
  the trigger. Example: the Jira create modal "More actions" menu (old `@atlaskit/button`) moves on
  from the Summary field. When nothing had focus before the press, nothing returns, and the browser
  keeps the menu's place: Tab goes to the element after the trigger, and Shift+Tab goes to the
  trigger (Chromium; WebKit not measured). Legacy has gaps here too: in the Jira
  `shouldRenderToParent` menus, Tab loses focus to `<body>` and Shift+Tab ends on the trigger; the
  editor Text styles menu (also `shouldRenderToParent`) stays open and focus moves on from the
  trigger; a portal menu stays open and focus does not move. On the top-layer path, a keyboard open
  moves on from the trigger. No code in the menu, as for Escape. A fix belongs in the trigger: the
  old `@atlaskit/button` always cancels `mousedown`, and the new Button does not. The editor toolbar
  opts in to the cancel (`preventDefaultOnMouseDown` in `EditorToolbarUIProvider`).
- Outside press (`reason: 'light-dismiss'`) → no focus return. Focus stays where the user pressed. A
  press on text leaves focus on the body. Legacy moved it back to the trigger.
- Nested menu → Escape and Left arrow close only the nested menu, and focus returns to its trigger
  item in the parent menu. An item select closes every menu, and focus returns to the root trigger.
  A checkbox or radio item keeps every menu open.
- Item that opens a modal → the menu closes in the same commit, so focus is back on the trigger when
  the modal opens. The modal returns focus to the trigger when it closes (not yet in WebKit; see
  Known gaps).
- `returnFocusRef` (on `DropdownMenu` and on `DropdownItem`) is a no-op (decision 9 Nov 2026). Of
  the 40 product callsites on master, most pointed it at the trigger, which the platform already
  does. The others used it to stop focus return, or to work around the redirect's own problems: it
  took focus from the element the user pressed, and it raced modals that items opened. The legacy
  path still honours it, so callsites keep it until the gate is cleaned up.
- When an action needs focus somewhere new (for example the action removes the trigger), the
  consumer moves focus in the action's handler, or the new element uses `autoFocus`. The platform
  does not move back focus that has left the menu.
- Tests: "focus return on close" in
  `dropdown-menu/src/__tests__/playwright/ff-testing/platform-dst-top-layer/dropdown-menu.spec.tsx`
  runs each close on a menu without the prop and on the same menu with the prop.

**`onOpenChange` event on close:** `onClose({ reason })` is bridged to the legacy event with
`createPopoverCloseEvent`: a `KeyboardEvent` for Escape, a `MouseEvent` for an outside press, and
`null` for a programmatic close (`requestClosePopovers()`). Tab asks every menu in the stack to
close, and each menu passes a Tab `KeyboardEvent`. Left arrow passes a Left arrow `KeyboardEvent`.
Item select passes the click event. The other events are synthetic, so they have no `target`, and a
Shift+Tab close has no `shiftKey`.

### Close-on-click

Regular `menuitem` clicks close the menu. `menuitemcheckbox` and `menuitemradio` clicks do not (to
allow multi-selection). Detection uses `role` attribute queries on the click target.

- **Nested menus:** a click on an item of a nested menu bubbles to every parent `MenuGroup`, so
  every menu in the stack closes, and focus returns to the root trigger. This follows the WAI-ARIA
  APG menu pattern: activating an item "closes the menu", and only Escape and Left arrow go back one
  level. The legacy path closed only the nested menu and kept the parent open (9 Nov 2026 decision:
  follow the APG). A checkbox or radio item, or a submenu trigger, keeps every menu open.
- **No `role="menu"` inside the content:** the menu content already has `role="menu"`. A product
  element with `role="menu"` inside it (for example a `<div role="menu">` around some items) is a
  nested menu with no parent item, which is invalid ARIA, and arrow navigation treats it as a nested
  menu level, so it skips its items. Use `DropdownItemGroup` (`role="group"`), or no role. The
  product callsites that did this drop the role behind `platform-dst-top-layer`.
- **Items that open a popup:** only a submenu trigger (`aria-haspopup` `menu` or `true`) keeps the
  menu open. Any other item closes the menu, as the WAI-ARIA APG menu pattern describes (10 Nov 2026
  decision: standard menu mechanics). This includes the trigger of a `Popup role="dialog"` in the
  menu (`aria-haspopup="dialog"` and `aria-expanded`): its popup renders inside the menu, so it
  closes with the menu. A `dialog` inside a `menu` is also invalid ARIA (a `menu` owns only menu
  items, groups and separators). Open the popup in a modal, or outside the menu. Legacy kept the
  menu open for `menu` and `true`, and legacy `Popup` emitted `aria-haspopup="true"` for most roles,
  so popup items kept the legacy menu open.

### Placement mapping

Legacy Popper.js placements (e.g. `'bottom-start'`) are mapped to the object-based `Placement` type
via `fromLegacyPlacement()` from `@atlaskit/top-layer/placement-map` (e.g. `'bottom-start'` →
`{ axis: 'block', edge: 'end', align: 'start' }`). A local `mapPlacement()` function that existed in
an earlier iteration has been removed — all mapping is now handled by the shared
`fromLegacyPlacement` utility.

**Alignment parity:** For aligned placements (e.g. `bottom-start`), we first try falling back to the
same-edge centered position before flipping to the opposite edge, so the menu can appear centered
when space is tight — matching legacy behavior.

### Props not used in top-layer path

| Prop                   | Why dropped                                                                   |
| ---------------------- | ----------------------------------------------------------------------------- |
| `shouldFlip`           | CSS Anchor Positioning handles flipping natively via `position-try-fallbacks` |
| `shouldRenderToParent` | No portals — `popover="auto"` always renders in the top layer                 |
| `zIndex`               | No z-index — top layer handles stacking                                       |
| `strategy`             | No Popper.js — CSS Anchor Positioning handles positioning                     |

---

## File changes

### New files

| File                                                          | Purpose                                           |
| ------------------------------------------------------------- | ------------------------------------------------- |
| `top-layer/src/use-arrow-navigation/focusable.ts`             | Focusable element discovery via CSS selectors     |
| `top-layer/src/use-arrow-navigation/use-arrow-navigation.tsx` | Arrow navigation hook implementation              |
| `top-layer/src/use-arrow-navigation/index.ts`                 | Barrel re-exports                                 |
| `top-layer/src/entry-points/use-arrow-navigation.tsx`         | Separate entry point                              |
| `top-layer/src/popup/popup-trigger-function.tsx`              | `Popup.TriggerFunction` render-prop sub-component |
| `dropdown-menu/src/dropdown-menu-top-layer.tsx`               | Top-layer implementation of DropdownMenu          |

### Modified files

| File                                    | Change                                                                     |
| --------------------------------------- | -------------------------------------------------------------------------- |
| `top-layer/src/popover/types.tsx`       | Added `PopoverCloseReason` type; changed `onClose` signature               |
| `top-layer/src/popover/popover.tsx`     | Added capture-phase Escape keydown listener + `closeReasonRef`             |
| `top-layer/src/popover/index.tsx`       | Export `PopoverCloseReason`                                                |
| `top-layer/src/popup/types.tsx`         | Updated `onClose` to `(args: { reason }) => void` throughout               |
| `top-layer/src/popup/popup-context.tsx` | Updated `onClose` type in context                                          |
| `top-layer/src/popup/popup.tsx`         | Updated `handleClose` to forward reason                                    |
| `top-layer/src/popup/index.tsx`         | Added `TriggerFunction` to compound; exported `TriggerFunctionRenderProps` |
| `top-layer/src/index.tsx`               | Export `PopoverCloseReason`, `TriggerFunctionRenderProps`                  |
| `top-layer/package.json`                | Added `./use-arrow-navigation` entry point                                 |
| `dropdown-menu/src/dropdown-menu.tsx`   | Added `fg('platform-dst-top-layer')` early-return branch                   |
| `dropdown-menu/package.json`            | Added `@atlaskit/top-layer` dependency + `platform-dst-top-layer` flag     |

---

## Test coverage

| Category                                          | Count            |
| ------------------------------------------------- | ---------------- |
| `useArrowNavigation` unit tests                   | 42               |
| Dropdown-menu top-layer unit tests (gate enabled) | 12               |
| Existing dropdown-menu tests (legacy path)        | 23 (all passing) |

### Accessibility (top-layer path)

| A11y criterion            | Test | Notes                                                                                              |
| ------------------------- | ---- | -------------------------------------------------------------------------------------------------- |
| 1.3.2 Meaningful Sequence | ✓    | `dropdown-menu.spec.tsx` — no portal rendering                                                     |
| 2.1.1 Keyboard            | ✓    | `dropdown-menu.spec.tsx` — keyboard open (Enter), arrow navigation (ArrowDown/Up with wrap)        |
| 2.1.2 No Keyboard Trap    | ✓    | `dropdown-menu.spec.tsx` — Escape closes, Tab exits (not trapped)                                  |
| 2.4.3 Focus Order         | ✓    | `dropdown-menu.spec.tsx` — first item focused on keyboard open, focus returns to trigger on Escape |
| 2.4.7 Focus Visible       | ✓    | `dropdown-menu.spec.tsx` — `:focus-visible` on menu items during arrow navigation                  |
| 2.4.11 Focus Not Obscured | ✓    | `dropdown-menu.spec.tsx` — top-layer content not obscured                                          |
| 3.2.1 On Focus            | ✓    | `dropdown-menu.spec.tsx` — focus return to trigger does not re-open menu                           |

> **Note:** The browser tests for these criteria are in
> `dropdown-menu/src/__tests__/playwright/ff-testing/platform-dst-top-layer/dropdown-menu.spec.tsx`.

---

## Known gaps

| Gap                                | Impact                                                                                                                                                                                                                                                        |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Nested dropdown menus              | Covered in the top-layer unit and Playwright specs. A nested leaf click closes every menu (see Close-on-click).                                                                                                                                               |
| `shouldFitContainer`               | Supported — uses a `useEffect` to measure the trigger width and apply `minWidth` to the popover and menu content                                                                                                                                              |
| Integration/Playwright tests       | `ff-testing/platform-dst-top-layer/dropdown-menu.spec.tsx`, including "focus return on close" (each close with and without `returnFocusRef`).                                                                                                                 |
| Screen reader testing              | JAWS/NVDA/VoiceOver matrix not conducted                                                                                                                                                                                                                      |
| WebKit: item picked with the mouse | WebKit does not focus a button on click. The press on the item moves focus to the body before the menu closes, so nothing returns it. `fixme` in WebKit in the spec.                                                                                          |
| WebKit: modal opened from an item  | After the modal closes, focus is on the body, not the trigger. `fixme` in WebKit in the spec. It passes on the top-layer decisions branch (#529607), where the wrapper returns focus to the trigger before the modal opens; that change is not on master yet. |
| `onOpenChange` event parameter     | Fixed in slice D8 (#535103): the close reason is bridged to a synthetic event (see Focus management). The 2026-03-17 audit had accepted `null`, but consumers such as editor-common check `event instanceof KeyboardEvent` after Escape.                      |

---

## Visual behavior differences

VR tests were run comparing the legacy and top-layer rendering paths side-by-side using
`featureFlags: { 'platform-dst-top-layer': [true, false] }` to generate paired snapshots. 14
snapshots total (7 pairs).

### Bugs

#### 1. `shouldFitContainer` does not match trigger width — **FIXED**

**Severity: Medium**

In the legacy path, `shouldFitContainer` causes the dropdown content to stretch to match the width
of the trigger element (via Popper's `matchWidth` behavior). In the top-layer path, CSS Anchor
Positioning does not have a native equivalent to Popper's `matchWidth`.

**Fix:** A `useEffect` in `dropdown-menu-top-layer.tsx` measures `triggerRef.current.offsetWidth`
and applies `minWidth` to both the popover element and the inner menu content div. This runs when
the dropdown opens (when `isLocalOpen` changes to `true`).

**Status:** Fixed.

#### 2. Controlled `isOpen` does not survive light-dismiss

**Superseded 2026-11-03.** The menu is a `manual` popover that asks first. A controlled `isOpen`
that stays `true` keeps the menu open. See
[`../decisions/wrappers-ask-first-close.md`](../decisions/wrappers-ask-first-close.md). The text
below is history.

**Severity: Medium**

When `isOpen` is hardcoded to `true` (a controlled, always-open dropdown) and the user clicks
outside the popover, the browser's `popover="auto"` light-dismiss hides the popover element. In the
legacy path, the dropdown stays open because Popup's positioning is not tied to native popover
state. In the top-layer path, the popover closes and does not reopen.

This primarily affects:

- Examples and tests that use `isOpen` without an `onOpenChange` handler
- Consumers that use `isOpen` as a persistent-open prop (uncommon in production)

**Status:** By design — the DOM owns the dismiss. For `popover="auto"`, the browser controls
light-dismiss behavior. When the browser dismisses, `onClose` is called and the consumer must
respond by setting `isOpen` to `false`. If `isOpen` remains `true`, the DOM and React state will be
out of sync. This is the consumer's responsibility to handle. Consumers needing a permanently
visible popover should use `mode="manual"` instead.

### Intentional differences

#### 3. Multiple `popover="auto"` dropdowns cannot be open simultaneously

**Superseded 2026-11-03.** The menu is a `manual` popover, so opening another menu without a press
leaves it open, as on the legacy path. A press on another trigger is an outside press, so the open
menu asks to close. The text below is history.

In the legacy path, two dropdown menus with `isOpen` can be rendered and visible at the same time
(each is just absolutely positioned). In the top-layer path, `popover="auto"` elements auto-dismiss
each other — only the last opened popover remains visible.

This is **intentional** behavior of the Popover API. In practice, only one dropdown menu is ever
open at a time (the second opening dismisses the first). This matches expected UX. Examples that
render multiple `isOpen` dropdowns for demonstration purposes will show only one in the top-layer
path.

### Verified: no visual difference

The following scenarios were confirmed visually identical between legacy and top-layer:

- **Complex dropdown** (radio groups with separators and default-selected items)
- **Selection states** (checkbox selected, radio selected, item selected)
- **Default dropdown opened via click** (trigger + content appearance, positioning, shadow)
- **Loading state** (spinner indicator, container sizing)

The surface styles (`elevation.surface.overlay`, `elevation.shadow.overlay`, `radius.small`) match
between both paths.

### Summary table

| #   | Difference                          | Severity | Category    | Status    |
| --- | ----------------------------------- | -------- | ----------- | --------- |
| 1   | `shouldFitContainer` width mismatch | Medium   | Bug         | **Fixed** |
| 2   | Controlled `isOpen` light-dismiss   | Medium   | Bug         | Open      |
| 3   | Multiple simultaneous popovers      | Low      | Intentional | Accepted  |

---

## Out-of-scope a11y improvements

The following pre-existing accessibility issues in `@atlaskit/dropdown-menu` are **not addressed**
by the top-layer migration. They exist in both the legacy and top-layer paths:

- **GroupTitle uses `role="menuitem"` (WCAG 4.1.2):** `GroupTitle` renders with
  `role="menuitem" aria-hidden="true"`, but WAI-ARIA APG recommends `role="presentation"` for
  non-interactive group headings, with the group linked via `aria-labelledby`. This is a
  `@atlaskit/dropdown-menu` concern, not a layering concern.

- **No `role="separator"` on visual dividers (WCAG 1.3.1):** Menu group dividers are purely visual
  (`<hr>` or CSS border) and lack `role="separator"`. This is an `@atlaskit/menu` concern, not a
  layering concern.

---

### Visual regression test coverage

VR test file: `dropdown-menu/src/__tests__/informational-vr-tests/dropdown-menu-top-layer.vr.tsx`

All tests use `featureFlags: { 'platform-dst-top-layer': [true, false] }` to generate paired
snapshots for comparison. 14 snapshots total (7 pairs):

- Spacing (compact and default)
- Complex dropdown (radio groups with separators)
- Selection states (checkbox, radio, item)
- Should fit container
- Default dropdown opened via click
- Loading state (spinner)
- Loading to loaded transition

---

## Disabled item skipping behavior

> Decision (2026-03-17 audit): Accepted as an intentional improvement.

The top-layer path uses `getNextFocusable` from `@atlaskit/top-layer/focus` for arrow navigation,
which has a **broader** definition of "not focusable" than the legacy `FocusManager`:

| Attribute                | Legacy (skipped?)      | Top-layer (skipped?) |
| ------------------------ | ---------------------- | -------------------- |
| `[disabled]`             | ✅ Yes                 | ✅ Yes               |
| `[aria-disabled="true"]` | ❌ No (receives focus) | ✅ Yes               |
| `[tabindex="-1"]`        | Depends                | ✅ Yes               |
| `[aria-hidden="true"]`   | ❌ No (receives focus) | ✅ Yes               |

---

## Merge Risk Assessment

**Is it safe to merge this code to master, assuming the `platform-dst-top-layer` feature flag is
OFF?**

### Verdict

✅ **Safe to merge**

### Changes that execute WITHOUT the feature flag

1. **Top-level imports** (module load time):
   - `@atlaskit/top-layer` imported unconditionally in `dropdown-menu.tsx`
   - `dropdown-menu-top-layer.tsx` module imported unconditionally
   - **Risk level:** Low — `@atlaskit/top-layer` modules are side-effect-free (no top-level DOM
     access, no global state mutation)

2. **`useArrowNavigation` imports** — only used by `dropdown-menu-top-layer.tsx`, which only
   executes when flag is ON. The legacy `dropdown-menu.tsx` does not import or reference these
   modules.

3. **Bundle size increase** — standard for feature flag rollouts

4. **JSDoc `@deprecated` annotations** on props in `types.tsx` — no runtime behavior change

### Changes gated behind `platform-dst-top-layer`

- Early-return branch in `dropdown-menu.tsx` (line 116)
- Entire `DropdownMenuTopLayer` rendering pipeline (SelectionStore → Popup → Popup.TriggerFunction →
  Popup.Content)
- All top-layer-specific logic (CSS Anchor Positioning, arrow navigation, popover API handling)
- New files: `dropdown-menu-top-layer.tsx`, `use-arrow-navigation/*`, `popup-trigger-function.tsx`

### Residual risks (flag off)

**LOW.** The only unflagged runtime changes are:

- Imports of side-effect-free modules (`@atlaskit/top-layer` and its sub-modules)
- JSDoc annotations (no runtime impact)

Existing legacy rendering pipeline
(`SelectionStore → Popup → FocusManager → MenuWrapper → children`) remains unchanged. All 23
existing legacy tests pass.

### Risks when flag is turned on

When rolling out `platform-dst-top-layer=true`, expect these behavioral differences:

1. **Controlled `isOpen` does not survive light-dismiss** — when `isOpen` is hardcoded to `true` and
   user clicks outside, the popover closes and does not reopen (by design; `popover="auto"`
   behavior)
2. **Multiple simultaneous popovers not possible** — `popover="auto"` elements auto-dismiss each
   other; only the last opened popover remains visible (intentional Popover API behavior)
3. **`onOpenChange` event is `null` on close** — top-layer path passes `null` (native Popover API
   doesn't expose original DOM event); consumers must handle this
4. **Disabled item skipping differs slightly** — broader definition of "not focusable" (includes
   `aria-disabled="true"`, `aria-hidden="true"`, `tabindex="-1"`); this is an intentional
   improvement per WAI-ARIA

### Test confidence

✅ **High**

- 42 `useArrowNavigation` unit tests pass
- 35+ dropdown-menu unit tests pass (12+ new top-layer tests)
- 28+ browser tests pass (10+ integrated in Playwright)
- 14 VR tests pass (7 pairs comparing legacy vs top-layer)
- All 23 existing legacy tests pass — no regression on flag-off path

This is correct per WAI-ARIA — elements with `aria-disabled="true"` or `aria-hidden="true"` should
not be focus targets during arrow-key navigation. The real-world impact is negligible since menu
items typically use the HTML `disabled` attribute.
