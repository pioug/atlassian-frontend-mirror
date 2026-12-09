# Decision: a tall aligned popover can open at the viewport edge

**Date:** 2026-11-27. **Status:** accepted at rollout.

## Problem

A start or end aligned anchored popover can be taller (or wider) than the space beside its trigger,
and still fit the viewport. The first `position-try-fallbacks` entry of an aligned placement is the
cell re-centred on the trigger (`inline-end` for `right-start`). It fits, because the browser shifts
a centred box that overflows, so the browser takes it.

- When the trigger is near the edge that the popover overflows, the result is the legacy box.
- When centring takes the popover past the opposite edge, the browser pins it to that edge.

The side-nav flyout (`right-start`, VR M8 position rows) opens at the viewport top (0..662 in a
720px viewport) and covers the top nav. Legacy `@atlaskit/popper` kept the start alignment and moved
it up only as far as needed (53..715), so it stayed under the top nav. On a block placement the
popover can sit centred on its trigger where legacy kept it lined up and shifted.

## Decision

Accept it at rollout. An aligned popover that is taller than the space beside its trigger opens at
the viewport edge and can cover what is beside the trigger. Re-baseline the M8 position rows at
rollout. `placement-to-try-fallbacks.tsx` does not change.

The user's rule for a fix (27 Nov): CSS only, and clean. No fix met it.

### Also covered: an end-aligned menu past its trigger start

**Accepted (27 Nov).** Re-baseline at rollout. No code.

The agent-studio "add skill" menu is a `DropdownMenu` with `placement="bottom-end"`
(`CreateSkillButton.tsx`, VR row "add skill menu vr" at 1280x720). In the 27 Nov VR run, the top
layer puts it at the 5px edge gap (x=5). Legacy kept it on the trigger start (x=24), so the menu
moves 19px past the start of its trigger. The positions come from the VR images. The cause is read,
not run: we read it as the same mechanism as above (the re-centred fallback cell fits, and the
browser shifts it), so this decision covers it.

### Also covered: a start-aligned menu past its trigger end

**Accepted (7 Dec).** Re-baseline. No code.

This is the mirror of the case above. The navigation-system Account menu is a `DropdownMenu` with
the default `bottom-start` (`composition.vr.ap.tsx`, VR `layering` rows "scrollable scrolled",
"scrollable" and "unscrollable no panel"). Its trigger ends 12px from the viewport edge. Legacy
`DropdownMenu` flipped to `bottom-end`, so the menu ended on the trigger end (x=1268 at 1280px,
x=1908 at 1920px). The top layer puts it at the 5px edge gap (x=1275 and x=1915), 7px past the
trigger end. The "Show more" menu (`top-start`) in the mobile row (393px) is the same case: legacy
ended on the trigger end (x=369), the top layer at x=388, 19px past it. In the same row, the
Settings menu (`bottom-end`) is the case above: x=24 becomes x=5.

### Also covered: a PopupSelect that legacy flipped to the other alignment

**Accepted (7 Dec).** Re-baseline. No code.

The search-page LiteHeader "More apps" menu is a `PopupSelect` with `bottom-start` and a 259px menu
(VR row `LiteHeader "More apps" dialog open with an app selected from the dialog`, at 1280x720). The
trigger is at x=1082 to 1191, so the menu does not fit beside it. Legacy `PopupSelect` uses raw
react-popper, which flips to `bottom-end`: the menu was at x=933 to 1191, on the trigger end. The
top layer takes the re-centred cell: x=1005 to 1263, centred under the trigger with the accepted
2.5px drift. The menu moves 72px.

### Also covered: a flyout centred on its trigger

**Accepted (7 Dec).** Re-baseline. No code.

The two results in "Problem" are not the only ones. When the re-centred cell fits with no shift, the
popover is centred on its trigger. The side-nav object list flyout (`right-start`, 1280x720) shows
this in three VR rows: "loading state open", "with a default filter, custom no results element" and
"with a default filter, no results". Legacy slid the flyout up until it was on the bottom edge
(bottom at y=715). The top layer centres it on the trigger, 2.5px above the trigger centre (the
accepted drift). It moves 63px, 115px and 147px up. Example ("loading state open"): the trigger is
at y=512 to 544, legacy at y=462 to 715, the top layer at y=399 to 652.

### Also covered: a hover card on a point anchor

**Accepted (7 Dec).** Re-baseline. No code.

