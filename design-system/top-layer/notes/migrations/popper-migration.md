# Popper Migration

> Migration plan for `@atlaskit/popper` itself. popper is a positioning **primitive**, not an
> overlay component, so its migration is two-pronged: an in-package FF-on adapter (behind
> `platform-dst-top-layer`) gives existing consumers top-layer rendering today, while the package is
> ultimately retired by **deprecation by displacement** — driving consumers off popper and onto
> `@atlaskit/top-layer` directly.

---

## Status

`@atlaskit/popper` ships an **in-package FF-on adapter** behind the `platform-dst-top-layer` feature
gate. Flag-off, it runs the existing Popper.js + react-popper engine; flag-on, its `<Popper>`
renders into the browser top layer via `@atlaskit/top-layer` while keeping the public API and
exported types unchanged. See the "In-package FF-on adapter" section below. The
[migration roadmap](../decisions/migration-roadmap.md) lists popper under **Infrastructure /
primitives** with the note _"Legacy positioning; replaced by CSS Anchor Positioning (+ JS fallback
in top-layer)"_.

That adapter is a **transitional bridge**, not the end state. Retiring the package still happens in
the **consumer** packages (popup, tooltip, etc.): each consumer's top-layer branch stops importing
`@atlaskit/popper` and adopts `@atlaskit/top-layer` primitives (`Popover`, `useAnchoredPopover`)
directly. Once every consumer's legacy branch is removed, `@atlaskit/popper` can be deprecated and
retired.

---

## Why popper's migration is two-pronged

The other migrations in this folder all follow the same in-package FF shape:

```
ConsumerComponent → fg('platform-dst-top-layer')
                      ? <ConsumerTopLayer />   // imports @atlaskit/top-layer
                      : <Legacy />             // imports @atlaskit/popper
```

popper now ships that same FF switch internally (see "In-package FF-on adapter" below), but with
caveats that make it a **transitional bridge** rather than a true migration:

- popper is a **positioning library**, not an overlay — there is no rendered surface to gate. The
  adapter instead wraps the consumer's render-prop output in a top-layer `<Popover>`.
- A _faithful_ drop-in is impossible: CSS Anchor Positioning does not produce the `style` /
  `attributes` / `placement` callback values that `react-popper`'s render prop hands back. The
  adapter keeps the render-prop API at the **type** level but makes the positioning values **inert**
  at runtime (the browser owns positioning). That is source-compatible, not behaviour-identical for
  consumers that read individual `style` keys.
- The new world replaces the **architecture** (anchor positioning + top layer + light dismiss), not
  just the implementation. To actually retire popper, consumers must adopt the new component API
  (`Popover`, `useAnchoredPopover`) directly, not lean on the popper-shaped facade.

So the work is two-pronged: the in-package adapter gives existing popper consumers top-layer
rendering under the flag today, while the longer-term retire-the-package work (the inventory, gap
analysis, and deprecation plan below) is still consumer-side — rewrite each adopter, then remove the
popper dependency.

---

## In-package FF-on adapter (`platform-dst-top-layer`)

Behind the `platform-dst-top-layer` gate, `popper.tsx` mounts `PopperTopLayer`
(`src/popper-top-layer.tsx`) instead of the `react-popper` engine. It renders the consumer's
render-prop output inside a manual `<Popover>` from `@atlaskit/top-layer`, lifting it into the
browser top layer and positioning it with CSS Anchor Positioning. The public API and every exported
type are unchanged; flag-off behaviour is the existing engine.

### Open while mounted

The adapter is open while `<Popper>` is mounted: the render-prop content is in the DOM in the commit
that mounts it. This is the timing of every top-layer `Popover` (`isOpen` mounts the host and shows
it in one commit) and of the legacy engine, which renders its children with or without a reference.

The reference decides only where the popover sits. The positioning hook reads the anchor from a ref
in a layout effect, as it does for every top-layer `Popover`:

- `<Manager>`: `<Reference>` fills a ref object when its element attaches
  (`popper/src/internal/anchor-ref-context.tsx`). A `<Popper>` that mounts in the same commit as its
  `<Reference>` is anchored in that commit, like a compositional `Popup` that is open on mount. The
  `<Manager>` state has the same element one commit later. It makes the popover follow a
  `<Reference>` that moves to another element, and it anchors a `<Popper>` that comes before its
  `<Reference>` in the tree.
- `referenceElement`: the popover is anchored in the commit that passes the element. A caller that
  mounts the content together with its reference (the editor `Layer`) has the element one commit
  later, before paint. Until then the popover is open and not anchored.

A `<Popper>` with no reference at all is a consumer bug: give it a reference, or do not mount it.
The adapter does not hide it.

Until 30 Nov 2026 the adapter stayed closed with no reference
(`isOpen = effectiveReference != null`). That opened it one commit late, so a parent could not focus
the content in the commit that rendered it. Editor menus opened with the keyboard did not focus
their first item.

Until 1 Dec 2026 `<Manager>` gave the anchor as state only, so a `<Popper>` that mounted together
with its `<Reference>` was anchored one commit late.

### Render-prop contract under the flag

`PopperChildrenProps` is preserved at the type level. Because the browser owns positioning, the
positioning-related values are **inert** — stable module-level identities, so consumers can spread
them safely into effect dependency arrays:

- `ref` — no-op setter.
- `style` — frozen empty object; consumers that read individual keys (e.g. `style.transform`) get
  nothing. Documented in `popper.docs.tsx`.
- `arrowProps` — `{ ref: noop, style: {}, 'data-popper-arrow': true }` (the data attribute is
  widened onto the type so arrow CSS selectors and snapshots keep matching).
- `update` / `forceUpdate` — no-op resolved promises.

Two values are **real**, not inert:

- `placement` — echoed back verbatim as requested. It does **not** reflect runtime flips: the
  popover still flips / shifts visually via top-layer's CSS `position-try-fallbacks`, but the
  render-prop value stays the requested placement. Do not style, animate or test by it, and do not
  copy it to a `data-placement` attribute (see
  [../follow-ups/remove-data-placement.md](../follow-ups/remove-data-placement.md)).
