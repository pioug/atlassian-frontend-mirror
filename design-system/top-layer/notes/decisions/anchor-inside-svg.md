# Decision: an anchor inside an `<svg>` gets a hidden anchor box

**Date:** 2026-12-15. **Status:** decided and implemented in
`src/internal/anchor-positioning/svg-anchor-box.tsx`, called from `useAnchoredPopover`.

## Problem

With an anchor inside an `<svg>`, CSS Anchor Positioning does not resolve the anchor. The popover
then sits in the top-left corner of the viewport. Legacy `@atlaskit/popper` measured the anchor, so
it had no such problem.

The report was a `DropdownMenu` in the Jira space creation wizard. The wizard draws its preview in
an SVG `<foreignObject>` (`project-create/high-fidelity-preview`). The workflow diagram
(`accessible-workflow-diagram`) has a menu in a `<foreignObject>` too.

Measured in a page with only the CSS that `applyAnchorPositioning` writes (15 Dec 2026):

| Anchor                                 | Chromium 151 | WebKit 26.5 |
| -------------------------------------- | ------------ | ----------- |
| HTML element in a `<foreignObject>`    | corner       | correct     |
| SVG graphics element (`<rect>`, `<g>`) | corner       | corner      |
| `<svg>` nested in an `<svg>`           | corner       | corner      |
| Outer `<svg>` element in HTML          | correct      | correct     |
| HTML element that contains an `<svg>`  | correct      | correct     |

Where the popover is in the DOM makes no difference. A popover outside the `<svg>` goes to the
corner too. Firefox was not measured for this table.

## Decision

**Only an anchor inside an `<svg>` changes.** On the CSS path `useAnchoredPopover` asks one
question: is the anchor inside an `<svg>` (`getOutermostSvg`)? If not, the anchor is its own CSS
anchor, and `applyAnchorPositioning` gets it with the same arguments as before this change. That
covers an anchor that is the outermost `<svg>` element itself, and an HTML anchor that contains an
`<svg>`. The JavaScript fallback is not changed.

**Positioning stays on the CSS path, with two anchor links.** The popover anchors to a hidden box,
and the box anchors to the outermost `<svg>`. When the anchor is inside an `<svg>`,
`useAnchoredPopover`:

1. makes a hidden box (`aria-hidden`, no pointer events, no margin),
2. puts it in the document as the next sibling of the outermost `<svg>` while the popover is open,
3. anchors that box to the outermost `<svg>` with CSS, over the real anchor. Each edge of the box is
   a fraction of the way across the `<svg>`
   (`left: calc(anchor(left) * 0.75 + anchor(right) * 0.25)`), and
4. anchors the popover to the box in place of the real anchor.

**When the box is there.** Only while the popover is open in the browser. It goes in on the
popover's `beforetoggle` to open (or at once, when the popover is already open as the hook runs). It
comes out on `toggle` to closed, and in the cleanup of the hook. So a closed layer leaves no node
beside the consumer's `<svg>`. This matters because a host can unmount after its exit with no
cleanup of the hook.

**When the anchor is measured.** Each time the box goes in. So an anchor that moved inside the
`<svg>` while the popover was closed is found, and so is an anchor that had no layout when the hook
ran. This is the only thing JavaScript does for the position. It never places the popover, and it
has no scroll or resize listener.

Everything else is the browser's work: placement, flips, sizes against the box, and keeping the box
on the `<svg>` when the page or a scroll container scrolls.

Fractions and not pixel offsets, because the rects are in viewport pixels and a `transform: scale()`
on an ancestor scales the pixels of the box. With pixel offsets the popover of a trigger in a
half-scale ancestor opened 75px from its trigger. Fractions need only `anchor()`, not
`anchor-size()`. The box has `position-visibility: always`, as the popover does.

The box is `position: absolute`, so that it scrolls with its `<svg>`. One exception: when the
`<svg>` itself is `position: fixed`, the box is `fixed` too. An `absolute` box does not stay with a
`fixed` `<svg>` when the page scrolls (Chromium 151: the popover was off by the scroll distance).