A smart-card hover card that uses the cursor point as its anchor (#588672) and does not fit beside
the cursor takes the re-centred cell, so it is centred under the cursor. In two
`standalone-hover-card.vr.tsx` rows (forbidden views, 1280x720), legacy put the card at x=875
to 1274. The top layer puts it at x=683 to 1082 (192px left) and at x=815 to 1214 (60px left). This
change does not un-pin these two rows. They stay pinned gate off until #588672 lands.

### Also covered: a popover that keeps its fallback position after its content shrinks

**Accepted (7 Dec).** Re-baseline. No code.

The side-nav flyout (`right-start`, 1280x720, VR row "short content after long skeleton") opens with
a long skeleton (662px). The skeleton does not fit the base cell, so the browser takes the
re-centred cell (box at y=0 to 662). The content then shrinks to 197px. The re-centred cell still
fits, so the browser keeps that position option: the box is at y=39 to 236, 85px above the trigger
top (y=124) and 9px over the top nav. It stays there until the flyout opens again. Legacy placed it
again from `right-start` (y=124 to 321), because the flyout calls the Popup `update()` from a
`ResizeObserver`. On the top layer, `update` is a no-op and stays one. Positioning is CSS only, so
the top layer does not ask the browser to choose again. The same browser rule is already a known
cost for scroll in [viewport-edge-gap.md](./viewport-edge-gap.md) ("After the page scrolls back, a
popover that slid or flipped stays there"). Measured only in VR Chromium 143 with the VR flags.

## Why there is no CSS fix

- The browser takes the first entry whose margin box fits its own cell. The shift into the viewport
  does not count in that check.
- So one list cannot tell "only the cross axis overflows" (legacy shifts) from "both axes overflow"
  (legacy flips, then shifts). Today the re-centred cells do both jobs.
- The legacy result ("aligned, then shift as needed") happens only when no entry fits. Every list
  that removes the entries that fit also removes the escape when both axes overflow.
- Per-position margins or alignment need named `@position-try` rules, which we do not use. See
  [viewport-edge-gap.md](./viewport-edge-gap.md).

## What we tried (27 Nov)

A harness ran the real positioning modules (origin/master 06d60756027a7) and a legacy twin
(`@popperjs/core` with the `@atlaskit/popper` modifiers):

- 12 placements (`auto*` maps to `block-end`);
- popovers that fit, are larger than the space beside the trigger, or are larger than the viewport;
- `match-anchor` and `min-anchor` sizes;
- 14 trigger positions, left to right and right to left, while scrolling, in `vertical-rl`, and
  inside a modal dialog;
- Chrome 158, Firefox 161, Safari 27, and Chromium 143 with and without VR's flags.

It also measured the real side-nav flyout and a nested DropdownMenu.

| Variant                                                                                         | Result                                                                                                                                                                                                                                                                                                            |
| ----------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| No re-centred cells                                                                             | The flyout matches legacy in Chrome and Safari; in Firefox it is on screen but flush with the bottom edge. 52 to 72 of 1,596 cases get worse: when both axes overflow, the popover stays on a side without room and covers its trigger. The same failure remains when the change is limited to inline placements. |
| No same-edge re-centred cell                                                                    | Flips to the other side when that side has room.                                                                                                                                                                                                                                                                  |
| Flips and the diagonal only                                                                     | Flips to the diagonal when only the cross axis overflows.                                                                                                                                                                                                                                                         |
| The main-axis flip only                                                                         | Covers the trigger when both axes overflow (trigger in a corner).                                                                                                                                                                                                                                                 |
| Re-centred cells last                                                                           | No change for the flyout.                                                                                                                                                                                                                                                                                         |
| `position-try-order`, cross-axis `align-self` (`safe` / `unsafe start`, `end`, `anchor-center`) | No change, or worse.                                                                                                                                                                                                                                                                                              |

Harness, data and scripts: `top-layer-flag-on-all-tests-notes/f1-tall-flyout/` (outside the repo).

## Notes

- Chromium shifts an overflowing `position-area` box into the viewport with `CSSAnchorUpdate`, which
  is on by default from Chromium 144. Firefox 161's shift does not keep the 5px margin.
- VR runs Chromium 143 with `CSSAnchorUpdate` and `CSSAnchorWithTransforms` turned on, so VR shows
  this position. Integration tests run Chromium 143 without them, and no box is shifted there: the
  flyout runs off the bottom of the viewport.