- `isReferenceHidden` / `hasPopperEscaped` — synthesised from a live measurement of the anchor
  against the visual viewport and its scrollable ancestors
  (`internal/use-reference-visibility.tsx`), not hard-coded `false`. An earlier attempt returned
  them as constant `false` and capped `shouldFitViewport` with a blanket `calc(100vw - 10px)`; both
  gaps broke real consumers (see
  [PR 378908](https://bitbucket.org/atlassian/atlassian-frontend-monorepo/pull-requests/378908)), so
  per-placement caps and live visibility were promoted into the FF-on path. `isReferenceHidden` is
  at parity; `hasPopperEscaped` is **not** — see "Known gap: `hasPopperEscaped` is viewport-escape,
  not boundary-escape" below.

### Known gap: `hasPopperEscaped` is viewport-escape, not boundary-escape

**Date:** 2026-08-25. **Status:** known divergence, deliberately deferred.

Of the two synthesised visibility values, only one is at parity:

- `isReferenceHidden` — **at parity.** Legacy hides the popper once the anchor is clipped out of
  view, and `useReferenceVisibility` reproduces that: the anchor's rect is fully outside the visual
  viewport OR clipped to zero area by any scrollable ancestor (`isClippedByAncestors(anchor)`).
- `hasPopperEscaped` — **diverges.** Legacy popper.js means "the popper escaped its **clipping
  boundary**". The hook computes "the popover's rect is fully outside the **viewport**", which is
  exactly what its own docblock documents — the code is self-consistent, it is the parity that is
  missing. A popover pushed outside a small `overflow: hidden` ancestor but still on screen
  therefore reports `false` where legacy reports `true`.

**What a fix takes.** Find the **anchor's** clipping ancestor and test the popover's rect against
that ancestor's rect. The obvious `isClippedByAncestors(popoverElement)` is the wrong instrument and
is always `false`: under the flag the popover renders in the browser top layer, so it is not a
descendant of the clipper and has no clipping ancestor of its own to walk up to.

**Why deferred.** `hasPopperEscaped` has **zero** product consumers. An AFM-wide search (jira,
confluence, townsquare, post-office, adminhub, help-center, and all of `platform/packages`) finds it
only in popper's own `examples/08-flag-popper-escaped.tsx`, that fixture's Playwright spec, and
these notes. `isReferenceHidden`, by contrast, has 10+ real consumers. So this is a parity gap in a
render-prop surface nobody reads, and building clipping-ancestor detection for it is speculative.

**Coverage.** `src/__tests__/playwright/top-layer-popper-escaped.spec.tsx` is `test.fixme`. Its
assertion is left intact rather than weakened, so it fails again the moment the legacy semantics are
implemented. It had been green only because the flag was spelled `'platform-dst-top-layer=true'` —
nothing in `prepareParams` splits on `=`, so that registered a flag literally named
`platform-dst-top-layer=true`, `checkGate('platform-dst-top-layer')` missed, and the spec ran the
legacy path it exists not to test. Correcting the spelling to a bare key is what surfaced the gap.

### Prop handling — three tiers

| Tier      | Props                                                                                                                                                                                                                            | Behaviour under the flag                                                                                                                                                                                                                                                                                                                                                                                      |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Keep**  | `placement`, `offset`, `shouldFitViewport`, `referenceElement` (incl. `VirtualElement`), `<Manager>` / `<Reference>` anchor context                                                                                              | Semantics preserved. `offset` maps to top-layer's offset input; `shouldFitViewport` maps to `useAnchoredPopover`'s `inlineSize` / `blockSize: 'max-available'`, a CSS `max-inline-size` / `max-block-size` recipe with per-placement caps (legacy `viewportPadding = 5` preserved); `VirtualElement` is bridged via `useAnchoredPopoverAtPoint`; the `<Manager>` anchor is read through popper's own context. |
| **No-op** | `modifiers`, `strategy`, consumer mutation of returned `style` / `arrowProps.style`                                                                                                                                              | Accepted at the type level for source compatibility; **no runtime effect** and **no dev warning**. `modifiers` is replaced by CSS `position-try-fallbacks`; `strategy` is irrelevant because top-layer rendering is always browser-fixed. A warning would fire on every render of a wrapping library (e.g. `@atlaskit/popup`) that forwards these props unconditionally, so it is deliberately silent.        |
| **Drop**  | `react-popper` engine, `@popperjs/core` modifier pipeline, `getMaxSizeModifiers` / `max-size.tsx`, the `flip` / `hide` / `preventOverflow` / `offset` / `maxSize` modifier wiring, scroll-parent traversal, reposition-on-update | Not present in the FF-on tree. The browser owns reflow; `shouldFitViewport` is the CSS recipe above.                                                                                                                                                                                                                                                                                                          |

Consumers that rely on custom modifier behaviour are not served by the no-op tier — they are covered
by the gap analysis below and must migrate to `useAnchoredPopover` directly.

### Decision: drop popper's `preventOverflow` viewport-edge clamp from top-layer

**Date:** 2026-06-23. **Status:** decided and implemented (2026-06-23).

**Context.** top-layer builds the popover's `position-try-fallbacks` value in
`src/internal/anchor-positioning/placement-to-try-fallbacks.tsx`. That value contains two distinct
families of fallback:

1. **Flip and shift-near-trigger fallbacks**: same-edge `position-area` spans, `flip-block` /
   `flip-inline`, the diagonal flip, and opposite-edge spans. These are built-in CSS values written
   inline into the property string. They keep the popover usefully placed while its anchor is
   visible, and they need no style injection.
2. **The viewport-edge clamp**: the named `--ds-tl-shift-*` `@position-try` rules, generated by
   `shiftRule` and injected once per document by `ensureShiftFallbackStyles`. These pin the popover
   to a fixed inset from the viewport edge on the cross axis, replicating the "5px from the window
   edge" feel of legacy popper's `preventOverflow` middleware. A named `@position-try` rule cannot
   be inlined into the `position-try-fallbacks` property (the property can reference it only by
   name), so the rule body has to live in an injected stylesheet. The clamp is therefore the only
   reason the file needs a separate function plus injector.

**Decision.** Remove the viewport-edge clamp from top-layer and keep family 1. This deletes
`ensureShiftFallbackStyles`, `SHIFT_RULE_CSS`, `shiftRule`, `shiftRuleName`, `viewportShiftNames`,
`PRIMARY_EDGES`, `VIEWPORT_PADDING_PX`, the `shiftNear` / `shiftFar` entries in
`placementToTryFallbacks`, the `ensureShiftFallbackStyles()` call in the positioning hook (now
`src/internal/use-anchored-popover.tsx`), and the `no-multiple-exports` eslint-disable that only
existed to pair the injector with the generator.

**Why.**

- The clamp is an opinionated, niche behavior, not a positioning invariant. It activates only when
  the trigger leaves the viewport on the cross axis (for example a horizontally scrolling
  container). Because the rule keeps `position-area` anchored to the trigger on the primary axis, it
  does not recover the common case of the trigger scrolling away on the primary axis. When it does
  fire it leaves the popover floating at the window edge, detached from an anchor the user can no
  longer see, which often reads as broken.
- The generally wanted behavior when the anchor leaves the viewport is to follow it off-screen
  (which is the default, free, no-injection result of keeping only family 1) or to hide via
  `position-visibility: anchors-visible`. top-layer is consumed by more than a dozen design-system
  packages (tooltip, dropdown-menu, popup, select, spotlight, modal-dialog, navigation-system, and
  others), so a non-configurable clamp default imposes one product's legacy middleware behavior on
  all of them.
- An `overflow` option on the placement API (for example `'shift' | 'hide' | 'none'`, with popper
  opting into `'shift'`) was considered and rejected: it adds configuration surface to a primitive
  for a behavior almost no consumer would choose deliberately. Relocating the clamp into popper was
  also rejected, because top-layer is the only code that writes the single `position-try-fallbacks`
  property and that resolves the placement the rule names depend on, so popper would have to
  duplicate the generation, the injection, and the name lookup.

**Trade-off (accepted).** popper loses byte-for-byte `preventOverflow` parity in the one niche case
above (trigger off-screen on the cross axis). This is accepted: the lost behavior is narrow and
arguably broken, and preserving it would cost either a permanent option knob or duplicated CSS
anchor machinery in popper.

**Scope.** This concerns only the `position-try-fallbacks` viewport-edge clamp. It does not affect
the `shouldFitViewport` max-size recipe, which independently keeps its own legacy
`viewportPadding = 5` cap (see the "Keep" tier above). It also does not change the JavaScript
fallback path (`computeFallbackPosition`), which still clamps the popover to the viewport so it is
never fully off screen in browsers without CSS Anchor Positioning. The CSS path (modern browsers)
therefore now follows the anchor off screen while the JS fallback still clamps.

We are intentionally leaving the JS fallback as is. Its viewport clamp is a single
`computeFallbackPosition` step that does double duty: it both corrects an anchored-but-overflowing
popover (the JS analog of the family-1 flip and shift we kept) and pins a detached popover to the
edge when the trigger is fully off screen (the analog of the clamp we removed). Dropping the clamp
outright would lose the on-screen correction; faithfully matching the CSS path would require extra
logic to detect a fully off-screen trigger and only then skip the clamp. Neither is worth it for an
edge case (trigger scrolled fully out of view while the popover is still open) on the legacy-browser
path, so the small divergence is accepted.

**Status update (implemented 2026-06-23).** The clamp was removed.
`anchor-positioning/placement-to-try-fallbacks.tsx` no longer injects any styles
(`ensureShiftFallbackStyles` and the `--ds-tl-shift-*` machinery are gone);
`placementToTryFallbacks` now emits only the family-1 fallbacks. The clamp-specific VR fixtures,
tests, and snapshots were deleted (popper `examples/80-vr-css-fallbacks.tsx` and its VR test; the
offscreen-anchor fixtures in top-layer `examples/81-vr-popover-css-fallbacks.tsx` and their
snapshots). The family-1 flip fixtures and their snapshots are unchanged, because removing the clamp
does not alter how the popover behaves while its anchor is on screen.

**Gating.** The clamp executes only on the CSS Anchor Positioning path, which today is reached only
behind `platform-dst-top-layer` (and the analogous per-consumer flags), so the removal does not
alter any flag-off production behavior. Confirm the gating approach at implementation time.

**Correction (2026-09-10).** The "Why" above describes hiding "via
`position-visibility: anchors-visible`" as something a consumer would opt into. It is not an opt-in:
`anchors-visible` is the property's **initial** value, so that behavior was already on for every
anchor-positioned popover. See the next decision, which turns it off in top-layer for every adapter.

### Decision: top-layer never lets the browser hide an anchored surface

**Date:** 2026-09-10. **Status:** decided and implemented, in `@atlaskit/top-layer`'s CSS Anchor
Positioning path (`src/internal/anchor-positioning/apply-anchor-positioning.tsx`). The full
decision, with the per-engine initial values, the measured trigger table and the accessibility
argument, is `top-layer/notes/decisions/position-visibility-always.md`. This section records the
popper-facing half.

**Context.** `position-visibility` initially computes to `anchors-visible` in every engine (spec,
Blink, WebKit, Gecko), so the moment either popper adapter anchor-positions a surface the browser
gets a vote on whether that surface is shown, and **strongly hides** it whenever it judges the
anchor not visible: fully clipped out of an `overflow` or `contain: paint` ancestor, or
`visibility: hidden`. A strongly hidden popover stops painting and stops taking pointer input while
still reporting `:popover-open`, `display: block`, `opacity: 1`, `visibility: visible`,
`checkVisibility() === true` and a **correct `getBoundingClientRect()`**, which is why this class of
bug is invisible to geometry-based debugging, and why a Playwright `boundingBox()` or
`toBeVisible()` assertion cannot see it either. A hit-test can, but **only on Chromium**: Safari 26
stops painting yet still answers `elementsFromPoint` with the popover, and Firefox 153 does not
implement the hiding at all. Paint is the only observable that works everywhere, so VR is the
portable guard. Per-engine table: `notes/decisions/position-visibility-always.md`.

**Motivating consumers.** Reproduced end to end in a real browser with `capacity-planning-core`'s
drag handle
(`platform/packages/capacity-planning/capacity-planning-core/.../table/common/drag-handle-button/DragHandleButton.tsx`),
which renders its button as the `<Popper>`'s positioned content. Flag-off the button paints; flag-on
its rect is byte-identical but `document.elementsFromPoint()` at the button's own centre returns the
`<td>` and the pixels are empty. Setting `position-visibility: always` on the popover host was the
**only** mutation that restored it: growing the anchor from 0x0 to 4x4 and giving it a background
made no difference.

The mechanism: the anchor is a bare `<div />` positioned at `left: -8px` inside a clipped cell, so
it is **fully** outside the clip edge. That is why growing it from 0x0 to 4x4 changed nothing (4px
still does not reach the edge 8px away), and why the anchor's own size and background were never the
variable. Full clipping, not zero area and not occlusion. `DragHandleButton.tsx` is the "satellite
anchor" shape only popper's API permits: `styles.container` is
`position: absolute; left: token('space.negative.100'); top: 50%`, and the bare `<div ref={ref} />`
is an in-flow child of it, so the anchor's rect sits 8px to the left of the cell's content box,
permanently outside it however the table is scrolled.

Jira's `jira/src/packages/issue-table/primitive-row-popup-button/src/RowPopupButton.tsx` was
reported with the same symptom and is the same **class** of consumer (a row affordance rendered as
the `<Popper>`'s positioned content), but it has **not** been reproduced in a browser, and its
geometry is not the same: its anchor is `position: absolute` at
`inset-inline-start: 0; inset-block-start: 0`, i.e. at the top-left _inside_ its containing block
rather than outside it like the drag handle's `left: -8px`. Nothing about that anchor alone should
fire, so either its clipping ancestor differs from what the source suggests or the report has
another cause. **Treat the Jira half as unconfirmed** until someone measures it.

**Why popper needed this.** Legacy Popper.js' `hide` modifier only stamped
`data-popper-reference-hidden` / `data-popper-escaped` attributes. It never hid the surface. The
FF-on adapter synthesises `isReferenceHidden` / `hasPopperEscaped` in
`popper/src/internal/use-reference-visibility.tsx` and hands them to the render prop precisely so
the _consumer_ decides whether to hide. **Two competing hiding mechanisms was the defect.** Where
they agree (a clipped anchor: `isReferenceHidden` is `true` and the browser hides), a consumer that
wants to keep painting has no way to say so: `04-flag-reference-hidden.tsx` fades out on
`isReferenceHidden` and `13-flag-clipped-anchor.tsx` deliberately does not, and both have to stay
possible. Where they disagree (an anchor clipped by `contain: paint`, or hidden by `visibility`,
neither of which `isClippedByAncestors` looks at), the surface vanishes with
`isReferenceHidden: false`, and there is then no value a consumer could branch on to recover.

**Why the fix lives in top-layer, not popper.** The first cut was popper-local: `<Popper>` wrote the
property from a `useLayoutEffect` on its own host, and `createPopper` stamped
`data-ds--popper-anchored` and injected a zero-specificity `:where()` rule for the caller-owned
element. Its notes argued the eight compound adapters should keep `anchors-visible` because a fully
clipped trigger "means the user genuinely cannot see it, so hiding the surface is the correct
outcome", and set the bar for reversing that at "a concrete case where a compound component's
trigger is fully clipped and its surface should still paint". That was replaced the same day:

- top-layer's own `popover.spec.tsx` ("scroll does not close popover") already scrolled a trigger
  fully out of its scroller and asserted the content visible, so the primitive's stated contract was
  `always` and Chromium was violating it, invisibly to the assertion;
- none of the eight ever hid flag-off (none reads `isReferenceHidden`; `popup` only forwards it to a
  custom `popupComponent`), so the legacy-contract argument was never popper-specific;
- the concrete case exists: Confluence `space-shortcuts`' `DraggableShortcutsItem.tsx` renders a
  controlled `<Popup>` whose trigger is `visibility: hidden`, zero-sized and `overflow: hidden`;
- the CSS path already writes `margin`, `inset` and `position-anchor` inline on the caller-owned
  `createPopper` element, so "inline styles are the wrong tool here" did not hold and the attribute
  rule and its shared injector were unnecessary;
- spotlight's strong-hide deadlock (`mode="manual"`, `shouldDismissOnClickOutside={false}`, target
  inside a modal scroll body) is fixed at the root rather than as a follow-up.

**What this means for popper.** No popper source changes. `use-reference-visibility.tsx` is
unchanged: an anchor clipped by `contain: paint` or hidden by `visibility` still reports
`isReferenceHidden: false`, which is exactly what flag-off reports, because Popper.js' `hide`
modifier also ignored `visibility` and containment. The render-prop values stay byte-compatible
across the gate; only the browser's independent hiding is removed. On the imperative path
`position-visibility: always` is part of what "only positions" means (see "What it does" below): it
is written inline by `applyAnchorPositioning`, through the same `setStyle` call as
`position-anchor`, `margin` and `inset`, on the promoted and the caller-owned path alike, and
restored on `destroy()`. Both motivating consumers need no change once the browser stops hiding
them. The VR risk is nil for the same reason as before: full clipping is required for the browser to
hide, so no fixture whose anchor is on screen can change appearance.

**Point-anchored popovers were never affected.** `useAnchoredPopoverAtPoint`'s synthetic anchor is
`position: fixed; width: 0; height: 0` on `document.body`. A zero-area anchor is not treated as
invisible, and a `position: fixed` node on `<body>` has nothing above it that could clip it, so
tooltip's mouse-follow mode and every other point-anchored surface painted throughout. It delegates
to `useAnchoredPopover`, so it now writes `always` too, which costs nothing and keeps one code path.

**Guarded by**

- What the property DOES is photographed in top-layer, at the one place it is written:
  `top-layer/__tests__/vr-tests/popover-position-visibility.vr.tsx`, over the two triggers (a
  clipped anchor and a `visibility: hidden` one). Paint is the only observable, so a screenshot is
  the direct assertion; each fixture renders the popover as a solid block and dropping the
  declaration fails both at ~42,600 pixels. Popper has no code of its own here, so this covers both
  of its adapters by construction.
- `popper/src/__tests__/playwright/top-layer-position-visibility.spec.tsx`, against
  `popper/examples/13-flag-clipped-anchor.tsx`: the anchor is clipped out of a short
  `overflow: auto` scroller and the surface must still be returned by `elementFromPoint` at its own
  centre, in **both gate states** — which is the bit VR cannot do, and what makes it a parity test
  rather than "the new path paints". The spec also asserts `data-is-reference-hidden="true"`, so the
  fixture cannot silently drift into an unclipped anchor and go vacuous. Confirmed non-vacuous:
  removing the write fails the flag-on test while flag-off still passes.

### Two declaration-level tests were written here and then deleted

A jsdom unit test in `use-anchored-popover.test.tsx` ("browser-driven hiding"), and
`toHaveCSS('position-visibility', 'always')` on both `createPopper` paths in the popper spec — the
latter taking `examples/14-flag-imperative-caller-owned.tsx` with it, a re-export that existed only
to give the caller-owned fixture an `exampleId` for `page.visitExample`. Both asserted that a
declaration had been written, which `notes/rules/testing.md` is explicit about after
`shouldFitViewport`: a declaration can be present, correct, and constrain nothing. jsdom made the
unit test worse still — its `cssstyle` backend drops the property, so the test could not read the
value back and had to record `setProperty` calls off `CSSStyleDeclaration.prototype`, i.e. assert
that a line of code ran.

Nothing replaced the imperative pair. It shares the one `applyAnchorPositioning` call the VR
fixtures photograph, the caller-owned fixture is already in
`popper/src/__tests__/vr-tests/index.vr.tsx` in both gate states, and the promotion contract is in
`popper/src/__tests__/unit/create-popper-top-layer.test.tsx`.

**Note on new examples.** Any new example must also be registered in
`popper/examples/popper.wb.ap.tsx` (`13-flag-clipped-anchor.tsx` is). The AP-bundler integration
path resolves an `exampleId` by PascalCasing it into a **named export of that module**
(`build/test-tooling/integration-testing/src/utils/get-example-url.ts`), so an unregistered example
works on the rspack path and 404s on the AP path.

### `shouldFitViewport` under the merged size recipe; VR baselines unchanged

**Date:** 2026-09-10. **Status:** resolved by measurement, nothing to do.

`useAnchoredPopover` now writes `shouldFitViewport` as per-axis caps plus a flip floor of up to
150px on the placement axis (see [fit-available-space.md](../decisions/fit-available-space.md)).
That was originally listed as a reason to regenerate popper's VR baselines. Measured instead: all
181 baselines across the five affected packages pass unchanged on both runners, because the floor
never binds in those fixtures, whose content is `110vw` / `110vh` / `9999px` and so sits at the cap
either way.

---

## Imperative `createPopper` adapter (`platform-dst-top-layer`)

`@atlaskit/popper/unsafe-imperative` is the frozen escape hatch for non-React, imperative callers.
It used to be a bare re-export of Popper.js v2 `createPopper`, and the entry point documented itself
as having "no top-layer equivalent". It now ships the same FF shape as `<Popper>`: flag-off it is
the raw Popper.js engine, flag-on it is `createPopperTopLayer`
(`popper/src/create-popper-top-layer.tsx`).

The only production caller is editor's `VanillaTooltip`
(`platform/packages/editor/editor-common/src/vanilla-tooltip/index.ts`), grandfathered in the
`direct-popperjs-imports` ratchet. New callers are blocked, so this adapter exists to carry that one
consumer (and the entry point's `Instance` contract) across the flag — not to grow the surface.

### Decision: popper brings its own React; `@atlaskit/top-layer` is unchanged

**Date:** 2026-08-04. **Status:** decided and implemented.

**Context.** top-layer's positioning primitive (`useAnchoredPopover`; at the time, the two separate
hooks `useAnchorPosition` and `useAnchorPositionAtPoint`) is a React hook. `createPopper` is
imperative, so there is a shape mismatch to bridge somewhere.

**Rejected: add imperative entry points to top-layer.** The first implementation extracted the DOM
work out of both hooks into `applyAnchorPosition` / `applyAnchorPositionAtPoint` and exported them
(plus `setStyle`) as new subpaths. It worked and was behaviour-neutral, but it put **three permanent
public API commitments on a foundational package in order to serve a frozen shim with one
grandfathered caller**. Those entry points would outlive `@atlaskit/popper` itself, and nothing in
top-layer's own roadmap asks for them. This is the same reasoning that rejected an `overflow` option
for the `preventOverflow` clamp (see that decision above): do not grow a primitive's configuration
surface for a behaviour no other consumer wants.

**Decision.** The bridge lives entirely in `@atlaskit/popper`. `create-popper-top-layer.tsx` owns a
detached React root rendering **one** component, `PositioningBridge`, which renders `null` and
exists only to run `useAnchoredPopover` against the DOM nodes the caller already owns. The root's
container element is never appended to the document: the bridge renders `null`, so React only needs
an element to own.

> Originally **two** components — `AnchorBridge` (`useAnchorPosition`, for a real DOM anchor) and
> `PointBridge` (`useAnchorPositionAtPoint`, for everything else) — chosen when the instance was
> created and never changing, so each called exactly one hook unconditionally. That was the whole
> reason for the split: it avoided an `isEnabled` pairing and a hook-order constraint. Since the two
> hooks became one `useAnchoredPopover` with a discriminated `anchor` union, both cases are one
> unconditional call and the split has nothing left to buy, so the two bridges are one. The
> remount-on-`key` mechanism below is unchanged, and still load-bearing for both anchor kinds.

**Why this is better.**

- `@atlaskit/top-layer` gains **no new public API** — the adapter consumes today's, exactly as the
  React `<Popper>` adapter in `popper-top-layer.tsx` does. (It did surface one bug in shared
  top-layer code, fixed there; see "the JS fallback does not own the popover's inline styles"
  below.)
- No positioning logic is duplicated or reimplemented. The CSS Anchor Positioning path, the JS
  fallback, and synthetic-anchor handling are all shared with every other consumer, so a fix there
  reaches the imperative path for free.
- Everything popper-specific dies with popper.

**Trade-offs (accepted).**

- **Positioning is asynchronous.** React commits on its own schedule, so `createPopper()` /
  `setOptions()` / `update()` return before the styles land. Popper.js' first update is async too,
  so callers that tolerate that are unaffected. `flushSync` was tried and reverted: a React consumer
  calling `createPopper` from an effect trips `flushSync was called from inside a lifecycle method`,
  which React downgrades to an async commit anyway — buying a console error (and a failing VR run,
  via the console-error guard) for nothing.
- **A React root per instance.** Negligible for the one real caller; it would not be acceptable at
  scale.
- **Tests must wrap calls in `act()`.** Any test that exercises the FF-on path renders React, so
  unwrapped calls warn. Both unit suites document this.
- **Teardown is async too.** See "Decision: `destroy()` tears down on a microtask" below.

### Why not force a synchronous commit (`flushSync`)?

The async commit above is a choice, not a hard constraint, and it is worth recording why sync was
rejected — it looks like an easy win.

- **It would work mechanically.** The positioning hook applies its styles in `useLayoutEffect`
  (`use-anchored-popover.tsx`), and `flushSync(() => root.render(...))` flushes layout effects
  before returning — so the anchor CSS would land before `createPopper()` / `update()` returns.
- **But it is not needed.** The one real caller (`VanillaTooltip`) keeps its element
  `visibility: hidden` for ~300ms after each `show()` before revealing it, so positioning that lands
  a tick later is invisible. And async is Popper.js parity — its own first update is async — so
  every legacy caller of the imperative API already tolerates it.
- **And it is a footgun for a generic escape hatch.** If any caller invokes `createPopper` /
  `update` during React's render or commit phase, `flushSync` logs _"flushSync was called from
  inside a lifecycle method"_ and React downgrades to an async commit anyway: a console error (which
  also fails VR via the console-error guard) for no behavioural gain. `VanillaTooltip` itself would
  be warning-free — it only calls in from DOM `mouseenter` / `focus` handlers, outside any React
  lifecycle — but the entry point is a frozen, generically-callable shim, so it is written to be
  safe for any caller rather than tuned to the one we have.
- **Sync render ≠ sync paint anyway.** On the CSS Anchor Positioning path the browser computes the
  final visual placement on its next style/layout pass; a synchronous commit only guarantees the CSS
  _properties_ are written synchronously, not that the popover is _painted_ in place within the same
  frame (absent a forced reflow).
- **If a future caller ever needs synchronous positioning**, the lever is on the consumer side —
  keep the element hidden until the next frame, as `VanillaTooltip` already does — not `flushSync`
  in the shared adapter.

### Design stance: reasonable behaviour, not full parity

The adapter deliberately targets **reasonable, documented behaviour** rather than byte-for-byte
Popper.js equivalence. Given one grandfathered caller and a closed door for new ones, parity
machinery would be code with no consumer and its own failure modes. Concretely, the adapter does
**not**:

- honour the `eventListeners` modifier (there are no listeners to toggle on the CSS path, and
  top-layer owns them on the JS fallback path),
- resolve function-valued `offset` (which Popper.js recomputes per update against live rects),
- follow a moving `VirtualElement` on scroll — the rect is re-read on `update()` / `forceUpdate()` /
  `setOptions()`, matching how the React `<Popper>` adapter latches its point,
- position anything at all in a browser without the Popover API — but neither does any other
  top-layer consumer, since the whole stack is built on it.

What is left in `create-popper-top-layer.tsx` is option translation, top-layer promotion, the React
bridge, and the `Instance` lifecycle.

### What it does

1. **Top-layer promotion.** If the caller's element is not already a popover (or a `<dialog>`), the
   adapter sets `popover="manual"` and calls `showPopover()`. `manual` mirrors the
   `<Popover mode="manual">` the React FF-on path uses: top-layer promotion without light dismiss
   and without joining the auto-dismiss stack, so the caller keeps owning visibility — which is what
   Popper.js' contract implies. The UA `[popover]` rules are neutralised at the same time (see the
   decision below), so promotion changes paint order and nothing else. `destroy()` reverses both.
   When the element **is** already a popover (the `VanillaTooltip` case: `popover="hint"`,
   caller-driven `showPopover()` / `hidePopover()`), the adapter touches neither the attribute nor
   the caller's visibility control nor its styling, and only positions. "Only positions" includes
   `position-visibility: always`, which `applyAnchorPositioning` writes inline alongside
   `position-anchor`, `margin` and `inset` on both paths and restores on `destroy()` — see
   "Decision: top-layer never lets the browser hide an anchored surface" above.
