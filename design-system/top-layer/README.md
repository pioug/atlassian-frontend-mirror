# @atlaskit/top-layer

Low-level top-layer primitives using the native
[Popover API](https://developer.mozilla.org/en-US/docs/Web/API/Popover_API) (`popover="auto"`) and
[`<dialog>`](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog) element.

Use a Design System component first, such as Popup, Modal dialog, Tooltip or Dropdown menu. Use
these primitives only if no Design System component fits, behind the `platform-dst-top-layer`
feature flag. Do not use a native `popover` or `<dialog>` element directly: the
`@atlaskit/design-system/no-native-popover-or-dialog` ESLint rule blocks it.

Keep a `Popover` or `Dialog` mounted, and open and close it with `isOpen`. Do not mount it only
while it is open (`{isOpen && <Popover isOpen />}`): then it cannot play its exit animation, keep
its content while it closes, or call `onExitFinish`. The layer removes its own element from the DOM
when it has closed. The `@atlaskit/design-system/no-conditional-popover-or-dialog` ESLint rule
reports the pattern.

## Popover

The primary primitive: a `<div>` with the `popover` attribute, plus a small lifecycle (animations,
role-based focus management, light-dismiss, nested-focus restoration). It does **not** know about
placement or size — compose it with the `useAnchoredPopover` hook when you need anchor-positioned
content.

```tsx
import { useRef, useState } from 'react';
import { getAriaForTrigger } from '@atlaskit/top-layer/get-aria-for-trigger';
import { Popover } from '@atlaskit/top-layer/popover/popover';
import { PopoverSurface } from '@atlaskit/top-layer/popover-surface';
import { usePopoverId } from '@atlaskit/top-layer/use-popover-id';
import { useAnchoredPopover } from '@atlaskit/top-layer/use-anchored-popover';

function MyPopup() {
	const [isOpen, setIsOpen] = useState(false);
	const triggerRef = useRef<HTMLButtonElement>(null);
	const popoverRef = useRef<HTMLDivElement>(null);
	const popoverId = usePopoverId();

	useAnchoredPopover({
		anchorRef: triggerRef,
		popoverRef,
		placement: { axis: 'block', edge: 'end', align: 'start' },
		isOpen,
	});

	return (
		<>
			<button
				ref={triggerRef}
				onClick={() => setIsOpen((value) => !value)}
				{...getAriaForTrigger({ role: 'dialog', isOpen, popoverId })}
			>
				Open
			</button>
			<Popover
				ref={popoverRef}
				id={popoverId}
				role="dialog"
				label="Settings"
				isOpen={isOpen}
				shouldAnimate
				onClose={() => setIsOpen(false)}
			>
				<PopoverSurface>Content here</PopoverSurface>
			</Popover>
		</>
	);
}
```

- Focus restoration is automatic. The browser handles it for outermost popovers; `Popover` snapshots
  `document.activeElement` on open and restores it on close for nested cases.
- For default overlay styling (background, shadow, border-radius), wrap content in `PopoverSurface`
  from `@atlaskit/top-layer/popover-surface`.
- For trigger-less or custom-positioned UI (flag, tooltip, react-select menu portal), use `Popover`
  on its own without `useAnchoredPopover`, or pass `isEnabled: false` to turn positioning off.
- `useAnchoredPopover` also owns anchor-relative sizing via `inlineSize` / `blockSize`
  (`'content' | 'match-anchor' | 'min-anchor' | 'max-available'`, both defaulting to `'content'`). A
  viewport cap is written on both axes, and only a placement-axis minimum can beat it. A `'content'`
  inline axis is the content's natural width, so a popover too wide for the space beside its anchor
  slides to a roomier side rather than wrapping. `shouldPreserveInlineSize` opts an element you own
  and have styled out of that write, and out of the inline cap on a `'content'` inline axis, so its
  own `width` and `max-width` apply. See the hook's JSDoc and
  [`notes/decisions/fit-available-space.md`](notes/decisions/fit-available-space.md).

## Dialog

A modal dialog on the native `<dialog>` element. `isOpen` calls `showModal()` and `close()`. It has
no visual opinions (no width, surface or layout); consumers such as `@atlaskit/modal-dialog` add
their own. A `label` or `labelledBy` is required.

```tsx
import { Dialog } from '@atlaskit/top-layer/dialog-content';

<Dialog isOpen={isOpen} onClose={() => setIsOpen(false)} labelledBy={titleId}>
	<h2 id={titleId}>Heading</h2>
	Content
</Dialog>;
```

- `onClose({ reason })` fires after an allowed Escape (`'escape'`) or backdrop click
  (`'overlay-click'`). Set `isOpen={false}` in response.
- `dismissedBy` limits user dismissal: `'escape-and-outside-click'` (default), `'escape'` or
  `'none'`. To allow only backdrop clicks, use the default and ignore `onClose` calls with
  `reason: 'escape'`.
- The `<dialog>` has `closedby="none"`: `Dialog` handles Escape and backdrop clicks itself. Other
  close requests (for example Android back) do not close the dialog and do not call `onClose`.

## Page surfaces

Utilities for page surfaces: surfaces that are not in the top layer (for example a side panel, a
grid or the side nav) and must work alongside top-layer surfaces. They replace the
`@atlaskit/layering` open layer observer.

```tsx
import { hasOpenDialogOrPopover } from '@atlaskit/top-layer/page-surface/has-open-dialog-or-popover';
import { requestClosePopovers } from '@atlaskit/top-layer/page-surface/request-close-popovers';
import { useUnclaimedEscape } from '@atlaskit/top-layer/page-surface/use-unclaimed-escape';

// A side panel that closes on Escape, unless an open dialog or popover claimed it.
useUnclaimedEscape({ isEnabled: isOpen, onEscape: () => setIsOpen(false) });

// A grid that ignores keys while a dialog or popover opened from it is open.
if (hasOpenDialogOrPopover({ within: event.currentTarget })) {
	return;
}
```

- `useUnclaimedEscape({ isEnabled, onEscape, shouldHandle, targetRef })` calls `onEscape` for an
  unclaimed Escape. Use it for a page surface (one that is not in the top layer, for example a side
  panel) that closes on Escape. The browser closes top-layer surfaces on Escape itself, but a page
  surface also receives that Escape. The hook ignores a claimed Escape: when
  `event.defaultPrevented` is `true`, when `event.repeat` is `true`, when another Escape owner is
  above the surface (an open layer that closes on Escape, or a marked page surface; see the Escape
  stack in `notes/decisions/manual-light-dismiss-escape-stacking.md`), or when `shouldHandle`
  returns `false`. Pass `surfaceRef` to name the surface element: a layer around it is below it. It
  listens on `document`, or on `targetRef` when you pass one (then only while focus is inside it).
  The `targetRef` element must be mounted when `isEnabled` becomes `true`. Do not use the hook for a
  `Popover` or a `Dialog`: they already close on Escape.
- `hasOpenDialogOrPopover({ within, type })` returns `true` when an open `<dialog>`, or an open
  `Popover` that has an `onClose`, is inside `within` (default: `document`). Tooltips and popovers
  without `onClose` never count. `type: 'modal'` counts only modal dialogs. Call it at event time: a
  `keydown` listener still sees a popover that the same Escape will close.
- `requestClosePopovers({ within })` calls `onClose({ reason: 'programmatic' })` on each open
  closable popover inside `within`. It never hides anything itself, and it does not ask dialogs. Use
  it when the layout changes, for example when a side nav collapses.
- Top-layer surfaces render inline, so a surface opened from inside an element is a DOM descendant
  of that element. Use `within` where you used observer namespaces.

## Animations

Both `Popover` and `Dialog` support CSS-based entry/exit animations via the `shouldAnimate` prop.
Animations use [`@starting-style`](https://developer.mozilla.org/en-US/docs/Web/CSS/@starting-style)
for entry and
[`allow-discrete`](https://developer.mozilla.org/en-US/docs/Web/CSS/transition-behavior) on
`display`/`overlay` for exit — no JavaScript animation coordination required.

### Popover animation

Pass `shouldAnimate` to enable the default popover entry and exit animation:

```tsx
import { Popover } from '@atlaskit/top-layer/popover/popover';

<Popover shouldAnimate role="dialog" label="My popover" isOpen={isOpen} onClose={onClose}>
	Content
</Popover>;
```

For overlay styling (background, shadow, border-radius), wrap children in `PopoverSurface` from
`@atlaskit/top-layer/popover-surface`.

Use `enteringAnimationXcss` and `exitingAnimationXcss` when a composed component needs to override
the phase-specific animation styles.

### Dialog animation

Pass `shouldAnimate` to enable the default dialog entry and exit animation:

```tsx
import { Dialog } from '@atlaskit/top-layer/dialog-content';

<Dialog shouldAnimate isOpen={isOpen} onClose={onClose} label="My dialog">
	Content
</Dialog>;
```

Use `enteringAnimationXcss` and `exitingAnimationXcss` when a composed component needs to override
the phase-specific animation styles.

### Progressive enhancement

Browsers without `@starting-style` support will show/hide elements instantly — no broken state. The
`prefers-reduced-motion: reduce` media query sets all transition durations to `0s`.

## Accessibility

Browser tests in `__tests__/playwright/` verify the following WCAG 2.2 success criteria. See
[`notes/goals/accessibility-criteria.md`](notes/goals/accessibility-criteria.md) and
[`notes/decisions/accessibility-audit-report.md`](notes/decisions/accessibility-audit-report.md) for
details.

| A11y criterion                       | Browser test |
| ------------------------------------ | ------------ |
| 1.3.1 Info and Relationships         | ✓            |
| 1.3.2 Meaningful Sequence            | ✓            |
| 2.1.1 Keyboard                       | ✓            |
| 2.1.2 No Keyboard Trap               | ✓            |
| 2.4.3 Focus Order                    | ✓            |
| 2.4.7 Focus Visible                  | ✓            |
| 2.4.11 Focus Not Obscured            | ✓            |
| 3.2.1 On Focus                       | ✓            |
| 4.1.2 Name, Role, Value              | ✓            |
| 4.1.3 Status Messages                | ✓            |
| Background inertness (modal dialogs) | ✓            |
| Close reasons (Dialog)               | ✓            |

## Known limitations

- **Safari `<dialog>` flex-collapse.** On WebKit, a `max-height: 100%` flex column with a
  `flex: 1 1 auto; overflow: auto` child placed directly inside a `Dialog` collapses to `0px` (the
  block-axis `fit-content` user-agent default is an indefinite height). `Popover` sets
  `height: auto` to avoid this; `Dialog` deliberately does not, to keep the primitive free of layout
  opinions (see
  [`notes/decisions/safari-popover-flex-collapse.md`](notes/decisions/safari-popover-flex-collapse.md)).
  A consumer that builds this shape inside a `Dialog` should give the column a definite height or
  apply its own `height: auto` reset on the surface.
  - TODO: expand this into full public consumer documentation (the recommended workaround and a
    worked example) before the top-layer `Dialog` is broadly adopted.

## Documentation

See [`notes/`](notes/) for project documentation, architecture decisions, migration records, and
audit reports. The [`notes/README.md`](notes/README.md) provides a full index, including **current
migration status** and links to
[`notes/decisions/migration-roadmap.md`](notes/decisions/migration-roadmap.md).

## Legacy AUI top-layer interop

Low-priority product bootstrap can import `installAuiTopLayerInterop` from
`@atlaskit/top-layer/install-aui-top-layer-interop` and call it with the browser document. Call it
only when the product's rollout gate is enabled. Popover and Dialog do not initialize it themselves.

The utility skips AUI's Escape handler when its layer stack is empty, allowing modern layers to
handle Escape. Open AUI layers retain their existing behavior. Missing or incompatible AUI APIs
leave legacy behavior unchanged.

Initialization is shared per document and lasts for the page lifetime. AUI can load later;
installation retries on Escape while AUI is loading. Once its APIs are available, an unsupported
handler is left unchanged without further retries. Disabling the rollout gate requires a page
reload.

`hostAuiLayersOverModalDialog` from `@atlaskit/top-layer/host-aui-layers-over-modal-dialog` is a
separate utility for the same bootstrap. Call it with the browser document as `ownerDocument`,
behind `platform-dst-top-layer`. It keeps an AUI layer usable when it opens over a modal `<dialog>`
(for example an AUI dialog2 over a top-layer `ModalDialog`). It moves the layer and AUI's blanket
into a modal `<dialog>` of its own, above the open one, and moves them back when AUI hides the
layer. With no modal `<dialog>` open, AUI layers do not move. Setup is shared per document and lasts
for the page lifetime. See
[`notes/decisions/aui-layer-over-modal-dialog.md`](notes/decisions/aui-layer-over-modal-dialog.md)
for the limits.
