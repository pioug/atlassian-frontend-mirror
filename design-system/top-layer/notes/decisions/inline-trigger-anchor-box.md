# Decision: an inline trigger anchors with its own line box

**Date:** 2026-11-27. **Status:** accepted at rollout.

## Problem

On the CSS anchor positioning path, `useAnchoredPopover` writes `anchor-name` to the trigger. When
the trigger is a `display: inline` element whose children are taller than its line box, the anchor
box is the trigger's own line box. Legacy `@atlaskit/popper` used the box of its children. So the
layer can sit a few pixels from where legacy put it.

The measured case is the smart-card hover card (VR row "hover card ssrloading"), in Chrome, with the
gate on and off. Its trigger is an inline `<span>` around a smart link that has padding and a
border.

- Gate off: the span is a "culled" inline. It has no box of its own, so its box is the union of its
  children: 23px, the link with its padding and border.
- Gate on: with `anchor-name`, the span gets a box of its own, its 17px line box. When we set
  `anchor-name` by hand on the legacy span, its box also goes from 23px to 17px.
- With the mouse at the same point (60, 19), the card top is at 29 with the gate off and 26 with the
  gate on. So the card is 7px below the cursor, not 10px. The resolved card also moves 3px.

How the hover card gets there (read in
`smart-card/src/view/HoverCard/components/HoverCardComponent.tsx`, not measured): it measures a
cursor offset on an outer wrapper span before the card opens, and passes it to `Popup` as `offset`.
The anchor is the inner span. The offset comes from the 23px box, but the card is placed against the
17px box.

## Decision

Accept it at rollout. Re-baseline the rows it moves. Nothing changes in `@atlaskit/top-layer`, the
wrappers or smart-card. The card still opens just below the cursor.

## Reach

The cause applies to any `display: inline` trigger whose children are taller than its line box. We
measured only the hover card. Other such triggers are expected to move too, but we did not measure
them.

## Not done

These options were not tried:

- A gated fix in `HoverCardComponent`, so the cursor offset is measured on the box that the anchor
  uses.
- A change to how the wrappers anchor inline triggers. It affects many consumers.

## Notes

- `anchor-name` is not invisible on an inline element: it can change the element's own box (here
  from 23px to 17px). [anchor-name-lifetime.md](./anchor-name-lifetime.md) ("Why this is safe") does
  not say this.
- The investigation report is `I19.json` in `top-layer-flag-on-all-tests-notes/investigators-27nov/`
  (outside the repo).