2. **Positioning.** `PositioningBridge` renders `ElementBridge`, which calls `useAnchoredPopover`
   with `anchorRef` pointing at the caller's anchor. Promotion happens _before_ the first render, so
   the popover is already open when the hook's layout effect runs — which matters on the JS fallback
   path, where the hook detects an already-open popover and measures immediately instead of waiting
   for a `toggle` event it would otherwise have missed.
3. **Non-`HTMLElement` references.** A Popper.js `VirtualElement` (or an SVG / cross-realm element)
   cannot carry `anchor-name`. `PositioningBridge` renders `PointBridge` instead, which calls
   `useAnchoredPopoverAtPoint`, reducing the rect to the geometrically-equivalent point for the
   requested placement with popper's existing `rectPointForPlacement` (the same helper the React
   `<Popper>` adapter uses for `referenceElement`). The hook owns the synthetic anchor. `update()` /
   `forceUpdate()` / `setOptions()` bump the bridge's `key`, so it remounts and the point is
   re-read.

### Option handling — three tiers

| Tier      | Options                                                                                             | Behaviour under the flag                                                                                                                                                                                                                              |
| --------- | --------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Keep**  | `placement`, the `offset` modifier's `[skidding, distance]` tuple                                   | `placement` maps through `fromLegacyPlacement`; the offset maps to top-layer's offset input. The **last** `offset` entry wins, matching Popper.js' merge-by-name. A disabled or function-valued `offset` resolves to **no** offset.                   |
| **No-op** | `strategy`, and every other modifier (`flip`, `preventOverflow`, `eventListeners`, `arrow`, custom) | Accepted at the type level, no runtime effect, no dev warning — same rationale as the `<Popper>` adapter. Flipping / overflow move to CSS `position-try-fallbacks`; top-layer rendering is always browser-fixed, so `strategy` has nothing to select. |
| **Drop**  | the Popper.js modifier pipeline itself                                                              | Not constructed. `state.orderedModifiers` is empty and `state.styles` / `state.attributes` / `state.modifiersData` are inert.                                                                                                                         |

**`offset` defaults to `[0, 0]`, not `[0, 8]`.** Popper.js' `offset` modifier default is no gap,
which differs from both ADS `<Popper>` (`[0, 8]`) and top-layer's own `space.100`. The adapter
therefore always passes the offset explicitly, so a caller that requested no offset keeps getting
none.

### Instance surface

`Instance` is preserved in shape. `update` / `forceUpdate` / `setOptions` remount the bridge by
bumping its `key`, and that remount is load-bearing for **both** bridges:

- **`PointBridge`** — the hook latches `getPoint` per activation, deliberately (see
  `notes/architecture/positioning.md`), so nothing else re-reads a virtual reference's rect. The
  remount is the re-latch.
- **`ElementBridge`** — on the JS fallback the hook only measures when its effect runs (plus its own
  scroll / resize listeners), so the remount is how `update()` honours its "re-measure now" contract
  for an anchor that moved for some other reason. `editor-plugin-block-controls` relies on exactly
  this: one `VanillaTooltip` instance follows a quick-insert button that is repositioned as the user
  hovers different blocks. On the CSS path the browser tracks the anchor, so the remount is a no-op
  rewrite of the same properties.

An earlier revision narrowed the `key` to the point case only, on the reasoning that a real DOM
anchor never needs re-running. That is true only on the CSS path; it silently removed the JS
fallback's re-measure. Keep the `key` for both.

`setOptions` accepts both the updater-function and plain-object forms. `onFirstUpdate` resolves in a
microtask, matching Popper.js' async first update, and is skipped if the instance was destroyed
first. `state` carries `elements`, `options`, `placement`, `strategy` and `rects`, with `rects`
measured at call time.