## Why not the JavaScript fallback

The first version of this change sent an anchor inside an `<svg>` to the JavaScript fallback. That
is correct, but it makes a case in current browsers depend on code we want to delete one day. The
fallback is for browsers with no CSS Anchor Positioning, and it only aims to be "not broken".

## Why the box is beside the `<svg>`, anchored to it, and `absolute`

Where the box is. Measured in Chromium 151 and WebKit 26.5:

| Box                                                  | Open    | Page scroll | In a modal `<dialog>` |
| ---------------------------------------------------- | ------- | ----------- | --------------------- |
| On `document.body`, fixed at the anchor's rect       | correct | left behind | not measured          |
| On `document.body`, anchored to the `<svg>`          | correct | follows     | wrong place           |
| Next sibling of the `<svg>`, anchored to the `<svg>` | correct | follows     | correct               |

A box on `document.body` cannot anchor to an `<svg>` that is inside a top-layer dialog.

How the box is positioned, with the `<svg>` in a modal `<dialog>` and the popover in the
`<foreignObject>`. Chromium 151, WebKit 26.5 and Firefox 162 (a person ran the Firefox rows):

| Box                                | Chromium | WebKit  | Firefox |
| ---------------------------------- | -------- | ------- | ------- |
| After the `<svg>`, `fixed`         | correct  | correct | wrong   |
| Before the `<svg>`, `fixed`        | wrong    | correct | correct |
| After the `<svg>`, `absolute`      | correct  | correct | correct |
| Before the `<svg>`, `absolute`     | correct  | correct | correct |
| Last child of the dialog, `fixed`  | correct  | correct | wrong   |
| First child of the dialog, `fixed` | wrong    | correct | correct |

In every "wrong" Firefox row the box itself was over the trigger. Firefox did not let the popover
anchor to a `fixed` box that is after it in the tree. In the "wrong" Chromium rows the box was in
the wrong place. Outside a dialog all six rows are correct in the three browsers. `absolute` after
the `<svg>` is the one in use: an `<svg>` that is itself absolutely positioned is then before its
box in the tree.

## Limits

- **A window resize while the popover is open.** The fractions follow an `<svg>` that scales as a
  whole. An `<svg>` that letterboxes its `viewBox` (`width: 100%; height: 100%`, as the wizard does)
  moves its content inside its box, and the box does not see that. Measured in the wizard's layout,
  with the menu open: 1200px to 1000px wide leaves the menu 20px to the side of its trigger, and
  800px to 500px high leaves it 45px to the side. The next open measures again. Legacy followed a
  resize. To follow it here needs a `resize` listener that measures again, which is JavaScript that
  places a popover again. Accepted under the "positioning is CSS only" rule, as for
  `tall-aligned-popover-at-viewport-edge.md`: nothing is cut off or unusable.
- The box does not follow an anchor that moves inside the `<svg>` while the popover is open, such as
  a scroll inside a `<foreignObject>`.
- **A node beside the consumer's `<svg>`.** While the popover is open, a hidden `<div>` is the next
  sibling of the `<svg>`, and the `<svg>` gets an `anchor-name` that stays. Consumer CSS or code
  that depends on the siblings of the `<svg>` can see the `<div>`: `svg:last-child`, `:only-child`,
  `svg + *`, `:nth-child` on later siblings, or a walk over the parent's children.
- **Firefox and a scaled ancestor.** With `transform: scale(0.5)` on an ancestor, Firefox 162 puts
  the popover where its anchor would be with no transform. It does the same for a plain HTML anchor
  with no `<svg>`, so this is not from the box. Chromium and WebKit are correct. This is a loss for
  `Tooltip` on an SVG shape in Firefox: its old box was on `document.body`, outside the ancestor. A
  `transform` on the `<svg>` itself was not measured in Firefox. Expect the same there.
- **Firefox, a `fixed` `<svg>` in a modal dialog.** Not measured. The box is `fixed` there, and
  Firefox did not accept a `fixed` box in a modal dialog (see the table above).
