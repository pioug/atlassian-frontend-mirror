# Decision: `Dialog` and `Popover` hold their content during the exit

**Date:** 2026-12-16. **Status:** decided by the user.

## Decision

A layer stays mounted for its exit animation after `isOpen` becomes `false`. For that time, `Dialog`
and `Popover` show the `children` from the last render with `isOpen={true}`, and not the `children`
they are given now.

Every layer that is built on them gets this: `Drawer`, `Popup`, `DropdownMenu`, `InlineDialog`,
`Select` menus, `Tooltip` and the layers that products build themselves.

The helper is internal (`src/internal/children-from-last-open.tsx`) and adds no props:

```tsx
export function ChildrenFromLastOpen({ isOpen, children }) {
	const [lastOpen, setLastOpen] = useState({ children });
	if (!isOpen) {
		return lastOpen.children;
	}
	if (!Object.is(lastOpen.children, children)) {
		setLastOpen({ children });
	}
	return children;
}
```

## Why

**The hold moves the foot gun from the common path to a rare one, and makes a miss mild.**

|                  | With no hold                                                     | With the hold                                                   |
| ---------------- | ---------------------------------------------------------------- | --------------------------------------------------------------- |
| Who is caught    | Anyone who closes a layer and changes its content in one update  | An author who wants the content to change during the exit       |
| How common       | Common: it is the natural code for a wizard, a form or a menu    | Rare: one known (the Create with Rovo modal)                    |
| What goes wrong  | The new content mounts and runs its effects (a fetch, analytics) | An exit style does not apply, or old content shows for the exit |
| Can the user act | Yes, the new content is real                                     | No, a closing layer is `inert`                                  |
| How you find it  | Often you do not                                                 | The first time you look at the exit                             |

- **The natural consumer code works.** `setIsOpen(false); setStep(0)` shows the old step until the
  layer is gone. Nobody has to know that the layer lives on for its exit.
- **`null` with the close keeps the content.** A layer that goes empty while it animates out looks
  broken.
- **A change by the owner from `onExitFinish` does not show** (`onCloseComplete` on `ModalDialog`
  and `Drawer`), also from a store that renders at once.
- **The legacy layers did this** (`ExitingPersistence` keeps the last open element), and product
  code relies on it.
- **Focus:** a press that removes the focused element and also closes the layer leaves the element
  in place, so the close returns focus to the trigger (see
  [focus-loss-recovery.md](./focus-loss-recovery.md)).

## Why in `Dialog` and `Popover`, and not in each layer component

- One rule for every layer. A new layer component cannot forget it, and a product that uses the
  primitives gets it too.
- A hold in each layer component fails silently for many: a layer that forgets it shows the fault
  only to a consumer that resets with the close. A hold in the primitives fails loudly for few: a
  layer author sees held markup the first time they test the exit.
- It needs no public API. A hold in the layer components needed a public helper.

It was first tried in the layer components (the first cut of PR 610122), and before that not at all
(the decision of 15 Dec: consumers reset on open). Both holds ran in CI before this decision (spike
PRs 611878 and 612117, declined).

## What is not held

- **Content that reads a store or a context itself.** The hold keeps props, not subscriptions. The
  legacy layers have the same limit. A consumer resets such a store when the layer opens (the Jira
  Plans wizard does).
- **Props of the host**, for example the placement of a `Popover` or the `xcss` of a `Dialog`.

## How to show other content for the close

Render the change first, and set `isOpen={false}` in a later render. The layer keeps what it
rendered last while it was open:

```tsx
// In `onClose`: change the content. Then close in an effect that follows.
onClose={() => setIsClosing(true)}
useEffect(() => { if (isClosing) { setIsOpen(false); } }, [isClosing]);
```

The two updates must be two renders: React puts the updates from one handler into one render, and
then the layer never renders the new content while it is open.

A layer author can also read a context from a provider outside the layer in a child component (the
Create with Rovo modal picks its slide out this way). A provider inside the layer is held too.

## Known costs

- **Released resources.** Held content can use something that the consumer released with the close,
  and its unmount cleanup runs later with old props. Example: a Relay query that the consumer
  disposes in its close handler. Release it on the next open, or in the `onCloseComplete` of a
  `ModalDialog` or a `Drawer`.
- **A layer inside a layer, when one update closes both.** The inner layer is in the content that
  the outer layer keeps, so it never gets `isOpen={false}`:
  - a `Popover` inside a `Dialog` goes away with the dialog, and does not report its exit (no
    `onClose`, no `onExitFinish`);
  - a `Dialog` inside a `Dialog` reports `onExitFinish`;
  - inside a `Popover`, the outer popover hides it, so it gets `onClose` and then reports its exit;
  - if the outer layer opens again during its exit, the inner layer does not show again. A nested
    layer that opens in the same commit as its parent is not a supported pattern (see
    [nested-layers-open-together-a11y.md](./nested-layers-open-together-a11y.md)).
- **`DialogScrollLock`.** A lock inside a `Dialog` is in the content that the dialog keeps, so the
  page stays locked for the exit and scrolls again when the exit ends. `ModalDialog` and `Drawer`
  did this before (they pass `isOpen={true}`). Before the hold, a lock with the `isOpen` of the
  dialog released the page in the close commit.
- **Tests.** A test that reads the DOM right after a close finds the old content. It waits for the
  exit to end.
- **No gate.** `@atlaskit/top-layer` ships with no gate, so a rollback is a revert. Product code
  that uses `Dialog` or `Popover` directly gets the hold when this ships.

## Options not taken

- **No hold in any layer.** Each consumer that changes content with the close then needs a change,
  and each one not found shows new or empty content in a closing layer.
- **A hold in the layer components only.** It leaves `Select` menus, `Tooltip` and direct users of
  the primitives live, and each new layer must remember it.
- **A Suspense freeze or `<Activity>`:** they hide the content.
- **A DOM clone or View Transitions:** they would cover store content, but they lose focus, iframes
  and canvas.
- **A callback that is safe for every reset:** four designs failed (see "`onExitFinish` callback" in
  [animations.md](../architecture/animations.md)). With the hold, a reset by the owner in the
  callback no longer shows.