### Decision: `destroy()` tears down on a microtask

**Date:** 2026-08-05. **Status:** decided and implemented.

`destroy()` flips its `isDestroyed` flag synchronously (so an in-flight `render()` is dropped and
`onFirstUpdate` can never fire afterwards) but defers `root.unmount()` and the promotion reversal to
a microtask.

**Why.** `root.unmount()` is synchronous, and React logs _"Attempted to synchronously unmount a root
while React was already rendering"_ when it is called during a commit. React effect cleanups run in
the commit phase, and destroying from an effect cleanup is the ordinary React caller shape — the
package's own `examples/12-flag-imperative-create-popper.tsx` does it, and editor's cleanup
callbacks can. React additionally downgrades the unmount to an async commit in that situation, so an
inline teardown would restore the hooks' styles _after_ `undoPromotion()` had already run, inverting
the intended order.

This is the mirror image of the `flushSync` decision above: React will not let a generic imperative
shim drive its scheduler synchronously from inside a lifecycle, in either direction. Rather than
fight it on the way in and lose on the way out, both ends are async and documented.

**Guarded by** `create-popper-top-layer.test.tsx` -> "does not warn when destroy runs from a React
effect cleanup", which renders a fixture that destroys from a `useLayoutEffect` cleanup and asserts
a silent `console.error`.

### Decision: promotion neutralises the UA `[popover]` stylesheet

**Date:** 2026-08-05. **Status:** decided and implemented.

The UA stylesheet gives every popover `border: solid`, `padding: 0.25em`, `overflow: auto`, `width`
/ `height: fit-content`, `color: CanvasText` and `background-color: Canvas`. `<Popover>` overrides
the box and background rules in its own Compiled class. Its surface reset also resets `color` to
`color.text`, the colour `<body>` gave the portal path, because content with no colour of its own
(Drawer, custom tooltip components) otherwise renders in `CanvasText` (see
[surface-reset-color.md](../decisions/surface-reset-color.md)). The imperative adapter promotes an
element the **caller** styles, so without a reset, promotion silently restyles and re-sizes it. Its
reset uses `color: inherit`, not `color.text`: `<Popover>` owns a fresh host, so it resets to the
`<body>` baseline, but the adapter's element already sits styled in the caller's tree, so `inherit`
keeps the colour it had there and promotion changes paint order only.

**Inline styles are the wrong tool here.** They would beat the caller's own stylesheet, not just the
UA's. The adapter instead stamps a `data-ds--popper-promoted` attribute and injects a single
zero-specificity rule — `:where([data-ds--popper-promoted]) { … }` — into the element's own
document. Author origin always beats the UA origin, and `:where()` always loses to any caller
selector, which is exactly the precedence wanted. `inline-size` is deliberately left at the UA
default, matching `<Popover>` (which keeps it for anchor-width matching). The attribute is removed
when promotion is reversed.

Only the promotion path is affected. `VanillaTooltip` already owns `popover="hint"`, so it is not
promoted, and nothing about its rendering changes.

### Fix in top-layer: the JS fallback does not own the popover's inline styles

**Date:** 2026-08-05. **Status:** implemented in the positioning hook (now
`use-anchored-popover.tsx`).

The one top-layer change this adapter required — a bug fix in shared code, not new API. The JS
fallback wrote `top` / `left` / `opacity` with bare `setProperty` and dropped them with
`removeProperty` on cleanup. That is safe only while top-layer owns the element, which is true for
every `<Popover>` consumer and false for this adapter.

Concretely, before the fix: `VanillaTooltip.hide()` calls `setOptions()` and then sets `opacity: 0`
to fade itself out. The `setOptions()` remount commits a tick later, and the effect cleanup ran
`removeProperty('opacity')` — deleting the consumer's `opacity: 0`. The emoji tooltip has no
CSS-class opacity to fall back on, so its computed opacity returned to `1` while the popover was
still open, and `hidePopover()` only ever fires from `transitionend`: the tooltip stayed on screen
after mouseleave. Browsers without CSS Anchor Positioning only.

All three properties now go through the existing `setStyle` (snapshot the prior inline value,
restore it), with a `hideUntilPositioned` / `reveal` pair for the hide-until-measured step so a
repeated hide cannot snapshot our own `opacity: 0`. Behaviour is identical for consumers with no
prior inline value. Guarded by `use-anchored-popover.test.tsx` -> "restores a consumer's own inline
top / left / opacity rather than removing them".

### Anchor names across React roots: `useId()`, with `identifierPrefix` as the host's job

**Date:** 2026-09-10, reversed 2026-09-11. **Status:** `use-anchored-popover.tsx` mints
`--anchor-{useId()}`.

The hook's minted `anchor-name` is `--anchor-{useId()}`. A 2026-08-25 review note flagged this
adapter as the reachable collision, since it creates a React root per instance and `useId()` is
root-scoped. Measured: not for this adapter. A client-rendered root draws `useId()` from a counter
global to the `react-dom` module, so two `createPopper` instances never share a name. Roots that
HYDRATE the same markup do (a hydrated `useId()` is derived from tree position), and so would a
second copy of `react-dom`.

For one day the name came from a module-scope counter instead. Reversed, because the counter
hardened one of two ids in the same component: the popover's own `id` is `popover-{useId()}`, and
`aria-controls` and `popovertarget` point at it, so two hydrated roots sharing a `useId()` already
open the wrong popover before the anchor name matters. Every other id the design system mints has
the same exposure, and React's remedy for all of them is one per-root `identifierPrefix`. The hook's
JSDoc now says so; the hydrated-roots test in `use-anchored-popover.test.tsx` pins that the name
honours the prefix and stays a valid `<dashed-ident>` whatever characters the prefix carries.
Nothing in this adapter changes; the `key`-driven remount mounts a new hook instance and so draws a
new `useId()`, and the old name stays on the anchor per `anchor-name-lifetime.md`.

### Coverage

- **Unit** — `popper/src/__tests__/unit/create-popper-top-layer.test.tsx` (CSS Anchor Positioning
  path, with `CSS.supports` stubbed because jsdom does not implement it) and
  `unsafe-imperative.test.tsx` (the gate switch). Both wrap calls in `act()`. The JS fallback is
  **not** asserted at this level: the adapter holds no positioning logic, and the fallback only
  measures once a real `ResizeObserver` fires, which jsdom never delivers — top-layer's own tests
  and the Playwright specs cover it.
- **Browser** — `popper/src/__tests__/playwright/top-layer-create-popper.spec.tsx`: promotion,
  trigger-relative geometry, clipping-ancestor escape via `elementFromPoint` (`boundingBox()`
  reports layout, not paint, so it cannot tell clipped from painted), `setOptions` re-placement,
  `destroy` reversal, and the flag-off clipped counterpart.
- **VR** — `examples/12-flag-imperative-create-popper.tsx` under both gate states. Unlike the other
  popper fixtures, visual parity is **not** the contract for the promoted fixture: flag-off is
  clipped by its `position: relative; overflow: hidden` ancestor and flag-on is not, and that
  difference is the migration. The caller-owned (`VanillaTooltip`-shaped) fixture **is** expected to
  match across gate states. Informational VR covers the post-click `setOptions` state.

---

### Accessibility outcomes preserved

From [goals/accessibility-criteria.md](../goals/accessibility-criteria.md), the FF-on branch
preserves:

- Native top-layer rendering; tab order follows source order, independent of paint position.
- No focus-management contract on popper itself (positioning-only primitive); no `Escape`
  interception; no `aria-hidden` leakage onto the anchor.
- Screen-reader semantics identical between gate states.

These are asserted by the Playwright specs under `src/__tests__/playwright/` (`top-layer-focus`,
`top-layer-visibility`, `top-layer-fit-viewport`, `top-layer-popper-escaped`, `top-layer-update`).

---

## Current public surface of `@atlaskit/popper`

| Export                                                                                                                                                                              | Source                                          | Notes                                                                         |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- | ----------------------------------------------------------------------------- |
| `Popper`                                                                                                                                                                            | `src/popper.tsx`                                | Custom wrapper around `react-popper`'s `Popper` with viewport / max-size mods |
| `Manager`, `Reference`                                                                                                                                                              | re-exported from `react-popper`                 | Used by consumers that hand-roll their own positioning                        |
| `placements`                                                                                                                                                                        | re-exported from `@popperjs/core`               | Array of valid placement strings                                              |
| Types: `PopperProps`, `ManagerProps`, `ReferenceProps`, `PopperArrowProps`, `PopperChildrenProps`, `StrictModifier`, `Modifier`, `Placement`, `CustomPopperProps`, `VirtualElement` | both                                            | Re-exported from `@popperjs/core` and `react-popper`                          |
| `getMaxSizeModifiers`                                                                                                                                                               | `src/max-size.tsx` (internal, used by `Popper`) | Constrains popper to viewport when `shouldFitViewport` is set                 |
| Entry points                                                                                                                                                                        | `./popper`, `./react-popper`                    | Subpath exports for tree-shakeable consumption                                |

---

## Top-layer replacements

| Popper concept                                      | Top-layer equivalent                                                                       |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `<Popper placement="bottom-start">`                 | `<Popover>` (or `Popup.Content`) + `placement` prop using the placement-map object         |
| Popper.js placement string (`'bottom-start'`)       | `fromLegacyPlacement({ legacy: 'bottom-start' })` from `@atlaskit/top-layer/placement-map` |
| `Manager` / `Reference` (raw react-popper)          | `useAnchoredPopover` hook from `@atlaskit/top-layer/use-anchored-popover`                  |
| `offset={[along, away]}`                            | `offset` prop on `Popover` / `Popup.Content` (CSS `--anchor-offset`)                       |
| `modifiers` (`flip`, `preventOverflow`, ...)        | CSS `position-try-fallbacks` — handled automatically                                       |
| `boundary` / `rootBoundary`                         | Viewport is the natural boundary in the browser top layer                                  |
| `strategy` (`'absolute'` / `'fixed'`)               | Always rendered in the browser top layer; no consumer choice needed                        |
| `shouldFitViewport` + `getMaxSizeModifiers`         | `useAnchoredPopover`'s `inlineSize` / `blockSize: 'max-available'`                         |
| `VirtualElement` (anchoring to a non-DOM rect)      | `useAnchoredPopoverAtPoint`; see `architecture/positioning.md`                             |
| `PopperChildrenProps` (`ref`, `style`, `placement`) | No equivalent — the surface is positioned by the browser; consumers no longer wire styles  |
| `Popper`'s render-prop API                          | Compound `<Popup>` / `<Popover>` with `Trigger` + `Content` slots                          |

JS fallback for browsers without CSS Anchor Positioning is implemented inside `@atlaskit/top-layer`
(see `architecture/positioning.md`); consumers do not need to ship their own popper-based fallback.

> Under the in-package FF-on adapter, `modifiers` and `strategy` are silent no-ops (accepted at the
> type level, no runtime effect, no dev warning). See the "In-package FF-on adapter" section above
> for the full prop-handling tiers.

---

## Consumer inventory (full AFM scan)

`@atlaskit/popper` is currently declared as a dependency in **88 `package.json` files** across AFM
(excluding `node_modules`). Counts below are based on direct presence in `package.json`, not
transitive runtime usage. The lists were generated by:

```bash
grep -rln '"@atlaskit/popper"' <product>/ --include="package.json" | grep -v node_modules
```

### Design system (`platform/packages/design-system/`)

| Package             | Top-layer branch removes popper? | Notes                                                                                                                                                                                             |
| ------------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `popper`            | n/a (the package itself)         | Source of the deprecation                                                                                                                                                                         |
| `popup`             | ✅ Yes (FF-on path)              | See [popup-migration.md](./popup-migration.md). Legacy path still imports popper.                                                                                                                 |
| `tooltip`           | ✅ Yes (FF-on path)              | See [tooltip-migration.md](./tooltip-migration.md). Legacy path still imports popper.                                                                                                             |
| `inline-dialog`     | ✅ Yes (FF-on path)              | See [inline-dialog-migration.md](./inline-dialog-migration.md). Legacy path still imports popper.                                                                                                 |
| `spotlight`         | ✅ Yes (FF-on path)              | See [spotlight-migration.md](./spotlight-migration.md). Legacy path still imports popper.                                                                                                         |
| `datetime-picker`   | ✅ Yes (FF-on path)              | See [datetime-picker-migration.md](./datetime-picker-migration.md). `internal/fixed-layer.tsx` still imports popper for legacy path.                                                              |
| `inline-message`    | ⚠️ Type-only re-export           | `types.tsx` re-exports `Placement as PopupPlacement`. Needs to be re-pointed at `TLegacyPlacement` from `@atlaskit/top-layer/placement-map` (or removed if unused externally).                    |
| `onboarding`        | ❌ Not migrated                  | `spotlight-dialog.tsx` uses `<Popper>`, so the gate puts the dialog in the top layer, but not the blanket or target copy (z-index portals). **Deprecated** for Spotlight; remove with onboarding. |
| `navigation-system` | ❌ Test-only                     | Only `panel-splitter.test.tsx` mocks `popperModule`. Once consumers stop importing popper, the test mock can be deleted.                                                                          |

