# A layer in a node that React moves

> When React moves a DOM node (for example a row of a keyed list that is reordered), the browser
> resets the open layers inside it: a popover closes, and a modal `<dialog>` stops being modal. No
> event fires, so React is not told: `isOpen` stays `true`, and the reset causes no render.
> `Popover` and `Dialog` do not show the layers again, and do not watch the DOM for the move. The
> consumer owns a layer that must stay open there.

## Status

**Decided (2026-12-21).** No code change. It replaces #621488 (declined), which showed a moved
`Popover` again from a `MutationObserver`.

## Decision

1. **A layer does not repair a move.** When the browser closes a popover, or makes a `<dialog>`
   non-modal, because its node moved, `Popover` and `Dialog` do not show it again.
2. **A layer does not watch the DOM for a move.** No `MutationObserver` and no check on each commit,
   in `Popover`, in `Dialog` or in the wrappers.
3. **The consumer owns a layer that must stay open in a node that can move.** See
   [Consumers](#consumers).

This is the rule of [focus-loss-recovery.md](./focus-loss-recovery.md) for a second kind of native
state: a layer does not heal a change that has already happened.

## The browser

React reorders the children of a keyed list with `insertBefore()`. For a node that is already in the
document, that is a removal and an insertion. The browser resets the native state inside the node
and fires no events.

Probed on 2026-12-21 with plain DOM (no React) in Chromium 151 and WebKit 26.5 (Playwright). A list
item that holds the element moves to the end of its list:

| In the moved node     | After `insertBefore()`                                            | After `moveBefore()` (Chromium) |
| --------------------- | ----------------------------------------------------------------- | ------------------------------- |
| Open `manual` popover | Closed. No `beforetoggle` and no `toggle`                         | Open                            |
| Modal `<dialog>`      | `open` stays, but it is not modal now. No `close` and no `cancel` | Modal                           |
| Focused button        | Focus goes to `<body>`                                            | Keeps focus                     |

- **React is not told.** `Popover` learns of a native close from `beforetoggle` and `toggle`. With
  no event, it does not call `onClose`, `isOpen` stays `true`, and the reset causes no render. The
  move is itself a React commit, so a row that is not memoised renders in it. That render does not
  show the layer again, because `isOpen` did not change. Probed: the layer stays closed after the
  move and after a second render of the rows, in plain rows and in `React.memo` rows.
- **Which node React moves** (probed 2026-12-20, `react` 18.3.1 and 19.2.0): a row that moves down
  is inserted again itself. When a row moves up, React inserts again the rows that it passed.
- **React gives focus back, but not into a closed layer.** Measured: a button in a moved row keeps
  focus, and a button in a popover that the move closed does not (focus stays on `<body>`). The
  cause is read from the `react-dom` 18.3.1 source, not measured: after a commit, `restoreSelection`
  focuses the element that had focus before it, when that element is still in the document. An
  element in a closed popover cannot take focus.
- **The legacy path did not have this.** A legacy layer was a plain element, with no native open
  state to lose. `Popup`, `DropdownMenu` and `ModalDialog` also rendered in a portal on `<body>` by
  default, outside the node that moved. A top-layer layer renders in place.

## What a consumer sees

Probed on 2026-12-21 with `DropdownMenu` and `Popup` in a keyed list (Chromium):

- **A layer that is always open** (for example a drag handle in a popover): it stays closed.
- **A menu item that moves its own row:** no problem. The menu closes on the choice, and focus
  returns to the trigger.
- **A row that moves under an open menu** (for example a live update): the menu is gone and focus is
  on `<body>`. `isOpen` stays `true`, so the trigger keeps `aria-expanded="true"`, and the next
  press on it closes a menu that is already closed. The press after that opens it.
- **A `Popup` that moves its own row and stays open** (for example a toolbar with "Move up" and
  "Move down"): the popup is gone and focus is on `<body>`.

On the legacy path, the menu and the popup of the last two cases stay open, and the popup keeps
focus.

## Consumers

A consumer fixes this in its own code. No layer API is needed:

- **A layer that is always open in a row:** show it again after the move, and give focus back to the
  control in it when that control had focus. See #621626 (the Jira List row handle, open on
  2026-12-21). Two limits stay: the layer paints above the layers that opened after it, and a row
  that does not render stays closed until its next render.
- **A layer that stays open while its own action moves its node:** keep the layer out of the node
  that moves, or close it on the action.

## Why

- **There is no event.** A layer can find the change only if it watches the DOM, or if it checks its
  own state each time it renders.
- **A layer that shows itself again is not repaired.** In the probes, a `Popover` that showed itself
  again (from a `MutationObserver`, and from a check on each commit) was visible, but focus stayed
  on `<body>`: the focus restore of React runs in the commit, before a layout effect or an observer
  callback can show the layer. A show also puts the layer last in the top layer, so it paints above
  the layers that opened after it.
- **It is not a layer problem.** The move resets every kind of native state in the node. The
  platform has the fix: `moveBefore()` keeps all of it.
- **The always-open case is rare.** Of 61 direct `Popper` call sites in products, 2 are always open
  in a row that can be reordered (2026-12-21).

## Costs we accept

- A menu or a `Popup` that is open when React moves its node closes. Focus goes to `<body>`, and the
  trigger has the wrong `aria-expanded` until the next press. The legacy path kept it open.
- Each consumer with an always-open layer in a row that can move writes its own show.

## Rejected options

- **Show a moved `Popover` again from a `MutationObserver`** (#621488). One shared observer watched
  the whole document (`childList`, `subtree`) while a `Popover` was open. It brought back the layer
  but not focus, above the later layers. Every `Popover` user would pay for the watch, also the ones
  that are live today, because this package is not gated.
- **Check on each commit** (a layout effect with no dependency list that shows a closed layer
  again). It has the same limits, and it runs only when the component renders: a row in `React.memo`
  stayed closed until its next render.

## Known gaps

- Firefox was not probed (the local Playwright Firefox did not start).
- The modal `<dialog>` result is plain DOM. `Dialog` was not run in a React reorder, and no consumer
  is known.
- There is no count of the menus and popups that can be open when their row moves.

## Revisit when

- A stable `react` release moves nodes with `moveBefore()`, and our products use it. On 2026-12-21
  the `enableMoveBefore` flag is off on `main` and on in experimental builds only
  ([react#32549](https://github.com/react/react/pull/32549)).
- Safari ships `moveBefore()`. Chrome and Edge 133 and Firefox 144 have it. Until then, a move still
  closes the layer in Safari.
