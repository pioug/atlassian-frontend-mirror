# Focus returns after the commit

## Status

**Decided 2026-11-27** (user): "Dialog returns focus after the commit, as Popover does". **Design
chosen 2026-11-30** (user): the dialog closes in the commit, as before, and only the focus return
moves. A `manual` `Popover` has returned focus this way since 2026-11-03 (see
[`wrappers-ask-first-close.md`](./wrappers-ask-first-close.md), "Focus return"). This note gives the
reason for both.

## Decision

A layer that hides in a React commit returns focus in a microtask after that commit, not in the
commit.

- **`manual` `Popover`:** `hidePopover()` runs in the commit. It returns no focus. `Popover` returns
  focus to the opener in the microtask. The same is true for a nested `auto` or `hint` `Popover`
  (the browser returns focus only for the first popover in a stack), and for a `Popover` that
  unmounts while it is open (16 Dec).
- **`Dialog`:** the native `close()` runs in the commit, as before, and returns focus to the opener
  at once. `Dialog` then calls `blur()` on that element, still in the commit, and focuses it again
  in the microtask.

Both use the same queue, `internal/manual-hide/pending-focus-returns.tsx`: one waiting return for
each layer.

## Why

- **React drops the focus events.** React turns its event system off while it applies the changes of
  a commit (`prepareForCommit` to `resetAfterCommit` in `react-dom` 18.3). The cleanup of a layout
  effect runs in that part of the commit, and that is where a layer hides: `isOpen` turned `false`,
  or the layer unmounted. The browser sends `focus` and `blur` at once, so React does not see them.
  `onFocus` does not run on the opener.
- **A component that keeps its focus in React state then shows no focus.** Seen with a
  `react-select` that opens a modal: after Cancel or Escape the input has focus, but the select has
  no focus style. With the legacy `ModalDialog` it has the focus style.

- **The legacy path returns focus after the commit too.** `react-focus-lock` returns focus in a
  promise callback, so React sees it.

This was true for a `Dialog` that closes through `isOpen`, and for one that unmounts while it is
open. A `ModalDialog` inside `ModalTransition` takes the first path. A `ModalDialog` with no
`ModalTransition` takes the second.

## What is lost without it

Measured on 2026-11-30 with 17 kinds of opener (the element that has focus before a `ModalDialog`
opens). The modal closed from Cancel with the mouse, Cancel with the keyboard, and Escape, with and
without `ModalTransition`: on the top-layer path without this change, with it, and on the legacy
path. Chromium 143 for each row, and Firefox 144 and WebKit 26 for the rows that differ.

| Opener                                                                       | Without this change                                                                            | With it, and legacy |
| ---------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- | ------------------- |
| Select, DatePicker (`@atlaskit/react-select`)                                | Focus on the input, no focus indicator. Tab away and back heals it.                            | Indicator           |
| Select, then a mouse click on its value area                                 | The menu does not open, on the first click and on the second. The arrow and ArrowDown open it. | The menu opens      |
| An element whose focus style comes from React state                          | No focus indicator                                                                             | Indicator           |
| Text field, text area or searchable Select, after a mouse close, in Chromium | The field has focus, but typed keys are lost                                                   | Typing works        |
| Button with a `Tooltip`, after a keyboard close                              | The tooltip does not show                                                                      | The tooltip shows   |

- **The same on the three paths:** Button, IconButton, InlineEdit, Checkbox, Toggle, Radio, Range
  and Link.
- **A `DropdownMenu` trigger** has focus with and without this change. The legacy path leaves focus
  on `<body>`.
- **The click row is a wrong state, not a missing style.** The Select thinks that it has no focus.
  On a click it focuses its input and waits for a focus event (`onControlMouseDown`), but the input
  has focus already, so no event comes. Measured on 2026-12-01 on a build without this change and
  with a CSS-only focus border in `@atlaskit/react-select`: Chromium 143, Firefox 144, and WebKit 26
  without `ModalTransition`. The click on the arrow was checked in Chromium only. Not checked in a
  product.
- **A DatePicker opens its calendar again when focus returns,** with this change and on the legacy
  path. Without the change the calendar stays closed. One cell differs from legacy: in the
  Playwright build of WebKit, with `ModalTransition` and this change, the calendar stays closed.
- **The typing row is the browser's, not React's.** A plain `<dialog>` with no React does the same
  in Chrome 158 and Chromium 143 when the field holds text, and not in Firefox or WebKit: after a
  mouse press on a button in the dialog, the native close gives the field focus with no caret.
  `blur()` and `focus()` put the caret back, so this change fixes it. A browser test pins it. With
  `ModalDialog`, an empty text field and an empty searchable Select lost the typed key too.
- **A fix in each component does not cover this.** A native `focus` listener in
  `@atlaskit/react-select` (tried, not shipped) brings the Select indicator back. It does not call
  the consumer's `onFocus`, and it does nothing for the other rows. A CSS-only focus border in the
  component (tried, not shipped) only paints: the border is back, and the click row stays.
- **Not fixed by this change:** a `contenteditable` opener. After a mouse close in Chromium, and
  after each close in WebKit, the caret is at the start of the text. A plain `<dialog>` does the
  same. An editor restores its own selection (checked with the Editor, see below).

