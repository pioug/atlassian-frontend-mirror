# An AUI layer over a modal dialog goes into a modal dialog of its own

**Status:** Implemented 2026-12-07 (`src/internal/host-aui-layers-over-modal-dialog.tsx`). Since
2026-12-17 it is an export of its own, `hostAuiLayersOverModalDialog` from
`@atlaskit/top-layer/host-aui-layers-over-modal-dialog`, that a product calls behind
`platform-dst-top-layer`. Jira calls it; Confluence does not yet (see [Rollout](#rollout)). Checked
on a Jira staging site on 2026-12-16 (see [Tests](#tests)); not verified in Confluence.

## The problem

AUI (the legacy `AJS` library) shows a layer as a child of `<body>` and orders its layers with
`z-index`. With `platform-dst-top-layer`, `ModalDialog` is a native modal `<dialog>`. Everything
outside the topmost modal `<dialog>` is inert and paints under it (see
[legacy-layering-interlacing-hazards.md](../migrations/legacy-layering-interlacing-hazards.md),
rules 1, 12 and 14). So an AUI layer that opens while a modal is open is open in AUI, but nobody can
see it or use it. The first Escape closes it, with nothing to see.

The legacy `ModalDialog` allowed it: its focus lock stepped aside while an AUI blanket was visible
(`allowlistElements` in `modal-wrapper.tsx`), and AUI's `z-index` (3000) is above the modal (510).

Production use (2026-12-07, `origin/master`):

- The Jira issue modal counts open AUI dialogs and legacy Jira dialogs, and released the modal focus
  lock for them: `jira/src/packages/issue/aui-modal-stack-index/src/AuiModalStackIndex.tsx`,
  `FocusUnlock` in `jira/src/packages/issue/issue-view/src/IssueViewModal.tsx`, and
  `focusLockAllowlist` in `IssueModalContext.tsx`. Its README says that nested AUI dialogs need a
  check under the top-layer gate.
- Jira opens an AUI dialog2 itself: `AJS.dialog2().show()` in
  `jira/src/packages/platform/connect/src/showJQLEditor.tsx` (the JQL editor for Connect apps). No
  code in `jira/src` sends the events that `AuiModalStackIndex` counts (`on-before-aui-layer-show`,
  `legacyJiraDialogBeforeShow`), so the other callers are in legacy code outside this repository.
- Found on 2026-12-16 (code read, not run): every Connect dialog is an AUI dialog2. The Connect host
  (`@atlassian/atlassian-connect-js`, `src/host/components/dialog.js`) builds a
  `<section class="aui-layer aui-dialog2">` and shows it with `AJS.dialog2()`. The issue modal opens
  one from a Connect item in its header actions (`triggerWebItem` in
  `jira/src/packages/issue/issue-actions-menu/src/getConnectAction.tsx`), and a Connect app in a
  glance or a content panel of the issue view can open one with `AP.dialog.create()`. Jira's copy of
  AUI sends `on-before-aui-layer-show` from `Layer.show()`. Customers use this flow: HOT-99525
  (Sev2, June 2022) was a Connect dialog over the issue view that could not take focus.
- No other caller of `focusLockAllowlist` in Jira allows an AUI layer, and Confluence has no caller.
  But the legacy focus lock stepped aside for every product, so no prop was needed.

## Decision

A layer that AUI shows while a modal `<dialog>` blocks it moves into a modal `<dialog>` of its own
(the host), which `hostAuiLayersOverModalDialog` adds at the end of `<body>` and shows with
`showModal()`.

- The host shows after the open modal, so it is above it, and the layer in it is not inert. The
  modal under it is inert while the layer is open, as a page is under an AUI dialog.
- AUI's blanket moves into the host too, after the layer. A press on it still closes a layer that is
  not modal, and it still dims the page. The backdrop of the host is clear.
- AUI still owns the layer. Its Escape handler, its blanket press and its own controls close it. The
  host adds no key or focus code (see [Focus](#focus)).
- When AUI hides the layer, it moves back to `<body>`. When the host has no layer left, it closes,
  and the browser returns focus to the element that had focus when the host showed.
- A dialog that AUI shows from a hosted layer goes into a host of its own, above it, so that
  `showModal()` gives it focus and its close returns focus to the layer under it. A layer that is
  not a dialog (a dropdown2) goes into the top host.
- A layer that AUI hides is handled before a layer that shows, so a dialog that shows in the place
  of a hosted one gets a host of its own, and focus.
- With no modal `<dialog>` open, nothing moves. A layer that was open before the modal stays under
  it (see [dialog-covers-what-was-open-before.md](./dialog-covers-what-was-open-before.md)).
- With `platform-dst-top-layer` off, Jira does not call it, and nothing moves.
- A modal that closes while the layer is open does not change the layer: the host is not part of the
  modal.

The host is `<dialog closedby="none">` with no box of its own (`position: absolute` at the page
origin, no size, `overflow: visible`). AUI positions its layers and its blanket as it does in
`<body>`. A `<dialog>` needs a name, so the host takes the name of the first layer in it
(`aria-labelledby` or `aria-label`). `role="none"` is not an option: the accessibility rules of this
repository do not allow that role on a `<dialog>`.

### How it finds a layer

It reads the DOM only. AUI can load after hosting starts, and AUI's own show and hide events need
AUI's jQuery. So a listener on those events can miss a layer that shows soon after AUI loads. How
products load AUI is not checked.

- AUI sends the cancelable events `aui-layer-show` and `aui-show` on a layer before it shows it.
  They do not reach `document` for a layer that is not in the page yet.
- AUI appends a layer that is not a child of `<body>`, and appends a new blanket each time it dims
  the page. A `MutationObserver` on `<body>` (direct children only) sees both.
- Both come before AUI is done, so the work waits for a microtask. Then
  `AJS.LayerManager.global.indexOf()` tells if AUI shows the layer. It is the same in AUI 6.0.5
  (Jira), 7.10.6 (Confluence) and 9.12.2.
- While the host is open, a `MutationObserver` on it sees a layer hide or leave.

Any error stops hosting for the lifetime of the page and puts the layers back in `<body>`, where
they are as before this change. An empty host never stays open.

### Focus

Hosting moves no focus itself.

- On open, `showModal()` gives focus to the first control in the layer (the dialog focusing steps).
  AUI 9 then gives focus to its own choice in a timer, as it does without the host. AUI 6 and 7 give
  focus during the show, while the layer is still inert, so that call does nothing and the browser's
  choice stays. The two choices differ only when the first control in DOM order is not the first one
  in the content, then the footer, then the header.
- On close, AUI tries to return focus while the host is still open, which does nothing. Then the
  host closes, and the browser returns focus to the opener.
- A second dialog from a hosted dialog: AUI 6 and 7 give focus during the show, while it is inert.
  Its own host gives it focus, and on close returns focus to the control in the first dialog.
- When the opener is gone at the close, focus goes to `<body>`, as for any modal `<dialog>`. For
  example: the opener is in a `Popup`, and a press in the AUI layer is outside that `Popup`, so the
  `Popup` closes (see [outside-press-closes-every-layer.md](./outside-press-closes-every-layer.md),
  "Limit") and returns no focus (see [focus-loss-recovery.md](./focus-loss-recovery.md)). The legacy
  `Popup` returned focus to its trigger there. The owner accepted this as an expected difference on
  2026-12-09. No focus code for it.
- When the opener is a menu item that closes its menu, focus returns to where the menu left it (see
  [The opener is a menu item](#the-opener-is-a-menu-item)).

Measured with the `@atlaskit/modal-dialog` example and real AUI (Chromium, 2026-12-07):

| AUI    | Focus after open, legacy | Focus after open, top layer with hosting |
| ------ | ------------------------ | ---------------------------------------- |
| 6.0.5  | `<body>`                 | The first field of the AUI dialog        |
| 7.10.6 | `<body>`                 | The AUI dialog element (`tabindex="-1"`) |
| 9.12.2 | `<body>`                 | The first field of the AUI dialog        |

Escape with hosting closes the AUI dialog, then the popup, then the modal, one for each press. On
the legacy path the first Escape closed the AUI dialog and the popup together.

### The opener is a menu item

A product menu item often opens the legacy dialog, and the menu closes on the press. So the item is
gone when the legacy dialog closes.

The fixture is `ActionsMenu` in `examples/186-testing-aui-layer-over-dialog.tsx`: a menu in a
`Dialog`, set up as `DropdownMenuTopLayer` sets up its menu (`@atlaskit/dropdown-menu`,
`dropdown-menu-top-layer.tsx`). It is a copy, not the real component: `@atlaskit/dropdown-menu`
depends on `@atlaskit/top-layer`, so the real menu in a fixture here would add a dependency cycle.
What decides focus is the same: a `manual` `Popover` with `role="menu"` and `useManualLightDismiss`;
a press on an item runs the action of the item, then the code of the menu (in the same React
handler), which gives focus to the trigger when focus is in the menu or on `<body>`, and then closes
the menu by state. One item shows the legacy dialog in the press. The other shows it in a later
task, as a product that loads the legacy code first. An item is a `<button>` that does not cancel
`mousedown`, as a `DropdownItem` is (a `ButtonItem` of `@atlaskit/menu`, or a `Pressable`).

Measured on 2026-12-09 with the fake AUI (as AUI 6 and as AUI 9), in the Playwright builds of
Chromium, Firefox and WebKit, by keyboard and by pointer, with Escape and with the legacy dialog's
own button (48 runs):

| Engine and input                           | Focus after the legacy dialog closes |
| ------------------------------------------ | ------------------------------------ |
| Chromium and Firefox, keyboard and pointer | The menu trigger                     |
| WebKit, keyboard                           | The menu trigger                     |
| WebKit, pointer                            | The `<dialog>` that holds the menu   |

Focus is never lost to `<body>`. It returns to the element that had focus when the host showed, and
that is where the menu left it. The same press with no legacy dialog leaves focus on the same
element (a control run, 6 runs). WebKit does not give focus to a button on a press: the press on the
item moves focus to the `<dialog>`, so the code of the menu leaves it there. That row is for an item
that is a plain `<button>`. An item that cancels `mousedown` is not measured.

The real `DropdownMenu` is not checked here.

## Why this design

| Option                                                | Why not                                                                                                                                                                                                                                                                                                                       |
| ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Move the layer into the open `ModalDialog` `<dialog>` | React owns that element: an unmount takes the layer with it. `Dialog` wraps Tab over every control in the `<dialog>`, so Tab leaves the AUI dialog. Events in the layer reach React handlers of the modal and the product, which they never did. AUI 6 and 7 set `aria-hidden` on the React root, which then holds the layer. |
| Support `focusLockAllowlist`, or add a prop           | A native modal `<dialog>` has no allowlist. No new public API for a workaround.                                                                                                                                                                                                                                               |
| Make the modal non-modal while an AUI layer is open   | Changes the `Dialog` primitive, loses the top layer for the modal, and needs a manual `inert` scheme.                                                                                                                                                                                                                         |
| Show the AUI layer as a popover                       | A popover outside the topmost modal `<dialog>` is inert too.                                                                                                                                                                                                                                                                  |
| Bind AUI's jQuery events, or patch `LayerManager`     | They run in the same task as the show, so AUI's own focus call would work. But AUI must be loaded first, and AUI can load after hosting starts.                                                                                                                                                                               |
| Start hosting from `installAuiTopLayerInterop`        | Top-layer would read `platform-dst-top-layer`, and the Escape export would change for every caller. The owner wants AUI code in top-layer only in exports of their own (2026-12-17).                                                                                                                                          |
| Do nothing; each product moves its AUI dialogs        | Most code that opens an AUI layer over the Jira issue modal is legacy code outside this repository, so the product cannot change each caller.                                                                                                                                                                                 |

## Limits

- **Legacy Jira dialogs** (`.jira-dialog`, the heritage `FormDialog`) are not AUI layers. They are
  still inert under a top-layer modal. Their events (`legacyJiraDialogBeforeShow`) come from code
  that is not in this repository. This is a follow-up (owner decision 2026-12-09):
  [follow-ups/legacy-jira-dialog-over-modal.md](../follow-ups/legacy-jira-dialog-over-modal.md).
- **Confluence does not call it yet.** An AUI layer over a top-layer modal in Confluence is still
  inert.
- **A modal `<dialog>` with `platform-dst-top-layer` off** (a direct `Dialog` user, or a `<dialog>`
  that a product opens itself) gets no hosting, because Jira calls it only with the gate on. An AUI
  layer over it is inert, as before this change.
- **Connect inline dialogs** use `AJS.InlineDialog` (version 1), which AUI's layer manager does not
  show. They stay inert under a top-layer modal.
- **AUI flags** (`#aui-flag-container`, which AUI adds to `<body>`) and other legacy elements that
  AUI's layer manager does not show (for example a list or a tooltip that a legacy script appends to
  `<body>`) stay in `<body>`. One that opens from a hosted AUI dialog is inert.
- **Open `auto` and `hint` popovers close** when the host shows, as for any modal `<dialog>` that is
  not inside them (Chromium, 2026-12-07). A `manual` popover (`Popup`, `DropdownMenu`) stays open.
- **A layer in a modal `<dialog>` that is under another one** counts as usable, because the browser
  does not tell us the order of the top layer. A layer that opens while a design system modal is
  open above the host goes into the host, under that modal.
- **A DOM move loads an iframe again** in a browser without `moveBefore()` (Safari; Chrome 133 and
  Firefox 144 have it). The move comes one microtask after AUI puts the layer in the page, so no
  script in the iframe has run yet. A Connect dialog survives a second load (code read on
  2026-12-16, `@atlassian/atlassian-connect-js` 5.3.212 and `simple-xdm`): the host keeps the
  `event.source` of each `init` message, not the first `contentWindow`, and `AP.dialog.create()`
  adds its iframe only after the move. A Connect web item dialog has its iframe in the layer before
  the show, so it loads twice in Safari.
- **Something else closes a host** (`closedby="none"` stops the browser, so only a script can): the
  host and the hosts above it show again, in their order. Focus goes to the first control in the top
  one, not back to where it was. They also show above a modal that opened after them.
- **AUI 6 and 7, Shift+Tab on the first control:** focus leaves to the browser and comes back to the
  blanket, where AUI wrapped it to the last control before. Tab from the last control still wraps.
- **Assistive technology:** the host is a second dialog around the AUI dialog, with the same name. A
  screen reader can read the name twice. An AUI layer with no name leaves the host with no name.
- **The backdrop tint** of the host stays (10% black, the browser default) in a browser without
  constructed style sheets.

## Rollout

Owner decision, 2026-12-17: top-layer knows about AUI only in exports of their own. So hosting is an
export of its own, and a product calls it in its bootstrap behind `platform-dst-top-layer`. This
replaces the decision of 2026-12-09, in which `installAuiTopLayerInterop` read the gate and started
hosting.

- Jira calls it in `jira/src/entry/global-core.tsx`, next to `installAuiTopLayerInterop`, when
  `platform-dst-top-layer` is on.
- Confluence does not call it yet. It needs a check on a Confluence page first.
- With the gate off, Jira does not load it: no listener and no observer.
- With the gate on, a page has two `document` listeners (`aui-layer-show`, `aui-show`) and one
  `MutationObserver` on the direct children of `<body>`, for the lifetime of the page. The owner
  accepted the observer as built.
- A change of the gate needs a page reload.

## Tests

The tests use a fake AUI (`examples-utils/fake-aui.tsx`) that keeps the order of the real
`Layer.show()` and `Layer.hide()`, as AUI 6 and 7 or as AUI 9. Real AUI needs jQuery and the
network.

- `__tests__/unit/host-aui-layers-over-modal-dialog.test.tsx`: the utility, as AUI 6 and as AUI 9.
- `jira/src/entry/global.test.tsx`: Jira calls it with `platform-dst-top-layer` on, and not with the
  gate off.
- `__tests__/playwright/aui-layer-over-dialog.spec.tsx`, with the example
  `186-testing-aui-layer-over-dialog.tsx`: with and without hosting, a nested legacy dialog, a host
  that draws nothing (a clear backdrop and no box), and the menu item opener. CI runs it in Chromium
  only. Firefox and WebKit ran locally on 2026-12-09. On 2026-12-17, with one worker, WebKit failed
  focus checks in 6 of 26 tests, and in 6 of 22 with the spec and example from before these tests.
  Some fail with hosting off, or before any legacy layer shows. The cause is not confirmed.
- `__tests__/informational-vr-tests/aui-layer-over-dialog.vr.tsx`: the paint order. The legacy
  dialog and its blanket are over the `Dialog`, and a nested legacy dialog is over the first one.
- The `@atlaskit/modal-dialog` example `open-aui-from-popup-in-modal` calls the utility, as Jira
  does, with real AUI 9.12.2 from the network. The layer shows above the modal only with
  `platform-dst-top-layer` on, because only then is `ModalDialog` a modal `<dialog>`. The checks by
  hand below ran through `installAuiTopLayerInterop`, which then started the same hosting code.
  Checked by hand in Chromium on 2026-12-07 and again on 2026-12-09, also with real AUI 6.0.5 and
  7.10.6 (with jQuery 2.2.4) in place of 9.12.2: the dialog shows above the modal and takes input;
  Escape, its own button and a blanket press close it; it stays usable when the modal under it
  closes. With `platform-dst-top-layer` off, nothing moves and the page is as on the legacy path
  (real AUI 6.0.5 and 9.12.2). Checked again on 2026-12-17 through `hostAuiLayersOverModalDialog`,
  with real AUI 9.12.2: the dialog is in a host with a clear backdrop, takes focus and input, and
  one Escape closes only the dialog and gives focus back to its opener. With the gate off, no host
  is made.
- Jira staging, 2026-12-16, in Chromium, with `platform-dst-top-layer` on and the host code of this
  change put into the page by hand, over the issue modal (Jira's AUI 6.0.5). Without the host code,
  an AUI dialog does not show and takes no focus. With it: the dialog takes focus and input, one
  Escape closes only the dialog, and focus goes back to the issue modal; a second dialog from the
  first gets a host of its own and focus; a Connect dialog made by Connect's own
  `connectHost.dialog.create` (a fake app, so its iframe shows a 404) takes focus and clicks, and
  its Cancel button closes it and its host.
- Jira from this change, 2026-12-17: Jira served locally (`ap watch`) against the same staging site,
  in Chromium, with no code put in by hand. Jira's start-up called the utility (its once-per-page
  mark was set). Over the issue modal (AUI 6.0.5), an AUI dialog moved into a host, took focus and
  input, and one Escape closed only the dialog. The issue modal stayed open. With the "More actions"
  button of the issue modal as the opener, focus went back to it. With the summary edit button as
  the opener, focus went to the issue modal itself.

## Not verified

- A Confluence page (AUI 7.10.6), with its own CSS and scripts.
- A real Connect app in the iframe, and the Jira JQL editor. The second load in Safari is only read
  in code (see [Limits](#limits)).
- How legacy code creates its AUI layers (in the page before the show, or not). Both ways are
  covered by tests.
- The real `DropdownMenu` as the opener, and a product menu. The fixture is a copy of its setup.
- Real AUI in Safari and Firefox (the fake AUI passes in the Playwright builds of both).
- The Jira issue modal still mounts `FocusUnlock` (a `react-focus-lock`) while an AUI dialog is
  open. It is not needed on the top-layer path. Whether it harms is not checked.

## Related

- [follow-ups/aui-escape-prevent-default.md](../follow-ups/aui-escape-prevent-default.md): the
  Escape utility, `installAuiTopLayerInterop`.
- [migrations/modal-dialog-migration.md](../migrations/modal-dialog-migration.md),
  "`focusLockAllowlist` not supported".
- [follow-ups/legacy-jira-dialog-over-modal.md](../follow-ups/legacy-jira-dialog-over-modal.md):
  legacy Jira dialogs over a modal.
