# `Dialog`: initial focus does not count a scroll container that only the browser can focus

> Chrome's `showModal()` focuses a scroll container that comes before the first control. `Dialog`
> moves that focus to the first control, as Firefox and Safari do. This note has the rule, and why
> we keep it.

## Status

**Decided 2026-11-27** (user): one rule in `Dialog`, so that Chrome follows our standard focus
rules. Not one fix in each wrapper. **Reviewed 2026-11-30** (user): kept as built, after the
questions "do we need it, is it right for accessibility, and is it fighting the platform?" (see "Why
we keep the rule").

It ships with no gate (a `@atlaskit/top-layer` primitive change). The rule is
`setDialogInitialFocus` in `src/internal/set-dialog-initial-focus.tsx`. It uses the target of
`setInitialFocus` (`src/internal/set-initial-focus.tsx`) and the package's own list of focusable
elements. The show order that it depends on is in
[react-autofocus-and-focus-on-open.md](./react-autofocus-and-focus-on-open.md).

**Who gets the change (2026-11-27).** Each production render of the top-layer `Dialog` in the
monorepo is behind `platform-dst-top-layer` (`ModalDialog`, `Drawer` and the product callers), so
nothing changes while that gate is off. One caller has no gate: wac-web
`BitbucketPaymentRequiredScreen`. It pins `@atlaskit/top-layer` 6.7.0 from npm, so it gets the rule
on its next bump, and its `<dialog>` is the scroll container itself, so the rule does nothing there.
Spotlight uses `Popover` only.

## Problem

`showModal()` runs the browser's dialog focusing steps. Chrome counts a scroll container as
focusable, also with no `tabindex` and with focusable children. So when the content scrolls and the
scroll container comes before the first control, Chrome focuses the scroll container. Firefox and
Safari focus the first control, and so did the legacy `ModalDialog` (FocusLock). Seen in a
`ModalDialog` with a scrolling body and no close button, and in a Popup that shows as a modal.

## Why "focus is already inside" is not enough for a modal dialog

For a `Popover`, focus inside the layer after the content effects shows that the content chose it,
so `setInitialFocus` does nothing. For a modal `Dialog`, the browser always puts focus in the dialog
before we look, so "already inside" does not show that. The question is who put it there. The
focused element answers it:

| Focus after the content effects                                    | Result                                                         |
| ------------------------------------------------------------------ | -------------------------------------------------------------- |
| A control, or any element with a `tabindex` attribute              | Stays. The content chose it, or the browser chose a real stop. |
| A scroll container that is not a control and has no `tabindex`     | Does not count. Focus moves to the standard `dialog` target.   |
| The same, and the dialog has no `[autofocus]` or focusable element | Stays, so a keyboard user can scroll long text.                |
| An element in an open shadow root                                  | Stays, also when the host is a scroll container.               |
| Any other element (the `<dialog>` itself, a `<summary>`)           | Stays. It is the browser's own result.                         |

- **The standard `dialog` target** is the one that `Popover` uses for `role="dialog"`
  (`getInitialFocusTarget`): the first `[autofocus]` element that can take focus, else the first
  focusable element.
- **A control, or an element with a `tabindex` attribute** is an element in the package's own list
  (`focusableElementSelectors`). No second list.
- **A scroll container** is an element whose computed `overflow-x` or `overflow-y` is `auto` or
  `scroll`. This check keeps focus on elements that a browser can focus and that our list does not
  have, for example a `<summary>`.
- **Focus in a shadow root.** The document then reports the host as the focused element. The host
  does not have focus itself, so the rule does not apply, also when the host is a scroll container
  with no `tabindex` (`Dialog` reads `shadowRoot.activeElement` of the host). A closed shadow root
  cannot be seen: its host counts as the focused element, so the rule applies to a host that is a
  scroll container with no `tabindex`.
- **A `focus()` call on a scroll container with no `tabindex` does not count either.** Chrome always
  honours the call. Firefox honours it when layout is up to date, which it always is just after
  `showModal()`. WebKit never honours it. `Dialog` cannot tell the call from the browser's own
  choice, so in Chrome and Firefox focus moves to the standard target, and the three engines end the
  same. Content that wants focus on a scroll container in a `Dialog` sets a `tabindex` attribute on
  it.
- **A re-show (a Suspense or Activity reveal) applies the rule again.** `showModal()` runs again,
  and the layer puts focus back only on an element in its own list. So focus that the user moved to
  a scroll container with no `tabindex` (a Tab stop in Chrome when it holds no control) goes to the
  standard target after a re-show. Firefox ends the same with no rule: in plain HTML, after
  `close()` and `showModal()`, Chromium focuses the scroll container again and Firefox focuses the
  first control (the restore step of the layer is read from the code, not run). A mouse click on
  text in a scroll container puts focus on the `<dialog>` in all three browsers, so only keyboard
  focus is in this case. A scroll container with a `tabindex` keeps the focus. **Accepted** (user,
  2026-11-30): no change to the rule.
- **A scroll container with a `tabindex` attribute counts**, also when only the browser focused it.
  It is a Tab stop in every browser. `ModalDialog` sets `tabindex="0"` on a body that scrolls one
  frame after the open, so at the open the body has no `tabindex` and the rule applies.

## Once, at the show

The check runs once the dialog has shown and its content effects have run (the step where `Popover`
takes initial focus). So a React `autoFocus` field, or a `focus()` call in a ref callback or a
layout effect, has already taken focus, and `Dialog` does not move focus to another element first.
An `[autofocus]` attribute that a ref callback sets in that commit is the target, as before. No late
rule (G2): a field that mounts after the open, or an `[autofocus]` attribute that an effect sets
after the open, does not take focus.

## Why we keep the rule (reviewed 2026-11-30)

The answer: keep the rule as built. One half of it is a fix. The other half is a choice for one
result in all browsers.

### What the browsers do with no rule

Plain HTML with no React (Chromium 143, Firefox 144, WebKit 26). The scroll container overflows, and
nothing before it can take focus.

| Content                                             | Chromium: focus after `showModal()` | Chromium: is the scroll container a Tab stop? | Firefox and WebKit: focus after `showModal()` |
| --------------------------------------------------- | ----------------------------------- | --------------------------------------------- | --------------------------------------------- |
| A scroll container that holds a field               | Scroll container                    | No                                            | Field                                         |
| A scroll container with text, then a button         | Scroll container                    | Yes                                           | Button                                        |
| A scroll container with text, and nothing focusable | Scroll container                    | Yes                                           | `<dialog>`                                    |

- A scroll container that does not overflow does not take focus.
- A `tabindex="-1"` on the scroll container does not help: Chromium and WebKit then focus it.

### Do we need it?

- **A field in the scroll container: yes.** Chrome puts focus on the scroll container, and its own
  Tab order does not have that scroll container. Typing goes nowhere, and Tab cannot come back to
  that place. Legacy focused the field. Seen in VR: a form in a `ModalDialog` with a body that
  scrolls and no close button.
- **A fix at each callsite is not practical.** About 1,000 of the 3,000 product files that render a
  `ModalBody` have no close button in the file (2026-11-30, a text search, so a rough number). The
  problem needs a body that overflows at the open.
- **The content can still choose.** A control before the scroll container (a close button) or an
  `[autofocus]` attribute works in all three browsers with no rule. A React `autoFocus` field, and
  an element with a `tabindex` that takes focus, keep it.

### Is it fighting the platform?

- **In Chrome, yes.** The HTML dialog focusing steps take the first descendant that is sequentially
  focusable. For a descendant that is not, they take its scrollable region when it has one. Our
  reading: the specification allows Chrome's result, so it is not a Chrome bug. Firefox and WebKit
  do not do it.
- **In Firefox and WebKit, no.** The rule does nothing there. It makes Chrome match them.
- **Text, then a button.** The scroll container is a real Tab stop in Chrome (keyboard focusable
  scroll containers, Chrome 132), and it comes first. The rule moves focus off it only so that all
  browsers, and legacy, give one result. This half is a choice, not a fix.
- **If Chrome changes**, the rule does nothing: it only acts on focus that is on such a scroll
  container.
- **Other differences stay.** Chromium and WebKit also focus an element with `tabindex="-1"` that
  comes before the first control. Firefox does not. The rule does not touch that.

### Is it right for accessibility?

| Case                                       | With the rule                                                                                   | Against Chrome with no rule |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------- | --------------------------- |
| A field in the scroll container            | Focus is on a named control that Tab can reach.                                                 | Better                      |
| Text, then a button                        | Focus is on the button. The scroll container is still a Tab stop, one Shift+Tab away.           | The same value              |
| Text, and nothing focusable                | No change: focus stays on the scroll container, so the keys scroll it.                          | No change                   |
| A control far down in the scroll container | The control takes focus, and the start of the content scrolls out of view. Legacy did the same. | Worse                       |

The APG modal dialog pattern says that focus generally goes to the first focusable element. For long
content, it advises a `tabindex="-1"` on an element at the start of the content (the title, the
first paragraph) and focus on that element. Content that does this keeps that focus, so the last row
has a fix in the content.

### Options

1. **Keep the rule as built.** Chosen: one result in all browsers, and the same as legacy.
2. **Narrow the rule** to a scroll container that holds a focusable element. Not chosen: Chrome
   would then differ from Firefox, WebKit and legacy for text and then a button. No VR case showed
   that content, so neither option has a seen cost.
3. **No rule.** Not chosen: each form with a body that scrolls and no close button would need a
   change.

### Not verified

- What a screen reader says. In Chrome, focus moves twice in one task, as it does today when a React
  `autoFocus` field takes focus after `showModal()`.
- Safari. WebKit ran in Playwright.

## Results with the rule (Chromium 143, Firefox 144, WebKit 26)

| Content of the dialog                               | Chromium                       | Firefox    | WebKit     |
| --------------------------------------------------- | ------------------------------ | ---------- | ---------- |
| A scroll container with a field in it               | Field (was: scroll container)  | Field      | Field      |
| A scroll container with text, then a button         | Button (was: scroll container) | Button     | Button     |
| A scroll container with text, and nothing focusable | Scroll container               | `<dialog>` | `<dialog>` |

In Chromium, focus moves twice in the first two rows (the scroll container, then the target), in one
task and before paint.

## Known limits in Playwright WebKit (accepted 2026-11-30)

Measured on 2026-11-27 in Playwright WebKit 26, with the rule and with the rule turned off. Safari,
Firefox and Chromium were not run for these cases. The last row is a control: it has no loss.

| Case                                                                               | With the rule  | Without the rule |
| ---------------------------------------------------------------------------------- | -------------- | ---------------- |
| A closed nested layer before the first control: the dialog focuses its own control | Fails 30 / 30  | Fails 30 / 30    |
| StrictMode, first focusable element is a `<summary>`: focus return after Escape    | Lost 112 / 122 | Lost 74 / 122    |
| StrictMode, focus in a shadow root: focus return after Escape                      | Lost 0 / 30    | Lost 0 / 30      |

- **Nested layer.** Not from the rule. The test is a `fixme` for WebKit in
  `dialog-initial-focus.spec.tsx`.
- **StrictMode and a `<summary>`.** Focus goes to `<body>` after the close, not to the trigger. The
  loss is there without the rule, and the rule makes it more frequent. Likely cause: the rule reads
  the computed style of the focused element between `showModal()` and the extra `close()` of the
  StrictMode re-run. A build with the rule and no style read lost 11 of 16.
- **Accepted** (user): the extra `close()` of StrictMode runs in development only, and the case
  needs a dialog whose first focusable element is a `<summary>`. No change to the rule.

## What does not change

- **`Popover` and `applyInitialFocus`.** `showPopover()` does not focus a scroll container, and
  `getFirstFocusable` does not return one. Content that calls `focus()` on a scroll container with
  no `tabindex` keeps that focus where the browser honours the call: always in Chrome, in Firefox
  only when layout is up to date (it is not when the call comes just after `showPopover()`, so the
  popover takes its role focus), never in WebKit.
- **A `Dialog` whose first focusable element is not a scroll container**, a dialog in a dialog, a
  reopen, a re-show (StrictMode), and `ModalDialog autoFocus={ref}`.
- **Focus on the `<dialog>` itself.** `Dialog` does not look for a target then.

## Tests

See the "Tests" section of
[react-autofocus-and-focus-on-open.md](./react-autofocus-and-focus-on-open.md#tests):
`dialog-initial-focus.spec.tsx` and `set-dialog-initial-focus.test.tsx` in `top-layer`, and
`initial-focus.spec.tsx` in `modal-dialog`.