## Checked in real Safari, on React 19, with the Editor, and with VoiceOver

Measured on 2026-12-01, each as a comparison: without this change, with it, and on the legacy path.

- **Safari 27.0** (macOS 26.7, through `safaridriver`, with the window in focus).
  - `Dialog` with an opener that counts its React `onFocus` calls (a close through `isOpen`, an
    unmount, a timer and Escape, with and without the exit animation): React sees the focus return
    in 8 of 8 cases with the change, and in 0 of 8 without it.
  - `ModalDialog` with a Select opener (Escape, Cancel from the keyboard, Cancel with the mouse,
    with and without `ModalTransition`): with the change and on the legacy path the Select has its
    focus state and opens on a click, 6 of 6 each. Without the change it has neither, 0 of 6.
  - Safari does not put focus back in the closing dialog. After the close, a native listener sees
    one focus on the opener and no more. So the rule "or in the closed dialog" in step 3 is needed
    for the Playwright build of WebKit, not for Safari 27.
- **VoiceOver in Safari 27** (run by the user, with a screen recording that has no sound).
  `ModalDialog` with a button opener and a Select opener, with and without `ModalTransition`, on the
  legacy path and with the change. After each close the VoiceOver caption names the opener, and the
  captions are the same on both paths: they show no extra text from the focus, blur and focus on the
  opener. The user judged it okay.
- **React 19.2.0** (the examples built with `USE_REACT_NEXT=true`, version read in the page). Both
  specs pass with the change in Chromium, Firefox and WebKit: 183 tests, and the StrictMode cases
  are in them. Without the change 98 of them fail. So React 19 has the same gap, and the change
  closes it.
- **An Editor as the opener** (`@atlaskit/editor-core` with text; the caret in the middle of a line,
  or a word selected). A key opens a `ModalDialog` while the editor has focus. The editor's own help
  dialog is on the top-layer path and was run too. Chromium, Firefox, WebKit and Safari 27.
  - With the change, as on the legacy path: focus returns to the editor, the caret or the selection
    is kept, a typed character lands in the right place, and the editor's focus state is right.
  - The cost is as written below: a native blur listener and a native focus listener on the editable
    each run once more. What was measured is the same as on the legacy path: the focus state at the
    end, the number of focus state changes that React rendered, the selection, and the typed
    character. The editor had a small set of plugins.
  - The Editor listens with native listeners, so it does not have the React gap. Without the change
    it is right too in Chromium, Firefox and Safari. The Playwright build of WebKit loses focus
    without the change when the modal has an exit (`ModalTransition`, the help dialog).

## How `Dialog` does it

1. `hide` runs in the cleanup of a layout effect. It closes the dialogs inside, then calls
   `dialog.close()`. The browser returns focus to the opener.
2. If the close moved focus to an element outside the dialog, `Dialog` keeps that element and calls
   `blur()` on it. Focus is on `<body>`. React does not listen in this part of the commit, so it
   sees no focus and no blur.
3. In a microtask after the commit, `Dialog` calls `focus({ preventScroll: true })` on that element.
   React sees this focus.

The rule of step 2:

- **Focus that the close did not move stays where it is, with no blur.** For example, focus is in
  another modal above this dialog. The opener is inert behind that modal, so the native close cannot
  focus it.

The rules of step 3:

- **Focus that moved to another element since the close stays there.** For example a `focus()` call
  in an effect of that commit, or `ModalDialog` `shouldReturnFocus` with a ref.
- **Focus on `<body>`, or in the closed dialog, goes to the opener.** After its changes, React puts
  focus back on the element that had it before the commit, if that element can still take focus
  (`restoreSelection` in `react-dom`). In the Playwright build of WebKit (26), the closed dialog is
  still rendered for its exit transition, so there focus is back in the closed dialog. Safari 27
  does not do this (see above). Older Safari versions were not run.
- **A show of the same `Dialog` before the microtask returns the parked focus first** (a close and
  an open in one task, StrictMode). `showModal()` then records the opener, not `<body>`, as the
  element to return focus to.
- **Another layer that shows in the same commit runs the waiting returns first** (`runAll()` in
  `useSyncNativeOpen`), so it records the right element as its opener. This is the same rule as for
  a `manual` `Popover`.

All else is as before, because the native close did not move:

- The native events (`beforetoggle`, `toggle`, `close`), the `open` state and the exit animation.
- A close and an open in one task, and StrictMode.
- A `Dialog` that unmounts while it is open. It closes natively in the cleanup, while it is still in
  the document.
- Focus that the content lost before the close. The native `close()` of a modal returns focus to the
  opener in any case (user, 2026-11-30: keep this for an unmount too).
- Escape. `Dialog` asks `onClose`, the consumer sets `isOpen` to `false`, and the close runs in that
  commit, as for a button.

## Costs we accept

- **It depends on two behaviours of `react-dom`** (18.3): React does not listen for events while it
  applies a commit, and it puts focus back after its changes. The browser tests pin both. React 19.2
  does the same (source read, and run in the three browsers, 2026-12-01).
