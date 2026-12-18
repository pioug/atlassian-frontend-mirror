# Follow-up: remove `data-placement` from Popup

## Status

TODO, after the `platform-dst-top-layer` rollout and its gate cleanup. Prepared on 2026-12-17:

- `PopupComponentProps['data-placement']` is `@deprecated`. The type is unchanged.
- The Popup and Popper docs (`*.docs.tsx`, the Popup docs site and the agent skill files) say not to
  read, style, query or test by it.
- Each known reader has a `TODO(top-layer): data-placement` comment.

## What the gate changes

| Where                          | Gate off (legacy)                                       | Gate on (top layer)            |
| ------------------------------ | ------------------------------------------------------- | ------------------------------ |
| Default Popup container        | Writes `data-placement`: the side after Popper.js flips | Writes nothing                 |
| Custom `popupComponent`        | Gets the side after a flip                              | Gets the requested `placement` |
| Popper render-prop `placement` | The side after a flip                                   | The requested `placement`      |

On the top layer the browser flips the popover with `position-try-fallbacks`, and JavaScript is not
told the new side. The requested value is all we have. A value that looks like the side but is not
the side is worse than no value, so the attribute goes.

The writers:

- `popup/src/popper-wrapper.tsx`: the legacy path. The gate cleanup removes it.
- `popup/src/popup-top-layer.tsx` and `popup/src/compositional/popup-content-top-layer.tsx`: pass
  the requested placement to a custom container only. Both have the marker.
- `popper/src/popper-top-layer.tsx` `renderPropArg`: the render-prop `placement`. It stays in the
  type, with docs that say it is the requested value. Callers that copy it to a `data-placement`
  attribute have the marker.

## Out of scope

- **Tooltip.** Tooltip writes its own `data-placement` on the popover host, behind
  `platform-dst-top-layer-tooltip` (see
  [../migrations/tooltip-migration.md](../migrations/tooltip-migration.md)). It stays. So
  `[data-placement]` still matches an open tooltip.
- **Other attributes**: `data-popper-placement`, `data-placement-id`, `mso-data-placement`.
- **Jest stubs** that mock Popup and write `data-placement` themselves. The attribute is the stub's.

## Find the work

```sh
rg -n "TODO\(top-layer\): data-placement"
rg -n "data-placement" --glob '!**/node_modules/**' --glob '!**/dist/**'
```

The first gives the marked sites. The second finds new readers. Leave out Tooltip, the out-of-scope
attributes and Jest stubs by hand.

## Marked sites

1. **Runtime readers.** With the gate on, each changes only how the layer looks.
   - jira `issue/field-validation-popup/src/ValidationPopper.tsx`: the fade-in direction comes from
     the Popper `placement`, so a flipped popup fades in from the wrong side.
   - platform `jira/jira-platform-fields/src/ui/ValidationPopup.tsx`: the same, and it writes
     `data-placement`.
   - platform `people-and-teams/agent-profile-card/src/AgentProfileCard.tsx`: CSS tilts the card by
     the `data-placement` of the popup around it.
   - platform `malleable-ui/malleable-ui-components/src/ui/remix/remix-overlay/index.tsx`: the
     cascade direction. A menu flipped above its trigger still cascades down.
   - jira `polaris/lib-escape-keypress-utils/src/ignoreEscapePress.tsx`: `[data-placement]` as an "a
     layer is open" probe. `hasOpenDialogOrPopover()` finds top-layer popups, and tooltips still
     match.
   - jira `platform/filters/src/ConditionalDisabledPopper.tsx`: writes the attribute. Nothing reads
     it.
2. **Custom containers that pass it on.** They destructure it, so they break at the type level when
   the field goes: jira `TimerConditionPickerPopup`, platform `PullRequestPreviewPopup`,
   `global-more-menu` `MoreMenuSurface`, `people-teams-ui` `ErrorContainer`, adminhub
   `gm-v3-total-apps-drawer` `AppFilterPopup`.
3. **A fixed value.** smart-card `HoverCardPointPopover.tsx` writes `data-placement="bottom-start"`.
   Only tests read it.
4. **Tests and fixtures.** jira `IssueCreateWatchersMain.test.tsx` and the Storybook play function
   in `guided-autonomy-remediation` `PolicyConflictsTable.examples.tsx`; confluence
   `ConnectionsByLineMenuItemHoverCard-test.tsx`; platform `eoc/alert-list` `count.tsx`,
   `admin-hub/datetime-filter` `popup-component/test.tsx` and `user-profile-card`
   `UserProfileCardWithTrigger.test.tsx`. The last two build a `PopupComponentProps` object literal,
   so they fail the excess property check when the field goes.