### Other platform packages (`platform/packages/`)

| Area             | Package                                                    |
| ---------------- | ---------------------------------------------------------- |
| ai-mate          | `ai-mate/conversation-assistant-blank-object-experience`   |
| confluence       | `confluence/project-pages`                                 |
| dlp              | `dlp/data-classification-level`                            |
| editor           | `editor/editor-plugin-mentions`                            |
| elements         | `elements/reactions`                                       |
| elements         | `elements/share`                                           |
| elements         | `elements/user-picker`                                     |
| growth           | `growth/nudge-tooltip`                                     |
| jira             | `jira/jira-platform-fields`                                |
| jql              | `jql/jql-editor`                                           |
| monorepo-tooling | `monorepo-tooling/renovate-config` (config-only reference) |
| people-and-teams | `people-and-teams/people-teams-ui`                         |
| people-and-teams | `people-and-teams/ptc-common`                              |
| post-office      | `post-office/ipm-choreographer`                            |
| search           | `search/product-search-dialog`                             |

### Jira product (`jira/src/packages/`)

| Area             | Packages                                                                                                                                                                                                                                                                                       |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| board / backlog  | `board`, `software/backlog`, `software/onboarding-nudges`, `software/roadmap-timeline-table-kit`, `software/context-menu`                                                                                                                                                                      |
| business         | `business/jfx`                                                                                                                                                                                                                                                                                 |
| calendar         | `calendar`                                                                                                                                                                                                                                                                                     |
| customer-service | `customer-service/project-settings-features-common`                                                                                                                                                                                                                                            |
| development      | `development/deeplink`                                                                                                                                                                                                                                                                         |
| issue            | `issue/field-assignee`, `issue/field-inline-edit-lite`, `issue/field-status`, `issue/field-validation-popup`, `issue/inline-assignee-picker`, `issue/inline-assignee-picker-relay`                                                                                                             |
| navigation-apps  | `navigation-apps/board-actions`, `navigation-apps/sidebar-nav4-sidebars-content-projects-subspaces`                                                                                                                                                                                            |
| plan             | `plan-create/team-step`, `portfolio-3/plan-increment-common`, `portfolio-3/portfolio`                                                                                                                                                                                                          |
| platform (jira)  | `platform/agent-picker`, `platform/hover-popover`, `platform/profilecard-next`, `platform/ui/filters`, `platform/ui/issue-table/issue-table`, `platform/ui/onboarding/onboarding-quickstart-core`, `platform/ui/popper` (jira's popper wrapper), `platform/ui/share-dialog`, `platform/vendor` |
| polaris          | `polaris/app-ideas`                                                                                                                                                                                                                                                                            |
| servicedesk      | `servicedesk/change-management-object-related-requests-panel`, `servicedesk/customer-service-access`, `servicedesk/incident-management-settings`, `servicedesk/insight-object-schema-filter`, `servicedesk/invite-team-service`, `servicedesk/itsm-features`                                   |
| work-item        | `work-item/work-item-attachments`                                                                                                                                                                                                                                                              |

(Total Jira: 37 packages.)

### Confluence product (`confluence/`)

| Package                                   | Notes                                         |
| ----------------------------------------- | --------------------------------------------- |
| `confluence/package.json` (root)          | App root — declared for hoisting / resolution |
| `next/packages/content-header`            |                                               |
| `next/packages/content-topper`            |                                               |
| `next/packages/data-classification`       |                                               |
| `next/packages/details-panel`             |                                               |
| `next/packages/object-sidebar-components` |                                               |
| `next/packages/onboarding-hover-nudge`    |                                               |
| `next/packages/reactions`                 |                                               |
| `next/packages/third-party-nudge`         |                                               |

### Other AFM products

| Product       | Packages                                                                                                                                                                                                       |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `adminhub`    | `adminhub` (root), `packages/pages/aviator/common/lozenge`, `packages/pages/brie`, `packages/pages/cloud-migrations/features/remediations`, `packages/pages/jsm-portal-customers`, `packages/pages/usage`      |
| `avp`         | `avp` (root), `packages/common/unsorted`                                                                                                                                                                       |
| `help-center` | `help-center` (root), `packages/common-utils/layout-primitives-util`, `src`                                                                                                                                    |
| `mercury`     | `passionfruit/packages/spf-components/plans-universal-create`, `passionfruit/packages/spf-components/teams`                                                                                                    |
| `post-office` | `integrated-teams/cc-flywheel-engagement/message-templates/confluence-editor-smart-links-draggable-changeboard`, `integrated-teams/jira-keystone/message-templates/jira-nin-grouping-with-hierarchy-spotlight` |
| `store`       | `store` (root)                                                                                                                                                                                                 |
| `volt`        | `volt` (root), `volt/studio`                                                                                                                                                                                   |

`townsquare` and the remaining AFM products (`assets-app`, `bamboo-specs`, `css-xp`, `dev-agents`,
`flask`, `growth-unified-profile`, `guard-detect`, `jsm-lite`, `kitsune`, `pipeline-definitions`,
`rovo-extension`, `team-camp`, `wac`) currently have **no** declared dependency on
`@atlaskit/popper`.

### Summary

| Area                              | Package count |
| --------------------------------- | ------------- |
| `platform/packages/design-system` | 9             |
| `platform/packages` (other)       | 15            |
| `jira/src/packages`               | 37            |
| `confluence`                      | 9             |
| `adminhub`                        | 6             |
| `avp`                             | 2             |
| `help-center`                     | 3             |
| `mercury`                         | 2             |
| `post-office`                     | 2             |
| `store`                           | 1             |
| `volt`                            | 2             |
| **Total**                         | **88**        |

> Note: app/product root `package.json` entries (e.g. `confluence/package.json`,
> `adminhub/package.json`) declare popper at the workspace root for hoisting; they do not
> necessarily import popper directly. The deprecation phases below should still target them so hoist
> declarations are removed once the leaf packages stop using popper.

---

## Direct in-source consumers (where `@atlaskit/popper` is actually imported)

The lists below show **real source-level imports** (`from '@atlaskit/popper'`) across AFM, excluding
`ambient.d.ts` shims, generated VR test files, and tooling fixtures (e.g.
`ads-mcp/.../components.codegen.tsx`, `ai-tooling/src/builders/to-prototyping-guidelines.tsx`,
`adoption-scanner/.../is-ads-module.tsx`,
`vscode-monorepo-explorer-packages/.../jfe-dependencies.ts`). Generated by:

```bash
grep -rln "@atlaskit/popper" <product>/ --include="*.ts" --include="*.tsx"
```

### platform/packages/design-system

| Package             | Files                                                                                                                                                                                                                                                                     | Imports                                                                          | Confidence                                                                       |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `popper`            | `popper.docs.tsx`, `examples/00-basic-positioning.tsx`, `examples/01-scroll-container.tsx`, `examples/02-advanced-behaviors.tsx`, `examples/03-max-size.tsx`, `examples/constellation/popper-basic-positioning.tsx`, `examples/constellation/popper-scroll-container.tsx` | self (docs/examples)                                                             | n/a                                                                              |
| `popup`             | `src/popper-wrapper.tsx`, `src/popup.tsx`, `src/types.tsx`, `src/compositional/popup.tsx`, `src/compositional/popup-trigger.tsx`, `examples/10-popup.tsx`, `examples/11-asynchronous-popup.tsx`, `examples/constellation/popup-placement/index.tsx`                       | `Popper`, `Manager`, `Reference`, `Placement`, `Modifier`, `PopperChildrenProps` | 🟡 Medium (top-layer branch already exists; legacy branch deletes when FF flips) |
| `tooltip`           | `src/tooltip.tsx`, `src/types.tsx`, `examples/constellation/tooltip-position.tsx`                                                                                                                                                                                         | `Popper`, `Placement`                                                            | 🟡 Medium (top-layer branch exists)                                              |
| `inline-dialog`     | `src/inline-dialog.tsx`, `examples/07-popper-placements.tsx`, `examples/utils/index.tsx`                                                                                                                                                                                  | `Popper`, `Placement`                                                            | 🟡 Medium (top-layer branch exists)                                              |
| `inline-message`    | `src/types.tsx`                                                                                                                                                                                                                                                           | `Placement` re-export only                                                       | 🟢 High (re-point at `TLegacyPlacement`)                                         |
| `datetime-picker`   | `src/internal/fixed-layer.tsx`                                                                                                                                                                                                                                            | `Manager` / `Reference`                                                          | 🟡 Medium (top-layer branch exists)                                              |
| `spotlight`         | `src/ui/popover-content/index.tsx`, `src/ui/popover-provider/index.tsx`, `src/ui/popover-target/index.tsx`                                                                                                                                                                | `Manager`, `Reference`, `Popper`, `Placement`                                    | 🟡 Medium (top-layer branch exists)                                              |
| `onboarding`        | `src/components/spotlight-dialog.tsx`                                                                                                                                                                                                                                     | `Popper`                                                                         | 🟢 High (package is deprecated; remove with onboarding)                          |
| `navigation-system` | `src/ui/page-layout/__tests__/unit/panel-splitter.test.tsx`                                                                                                                                                                                                               | test mock only                                                                   | 🟢 High (delete mock once popup legacy branch is gone)                           |
| `top-layer`         | `src/placement-map/index.tsx`                                                                                                                                                                                                                                             | `Placement` type only (for `TLegacyPlacement` mapping)                           | 🟢 High (already the migration helper)                                           |

### platform/packages (non-design-system)

| Package                                                  | Files                                                                                                                                                                                            | Imports                                               | Confidence                                                                  |
| -------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------- | --------------------------------------------------------------------------- |
| `ai-mate/conversation-assistant-blank-object-experience` | `src/ui/conversation-assistant-blank-object-experience/smart-prompts-row/smart-prompt-button/template-preview/index.tsx`, `.../smart-prompt-button/test.tsx`                                     | `Popper`                                              | 🟡 Medium (single overlay; swap to `Popover` + `useAnchoredPopover`)        |
| `cmdb/cmdb-aql-builder`                                  | `src/common/types/index.tsx`, `src/common/ui/multi-value/index.tsx`, `src/common/ui/single-value/index.tsx`, `src/ui/basic-aql-builder/attribute-value/index.tsx`                                | `PopperChildrenProps` (type only)                     | 🟢 High (type-only)                                                         |
| `company-hub/company-hub-common`                         | `src/ui/media-components/media-picker/ui/content/index.tsx`, `src/ui/media-components/unsplash/search-bar/index.tsx`, `src/ui/media-components/unsplash/search/index.tsx`                        | `Placement` (type)                                    | 🟢 High (type-only)                                                         |
| `confluence/project-pages`                               | `src/ui/hover-preview/index.tsx`, `src/ui/templates-panel-hover-preview/index.tsx`                                                                                                               | `Popper`                                              | 🟡 Medium                                                                   |
| `dlp/data-classification-level`                          | `src/ui/data-classification-level/types.tsx`, `examples/popup-placement.tsx`                                                                                                                     | `Placement` (type)                                    | 🟢 High (type-only)                                                         |
| `editor/editor-plugin-mentions`                          | `src/ui/PopperWrapper.tsx`                                                                                                                                                                       | `Popper as ReactPopper`, `PopperChildrenProps`        | 🟠 Low (custom wrapper around popper, virtual-anchor mention rendering)     |
| `elements/reactions`                                     | `src/components/Reactions.tsx`, `src/components/ReactionPicker.tsx`, `src/components/ReactionPicker.test.tsx`, `src/components/ReactionSummaryView.tsx`, `src/components/RepositionOnUpdate.tsx` | `Manager`, `Popper`, `Reference` (RepositionOnUpdate) | 🟠 Low (`RepositionOnUpdate` re-positions popper imperatively)              |
| `elements/share`                                         | `src/types/ShareDialogWithTrigger.ts`                                                                                                                                                            | `Placement` (type)                                    | 🟢 High (type-only)                                                         |
| `elements/user-picker`                                   | `src/types.ts`, `src/components/popup.ts`, `examples/19-popup-config.tsx`                                                                                                                        | `Placement` (type)                                    | 🟢 High (type-only)                                                         |
| `growth/nudge-tooltip`                                   | `src/components/nudge-spotlight/NudgeSpotlight.tsx`, `src/components/nudge-spotlight/types.ts`, `src/__tests__/NudgeSpotlight.test.tsx`, `src/examples/docs-examples/position.tsx`               | `Popper`                                              | 🟡 Medium                                                                   |
| `jira/jira-platform-fields`                              | `src/ui/JiraCascadingSelectField.tsx`, `src/ui/ValidationPopup.tsx`                                                                                                                              | `Manager`, `Popper`, `Reference`, `Placement`         | 🟡 Medium                                                                   |
| `jql/jql-editor`                                         | `src/plugins/autocomplete/components/autocomplete-dropdown/index.tsx`                                                                                                                            | `Popper`                                              | 🟡 Medium (autocomplete dropdown anchored to caret — verify virtual-anchor) |
| `navigation/side-nav-items`                              | `src/ui/menu-item/flyout-menu-item/flyout-menu-item-content.tsx`                                                                                                                                 | `Placement` (type, no runtime use detected)           | 🟢 High (type-only)                                                         |
| `people-and-teams/people-teams-ui`                       | `src/common/ui/inline-help-info-icon/main.tsx`                                                                                                                                                   | `Placement` (type)                                    | 🟢 High (type-only)                                                         |
| `people-and-teams/ptc-common`                            | `src/components/ProfileDetailsInlineEdit/types.ts`                                                                                                                                               | `Placement` (type)                                    | 🟢 High (type-only)                                                         |
| `people-and-teams/teams`                                 | `src/ui/team-button/ui/team-button-component/index.tsx`                                                                                                                                          | `Placement` (type)                                    | 🟢 High (type-only)                                                         |
| `post-office/ipm-choreographer`                          | `src/ui/popper/index.tsx`, `src/types/factory.ts`                                                                                                                                                | `Popper as AkPopper`, `CustomPopperProps`             | 🟠 Low (library wrapper exposing popper API)                                |
| `search/product-search-dialog`                           | `src/extensible/products/trello/trello-hover-previews/trello-popper.tsx`                                                                                                                         | `Popper`                                              | 🟡 Medium                                                                   |

### jira/src/packages (37 packages, 56 source files)

| Package                                                            | Files                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | Imports                                                   | Confidence                                                           |
| ------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- | -------------------------------------------------------------------- |
| `board`                                                            | `src/content/cell/card/interaction-layer/InteractionLayer.tsx`                                                                                                                                                                                                                                                                                                                                                                                                                                                                | `Modifier` (type)                                         | 🟠 Low (modifier authoring)                                          |
| `business/jfx`                                                     | `src/jfx-editor/ui/suggestions-popup/SuggestionsPopup.tsx`                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | `Popper`                                                  | 🟡 Medium                                                            |
| `calendar`                                                         | `src/ui/calendar-renderer/add-icon-button/AddIconButton.tsx`                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | `Manager`, `Reference`                                    | 🟡 Medium                                                            |
| `customer-service/project-settings-features-common`                | `src/FeatureToggle.tsx`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | `Manager`, `Reference`                                    | 🟡 Medium                                                            |
| `development/deeplink`                                             | `examples/DeepLinkPopupSkeleton.examples.tsx`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | example only                                              | 🟢 High (example file; rewrite or remove)                            |
| `issue/field-assignee`                                             | `src/AssigneeFieldMemo.tsx`, `src/AssigneePickerEditProps.types.tsx`                                                                                                                                                                                                                                                                                                                                                                                                                                                          | `Placement` (type)                                        | 🟢 High (type-only)                                                  |
| `issue/field-inline-edit-lite`                                     | `src/EditViewPopup.tsx`, `src/useEditViewPopupModifiersContext.tsx`                                                                                                                                                                                                                                                                                                                                                                                                                                                           | `Manager`, `Reference`, `PopperChildrenProps`, `Modifier` | 🟠 Low (custom modifier context)                                     |
| `issue/field-status`                                               | `src/ActionsMenu.tsx`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | `Placement`, `PopperChildrenProps` (types)                | 🟢 High (type-only)                                                  |
| `issue/field-validation-popup`                                     | `src/ValidationFieldProps.types.tsx`, `src/ValidationPopper.tsx`                                                                                                                                                                                                                                                                                                                                                                                                                                                              | `Placement` (type)                                        | 🟢 High (type-only)                                                  |
| `issue/inline-assignee-picker`                                     | `src/AssigneePickerPopup.tsx`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | `Placement` (type)                                        | 🟢 High (type-only)                                                  |
| `issue/inline-assignee-picker-relay`                               | `src/AssigneePickerPopupRelay.tsx`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | `Placement` (type)                                        | 🟢 High (type-only)                                                  |
| `navigation-apps/board-actions`                                    | `src/ui/BoardActions.tsx`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | `Placement` (type)                                        | 🟢 High (type-only)                                                  |
| `navigation-apps/sidebar-nav4-sidebars-content-projects-subspaces` | `src/SubspaceActions.tsx`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | `Placement` (type)                                        | 🟢 High (type-only)                                                  |
| `plan-create/team-step`                                            | `src/AddTeamPopup.tsx`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | `Manager`, `Reference`                                    | 🟡 Medium                                                            |
| `platform/agent-picker`                                            | `src/AgentPickerProfileCard.tsx`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              | `Popper`                                                  | 🟡 Medium                                                            |
| `platform/hover-popover`                                           | `src/HoverPopoverWithDelegator.tsx`, `tests/HoverPopoverWithDelegator.test.tsx`                                                                                                                                                                                                                                                                                                                                                                                                                                               | `Popper`                                                  | 🟡 Medium                                                            |
| `platform/profilecard-next`                                        | `src/common/ui/legacy-profile-card/index.tsx`, `src/common/ui/legacy-profile-card/utils.tsx`                                                                                                                                                                                                                                                                                                                                                                                                                                  | `Placement` (type)                                        | 🟢 High (type-only; file already named `legacy-profile-card`)        |
| `platform/ui/filters`                                              | `src/ui/filters/assignee/stateless/disabled-popper/index.tsx`                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | `Manager`, `Reference`, `Popper`                          | 🟡 Medium                                                            |
| `platform/ui/issue-table/issue-table`                              | `src/common/ui/row-popup-button/index.tsx`, `src/common/utils/get-inline-edit-modifiers/index.tsx`, `src/ui/issue-table/insert-column-button/InsertColumnButton.tsx`                                                                                                                                                                                                                                                                                                                                                          | `Manager`, `Reference`, `Popper`, `Modifier`              | 🟠 Low (`get-inline-edit-modifiers` authors custom modifiers)        |
| `platform/ui/onboarding/onboarding-quickstart-core`                | `src/common/ui/instrumented-nudge-spotlight-card/constants.tsx`, `.../new-spotlight-card.tsx`                                                                                                                                                                                                                                                                                                                                                                                                                                 | `Placement as PopperPlacement` (type)                     | 🟢 High (type-only)                                                  |
| `platform/ui/popper`                                               | `src/ui/jira-popper.tsx`, `src/ui/choreographer-popper.tsx` (jira's own wrapper around `@atlaskit/popper`)                                                                                                                                                                                                                                                                                                                                                                                                                    | `Popper`, `CustomPopperProps`                             | 🟠 Low (jira-internal popper library; large refactor)                |
| `platform/ui/share-dialog`                                         | `src/common/types.tsx`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | `Placement` (type)                                        | 🟢 High (type-only)                                                  |
| `platform/vendor`                                                  | `src/vendor-parcel.tsx`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | parcel side-effect import only                            | 🟢 High (vendor bundle; remove when no jira consumer needs popper)   |
| `polaris/app-ideas`                                                | `src/ui/view-content/idea-list/utils/popper-element/index.tsx`                                                                                                                                                                                                                                                                                                                                                                                                                                                                | `Manager`, `Reference`                                    | 🟡 Medium                                                            |
| `portfolio-3/plan-increment-common`                                | `src/ui/card-popper/index.tsx`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                | `Manager`, `Reference`                                    | 🟡 Medium                                                            |
| `portfolio-3/portfolio`                                            | `src/app-simple-plans/view/main/tabs/dependencies/skip-links/view.tsx`, `.../tabs/roadmap/fields/header/advanced-fields-menu/types.tsx`, `.../tabs/roadmap/table/body/inline-create-popper/index.tsx`, `.../inline-create-popper/test.tsx`, `.../timeline/schedule/row/date-tooltips/index.tsx`, `src/app-simple-plans/view/top/title-bar/share-report/components/custom-timeline-range/view.tsx`, `.../update-jira/review-changes-button-wrapper/review-changes-button/index.tsx`, `src/common/view/colour-picker/types.tsx` | `Manager`, `Popper`, `Reference`, `Placement` (mixed)     | 🟡 Medium (large surface — eight files; no custom modifiers spotted) |
| `servicedesk/change-management-object-related-requests-panel`      | `src/ui/onboarding/index.tsx`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | `Manager`, `Reference`                                    | 🟡 Medium                                                            |
| `servicedesk/customer-service-access`                              | `src/ui/add-organizations-dialog/index.tsx`, `.../test.tsx`                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | `Placement` (type)                                        | 🟢 High (type-only)                                                  |
| `servicedesk/incident-management-settings`                         | `src/common/ui/feature-toggle-v2/index.tsx`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | `Manager`, `Reference`                                    | 🟡 Medium                                                            |
| `servicedesk/insight-object-schema-filter`                         | `src/common/types/index.tsx`, `src/common/ui/multi-value/index.tsx`, `src/ui/content/basic/attribute-value/index.tsx`                                                                                                                                                                                                                                                                                                                                                                                                         | `PopperChildrenProps` (type)                              | 🟢 High (type-only)                                                  |
| `servicedesk/invite-team-service`                                  | `src/services/store/actions/main.tsx`, `src/services/store/actions/types.tsx`                                                                                                                                                                                                                                                                                                                                                                                                                                                 | `PopperChildrenProps` (type)                              | 🟢 High (type-only)                                                  |
| `servicedesk/itsm-features`                                        | `src/common/ui/feature-toggle-tile/feature-toggle/index.tsx`                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | `Manager`, `Reference`                                    | 🟡 Medium                                                            |
| `software/backlog`                                                 | `src/view/card-list/inline-card-create/ai-work-create/placeholder-with-link-picker/index.tsx`                                                                                                                                                                                                                                                                                                                                                                                                                                 | `Placement` (type)                                        | 🟢 High (type-only)                                                  |
| `software/context-menu`                                            | `src/common/types.tsx`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | `Placement` (type)                                        | 🟢 High (type-only)                                                  |
| `software/onboarding-nudges`                                       | `src/ui/scrum-onboarding-tour/backlog-start-sprint/index.tsx`                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | `Placement` (type)                                        | 🟢 High (type-only)                                                  |
| `software/roadmap-timeline-table-kit`                              | `src/ui/edit-dates-modal/test.tsx`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | test mock                                                 | 🟢 High (test-only)                                                  |
| `software/space-dashboard`                                         | `src/SpaceDashboard.test.tsx` (test only; not in `package.json` deps list above — likely uses hoisted dep)                                                                                                                                                                                                                                                                                                                                                                                                                    | test mock                                                 | 🟢 High (test-only)                                                  |
| `work-item/work-item-attachments`                                  | `src/AddAttachmentsPopup.tsx`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | `Placement` (type)                                        | 🟢 High (type-only)                                                  |

### confluence/

| Package                                   | Files                                                                                                                                                                                                                         | Imports                                       | Confidence          |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- | ------------------- |
| `next/packages/content-header`            | `src/content-title/ContentTitleComponent.tsx`                                                                                                                                                                                 | `Reference`                                   | 🟡 Medium           |
| `next/packages/content-topper`            | `src/UnsplashPopupMenuContent.tsx`                                                                                                                                                                                            | `Placement` (type)                            | 🟢 High (type-only) |
| `next/packages/data-classification`       | `src/ContentTypeClassification/ContentTypeClassification.tsx`, `src/shared/GenericClassificationTagButton.tsx`, `src/utils/getPopupPlacementForTagVariant.ts`, `src/__tests__/shared/GenericClassificationTagButton-test.tsx` | `Placement` (type)                            | 🟢 High (type-only) |
| `next/packages/details-panel`             | `src/components/ContentClassifier.tsx`                                                                                                                                                                                        | `Placement` (type)                            | 🟢 High (type-only) |
| `next/packages/object-sidebar-components` | `src/sidebar-buttons/AudioButton.tsx`                                                                                                                                                                                         | `Manager`, `Reference`, `PopperChildrenProps` | 🟡 Medium           |
| `next/packages/reactions`                 | `src/Reactions.tsx`                                                                                                                                                                                                           | `Placement` (type)                            | 🟢 High (type-only) |
| `next/packages/third-party-nudge`         | `src/ui/nudge-spotlight/index.tsx`                                                                                                                                                                                            | `Popper`                                      | 🟡 Medium           |

### Other AFM products

| Product       | Files                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | Imports                                                                                                                 | Confidence                                                                 |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| `adminhub`    | `packages/pages/aviator/common/lozenge/src/ui/popup-tooltip.tsx`, `packages/pages/brie/src/ui/common/brie-common-purchase-button-action.tsx`, `packages/pages/brie/src/ui/pages/org-dashboard/components/org-begin-purchase-popup-buttons/org-policy-restore-block-purchase-buttons.tsx`, `packages/pages/cloud-migrations/features/remediations/src/components/remediation-page/remediations-table/components/entity-type-level-select/entity-type-level-select.tsx`, `.../error-message/error-message-popper.tsx`, `.../field-input/field-input.tsx`, `packages/pages/cloud-migrations/features/remediations/src/components/remediation-page/status-panel-with-popper/status-panel-with-popper.tsx`, `.../__tests__/status-panel-with-popper.rtl.tsx`, `packages/pages/jsm-portal-customers/src/ui/jsm-table-row-status-content.tsx`, `packages/pages/usage/src/ui/platform-details-rovo-dev-users-content.tsx` | `Placement` (lozenge, brie), `Popper` (error-message-popper), `Manager`/`Popper`/`Reference` (status-panel-with-popper) | 🟡 Medium (mostly type-only or simple `Popper`; status-panel needs review) |
| `avp`         | `packages/common/unsorted/src/common/ui/forms/overlay_input.tsx`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | `Popper`                                                                                                                | 🟡 Medium                                                                  |
| `help-center` | `packages/common-utils/layout-primitives-util/src/events/events.tsx`, `src/view/common/settings-wrapper/settings-wrapper.tsx`, `src/view/layout-primitives/add-section-button/add-section-button.tsx`, `src/view/layout-primitives/primitive-name/primitive-name.tsx`, `src/view/layout-primitives/selected-section-settings/selected-section-settings.tsx`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | `Manager`, `Reference`, `Popper`, `Placement`                                                                           | 🟡 Medium (small surface; no custom modifiers)                             |
| `mercury`     | `passionfruit/packages/spf-components/plans-universal-create/src/create-plan-form/entries/portfolio/menu/PortfolioSearchMenu.tsx`, `passionfruit/packages/spf-components/teams/src/team-search-menu/TeamSearchMenu.tsx`, `src/packages/Goals/AddGoalButton/AddGoalButton.tsx`, `src/packages/StrategicEvents/Proposal/Goals/TableHeader/AddGoalButton.tsx`, `src/packages/StrategicEvents/Proposals/Table/Columns/GoalsColumn/GoalsCellInlineEditView.tsx`                                                                                                                                                                                                                                                                                                                                                                                                                                                        | `Placement` (type)                                                                                                      | 🟢 High (type-only)                                                        |
| `post-office` | `integrated-teams/cc-flywheel-engagement/message-templates/confluence-editor-smart-links-draggable-changeboard/src/placements/in-app/screen-space-flags/render.tsx`, `integrated-teams/confluence-integrations/message-templates/project-pages-revamp-onboarding-spotlight/src/placements/in-app/screen-space-flags/components/revamp-spotlight.tsx`, `integrated-teams/jira-keystone/message-templates/jira-nin-grouping-with-hierarchy-spotlight/src/TestComponent.tsx`                                                                                                                                                                                                                                                                                                                                                                                                                                         | `Reference`                                                                                                             | 🟡 Medium (small message-template surfaces)                                |
| `volt`        | `studio/src/apps/devsphere/web/routes/skills/components/playground-onboarding-modal.tsx`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | `Reference`                                                                                                             | 🟡 Medium                                                                  |
| `store`       | _no direct source imports found (root `package.json` entry only)_                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | n/a                                                                                                                     | 🟢 High (drop dep)                                                         |
| `townsquare`  | _no direct source imports found_                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | n/a                                                                                                                     | 🟢 High (no work needed)                                                   |

### Direct-import summary

| Area                              | Source files | Packages | 🟢 High | 🟡 Medium | 🟠 Low |
| --------------------------------- | ------------ | -------- | ------- | --------- | ------ |
| `platform/packages/design-system` | ~28          | 10       | 4       | 5         | 0      |
| `platform/packages` (other)       | ~36          | 18       | 9       | 6         | 3      |
| `jira/src/packages`               | 56           | 37       | 21      | 12        | 4      |
| `confluence/next/packages`        | 10           | 7        | 5       | 2         | 0      |
| `adminhub`                        | 10           | 1        | 0       | 1         | 0      |
| `avp`                             | 1            | 1        | 0       | 1         | 0      |
| `help-center`                     | 5            | 1        | 0       | 1         | 0      |
| `mercury`                         | 5            | 1        | 1       | 0         | 0      |
| `post-office`                     | 3            | 1        | 0       | 1         | 0      |
| `volt`                            | 1            | 1        | 0       | 1         | 0      |
| `store`                           | 0            | 1        | 1       | 0         | 0      |
| `townsquare`                      | 0            | 0        | 0       | 0         | 0      |
| **Total**                         | **~155**     | **88**   | **41**  | **30**    | **7**  |

(Confidence counts are at the **product/area level** for the small AFM products that have a single
line in the table; design-system, platform-other, and jira/confluence are counted at the **package**
level. The seven 🟠 Low packages are: `editor/editor-plugin-mentions`, `elements/reactions`,
`post-office/ipm-choreographer`, `jira board`, `jira issue/field-inline-edit-lite`,
`jira platform/ui/issue-table/issue-table`, `jira platform/ui/popper`.)

### What is being imported

Across all consumers, the popper API surface in active use is essentially:

| Symbol                                              | Typical use                                                                                      |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `Popper` (default render-prop component)            | Direct positioning of a custom overlay (no wrapping `<Popup>` / `<Tooltip>`)                     |
| `Manager`, `Reference`                              | Hand-rolled positioning (e.g. `popup`, `spotlight`, `datetime-picker`, `editor-plugin-mentions`) |
| `Placement` type                                    | Re-exported as `PopupPlacement` / `Position` from many packages' public types                    |
| `Modifier`, `PopperChildrenProps`, `StrictModifier` | Custom modifier authoring (popup, jira `get-inline-edit-modifiers`)                              |
| `CustomPopperProps`                                 | Library wrappers around popper (post-office `ipm-choreographer`, jira `platform/ui/popper`)      |

When designing the deprecation, the **type re-exports** (`Placement`) and the **`Modifier`
authoring** path will need explicit replacements in `@atlaskit/top-layer` (or a documented rewrite
pattern) before the runtime exports can be removed.

---

## Gap analysis: `@atlaskit/popper` API vs. `@atlaskit/top-layer` today

The tables below compare every public export of `@atlaskit/popper` against what
`@atlaskit/top-layer` ships today (`Popover`, `Dialog`, `useAnchoredPopover`, `placement-map`).

> Two prior public surfaces are no longer in `@atlaskit/top-layer`: the `Popup` compound has been
> deleted in favor of `Popover` + `useAnchorPosition` (+ `PopoverSurface` / `getAriaForTrigger` /
> `usePopoverId`), and the `arrow` primitive has moved into `@atlaskit/spotlight` (its only adopter
> and the source of its specific visual / `@position-try` experience). The tables below have been
> rewritten to reflect those moves; the recommendations are unchanged.
>
> **Two entries below are now settled, and the tables are otherwise dated to before 2026-08-24.**
> Read the names as `useAnchoredPopover` throughout (`useAnchorPosition`,
> `useAnchorPositionAtPoint`, `useWidthFromAnchor` and `useFitAvailableSpace` are one hook):
>
> - **`getMaxSizeModifiers` is no longer a gap.** It was recorded here as "the only behavioural
>   feature that does not have a clean migration path", with a recommended `shouldFitViewport` prop
>   on `Popover`. That was **rejected on measurement** — `display` cannot be an inline style and the
>   prop-based design had a worse failure mode than no prop at all. The shipped answer is
>   `useAnchoredPopover`'s `inlineSize` / `blockSize: 'max-available'`, with `Popover` taking **no**
>   prop. See [../decisions/fit-available-space.md](../decisions/fit-available-space.md).
> - **`VirtualElement` is no longer "works, but undocumented".** The recommended `TVirtualAnchor`
>   type shipped as `useAnchoredPopoverAtPoint({ getPoint: () => TAnchorPoint | null })`, a sibling
>   hook that delegates to `useAnchoredPopover` rather than a separate anchor type, and is
>   documented in [../architecture/positioning.md](../architecture/positioning.md).
>
> The remaining recommendations (`onPosition`, the `Modifier` authoring path, `PopperChildrenProps`)
> are untouched and still open.

### Components and hooks (runtime values)

| popper export                                | popper signature                                                                                                                                                                                                                                                           | top-layer equivalent                                                                                                                                                                                                                                                                                                       | Status today                                                    | Used by                                                                                                                                 | Recommendation                                                                                                                                                                                                                                                 |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Popper`                                     | `<Popper placement offset modifiers strategy referenceElement shouldFitViewport>{({ ref, style, placement, arrowProps }) => ...}</Popper>` — render-prop wrapper around `react-popper` with built-in `flip` / `preventOverflow` / `offset` / optional `maxSize` modifiers. | `Popover` (+ `useAnchoredPopover` for the headless case). The render-prop ↔ `popovertarget` model is fundamentally different: top-layer mounts the popover into the browser top layer; consumers do not wire `ref`/`style` themselves.                                                                                     | ✅ Covered conceptually, ❌ not API-compatible                  | ~30 callsites use `<Popper>` directly                                                                                                   | **Do not add.** Document the rewrite pattern (`<Popover isOpen><PopoverSurface/></Popover>` + `useAnchoredPopover`) and migrate callsites. A drop-in render-prop facade would re-introduce the legacy mental model.                                            |
| `Manager`, `Reference` (from `react-popper`) | Top-level `<Manager>` + `<Reference>{({ ref }) => <Anchor ref={ref}/>}</Reference>` to provide an anchor without rendering a popper                                                                                                                                        | `useAnchoredPopover({ anchorRef, popoverRef, placement, isOpen })` (entry point `@atlaskit/top-layer/use-anchored-popover`).                                                                                                                                                                                               | ✅ Covered                                                      | ~25 callsites use `Manager`/`Reference`                                                                                                 | **Do not add.** Recommend `useAnchoredPopover`. The `Reference` render-prop has no top-layer equivalent because the new world passes a normal ref through `anchorRef`.                                                                                         |
| `placements`                                 | Array of every Popper.js placement string (`['top', 'top-start', 'top-end', 'bottom', ...]`)                                                                                                                                                                               | No equivalent constant. `TLegacyPlacement` is a type union; no exported runtime array.                                                                                                                                                                                                                                     | ⚠️ Not covered (runtime value missing)                          | Examples / tooling that iterate over placements (Popper docs/examples). Search shows no production callsites use `placements` directly. | **Add a tiny `legacyPlacements` constant** to `@atlaskit/top-layer/placement-map` if any consumer is found. Otherwise leave it out and let consumers inline the array.                                                                                         |
| `getMaxSizeModifiers`                        | Internal helper exposing the `maxSize` / `maxSizeData` Popper.js modifiers; only consumed by popper's own `Popper` component when `shouldFitViewport={true}`.                                                                                                              | `useAnchoredPopover`'s `inlineSize` / `blockSize: 'max-available'`, capping `max-{axis}-size` to the `position-area` cell on the placement axis and the viewport on the cross axis (legacy `viewportPadding = 5`), plus a flip floor on the placement axis (150px default) so a too-small cell flips instead of shrinking. | ✅ Covered — per-axis `'max-available'`, with no `Popover` prop | Internal to popper only; not re-exported.                                                                                               | **Done, differently.** The prop was rejected on measurement (`display` cannot be an inline style), so `Popover` supplies the flex context unconditionally. `@atlaskit/popper` delegates to it and `@atlaskit/popup` maps its `shouldFitViewport` prop onto it. |

### Types

| popper export                    | Top-layer equivalent                                                                                                                                                         | Status today                         | Used by (callsites that import the symbol)                                                                                                                                                                                                                                        | Recommendation                                                                                                                                                                                                                                                                              |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Placement`                      | `TLegacyPlacement` (union) + `TPlacementOptions` (object) in `placement-map`                                                                                                 | ✅ Covered                           | **Heavily used (~30+ packages re-export it as `PopupPlacement` / `Position`).** Examples: `inline-message`, `tooltip`, `inline-dialog`, `dlp/data-classification-level`, `share`, `user-picker`, `nudge-tooltip`, all jira `field-*` packages, confluence `data-classification`.  | **Already added (`TLegacyPlacement`).** Keep it as the migration shim. Once consumers stop re-exporting `Placement`, the union itself can move into a `@deprecated` legacy module.                                                                                                          |
| `PopperChildrenProps`            | None — render-prop arg is gone in the top-layer model                                                                                                                        | ❌ Not covered                       | `cmdb/cmdb-aql-builder`, `editor-plugin-mentions`, `jira/issue/field-status`, `jira/servicedesk/insight-object-schema-filter`, `jira/servicedesk/invite-team-service`, `confluence/object-sidebar-components`. Used as the type of a function-as-child in custom popper wrappers. | **Do not add.** Document the rewrite (replace the render-prop with `useAnchoredPopover` and consumer-owned refs). Type only exists because of the legacy render-prop API.                                                                                                                   |
| `Modifier`, `StrictModifier`     | None — Popper.js modifier authoring has no top-layer equivalent                                                                                                              | ❌ Not covered                       | `popup` (internal), `jira/board`, `jira/issue/field-inline-edit-lite`, `jira/platform/ui/issue-table/issue-table` (`get-inline-edit-modifiers`). Used to author custom popper modifiers (e.g. `topLeftBoundary`).                                                                 | **Add an imperative escape hatch on `useAnchoredPopover`**: `onPosition({ anchorRect, popoverRect }) => Partial<{ top, left }>` callback so callsites that need bespoke math can run after the CSS / fallback path. Do **not** port the Popper.js modifier pipeline — keep it imperative.   |
| `PopperProps`                    | Internal to `react-popper`. No equivalent.                                                                                                                                   | ❌ Not covered                       | None directly outside popper itself.                                                                                                                                                                                                                                              | **Do not add.** Drop with popper.                                                                                                                                                                                                                                                           |
| `ManagerProps`, `ReferenceProps` | Internal to `react-popper`. No equivalent.                                                                                                                                   | ❌ Not covered                       | None directly outside popper itself.                                                                                                                                                                                                                                              | **Do not add.** Drop with popper.                                                                                                                                                                                                                                                           |
| `PopperArrowProps`               | `@atlaskit/spotlight` arrow primitive (component-side; no `arrowProps` render-prop arg). Spotlight is the only adopter; the arrow lives there, not in `@atlaskit/top-layer`. | ❌ Not covered (different model)     | None directly outside popper itself.                                                                                                                                                                                                                                              | **Do not add.** The arrow is positioned by `useAnchorPosition` + Spotlight's arrow primitive, not handed back as `arrowProps`. The arrow was deliberately moved out of `@atlaskit/top-layer` because Spotlight was its only consumer and it shipped a Spotlight-specific visual experience. |
| `VirtualElement`                 | Supported by `useAnchorPosition` (anchor can be any `Element`-like ref); no top-layer-specific type alias yet                                                                | ⚠️ Partial (works, but undocumented) | `popper` itself (`CustomPopperProps.referenceElement`); transitively used by `editor-plugin-mentions`, `inline-dialog`, jira `inline-create-popper`, jira `colour-picker` (autocomplete-at-cursor patterns).                                                                      | **Add a `TVirtualAnchor` type and document the pattern.** Also accept a virtual anchor (rect-getter or DOMRect) on `useAnchorPosition` so cursor / range anchors work without manually creating a fake DOM node.                                                                            |
| `CustomPopperProps`              | None — popper's bespoke prop bag                                                                                                                                             | ❌ Not covered                       | `post-office/ipm-choreographer/src/types/factory.ts` (re-exports it as part of a public API), `jira/platform/ui/popper`. Library wrappers that surface popper's prop shape to their own consumers.                                                                                | **Do not add.** Library wrappers should be rewritten to expose top-layer's prop shape. If a transitional shim is unavoidable, ship one inside the consuming library, not in `@atlaskit/top-layer`.                                                                                          |

### Recommendation summary

| Action                                                                                                      | Rationale                                                                                                                                                                   |
| ----------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ✅ **Shipped, differently:** per-axis `'max-available'` on `useAnchoredPopover`, no `Popover` prop          | Was the only behavioural feature with no clean migration path; popper's `getMaxSizeModifiers` is a real product capability used by `Popper({ shouldFitViewport: true })`.   |
| ✅ **Add an `onPosition` callback to `useAnchoredPopover`** (imperative override hook)                      | Unblocks the four 🟠 Low jira packages that author custom Popper.js modifiers; keeps the API surface small (one callback, no modifier pipeline).                            |
| ✅ **Shipped as `useAnchoredPopoverAtPoint({ getPoint })`** — a sibling hook that delegates                 | Required for `editor-plugin-mentions`, autocomplete dropdowns, cursor-anchored tooltips. Documented in `architecture/positioning.md`.                                       |
| 🟡 **Maybe add a `legacyPlacements` runtime constant** to `placement-map`                                   | Only if the audit finds production callsites using `placements` (currently appears examples-only). Tiny addition; can be added on demand.                                   |
| ❌ **Do not** ship a `<Popper>`-shaped render-prop facade                                                   | Re-introduces the legacy mental model; defeats the point of moving to anchor positioning. Migrate callsites instead.                                                        |
| ❌ **Do not** re-export `Modifier` / `PopperProps` / `ManagerProps` / `ReferenceProps` / `PopperArrowProps` | These types only exist because of `react-popper`. The top-layer model does not have modifiers or render-prop args.                                                          |
| ❌ **Do not** ship `PopperChildrenProps` shim                                                               | The render-prop is the thing being replaced; the type only makes sense in the old world.                                                                                    |
| ❌ **Do not** ship `CustomPopperProps` shim                                                                 | Library wrappers (post-office `ipm-choreographer`, jira `platform/ui/popper`) should be rewritten to surface top-layer's prop shape; shimming here just postpones the work. |

The net new top-layer surface required to retire popper is therefore **one small addition**:
`useAnchoredPopover`'s `onPosition` callback. Fitting and virtual anchors have since shipped — see
the note above the tables. Everything else is already there.

---

## Migration approach for `@atlaskit/popper` itself

Migrating popper to top-layer means **replacing each popper usage at the callsite**, not swapping
the popper module's internals. There is no like-for-like top-layer drop-in for the render-prop API,
so the strategy is:

1. **Add the missing primitives in `@atlaskit/top-layer` first.** Today top-layer offers `Popover`,
   `Dialog`, `useAnchoredPopover`, and the `placement-map`. Before consumer migrations can begin we
   need:
   - `useAnchoredPopover` to be a documented public hook that covers everything `Manager` /
     `Reference` is used for, including **virtual anchors** (cursor / range-based, used by editor
     mentions and tooltip).
   - A documented mapping for each Popper.js modifier we still need (`flip`, `preventOverflow`,
     `offset`, `maxSize`) onto CSS Anchor Positioning (`position-try-fallbacks`, `--anchor-offset`,
     `max-block-size` / `max-inline-size` fallbacks). Most of this exists; the viewport-fit /
     `shouldFitViewport` story shipped as `useAnchoredPopover`'s per-axis `'max-available'`.
   - A public `TLegacyPlacement` re-export so consumers that re-export `Placement` can keep a stable
     type during the transition window.
2. **Migrate consumers in waves**, starting with the simplest (type-only imports), then `<Popper>`
   component callsites, then `Manager` / `Reference` callsites, and finally the library wrappers and
   modifier-authoring callsites.
3. **Mark `@atlaskit/popper` exports as `@deprecated`** once each export has a documented top-layer
   equivalent. Add a ratchet rule to prevent new imports.
4. **Delete legacy branches inside design-system overlays** (popup / tooltip / inline-dialog /
   spotlight / datetime-picker) once `platform-dst-top-layer` is permanently on. This removes the
   largest single block of popper imports.
5. **Retire `@atlaskit/popper`** once direct consumers reach zero (final `major` empty release).

The hardest open questions:

- **Custom modifiers.** A handful of callsites (jira `get-inline-edit-modifiers`,
  `field-inline-edit-lite`, `field-status` `Modifier` typings, board `InteractionLayer` `Modifier`)
  author Popper.js modifiers directly. CSS Anchor Positioning has no equivalent to arbitrary user
  modifiers; these need to be expressed as `position-try-fallbacks` or as imperative DOM math via a
  `useAnchoredPopover` `onPosition` callback. The exact callback surface needs designing.
- **`CustomPopperProps` library wrappers.** `jira/src/packages/platform/ui/popper` and
  `post-office/ipm-choreographer/src/ui/popper` wrap popper to expose a product-specific API. These
  need their own internal migrations and may continue to exist as wrappers around `Popover` /
  `useAnchoredPopover`.
- **`@popperjs/core` virtual elements.** Editor plugin mentions, inline-dialog, and a few jira
  callsites pass a custom `referenceElement`. `useAnchoredPopover` supports this but the pattern
  needs explicit documentation and tests.

### Confidence rating rubric

The confidence column in the tables below indicates **how safely a callsite can be migrated to
`@atlaskit/top-layer`**, based on which popper symbols it imports and what the surrounding code
does.

| Rating        | Meaning                                                                                                                                                                                               |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 🟢 **High**   | Type-only import (`Placement`, `PopperChildrenProps`, `Modifier` as a type). Swap the import for `TLegacyPlacement` (or remove). Mechanical, low risk, no behavioural change.                         |
| 🟡 **Medium** | Uses `<Popper>` component, `Manager`/`Reference`, or imports `Placement` runtime-side. Can be ported to `Popover` / `Popup` / `useAnchoredPopover`. Needs per-callsite VR + behavioural review.       |
| 🟠 **Low**    | Authors custom Popper.js modifiers, wraps popper as a library (`CustomPopperProps`), uses `VirtualElement`, or composes popper with bespoke plumbing. Needs new top-layer API or substantial rewrite. |

The per-package confidence shown below is the **worst case across the package's files** (so a
package that mostly imports types but has one `Modifier` author callsite is rated 🟠 Low).

---

## Deprecation plan

This note is **planning only** — no code changes are proposed here.

### Phase 1 — Finish in-DS migrations (current)

- Keep `@atlaskit/popper` as-is.
- Confirm every overlay component listed above ships a top-layer branch that does **not** import
  `@atlaskit/popper`. Popup, tooltip, inline-dialog, spotlight, datetime-picker are done.
- Decide what to do with:
  - `inline-message` `Placement` re-export — re-point at `TLegacyPlacement` or hide behind a new
    top-layer-aware type alias.
  - `onboarding` — confirm deprecation; do not invest in a top-layer branch.
  - `navigation-system` test mock — replace with a top-layer-aware mock once popup's legacy branch
    goes away.

### Phase 2 — Flip the flag, mark popper deprecated

When `platform-dst-top-layer` is permanently on:

- Remove the legacy branch from each consumer (`popup-legacy.tsx` / `Legacy` paths).
- Mark every export in `@atlaskit/popper` with `@deprecated` JSDoc pointing at the matching
  `@atlaskit/top-layer` export.
- Add `@atlaskit/popper` to the deprecation list enforced by
  `@repo/internal/deprecation/no-deprecated-imports`.
- Ship a `minor` changeset that documents the deprecation (do not break consumers yet).

### Phase 3 — Remove popper from internal consumers

- Drop `@atlaskit/popper` from each DS package's `package.json` once its legacy branch is gone.
- Run `afm install --lockfile-only` to refresh the lockfile.
- Confirm no internal consumers remain via:

  ```bash
  git grep -l "@atlaskit/popper" packages/
  ```

### Phase 4 — Archive `@atlaskit/popper`

Once internal usage is zero and external consumers have been given a deprecation window:

- Final `major` release: empty re-exports / package removal.
- Update `decisions/migration-roadmap.md` to mark popper as **Retired**.
- Remove the package from `packages/design-system/popper/` (or convert to a thin redirect that
  re-exports the top-layer equivalents for any straggling consumers).

---

## Out of scope / open questions

- **External consumers** (editor, search, jira, confluence, elements, post-office). These are not
  gated by `platform-dst-top-layer` for popper specifically — they will need their own migration
  plan during Phase 2/3.
- **`VirtualElement` users.** Confirm `useAnchoredPopover` covers every existing virtual-anchor use
  case (e.g. context menus that anchor to the cursor) before deprecating.
- **`Manager` / `Reference` consumers** that compose popper into bespoke patterns — audit during
  Phase 2 and either offer a hook-based replacement or document the recommended top-layer pattern.
- **Compiled CSS migration** of any top-layer features popper consumers rely on (see
  [decisions/compiled.md](../decisions/compiled.md)).

---

## Related docs

- [decisions/migration-roadmap.md](../decisions/migration-roadmap.md) — popper row in the
  infrastructure table.
- [architecture/positioning.md](../architecture/positioning.md) — how anchor positioning + the JS
  fallback replace Popper.js.
- [architecture/overview.md](../architecture/overview.md) — top-layer entry points and when to use
  which primitive.
- Per-consumer migration notes: [popup](./popup-migration.md), [tooltip](./tooltip-migration.md),
  [inline-dialog](./inline-dialog-migration.md), [spotlight](./spotlight-migration.md),
  [datetime-picker](./datetime-picker-migration.md).
