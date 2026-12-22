# @atlaskit/top-layer — Notes

Project documentation for the `@atlaskit/top-layer` package and the migration of design system
layering components from Popper.js + Portal + z-index to native browser top layer (`popover`,
`<dialog>`) and CSS Anchor Positioning.

## Guidance for consumers

These notes record why each decision was made. The rules for people who use the layers are in the
ADS Layering guideline ([layering.md](../../structured-docs/guidelines/layering.md)). Agents get it
through the `atlassian-design-system` skill. When a decision here changes how consumers use a layer,
update that file too.

## Current rollout status

Migrations ship **behind the `platform-dst-top-layer` feature flag** until the stack is enabled
product-wide. For a package-by-package matrix (including packages without a dedicated migration note
here), see **[migration-roadmap.md](./decisions/migration-roadmap.md)**.

**Packages with a feature-flagged top-layer rendering path in source** (non-exhaustive; see
roadmap):

| Package                     | Role                                                       |
| --------------------------- | ---------------------------------------------------------- |
| `@atlaskit/popup`           | `Popover` + `useAnchoredPopover`                           |
| `@atlaskit/dropdown-menu`   | `Popover` + `useArrowNavigation`                           |
| `@atlaskit/tooltip`         | `Popover` + `useAnchoredPopover`                           |
| `@atlaskit/modal-dialog`    | `Dialog` + `DialogScrollLock` + `createCloseEvent`         |
| `@atlaskit/flag`            | `Popover` (`manual`) for stacking                          |
| `@atlaskit/spotlight`       | `Popover` + `useAnchoredPopover` + `useManualLightDismiss` |
| `@atlaskit/select`          | `Popover` for `PopupSelect`                                |
| `@atlaskit/datetime-picker` | `Popover` for calendar / menu surfaces                     |
| `@atlaskit/inline-dialog`   | `Popover` + `useAnchoredPopover`                           |
| `@atlaskit/avatar-group`    | `Popover` + `useArrowNavigation` (overflow menu)           |

Some packages run **Playwright / VR examples with the flag** for regression coverage without owning
`@atlaskit/top-layer` directly (e.g. `@atlaskit/menu`, `@atlaskit/inline-message`).

---

## Directory Structure

### [`goals/`](./goals/)

Project direction, requirements, and success criteria.

- **[project-goals.md](./goals/project-goals.md)** — Problem statement, solution overview, browser
  support, migration strategy
- **[accessibility-criteria.md](./goals/accessibility-criteria.md)** — WCAG 2.2 success criteria,
  non-negotiable a11y requirements, milestone targets

### [`architecture/`](./architecture/)

Technical design, reference guides, and deep-dives.

- **[overview.md](./architecture/overview.md)** — Package overview: components, hooks, utilities,
  entry points, and when to use what
- **[animations.md](./architecture/animations.md)** — CSS animation system (`@starting-style`,
  `allow-discrete`, `isOpen` lifecycle), why animation stays on `Popover`, alternatives considered
- **[focus.md](./architecture/focus.md)** — Focus wrapping, initial focus placement, focus
  restoration — all three focus concerns in one place
- **[layer-show-order.md](./architecture/layer-show-order.md)**: Why a nested `Dialog` or `Popover`
  that shows in the same commit as its parent waits for it, how the queue works, focus, and limits
- **[test-ids.md](./architecture/test-ids.md)** — `testId` → `data-testid`: primitives, Popup /
  Tooltip suffixes
- **[implementation-guide.md](./architecture/implementation-guide.md)** — Complete technical
  reference for the package internals (components, hooks, entry points, positioning, fallbacks)

### [`decisions/`](./decisions/)

Architectural decisions, design rationale, and decision logs.

- **[audit-decisions.md](./decisions/audit-decisions.md)** — Canonical decision log from the
  2026-03-17 deep audit (21 numbered decisions)
- **[dialog-close-flow.md](./decisions/dialog-close-flow.md)** — How Dialog closing works (Escape,
  backdrop click, programmatic, consumer gating)
