# Animations and visibility lifecycle

> How `@atlaskit/top-layer` coordinates controlled intent, native visibility, lifecycle phase, host
> mounting, and entry and exit animations for popovers and dialogs.

---

> **Which component to use:** Use `Popup` when you have a trigger button (browser manages
> visibility). Use `Popover` directly when you have a custom trigger lifecycle (hover, timers,
> external state) — `Popover` is unopinionated (visibility + animation only), so compose it with the
> `useAnchoredPopover` hook when you need anchor positioning. See [overview.md](./overview.md) for
> full examples.

## The CSS mechanism

### Entry: `@starting-style`

When a popover enters the top layer (via `showPopover()` or `dialog.showModal()`), CSS
`@starting-style` defines the initial values that the element transitions **from**. The browser
transitions from these starting values to the element's resting state.

```css
[data-ds-popover-slide-and-fade]:popover-open {
	opacity: 1;
	transform: none;
}

@starting-style {
	[data-ds-popover-slide-and-fade]:popover-open {
		opacity: 0;
		transform: translate3d(var(--ds-popover-tx), var(--ds-popover-ty), 0);
	}
}
```

The element starts at `opacity: 0` with a translate offset, then transitions to `opacity: 1` with no
transform. The browser handles the transition automatically when the element enters the top layer.

### Exit: `allow-discrete` on `display` and `overlay`

Normally, `display: none` (which is what happens when a popover closes) is not animatable — it snaps
instantly. `transition-behavior: allow-discrete` tells the browser to keep the element visible
during the transition so that other properties (like `opacity` and `transform`) can animate.

The `overlay` property is also transitioned with `allow-discrete` to keep the element in the top
layer during the exit transition (preventing it from falling behind other content).

```css
[data-ds-popover-slide-and-fade] {
	opacity: 0;
	transform: translate3d(var(--ds-popover-tx), var(--ds-popover-ty), 0);
	transition:
		opacity 175ms cubic-bezier(0.15, 1, 0.3, 1),
		transform 175ms cubic-bezier(0.15, 1, 0.3, 1),
		overlay 175ms allow-discrete,
		display 175ms allow-discrete;
}
```

When `:popover-open` is removed (via `hidePopover()`), the element transitions from the open state
(`opacity: 1`, `transform: none`) to the closed state (`opacity: 0`, translated), then `display` and
`overlay` snap to their closed values after the transition completes.

---

## The critical constraint: DOM persistence

**The DOM element must remain in the document for exit animations to play.**

CSS transitions require an element in the DOM to transition its properties. If React unmounts the
component (removes it from the DOM) at the same time as calling `hidePopover()`, the element is gone
before the browser can play the exit transition.

This is the fundamental tension between React's conditional rendering model (mount/unmount) and
CSS-driven exit animations (which need the element to persist).

---

## Two rendering patterns

### 1. Always-rendered (Popup compound pattern) — exit animations work automatically

In the `Popup` compound component, `Popup.Content` is always present in the component tree. The
`Popup.Trigger` calls `togglePopover()` to show/hide, and the browser manages visibility via
`:popover-open`. The element stays in the DOM at all times.

```tsx
<Popup placement={{ edge: 'end' }} onClose={handleClose}>
	<Popup.Trigger>
		<Button>Open</Button>
	</Popup.Trigger>
	{/* Always rendered — browser manages visibility */}
	<Popup.Content role="dialog" label="Example" shouldAnimate>
		<PopupSurface>Content here</PopupSurface>
	</Popup.Content>
</Popup>
```

**No glue code needed.** The browser handles the full lifecycle:

- Click trigger → `showPopover()` → entry animation via `@starting-style`
- Click outside / press Escape → `hidePopover()` → exit animation via `allow-discrete`
- Element stays in DOM throughout

### 2. Conditionally-rendered (mount/unmount pattern) — requires glue code

Some components use React state to conditionally render the popover/dialog. The component mounts
when it should be visible and unmounts when it should be hidden. This is the pattern used by:

- **Tooltip**: mounts `TopLayerTooltipPopup` when `state !== 'hide'`, unmounts on hide
- **Modal dialog**: wraps in `<ModalTransition>` (ExitingPersistence) which delays unmount

**Exit animation breaks** with naive conditional rendering because React removes the element from
the DOM before the CSS transition can play.

**The glue code pattern** (old approach, replaced by `isOpen` — see below):

> **This pattern is no longer recommended.** It is documented here for historical context. Use the
> `isOpen` prop instead, which handles the full exit animation lifecycle internally.