- **Sizes on the JavaScript fallback.** `match-anchor` and `min-anchor` read the real anchor's
  `offsetWidth` there, which is not scaled by the `<svg>` and does not exist on an SVG shape. Only
  browsers with no `anchor-size()` take that path.

## When this can go

For content in a `<foreignObject>`: when Chromium resolves it as an anchor (WebKit does). No
Chromium issue for it was found on 15 Dec 2026, and none was filed. For an SVG graphics element the
box stays, because such an element has no CSS box in any browser we measured.

## One fix, in top-layer

`Tooltip` had its own hidden box for a trigger that is an SVG element (#605184). That box is gone:
`Tooltip` passes its trigger to `useAnchoredPopover`, like every other caller. `Tooltip` still
renders its popover host outside the `<svg>` (`getSvgTriggerHost` in `@atlaskit/tooltip`), because
an element created inside an `<svg>` has no `showPopover()`. That is about where a wrapper renders,
not about anchoring.

## Proof

- The real hook, Chromium 151 and WebKit 26.5, in a scratch page: a trigger in a scaled
  `<foreignObject>` in a clipped flex container (the wizard's layout); the same in a modal
  `<dialog>` (opened by a press, and open on mount); in an ancestor with `transform: scale(0.5)`; in
  a `position: relative` container; in a scroll container; an absolutely positioned, a `fixed`, a
  `sticky` and a nested `<svg>`; an `<svg>` in a `fixed` ancestor; an `<svg>` with a `transform` of
  its own (translate, scale and rotate); and an SVG `<g>` anchor. Each opens below its trigger,
  follows a scroll, has one box while open and none after the close, and is right again on the next
  open after a window resize. An HTML anchor gets no box.
- Firefox 162, run by a person in a check page that drives the real hook (before the box lifetime
  change): the wizard's layout, the modal `<dialog>` cases, a `position: relative` container, an
  absolutely positioned `<svg>` and the SVG `<g>` anchor are correct. The scaled ancestor is not
  (see Limits). With a `fixed` box the modal `<dialog>` cases were wrong in Firefox, which is why
  the box is `absolute`.
- No top-layer browser test runs on Firefox or WebKit in CI. The runner's file pattern does not
  match specs at `<package>/__tests__/playwright`. So the tests below run on Chromium only.
- With the hidden box switched off, 18 of the 29 browser tests below fail on Chromium. The 11 that
  pass are the legacy ones, the JavaScript fallback ones, and the tooltip that follows the mouse.

## Tests

- **Unit:** `src/internal/__tests__/use-anchored-popover.test.tsx` ("an anchor inside an svg"): the
  popover anchors to the box and the box to the `<svg>`; the box is in the document only while the
  popover is open; one box when the hook runs again; an `anchor-name` the `<svg>` already has is
  used; the box is beside the outermost `<svg>`; an anchor that only contains an `<svg>` gets no
  box.
- **Browser:** `__tests__/playwright/anchor-in-svg.spec.tsx` (13 tests): opens below and follows a
  scroll; the box is there only while open; right after a close and a scroll; finds a trigger that
  moved inside the `<svg>`; flips at the viewport bottom; in a modal dialog; an SVG shape as the
  trigger; in a scroll container; an absolutely positioned, a `fixed` (page scrolled) and a nested
  `<svg>`; and the JavaScript fallback for a `<foreignObject>` trigger and for a shape.
  `@atlaskit/dropdown-menu` `menu-in-svg.spec.tsx` is the reported case, and checks that a closed
  menu leaves no box. `@atlaskit/tooltip` `svg-trigger.spec.tsx` covers SVG marks and a
  `<foreignObject>` trigger.
- **VR:** `__tests__/vr-tests/popover-anchor-in-svg.vr.tsx` (eleven cases),
  `@atlaskit/dropdown-menu` `dropdown-menu-in-svg.vr.tsx` and `@atlaskit/tooltip`
  `tooltip-svg-trigger.vr.tsx`.