- **[menu-keyboard.md](./decisions/menu-keyboard.md)** — Decision: menu keyboard behavior (arrow
  keys, type-ahead) is the consumer's responsibility
- **[role-and-focus.md](./decisions/role-and-focus.md)** — Decision: role and focus are a package
  deal. The role alone decides initial focus; Popup's `autoFocus` has no effect on the top-layer
  path. The combobox exception, and the plan to remove `autoFocus`
- **[react-autofocus-and-focus-on-open.md](./decisions/react-autofocus-and-focus-on-open.md)**:
  Decision: a layer shows early, in a layout effect in `FirstSibling`, before React runs the
  `autoFocus` logic and layout effects in `children`. So the React `autoFocus` prop and a content
  `focus()` call work, and initial focus does nothing when focus is already inside. Layers move
  focus only on the open; content that needs focus later uses the wrapper's opt-out (Popup
  `UNSAFE__disableInitialAutoFocus`) and moves focus itself. What the legacy path did differently
- **[dialog-initial-focus-scroll-container.md](./decisions/dialog-initial-focus-scroll-container.md)**:
  Decision: `Dialog` moves Chrome's initial focus off a scroll container that comes before the first
  control, as Firefox and Safari do. Why we keep the rule: is it needed, is it fighting the
  platform, is it right for accessibility.