The old approach required every consumer to:

1. Keep the component mounted during exit (via intermediate state or ExitingPersistence)
2. Call `hidePopover()` or `dialog.close()` to start the CSS exit transition
3. Listen for `transitionend` (with a fallback timeout based on the shared exit safety-net timing)
4. When the transition completes, allow the component to unmount

**Tooltip (old):**

```
tooltip-manager calls hide() → setState('top-layer-exit') → component stays mounted
→ useLayoutEffect calls hidePopover() → CSS exit transition plays
→ transitionend fires → setState('hide') + finishHideAnimation() → component unmounts
```

**Modal-dialog (old):**

```
consumer sets isOpen=false → ExitingPersistence keeps mounted, isExiting=true
→ useLayoutEffect calls dialog.close() → CSS exit transition plays
→ transitionend fires → onExitFinish() → ExitingPersistence unmounts
```

---

## The `isOpen` prop

The glue code pattern described above has been replaced by the `isOpen` prop, which moves the full
exit animation lifecycle into the primitive itself. Consumers always render the element and control
visibility declaratively via `isOpen` — no glue code needed.

### API by component

`isOpen` is **required** on `Popover` and `Dialog`. `Popup.Content` receives it from context:

| Component       | `isOpen`         | Rationale                                                                                                                                                                                                                                                                                                               |
| --------------- | ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Popover`       | **Required**     | Core building block — consumers always have open/close state. Unopinionated: handles visibility and animation only. For anchor positioning, compose with the `useAnchoredPopover` hook. Has ARIA role enforcement and hint mode fallback. Making `isOpen` required eliminates mount-to-show / unmount-to-hide entirely. |
| `Popup.Content` | **From context** | Thin wrapper over `Popover` that reads `isOpen` and positioning from the `<Popup>` compound's context — the consumer doesn't pass it. Inside the compound, the browser is the source of truth via `togglePopover()`. For standalone usage (e.g. tooltip, spotlight), use `Popover` directly.                            |
| `Dialog`        | **Required**     | Same as `Popover`. Every consumer already controls dialog visibility; `isOpen` makes it declarative.                                                                                                                                                                                                                    |

### Required (`Popover` / `Dialog`)

Always render the element. Control visibility via `isOpen`:

```tsx
// Dialog — controlled by isOpen (host element unmounts after exit animation)
<Dialog isOpen={isDialogOpen} onClose={handleClose} label="Settings" shouldAnimate>
	<h2>Settings</h2>
	<p>Dialog content...</p>
</Dialog>

// Popover — controlled by isOpen (host element unmounts after exit animation)
<Popover isOpen={isTooltipVisible} shouldAnimate role="tooltip">
	<TooltipContainer>...</TooltipContainer>
</Popover>
```

> `shouldAnimate` is intentionally boolean-shaped: `true` enables the component's default top-layer
> motion and `false` / omitted disables animation. Use `enteringAnimationXcss` and
> `exitingAnimationXcss` when a composed component needs to override the phase-specific animation
> styles.

- `isOpen: true` → calls `showPopover()` / `showModal()`, entry animation plays via
  `@starting-style`
- `isOpen: false` → calls `hidePopover()` / `close()`, exit animation plays via `allow-discrete`
- The element stays mounted while open or exit-animating; it unmounts after exit completes so it
  does not leave an empty role-bearing element in the accessibility tree (see
  `notes/decisions/host-element-unmount-when-hidden.md`)
- The consumer never conditionally renders the primitive; the primitive owns host mount/unmount. The
  `@atlaskit/design-system/no-conditional-popover-or-dialog` ESLint rule reports
  `{isOpen && <Popover isOpen />}`. A layer mounted that way still returns focus and leaves the next
  Escape to the layer below, but its exit animation, held content and `onExitFinish` are lost
  (`__tests__/unit/unmount-while-open.test.tsx`).

### `Popup.Content` (thin context wrapper)

`Popup.Content` is a thin wrapper over `Popover` that reads `isOpen` and positioning from the
`<Popup>` compound's context — the consumer doesn't pass `isOpen`:

```tsx
// Inside Popup compound — isOpen comes from context, consumer doesn't pass it
<Popup>
	<Popup.Trigger>{(props) => <button {...props}>Open</button>}</Popup.Trigger>
	<Popup.Content shouldAnimate>
		<MenuItems />
	</Popup.Content>