5. **Confluence page objects** in `confluence/next/devtools/playwright-tests/src/page-objects/`:
   `HomePage.ts`, `ViewPage.ts` (two) and `SpaceDirectoryPage.ts`. They already find nothing with
   the gate on. These visual specs are normally skipped in CI.

## Not marked, on purpose

- **Tests pinned to the gate off.** The gate cleanup removes them: jira `InfoButtonV2InfoButton`,
  `richText.spec`, `releasesA11y.spec`; confluence `change-edition`, `WatchDialogWrapper`; platform
  `editor-toolbar` `ToolbarNestedDropdownMenu`, `dlp`, `rovo-credits`, the `search-page` dropdown,
  `chat-conversation-list-refresh`, `capacity-planning` `PersonCell`; adminhub
  `platform-details-users-content`.
- **Older Confluence locators** in `HomePage.ts`, `ViewPage.ts`, `PublicLink.ts` and `EditPage.ts`
  whose writer we could not find.
- **Sites that only pass the attribute in JSX**, such as `SurveyInsightsPopup` (a spread), the
  `ColumnPickerPopupComponent` tests and `getPopupComponentWithHeight.examples.tsx`. TypeScript does
  not check hyphenated JSX attributes, so they keep compiling.
- **Products not on local consumption**:
  - WAC: global `div[data-placement='bottom-end']` CSS in `wac/services/wac-web/src/index.css`,
    `wac/services/fastshift-portal/src/index.css` and `wac/services/trello/src/index.css`. It
    changes only if WAC turns the gate on.
  - Mercury, the afm-tools ISL tests and the avp `ai_opt_in.tsx` example.

## Removal steps

1. Done: the deprecation, the docs and the markers.
2. Before 100%: each product decides on its runtime readers (list 1). The changes are visual. A fix
   goes in the product, behind the gate. Some can drop the side, for example one fade or one tilt
   for both sides.
3. After the gate cleanup: make the field optional (`'data-placement'?: Placement`). A reader then
   gets `Placement | undefined`, so fix list 1 and list 2 first.
4. Stop writing it in `popup-top-layer.tsx` and `popup-content-top-layer.tsx`. This is a runtime
   change, so put it behind a gate or in the major below.
5. Remove the field in a major of `@atlaskit/popup`. TypeScript then finds the readers that are
   left. Delete the markers with the code they mark.

## Lint rule: no

- A selector such as `[data-placement]` does not tell whose attribute it is: Popup's, Tooltip's
  (which stays) or a Jest stub's. A string or selector rule would be mostly noise.
- `@atlaskit/design-system/no-deprecated-apis` checks props on design system components. It does not
  see a field of `PopupComponentProps` that a custom container destructures.
- `@typescript-eslint/no-deprecated` would see the destructures, but it needs type information, and
  no AFM product runs it.
- An earlier top-layer ESLint rule was removed for a similar reason (see
  [../plans/unsafe-selectors-plan.md](../plans/unsafe-selectors-plan.md)).

The `@deprecated` tag (the IDE strikes the field through), the docs and the marker grep do the job.
At step 5, TypeScript finds the rest.

## Side finding: Popper `modifiers`

With the gate on, Popper ignores `modifiers` and `strategy`. These callers set modifiers that no
longer run:

- `platform/packages/search/product-search-dialog/src/extensible/products/trello/trello-hover-previews/trello-popper.tsx`
- jira `platform/filter-refinement`: `applyViewportFlip.tsx` and
  `getFilterPopupMaxHeightModifiersImpl.tsx`, used by `FilterPopup.tsx` and `AddFieldImpl.tsx`

This is not part of the `data-placement` work. It belongs with
[popper-callers-migration.md](./popper-callers-migration.md).

## Related code

- `popup/src/types.tsx`: the `@deprecated` docblock on `PopupComponentProps['data-placement']`
- `popper/src/popper.tsx`: the `children` docs on the render-prop `placement`
- `popup/popup.docs.tsx`, `popper/popper.docs.tsx`: the usage guidelines
- [../migrations/popper-migration.md](../migrations/popper-migration.md): the render-prop values on
  the top-layer path