- **[focus-loss-recovery.md](./decisions/focus-loss-recovery.md)**: Decision: when a layer's content
  removes, disables or hides the focused element, focus stays where the browser puts it (`<body>`,
  with the user's place kept for Tab), while open and after the close. The consumer owns focus after
  it loses it. Why moving it while open, or at the close, was rejected
- **[layer-in-a-moved-node.md](./decisions/layer-in-a-moved-node.md)**: Decision: when React moves a
  DOM node (for example a reordered list row), the browser resets the open layers in it with no
  event (a popover closes, a modal `<dialog>` stops being modal). `Popover` and `Dialog` do not show
  them again and do not watch the DOM; the consumer owns a layer that must stay open there. Why a
  `MutationObserver` and a check on each commit were rejected, and when `moveBefore()` removes the
  problem
- **[focus-return-after-the-commit.md](./decisions/focus-return-after-the-commit.md)**: Decision: a
  layer that hides in a React commit returns focus in a microtask after the commit, because React
  drops the focus events of a commit. A modal `Dialog` still closes in the commit; it parks the
  focus that the close returned, and returns it after the commit. The costs, and the rejected option
  of a native close after the commit
- **[aria-controls-trigger-contract.md](./decisions/aria-controls-trigger-contract.md)** — Decision:
  `getAriaForTrigger` always emits stable `aria-controls`
- **[popover-trigger-hook.md](./decisions/popover-trigger-hook.md)** — Decision: defer
  `usePopoverTrigger`; keep `usePopoverId` and `getAriaForTrigger` as low-level primitives
- **[tooltip-pointer-dismissal.md](./decisions/tooltip-pointer-dismissal.md)** — Decision: tooltip
  leans into `popover="hint"` light dismiss instead of `mode="manual"`; a press dismisses the
  tooltip until the trigger is re-entered. Read before citing the `mode="manual"` precedent for a
  hover-driven surface
- **[tooltip-stay-open-on-trigger-click.md](./decisions/tooltip-stay-open-on-trigger-click.md)** —
  Decision: `hasNewContentOnTriggerClick` keeps the tooltip a hint popover and re-shows it from the
  trigger's `pointerup`, so a press never paints it closed. The rejected options, and the browser
  event order it depends on
- **[copied-popup-lifetime.md](./decisions/copied-popup-lifetime.md)** — Decision: the
  click-feedback popup that replaced the "Copied!" tooltip swap stays until dismissed. Superseded by
  `hasNewContentOnTriggerClick`; no component uses the popup now. Why pointer exit, focus exit and a
  timer were all rejected, why `mode="auto"` forces the key-remount on re-press, and the staleness
  it accepts
- **[tooltip-inside-composite-roles.md](./decisions/tooltip-inside-composite-roles.md)** — Decision:
  an open tooltip inside `role="menu"` / `role="tablist"` is an accepted transient
  `aria-required-children` violation, and its text can join the name of a parent (re-checked 7 Dec
  2026); no portal, no `aria-hidden` codemod. Spec, browser, axe and peer evidence, the rejected
  options, the test cost, revisit triggers, the per-file exemption recipe and how to find a named
  parent in tests
- **[inline-modal-surface.md](./decisions/inline-modal-surface.md)** — Decision: a custom modal
  surface rendered inline in its host stays out of the top layer; only its Escape and Tab handling
  changes, so nested top-layer layers own their keys first (Rovo mini-modal navigation; the keyboard
  fix is #512050)
- **[manual-light-dismiss-escape-stacking.md](./decisions/manual-light-dismiss-escape-stacking.md)**
  — Decision: `useManualLightDismiss` lets a layer that opens above it, outside it, take Escape
  first; tracked with `beforetoggle` open order. Browser evidence and what counts as a layer above
- **[consumed-escape.md](./decisions/consumed-escape.md)**: Decision: a control that does something
  with an Escape (for example an inline edit that leaves edit mode) calls `preventDefault()`, and no
  layer closes on that press. It first leaves the Escape to a layer open inside it. A control with
  nothing to undo leaves the Escape alone. `stopPropagation()` is not a claim
- **[wrappers-ask-first-close.md](./decisions/wrappers-ask-first-close.md)**: Decision: `Popup`,
  `PopupContent`, `DropdownMenu`, `PopupSelect` and `InlineDialog` render a `manual` popover with
  `useManualLightDismiss`, so an outside press or Escape asks `onClose` first, as `Dialog` does. The
  layer hides only when `isOpen` becomes `false`. What this changes for the `auto` behaviours they
  used, and the accepted edges
- **[outside-press-closes-every-layer.md](./decisions/outside-press-closes-every-layer.md)**:
  Decision: one outside press closes every open layer it is outside; Escape closes one layer per
  press. Who handles the press for each layer, with browser evidence
- **[nested-layers-open-together-a11y.md](./decisions/nested-layers-open-together-a11y.md)**:
  Decision: our position is do not design nested layers to open in the same commit. The API cannot
  prevent it and React can show them again together (Suspense, Activity), so the show order is a
  defensive fix for React's effect order. Per case: correct, accessible and good UX. The specs,
  guides and sources
- **[dialog-covers-what-was-open-before.md](./decisions/dialog-covers-what-was-open-before.md)** —
  Decision: `DialogAwarePortal` does not move a flag into a `Dialog` that opens later; the `Dialog`
  covers it, as the browser does. Every move makes VoiceOver read a `role="alert"` again. It moves
  only when its `Dialog` closes
- **[aui-layer-over-modal-dialog.md](./decisions/aui-layer-over-modal-dialog.md)**: Decision: a
  legacy AUI layer that shows while a modal `<dialog>` is open goes into a modal `<dialog>` of its
  own, above the modal (`hostAuiLayersOverModalDialog`, which a product calls behind
  `platform-dst-top-layer`). The production use, the options that lost, focus (also when the opener
  is a menu item), the limits (legacy Jira dialogs, AUI flags) and what is not verified
- **[compiled.md](./decisions/compiled.md)** — Gap analysis for Compiled CSS-in-JS migration
  (animations, `@position-try`, `var()`, `calc()`)
- **[auto-placement.md](./decisions/auto-placement.md)**: Decision: `placement="auto"` (the `Popup`
  default) opens below the trigger, centred, and the fallbacks flip it when it does not fit. No
  "most space" choice as in legacy Popper. The callsites checked, and the docs to change at rollout
- **[width-from-anchor-floors.md](./decisions/width-from-anchor-floors.md)** — Decision: why an
  anchor-relative axis gets at most one floor, why `'min-anchor'` gets the anchor floor but
  deliberately not the content floor, and (2026-08-24 update) why the content floor was removed
  outright
- **[fit-available-space.md](./decisions/fit-available-space.md)** — Decision: the size recipe. Cell
  vs viewport caps, the floor that keeps `position-try-fallbacks` working, why `display` has to live
  in `Popover`'s stylesheet, and the measured alternatives that failed
- **[tall-aligned-popover-at-viewport-edge.md](./decisions/tall-aligned-popover-at-viewport-edge.md)**:
  Decision (accepted at rollout): a start or end aligned popover that is taller than the space
  beside its trigger, but fits the viewport, can open at the viewport edge and cover what is beside
  the trigger. Why no CSS fix met the rule, and the variants measured
- **[inline-trigger-anchor-box.md](./decisions/inline-trigger-anchor-box.md)**: Decision (accepted
  at rollout): a layer on a `display: inline` trigger is placed against the trigger's own line box,
  not the box of its children, so it can sit a few pixels from the legacy position. Measured for the
  smart-card hover card (3px higher)
- **[anchor-inside-svg.md](./decisions/anchor-inside-svg.md)**: Decision: CSS Anchor Positioning
  does not resolve an anchor inside an `<svg>` (for example in a `<foreignObject>`), so the popover
  anchors to a hidden box beside the outermost `<svg>`. Stays on the CSS path, not the JavaScript
  fallback. Why the box is beside the `<svg>`, and what is accepted
- **[rtl-page-level-only.md](./decisions/rtl-page-level-only.md)**: Decision (the user's): right to
  left is supported at page level only (`dir` on `<html>`). In a `dir="rtl"` subtree of a
  left-to-right page, an anchored popover can sit 5px from its trigger, not 8px. Why, and the
  options not taken
- **[content-hold-during-exit.md](./decisions/content-hold-during-exit.md)**: Decision (the user's):
  `Dialog` and `Popover` keep their `children` as they were while they close, so every layer built
  on them does. Why, what is not held, how to show other content for the close, the known costs and
  the options not taken
- **[host-element-unmount-when-hidden.md](./decisions/host-element-unmount-when-hidden.md)**:
  Decision: the `Popover` and `Dialog` host element is in the DOM only while the layer is open or
  its exit plays. What that means for a `ref`, the `id`, `aria-controls` and hooks that bind to the
  host
- **[form-inside-a-layer-inside-a-form.md](./decisions/form-inside-a-layer-inside-a-form.md)**:
  Decision: the top layer does nothing about forms. A layer renders in place, so a `<form>` in a
  layer that opens from inside a `<form>` is a form in a form, and its `onSubmit` does not run. The
  component that owns the inner form handles the submit in the capture phase, behind the gate
- **[popup-in-modal-tab-close.md](./decisions/popup-in-modal-tab-close.md)**: Open: a `Popup` inside
  a top-layer modal closes on Tab, because Popup looks for `[aria-modal]` and the top-layer dialog
  does not set it. The fix options
- **[panel-splitter-tooltip.md](./decisions/panel-splitter-tooltip.md)**: Decision (accepted): with
  the top-layer tooltip, the side nav panel splitter tooltip is not clamped below the top nav. The
  horizontal position does not change
- **[onboarding-spotlight-on-a-menu.md](./decisions/onboarding-spotlight-on-a-menu.md)**: Decision
  (accepted): with the gate on, a menu sits above the blanket of a deprecated `@atlaskit/onboarding`
  spotlight on one of its items, and the spotlight's OK button closes the menu. Products move to
  `@atlaskit/spotlight` before their rollout. No design system change
- **[position-visibility-always.md](./decisions/position-visibility-always.md)** — Decision: the CSS
  Anchor Positioning path writes `position-visibility: always`, so the browser never hides an
  anchored surface on top-layer's behalf. The initial value `anchors-visible` strongly hides a
  popover whose anchor is fully clipped or `visibility: hidden`, invisibly to geometry-based tests
- **[surface-reset-color.md](./decisions/surface-reset-color.md)**: Decision: the `Popover` and
  `Dialog` host reset sets `color: token('color.text')`. The UA sets `color: CanvasText` on
  `[popover]` and `dialog`, so the host never inherited a colour. Reverses the phase0b "leave-out"
  for `color`; `font` stays excluded
- **[migration-roadmap.md](./decisions/migration-roadmap.md)** — Current matrix: which packages ship
  a top-layer code path, partial migrations, test-only coverage, and skipped packages
- **[deprecate-blanket.md](./decisions/deprecate-blanket.md)**: Decision: deprecate
  `@atlaskit/blanket` now and remove it after the `platform-dst-top-layer` cleanup. The standalone
  use cases and their replacements, and why there is no lint rule
- **[host-specificity-boost.md](./decisions/host-specificity-boost.md)** — Decision: why the
  `Popover` and `Dialog` hosts declare their own styles at (0,4,0) under `:defined:defined:defined`,
  what that covers, and its limits
- **[top-layer-unsafe-selectors.md](./decisions/top-layer-unsafe-selectors.md)** — **The single
  source of guard strings** for hand-fixing AFM-authored selectors for top layer: the `G` / `Gi` /
  `Gw` guards, the withdrawn `of S` forms and why, the six verified traps, the patterns with no
  guard form (and the search behind each claim), and the new-adopter checklist. Read this before you
  guard any selector for top layer
- **[accessibility-audit-report.md](./decisions/accessibility-audit-report.md)** — Per-component
  a11y audit of primitives and all adopters (WCAG compliance, findings, justifications)
- **[safari-escape-nested-popover-in-dialog.md](./decisions/safari-escape-nested-popover-in-dialog.md)**
  — **RESOLVED:** Safari closed the parent `<dialog>` on Escape from a nested popover; fixed in the
  Dialog primitive via a keydown-time nested-popover snapshot (verified on real Safari 26.5), with
  `TScenario` mouse/keyboard hardening of the top-layer focus tests

### [`rules/`](./rules/)

Coding standards and testing practices for the package.

- **[../AGENTS.md](../AGENTS.md)** — TypeScript authoring patterns and style conventions
- **[testing.md](./rules/testing.md)** — Browser testing strategy, test categories, and best
  practices for top-layer migrations

### [`migrations/`](./migrations/)

Per-component migration records (what changed, how, and why).

- **[popup-migration.md](./migrations/popup-migration.md)**
- **[tooltip-migration.md](./migrations/tooltip-migration.md)**
- **[dropdown-menu-migration.md](./migrations/dropdown-menu-migration.md)**
- **[modal-dialog-migration.md](./migrations/modal-dialog-migration.md)**
- **[flag-migration.md](./migrations/flag-migration.md)**
- **[spotlight-migration.md](./migrations/spotlight-migration.md)**
- **[select-migration.md](./migrations/select-migration.md)** — `PopupSelect` migration (implemented
  behind `platform-dst-top-layer`; document retains plan + implementation detail)
- **[inline-dialog-migration.md](./migrations/inline-dialog-migration.md)**
- **[avatar-group-migration.md](./migrations/avatar-group-migration.md)** — overflow menu only
- **[datetime-picker-migration.md](./migrations/datetime-picker-migration.md)** — calendar / time
  list surfaces
- **[popper-migration.md](./migrations/popper-migration.md)** — deprecation plan for the positioning
  primitive itself (no in-package code path)

### [`plans/`](./plans/) and [`follow-ups/`](./follow-ups/)

Work that is planned, in flight, or done-with-loose-ends, plus known gaps deliberately left open
with the reasoning and a suggested implementation. A plan that has shipped is marked **executed**
and keeps a corrections block rather than being deleted, so the reasoning survives next to what
actually happened.

- **[plans/one-anchored-popover-hook.md](./plans/one-anchored-popover-hook.md)** — **executed.** Why
  positioning and anchor-relative sizing became one `useAnchoredPopover` instead of three hooks, the
  four problems the split caused, and where the shipped API diverged from the plan
- **[plans/should-fit-viewport.md](./plans/should-fit-viewport.md)** — **executed.** The original
  `shouldFitViewport` investigation and its measurements
- **[plans/unsafe-selectors-plan.md](./plans/unsafe-selectors-plan.md)** — how AFM styles are made
  safe for top layer: host specificity defence, a runtime detector, and hand-fixes. Records why the
  blanket migration and its ESLint rule were removed
- **[follow-ups/compiled-transform-quirks-found-by-guard-probes.md](./follow-ups/compiled-transform-quirks-found-by-guard-probes.md)**
  — three Atlaspack Rust Compiled transform bugs found by the guard probes, for the AFB team
- **[follow-ups/custom-popup-component-contract.md](./follow-ups/custom-popup-component-contract.md)**
  — the six-point contract a custom `popupComponent` has to meet for a size cap to reach its
  content: stated in the `PopupComponentProps` docblock, unenforced, and broken by six in-tree
  containers
- **[follow-ups/dialog-escape-with-focus-on-body.md](./follow-ups/dialog-escape-with-focus-on-body.md)**
  — done, then superseded: with focus on `<body>` (the focused element was removed), the top Dialog
  takes the Escape, as legacy does. Dialog now finds it by open order; the `focusin` record,
  measurements, and the options we did not use are history
- **[follow-ups/dialog-closedby.md](./follow-ups/dialog-closedby.md)** — should Dialog set the
  native `closedby` attribute? Done: always `closedby="none"`, with a `cancel` fallback for browsers
  without it (Safari 27). Support table, the WebKit flag, and the options we did not choose
- **[follow-ups/dialog-forced-close-fallback.md](./follow-ups/dialog-forced-close-fallback.md)**:
  superseded by `closedby="none"`. A short record of the same-task reopen after a forced close, and
  why we removed it
- **[follow-ups/dialog-close-request-dismisses-inner-layer.md](./follow-ups/dialog-close-request-dismisses-inner-layer.md)**:
  TODO: Android back should close an open Select menu, Popper or Spotlight in a dialog first, as
  Escape does. The proposal, its limits and tests
- **[follow-ups/ssr-helper-keeps-jsdom-window.md](./follow-ups/ssr-helper-keeps-jsdom-window.md)**:
  the `@atlaskit/ssr` helper keeps the jsdom `window`, so ds-lib `useLayoutEffect` warns in SSR
  tests that render an open top-layer layer. Tests opt out for now; the proposed helper fix is here
- **[follow-ups/entry-point-modal-close-request.md](./follow-ups/entry-point-modal-close-request.md)**
  — TODO: content of a `ModalTrigger` modal cannot answer a close request (for example with a
  discard confirm), so a few consumers keep their own Escape listeners. Options and the consumers
  that wait on it
- **[follow-ups/popper-callers-migration.md](./follow-ups/popper-callers-migration.md)** — TODO:
  migrate Popper callers on the top-layer path (Popup, or Popover + useAnchoredPopover +
  useManualLightDismiss); inventory and decisions
- **[follow-ups/remove-data-placement.md](./follow-ups/remove-data-placement.md)**: TODO after the
  rollout: remove the deprecated `data-placement` from Popup. With the gate on it is the requested
  placement, not the side after a flip. Marked sites, removal steps, and why there is no lint rule
- **[follow-ups/editor-popup-top-layer.md](./follow-ups/editor-popup-top-layer.md)** — TODO: editor
  `Popup` inside an open modal dialog (editor-core mount), then on the top layer; replaces the Jira
  `usePortalTarget` fix
- **[follow-ups/aui-escape-prevent-default.md](./follow-ups/aui-escape-prevent-default.md)** — TODO:
  legacy AUI prevents every Escape on some jira pages; investigate listener order
- **[follow-ups/legacy-jira-dialog-over-modal.md](./follow-ups/legacy-jira-dialog-over-modal.md)**:
  TODO: a legacy Jira dialog (`.jira-dialog`) that opens over a top-layer modal is inert. It is no
  AUI layer, so `hostAuiLayersOverModalDialog` does not move it. What is known, what is not, and the
  fix paths. The owner takes it to the owners of the Jira issue view
- **[follow-ups/consumer-cleanup-after-gap-fixes.md](./follow-ups/consumer-cleanup-after-gap-fixes.md)**
  — TODO: second sweep pass for consumer code the gap fixes made redundant, and small related items
- **[follow-ups/modal-dialog-ref-forwarding.md](./follow-ups/modal-dialog-ref-forwarding.md)** —
  Done: ModalDialog forwards its ref to the native `<dialog>` on the top-layer path
- **[follow-ups/popup-mode-prop.md](./follow-ups/popup-mode-prop.md)** — Done: D20 removes the Popup
  `mode` prop
- **[follow-ups/viewport-padding-spacing-value.md](./follow-ups/viewport-padding-spacing-value.md)**
  — move the `5px` viewport padding to a spacing value, after the top-layer visual regression tests
  are on
- **[follow-ups/tree-grid-initial-focus.md](./follow-ups/tree-grid-initial-focus.md)** —
  `useInitialFocus` is unimplemented for `role="tree"` and `role="grid"`
- **[follow-ups/popovertarget-exploration.md](./follow-ups/popovertarget-exploration.md)** —
  declarative `popovertarget` invoker attribute vs. the current JS toggle
- **[follow-ups/tooltip-triggers-discarding-render-prop-props.md](./follow-ups/tooltip-triggers-discarding-render-prop-props.md)**
  — 14 consumer call sites whose trigger drops the whole tooltip render-prop object, so the tooltip
  never renders on either side of the flag (as distinct from the ref-only drops, which were fixed)
- **[follow-ups/tooltip-new-content-on-trigger-click-chrome-dismiss-timing.md](./follow-ups/tooltip-new-content-on-trigger-click-chrome-dismiss-timing.md)**
  — Chromium's `LightDismissFromClick` can close a `hasNewContentOnTriggerClick` tooltip after its
  re-show
- **[follow-ups/dropdown-menu-tall-menus.md](./follow-ups/dropdown-menu-tall-menus.md)** — held: a
  tall top-layer `DropdownMenu` runs off screen (Chromium) or covers its trigger (WebKit). Why the
  fit fix is held, five approaches measured, and the recommendation

### Reports

Point-in-time investigations and verification runs.

- **[tooltip-gate-on-in-tests-report.md](./tooltip-gate-on-in-tests-report.md)** — **in flight.**
  Status of the branch that forces `platform-dst-top-layer-tooltip` on across the monorepo's test
  baselines, and the six clusters that keep it red: the `role="tooltip"` / `data-placement` DOM
  split plus a duplicate-role bug from `TooltipPrimitive`'s default (now fixed with the role on the
  host, a mirrored `data-placement` and a `'presentation'` context default), exit never settling
  without animations, the copy-button gap in the pointer-dismissal contract, inline rendering
  inheriting hidden or illegal-ARIA parents, and an unreproducible axe `aria-tooltip-name`. Includes
  the A/B method that separated our failures from a merge-base 1121 commits behind green master
- **[pointerdown-open-light-dismiss-report.md](./pointerdown-open-light-dismiss-report.md)**
- **[react-19-verification-report.md](./react-19-verification-report.md)**
- **[safari-firefox-focus-verification-report.md](./safari-firefox-focus-verification-report.md)**
- **[direct-popperjs-callers-migration-report.md](./direct-popperjs-callers-migration-report.md)**
- **[direct-popperjs-migration-plan-tiers-3-4-5.md](./direct-popperjs-migration-plan-tiers-3-4-5.md)**