- **A listener that is not the React root sees more events on the opener:** focus, blur, focus. That
  is a native `focus` or `blur` listener, or a second copy of `react-dom`. In StrictMode
  (development only), React saw 3 focus and 3 blur events on the opener when a dialog mounted open
  (not measured without the change).
- **Focus is on `<body>` from the close to the microtask.** An effect of that commit that reads
  `document.activeElement` sees `<body>`. A jsdom test that checks focus on the opener in the tick
  of the close must wait for a microtask (an `await` in `act`, `user-event`, or `waitFor`). With
  Jest fake timers, `queueMicrotask` is a fake, so the return runs when the test advances the
  timers.
- **An opener in a closed shadow root can lose focus.** `Dialog` cannot see into a closed shadow
  root, so it calls `blur()` and `focus()` on the host. In a plain DOM probe with no `Dialog`
  (2026-12-01): with a host that cannot take focus, focus ends on `<body>` in Chromium and WebKit.
  With a host that delegates focus, focus goes to the first control in the host, in the three
  browsers. A native close alone returns focus to the opener. An opener in an open shadow root is
  fine. Not compared with the legacy path. Out of scope for now (user, 2026-12-01).
- **An opener in an iframe** ends with the same focus with and without the change (a plain DOM probe
  with no `Dialog`, 2026-12-01).
- **Not checked:** other screen readers (NVDA, JAWS), and Safari versions before 27.

## Rejected options

- **Leave it** as a known gap. Focus is on the right element, but the rows of "What is lost without
  it" stay: a Select with no indicator that does not open on a click, the consumer's `onFocus`, the
  tooltip, and the typed keys in Chromium.
- **Run the native close in a microtask after the commit.** Built and tested first (2026-11-27 to
  2026-11-30). The focus return is then all native. But a `Dialog` that unmounts while it is open
  has left the document by then, and the browser does not close a removed `<dialog>`: it fires no
  `beforetoggle`, `toggle` or `close`, and `open` stays set. So code that watches those events did
  not learn that the dialog was gone (the side navigation, `bindOpenLayerChange`), `Dialog` had to
  return focus itself and tell `DialogAwarePortal` with an event of its own, a close and an open in
  one task no longer closed the dialog, and jsdom tests had to wait for the `open` state too.
- **`blur()` and `focus()` on the opener after the commit.** React sees the focus, but the blur
  handlers of the opener run again (for example field validation).
- **Close in the body of the layout effect**, where React events are on. A dialog that unmounts
  still closes where the events are off.
- **Make the closed dialog inert at once**, so that React cannot put focus back in it. It broke a
  close and an open in one task in WebKit.

## Who gets it

`@atlaskit/top-layer` ships with no feature gate. The callers of `Dialog` in the monorepo are behind
`platform-dst-top-layer` (searched 2026-11-30): `ModalDialog`, `Drawer`, `Popup` (its modal below
`sm`), and the product callers that render `Dialog` themselves (the AVP side panel, four Confluence
upsell screens, nine Jira loading and upload screens). The wac Bitbucket payment screen has no gate,
but it pins `@atlaskit/top-layer` 6.7.0.

## Tests

Chromium 143, Firefox 144 and WebKit 26 (the Playwright builds), 2026-11-30.

- `__tests__/playwright/dialog-focus-return-timing.spec.tsx`: an opener that counts its React
  `onFocus` calls. A close through `isOpen` (from a press, a timer and a promise), an unmount, and
  Escape. The exit, a close and an open in one task, an open during the exit, another dialog that
  opens in the commit of the close, a dialog that closes below another open dialog, a dialog and a
  popover inside the dialog, an opener that was removed, focus that was lost before the close, focus
  on the `<dialog>` itself, StrictMode and Suspense.
- `@atlaskit/modal-dialog`,
  `src/__tests__/playwright/ff-testing/platform-dst-top-layer/focus-return-timing.spec.tsx`: a
  `react-select` opener and a button opener, Cancel and Escape, with and without `ModalTransition`,
  on the top-layer path and the legacy path.
- Both specs, "typed keys reach a text field opener": a text `<input>`, a `<textarea>` and an
  `@atlaskit/textfield` open the dialog from the keyboard, a mouse press on a button closes it, and
  typed keys go to the end of the field's text. Without this change the typed keys are lost in the
  mouse cases in Chromium. Firefox and WebKit keep the caret.
- `__tests__/unit/dialog-focus-return-timing.test.tsx`: smoke tests in jsdom.

At the closed `toggle`, Firefox and WebKit report no exit animation, with and without the change
(`animation-lifecycle.spec.tsx` skips them for the same reason: no `allow-discrete` for `display`).
So the case that reads the exit animation at the closed `toggle` runs in Chromium only.

**A note for browser tests.** In the Playwright build of WebKit, `focus()` on an element that was
inert behind a modal does nothing while a stylesheet of the page still loads. The examples site
loads a font stylesheet from a CDN. With that request still open, focus ended on `<body>` after each
close. With the request done or blocked, focus returned to the opener. The same happens without this
change (probed 2026-11-30). The two specs block that one request.