</Popup>
```

For standalone usage (e.g. tooltip, spotlight), use `Popover` directly instead of `Popup.Content`:

```tsx
// Standalone usage — use Popover directly, not Popup.Content
<Popover role="tooltip" shouldAnimate isOpen={state !== 'hide'}>
	<TooltipContainer>...</TooltipContainer>
</Popover>
```

### Canonical visibility lifecycle contract

This section is the canonical lifecycle contract for `Popover`, `Dialog`, and
`useAnimatedVisibility`. Other architecture and decision documents should link here instead of
restating the transition rules.

Use these terms consistently:

- **Controlled intent:** the latest processed `isOpen` prop, stored as `controlledIntent` with the
  value `open` or `closed`.
- **Native visibility:** the browser-managed open or closed state of the popover or dialog.
- **Lifecycle phase:** `closed | entering | open | exiting`, stored as `phase`. The phase controls
  host mounting and phase-specific styles.
- **Host mounting:** the host and its children are mounted whenever `phase !== 'closed'`. They are
  unmounted only in the `closed` phase.
- **Animation enabled:** `willAnimate` is true when `shouldAnimate` is enabled and the user does not
  prefer reduced motion.

Controlled intent and native visibility can temporarily differ. For example, a browser-initiated
popover dismissal begins a native close while controlled intent can still be open. The lifecycle
phase coordinates that disagreement without treating it as a new controlled open request.

State cells use `phase/controlledIntent` notation. For example, `exiting/open` means the native
close is settling while controlled intent remains open.

| Current phase/intent           | Input                                   | Next state                                           | Important work                                                                                                              |
| ------------------------------ | --------------------------------------- | ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `closed/closed`                | `isOpen=true`                           | `entering/open` when animated, otherwise `open/open` | Mount the host in the same React commit; the component then calls `showPopover()` or `showModal()` in a layout effect.      |
| `entering/open`                | Captured entry animations settle        | `open/open`                                          | Remove entering styles. A following effect calls the latest `onEnterFinish` after the `open` commit.                        |
| `entering/open` or `open/open` | `isOpen=false`                          | Same phase with `controlledIntent=closed`            | Record controlled intent. The component calls `hidePopover()` or `close()`.                                                 |
| `entering/*` or `open/*`       | Native `beforetoggle(closed)`           | `exiting/*`                                          | Apply exit styles synchronously while keeping the host mounted. Cancel any previous exit settlement snapshot.               |
| `exiting/*`                    | Native `toggle(closed)`, animated       | `exiting/*`, then `closed/*`                         | Snapshot `host.getAnimations()`, wait for every `finished` promise to fulfill or reject, call `onExitFinish`, then unmount. |
| `exiting/*`                    | Native `toggle(closed)`, not animated   | `closed/*`                                           | Call `onExitFinish` immediately before the state transition. The host is still mounted during the callback.                 |
| `exiting/closed`               | `isOpen=true`                           | `entering/open` when animated, otherwise `open/open` | Cancel stale exit settlement and reopen. The component issues the matching native show command.                             |
| `closed/open`                  | No prop change                          | `closed/open`                                        | Remain natively closed. The consumer must update `isOpen` before a later open request can be observed.                      |
| Any phase                      | Event that does not apply to that phase | No change                                            | Ignore stale entry, exit, and native close events from an interrupted lifecycle.                                            |

The native event ordering is significant:

1. A component issues its native hide or close command after controlled intent becomes closed, or
   the browser initiates dismissal for an open popover.
2. `beforetoggle(closed)` is synchronous. It enters `exiting` before the browser queues `toggle`.
3. `toggle(closed)` is task-queued. This gives close-reason handling and native focus restoration a
   mounted host. Animated exits snapshot the host animations only at this point, after exit styles
   have been applied.
4. `onExitFinish` runs before the `closed` state update, so callback code can still read the host.
5. The `closed` commit unmounts the host and its children.

#### Interruptions and edge cases

- **Close during entry:** `beforetoggle(closed)` changes `entering` to `exiting`. Cleanup cancels
  the entry snapshot, so it cannot call `onEnterFinish` or move the lifecycle back to `open`.
- **Reopen during exit:** an open request from `exiting/closed` starts a fresh entry, or moves
  directly to `open` without animation. The pending exit snapshot is cancelled, so it cannot call
  `onExitFinish` or unmount the reopened host.
- **Reopen before the closed `toggle`:** the host stays mounted. The later native events are either
  cancelled by the new `beforetoggle` or ignored because their action is stale for the new phase.
- **Browser dismissal while `isOpen` is still true:** entering `exiting/open` is not mistaken for a
  new open request. This allows the consumer's `onClose` update to set `isOpen=false`. If the
  consumer leaves it true through exit completion, the lifecycle remains `closed/open`; the Popover
  does not reopen until the prop changes to `false` and then back to `true`.
- **Animation cancellation:** `Promise.allSettled` treats fulfilled, cancelled, and rejected
  animation promises as settled. One cancelled animation cannot strand the lifecycle.
- **No active animations or no `getAnimations` support:** the captured list is empty and settles in
  a microtask. The native closed `toggle` is still required before exit settlement begins.
  - **Testing in jsdom:** that microtask is a native promise job (`Promise.allSettled([])`), which
    Jest fake timers do not drain. After the polyfill's task-queued `toggle` has fired, a
    synchronous `act(() => jest.runOnlyPendingTimers())` returns before `onExitFinish` runs and
    before `closed` unmounts the host. Use `flushPopoverExit()` from
    `@atlaskit/top-layer/testing/flush-popover-exit` (or `waitForTooltipToHide()` from
    `@atlaskit/tooltip/testing`) to run the pending timers and yield once inside an async `act`.
    Browsers are not affected.
- **Animation preference changes:** reduced motion is treated as animation disabled. If animation
  becomes disabled before the closed `toggle`, that toggle settles the exit without creating an
  animation snapshot.
- **Callback changes:** refs hold the latest `onEnterFinish` and `onExitFinish`, so an in-flight
  lifecycle does not call obsolete callback props.
- **External unmount:** effect cleanup cancels settlement and removes native listeners. No pending
  animation promise can call a lifecycle callback after unmount.

### Children lifecycle

Children follow the lifecycle phase rather than controlled intent directly:

- **`entering` or `open`:** the host and children are mounted.
- **`exiting`:** the host and children remain mounted while the native close handshake and any exit
  animations settle.
- **`closed`:** the host and children are unmounted.

This gives consumers conditional rendering while preserving the DOM persistence required for exit
animations and native focus restoration. Consumers always render the React primitive and update
`isOpen`; the primitive owns host and child mounting.

**Content during the exit.** `Dialog` and `Popover` put their `children` in an internal helper
(`src/internal/children-from-last-open.tsx`). While the layer closes, the content stays as it was in
the last render with `isOpen={true}`:

- `null` or new content with the close (for example, a wizard that goes back to its first step): the
  old content stays, and the new content does not mount.
- A reopen during the exit: the live content shows at once.
- It keeps props, not subscriptions. Content that reads a store or a context itself still renders a
  change.
- To show other content for the close, render the change first, and set `isOpen={false}` in a later
  render.

Why, what is not held and the known costs:
[content-hold-during-exit.md](../decisions/content-hold-during-exit.md).

### `onExitFinish` callback

`onExitFinish` fires when the exit animation completes (or immediately for non-animated closes).
This signals to consumers that the close lifecycle is fully done. `ModalDialog` and `Drawer` expose
it as `onCloseComplete`.

`onExitFinish` runs when the exit settles, just before the `closed` commit, so the host is still
mounted. While `isOpen` is `false`, the layer still shows the content from its last open render then
(see "Content during the exit"), so a change to `children` made in the callback does not show, also
from a store that renders at once (`useSyncExternalStore`, `react-sweet-state`). Content that reads
a store itself still renders the change, as in the legacy layers: a consumer resets such a store
when the layer opens.

Four designs tried to make the callback itself a safe place for a reset. They did not work, so they
are not tried again:

- **The unmount and the callback in one `flushSync`.** With no animation, the unmount then runs
  before the task-queued `toggle` of a popover inside the layer, so the owner of that popover does
  not hear `onClose`.
- **The callback after the `closed` commit, in an effect.** An inner layer whose outer layer
  unmounts in that commit never reports its exit, and a consumer callback inside an effect can start
  React work during a commit.
- **A flag that stops the layer from rendering its host after the callback.** It only helps when the
  reset renders the component that renders the layer. Content that reads a store itself still
  renders.
- **The callback after the unmount, from a promise job** (spike PR 611125). No reset content mounts,
  for every kind of reset. But the callback comes at least one React task later. A `Tooltip` that
  shows again in that gap never gets `onHide`, and a state update in the callback can land after a
  test has stopped waiting.

Used by:

- **Tooltip**: calls `finishHideAnimation()` to complete the tooltip-manager lifecycle
- **Modal-dialog**: calls `onCloseComplete` and signals `ExitingPersistence` to unmount

### Behavior summary

- **Controlled intent becomes open:** the host and children mount, the primitive issues its native
  show command, and the entry animation plays when enabled.
- **Controlled intent becomes closed:** the primitive issues its native hide or close command. The
  closed `toggle` and animation settlement complete before `onExitFinish` fires and the host and
  children unmount.

> **Note:** There is no "uncontrolled" mount-to-show mode. `Popup.Content` only calls
> `showPopover()` when `isOpen` is `true` (from context). For standalone popover usage (e.g.
> tooltip, spotlight), use `Popover` directly with an explicit `isOpen` prop.

### Type enforcement

`Popover` and `Dialog` require `isOpen` at the type level — you cannot use them without it.

`Popup.Content` does not accept `isOpen` as a prop — it reads it from the `<Popup>` compound's
context. For standalone usage (e.g. tooltip, spotlight), use `Popover` directly, which requires
`isOpen`.

### Zero cost for non-animation users

When `isOpen` is provided without `shouldAnimate`, no animation styles are applied. The native
show/close handshake and host-mounting lifecycle still run, but the closed `toggle` settles the exit
without capturing an animation snapshot. Consumers who enable `shouldAnimate` additionally pay the
cost of snapshotting `getAnimations()` and awaiting every animation's `finished` promise.

### Why `isOpen` is required on `Popover` / `Dialog`

- `Popover` is the core building block (unopinionated — visibility + animation only, with ARIA role
  enforcement and hint mode fallback). For anchor positioning, compose with the `useAnchoredPopover`
  hook. `Popup.Content` is a thin context wrapper over it. `Dialog` is the modal equivalent.
- Every consumer already has open/close state — `isOpen` makes it declarative
- Eliminates the mount-to-show / unmount-to-hide pattern entirely
- No glue code for exit animations: just set `isOpen={false}`, the primitive handles the rest
- Zero overhead for non-animation users: when `shouldAnimate` is not provided, `isOpen={false}`
  hides instantly

### Alternatives considered

We evaluated several alternatives before landing on `isOpen`. Each was rejected for specific
technical reasons documented below.

#### 1. View Transitions API (`document.startViewTransition()`)

The View Transitions API captures a screenshot of old state, applies a DOM mutation, then
cross-fades via `::view-transition-old` / `::view-transition-new` pseudo-elements. The consumer
would use conditional JSX and wrap state changes in `startViewTransition()`:

```tsx
// Consumer pattern — conditional JSX with view transition on close
{
	isOpen && <Popover>Content</Popover>;
}

// To close with animation:
document.startViewTransition(() => {
	flushSync(() => setIsOpen(false)); // React unmounts the popover
});
// Browser cross-fades old snapshot → empty space
```

**This approach does work technically.** View Transition pseudo-elements render above other content,
and the snapshot is captured _before_ `flushSync` removes the element from the DOM. A toast
component using this exact pattern (conditional JSX + `popover="manual"` + View Transitions)
successfully animates entry and exit. The pattern is:

```tsx
function viewTransition(update: () => void) {
	document.startViewTransition(() => flushSync(update));
}

// Show: viewTransition(() => setToast(args))
// Hide: viewTransition(() => setToast(null))
```

**Why we chose `isOpen` + `@starting-style` / `allow-discrete` instead:**

1. **The caller must own the transition, not the primitive.** View Transitions require wrapping the
   state change in `document.startViewTransition(() => flushSync(...))`. This means every consumer
   must remember to use this pattern — the primitive itself cannot enforce it. If a consumer forgets
   and writes `setIsOpen(false)` directly, the element disappears instantly with no animation.
   Silent failure. With `isOpen`, the primitive owns the full lifecycle — the consumer just sets a
   boolean and the exit animation plays automatically.

2. **`flushSync` is an advanced API.** Pushing `flushSync` onto every consumer is an ergonomic tax.
   It opts out of React's batching and can cause performance issues if misused. `isOpen` keeps the
   consumer API simple: pass a boolean, done.

3. **No per-element control.** View Transitions apply to the entire document by default. Each
   animated element would need a unique `view-transition-name` to isolate its transition from others
   on the page. With multiple popovers, tooltips, or dialogs, this requires dynamic name generation
   and cleanup.

4. **Entry animations still need `@starting-style`.** View Transitions for entry would flash the old
   empty state before transitioning to the new state with the popover. `@starting-style` is the
   correct CSS mechanism for entry animations of top-layer elements. Since we need `@starting-style`
   for entry anyway, using `allow-discrete` for exit keeps both directions in the same CSS-native
   mechanism — one system instead of two.

5. **Platform alignment.** `@starting-style` + `allow-discrete` is the CSS spec's _intended_
   mechanism for animating top-layer entry/exit (see CSS Transitions Level 2). View Transitions are
   designed for document-level content transitions (page navigations, layout changes). Using them
   for individual component lifecycle is possible but not the intended use case.

|                          | `isOpen` + CSS                      | View Transitions                                  |
| ------------------------ | ----------------------------------- | ------------------------------------------------- |
| Who owns exit lifecycle? | Primitive (declarative)             | Consumer (imperative)                             |
| Consumer API             | `isOpen={false}`                    | `startViewTransition(() => flushSync(...))`       |
| Failure mode             | Can't forget — primitive handles it | Silent — no animation if consumer forgets wrapper |
| Entry mechanism          | `@starting-style` (same system)     | Separate — still needs `@starting-style`          |
| Per-element isolation    | Automatic (CSS on the element)      | Needs unique `view-transition-name`               |

**Verdict:** View Transitions are a viable mechanism for top-layer exit animations (proven in
practice with a toast component), but they push lifecycle ownership to the consumer via
`startViewTransition` + `flushSync`. `isOpen` + `allow-discrete` keeps the primitive in control,
uses a single CSS-native system for both entry and exit, and has simpler consumer ergonomics.

#### 2. Wrapper component (`<AnimatePresence>` / `<PopoverAnimation>`)

A wrapping component that intercepts unmounting to delay DOM removal during exit animations:

```tsx
// Hypothetical consumer API
<PopoverAnimation shouldAnimate>{isOpen && <Popover>Content</Popover>}</PopoverAnimation>
```

The wrapper would detect when its child disappears, keep a clone rendered during the exit animation,
then remove it after `transitionend`.

**Why it converges back to `isOpen`:**

1. **The wrapper needs the same boolean signal.** To know _when_ to start an exit animation, the
   wrapper must detect that the child has been removed. It does this by comparing previous and
   current children — which requires the consumer to pass a conditional (`{isOpen && ...}`). The
   boolean that drives the conditional _is_ `isOpen`. The wrapper just processes it one level up.

2. **Child cloning is fragile.** To keep a "ghost" of the exiting child rendered, the wrapper must
   clone the React element tree. This breaks with:
   - Refs (the clone has different ref targets)
   - Context (the clone may read stale context)
   - Effects (the clone's effects re-run or don't clean up correctly)
   - Keys (React may reconcile the clone incorrectly)

3. **Added weight for all consumers.** The wrapper component, its diffing logic, and its clone
   management add bundle size and runtime cost for _every_ consumer — even those not using
   animations. With `isOpen`, non-animated usage is a simple `showPopover()`/`hidePopover()` call
   with zero overhead.

4. **`hidePopover()` must be called, not just DOM tricks.** For `popover` elements, the browser
   manages top-layer membership. Simply keeping a clone in the DOM doesn't keep it in the top layer.
   The wrapper would need to call `hidePopover()` on the _real_ element (not the clone) to trigger
   the CSS exit transition. But if the real element is being unmounted by React… it's gone. The
   wrapper can't call methods on unmounted elements.

5. **Diverges from the platform model.** The browser's `popover` API is inherently stateful: an
   element is either showing (`:popover-open`) or not. `isOpen` maps directly to this state. A
   wrapper component adds an abstraction layer that obscures this mapping.

**View Transitions variant:** Could a wrapper use View Transitions internally instead of cloning?

```tsx
<AnimatedPopover shouldAnimate>{isOpen && <Popover>Content</Popover>}</AnimatedPopover>
```

The wrapper would detect children disappearing, temporarily re-render the old children to get them
back in the DOM, then call `startViewTransition(() => flushSync(() => remove))`. This avoids cloning
— but introduces two new problems:

- **Double mount.** The old children re-mount briefly for the screenshot, firing all their effects a
  second time (focus management, analytics, `showPopover()`).
- **One-frame flash.** Between re-rendering old children and `startViewTransition`, there's a frame
  where the popover is visible before the transition captures it.

The root cause: View Transitions need the old DOM present _when called_. In React, by the time a
wrapper detects its children changed, the commit is done. Re-creating old state means re-mounting.
The toast pattern works because the _state owner_ wraps the change in `startViewTransition` — a
wrapper can't do this because it doesn't control the parent's state change.

| Approach                   | Clone issues?          | Double mount?         | Flash?       | Enforceable?              |
| -------------------------- | ---------------------- | --------------------- | ------------ | ------------------------- |
| ExitingPersistence (clone) | ❌ Breaks refs/context | ✅ No                 | ✅ No        | ✅ Yes                    |
| VT wrapper (re-render old) | ✅ No clones           | ❌ Effects fire twice | ❌ One frame | ✅ Yes                    |
| VT at call site            | ✅ No clones           | ✅ No                 | ✅ No        | ❌ Consumer must remember |
| `isOpen` prop              | ✅ No clones           | ✅ No                 | ✅ No        | ✅ Yes                    |

**Verdict:** A wrapper component either converges to `isOpen` (just relocated), uses fragile child
cloning (ExitingPersistence), or uses View Transitions with double-mount and flash problems. None
improve on `isOpen`, which avoids all of these issues by keeping the element mounted.

#### 3. Imperative ref methods (`show()` / `hide()`)

```tsx
const ref = useRef<PopoverHandle>(null);
ref.current?.show(); // entry
ref.current?.hide(); // exit
```

**Why not:** Not React-idiomatic. Consumers must manage refs and call methods at the right lifecycle
point. Easy to get wrong (calling `hide()` after unmount, forgetting to call `show()`, race
conditions between React renders and imperative calls). `isOpen` is declarative — React handles the
timing.

#### 4. ExitingPersistence pattern (existing `@atlaskit/motion`)

The existing `ExitingPersistence` component delays unmounting by cloning exiting children:

```tsx
<ExitingPersistence>
	{isOpen && (
		<FadeIn>
			<Content />
		</FadeIn>
	)}
</ExitingPersistence>
```

**Why not:** Heavy. Requires cloning the entire child tree during exit. Doesn't work with CSS
`allow-discrete` (uses JS-driven keyframe animations instead). Adds `@atlaskit/motion` as a
dependency. The top-layer package's CSS-native approach is lighter and more performant.

#### 5. Always-rendered with no visibility API

Keep the element always rendered and let the browser manage everything:

```tsx
<Popover>{content}</Popover> // always in DOM, no isOpen
```

**Why not:** The element would call `showPopover()` on mount and be visible immediately. There's no
way for the consumer to say "render this but don't show it yet." The `Popup` compound solves this
because the trigger calls `togglePopover()` (and `Popup.Content` reads state from context), but
`Popover` and `Dialog` used directly have no trigger — they need explicit open/close control via
`isOpen`.

#### 6. Other alternatives that don't change the conclusion

**Web Animations API (WAAPI):** WAAPI was considered for the transition itself; it still requires
DOM persistence and a visibility signal, so it doesn't avoid the need for `isOpen`.

**React 19 `useTransition`:** `useTransition` defers updates but does not keep the element in the
DOM, so it doesn't solve the exit animation constraint.

#### Summary

| Alternative              | Core problem                                                                                                  |
| ------------------------ | ------------------------------------------------------------------------------------------------------------- |
| View Transitions API     | Viable but pushes lifecycle to consumer via `startViewTransition` + `flushSync` — silent failure if forgotten |
| Wrapper component        | Converges to `isOpen` or uses fragile child cloning that breaks top-layer semantics                           |
| Imperative refs          | Not declarative; error-prone timing                                                                           |
| ExitingPersistence       | Heavy JS-driven approach; doesn't leverage CSS `allow-discrete`                                               |
| No visibility API        | Can't express "rendered but not yet visible"                                                                  |
| WAAPI                    | Changes motion implementation, not lifecycle — still needs DOM persistence + `isOpen`                         |
| React 19 `useTransition` | Defers updates, doesn't keep element mounted — doesn't solve exit constraint                                  |

`isOpen` is the minimal, correct abstraction. It maps directly to the browser's `showPopover()` /
`hidePopover()` / `showModal()` / `close()` APIs, keeps exit animations CSS-native via
`allow-discrete`, and adds zero overhead for non-animated usage.

### Migrations completed

- **Tooltip:** replaced `'top-layer-exit'` state machine glue + `exitingRef` guard + `transitionend`
  listener with `isOpen={state !== 'hide' && state !== 'top-layer-exit'}`. The ~70 lines of exit
  animation glue code in `TopLayerTooltipPopup` (manual `hidePopover()`, `transitionend` binding,
  fallback timeout) were removed. Tooltip now uses the `onExitFinish` callback from `Popover` to
  call `finishHideAnimation()` when the exit animation completes.
- **Modal-dialog:** replaced ExitingPersistence glue (manual `dialog.close()` + `transitionend` +
  `bind()` listener) with `isOpen={!isExiting}` on `Dialog`. The `onExitFinish` callback from
  `Dialog` fires `onCloseComplete` and signals `ExitingPersistence` to unmount.

> **Still using the old pattern?** If your component manually calls `hidePopover()` /
> `dialog.close()` and listens for `transitionend`, switch to the `isOpen` prop instead. Pass
> `isOpen={false}` to start the exit animation — the primitive handles `hidePopover()`,
> `transitionend`, and the fallback timeout internally. Use `onExitFinish` to coordinate external
> lifecycle (e.g. unmounting, callbacks). See the examples above.

---

## Why animation stays on `Popover`

During the design of `Popover`, we considered splitting animation into a separate hook (like
`useAnchoredPopover`). We kept it on `Popover` because animation and visibility are one concern.

### The constraint

Exit animations for top-layer elements require calling `hidePopover()` to start the CSS transition
(via `allow-discrete`), then waiting for the transition to complete before the element leaves the
top layer. The element must stay in the top layer during the transition.

This means the component managing `hidePopover()` **must also know whether to wait for an
animation** before considering the element hidden. Visibility and animation are interleaved — they
cannot be separated without one side reaching into the other's internals.

### What a separate hook would look like

```tsx
const { ref, isVisible } = usePopoverAnimation({
	isOpen,
	animate: true,
});

<Popover ref={ref} isOpen={isVisible}>
	...
</Popover>;
```

### Why it doesn't work

1. Entry works: `isOpen=true` → hook sets `isVisible=true` → `Popover` calls `showPopover()` →
   `@starting-style` plays the entry animation.

2. Exit breaks: `isOpen=false` → the hook needs to call `hidePopover()` on the element (to start the
   CSS exit transition), but if `Popover` still sees `isVisible=true`, it won't interfere. The hook
   would need to:
   - Call `hidePopover()` directly on the ref (reaching into `Popover`'s internals)
   - Keep `isVisible=true` during the transition
   - Listen for `transitionend` on the ref
   - Set `isVisible=false` after completion

   The hook ends up owning half of `Popover`'s lifecycle — calling `hidePopover()`, listening for
   DOM events, managing the programmatic-close guard. At that point it's not an animation hook, it's
   a visibility-management hook.

### The clean split

```
Popover            = top layer + visibility (isOpen) + animation (shouldAnimate)
useAnchoredPopover = positioning and anchor-relative sizing (separate concern)
Popup              = Popover + trigger + positioning (compound)
```

Animation and visibility are **one concern** — the exit animation is triggered _by_ the visibility
change. Positioning is a **separate concern** — where the element goes has nothing to do with
whether it's visible.

Consumers who don't use animation pay nothing: when `shouldAnimate` is omitted,
`showPopover()`/`hidePopover()` fire immediately with no listeners or timeouts.

---

## Progressive enhancement

Browsers without `@starting-style` support show/hide content instantly. The UI is functional, just
not animated. This is by design — animation is a progressive enhancement.

## Static Compiled styles

Animation is now selected by the component-local boolean `shouldAnimate` prop rather than public
preset objects. `Popover` and `Dialog` own their default animation CSS in component-local `cssMap`
entries, selected through the host component's `css` prop when `shouldAnimate` is truthy. This keeps
every style statically visible to the Compiled transform and removes the old raw CSS injection path.

The host elements no longer render `data-ds-popover-{name}` or `data-ds-dialog-{name}` attributes
for animation presets. `Popover` still computes placement-dependent motion token custom properties
(`--ds-popover-motion-enter` / `--ds-popover-motion-exit`) internally so the default motion can
enter from the resolved placement direction. `Dialog` uses one default dialog motion path.

## Reduced motion

All component-local animation style entries include a `prefers-reduced-motion` media query that sets
`transition-duration: 0s`, so animations are disabled for users who prefer reduced motion:

```css
@media (prefers-reduced-motion: reduce) {
	[data-ds-popover-slide-and-fade],
	[data-ds-popover-slide-and-fade]:popover-open {
		transition-duration: 0s;
	}
}
```
