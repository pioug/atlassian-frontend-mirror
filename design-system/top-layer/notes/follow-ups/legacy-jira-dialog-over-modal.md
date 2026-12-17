# Follow-up: a legacy Jira dialog over a top-layer modal

**Status:** TODO (owner decision 2026-12-09: a follow-up, not part of the AUI layer change). The
owner takes it to the owners of the Jira issue view. No code yet.

## Problem

With `platform-dst-top-layer` on, `ModalDialog` is a modal `<dialog>`. Everything outside it is
inert and paints under it. `hostAuiLayersOverModalDialog` moves an AUI layer (a dialog2) that shows
over the modal into a modal `<dialog>` of its own (see
[decisions/aui-layer-over-modal-dialog.md](../decisions/aui-layer-over-modal-dialog.md)).

A legacy Jira dialog (`.jira-dialog`, the heritage `FormDialog`) is not an AUI layer: AUI's layer
manager does not show it. So hosting does not see it, and it stays inert under the modal: it is
open, but nobody can see it or use it.

## What is known

All paths are under `jira/src/packages/` (read at `origin/master` on 2026-12-07).

- **The issue modal expects legacy dialogs over it.**
  `issue/aui-modal-stack-index/src/AuiModalStackIndex.tsx` counts them with four `document` events:
  `legacyJiraDialogBeforeShow` and `legacyJiraDialogBeforeHide` (legacy Jira dialogs), and
  `on-before-aui-layer-show` and `on-before-aui-layer-hide` (AUI layers, only when
  `detail.layerElement` has the class `aui-dialog2`). A comment in the file says that not all of
  these events fire.
- **Three callers use the count:**
  - `issue/issue-view/src/IssueViewModal.tsx`: `FocusUnlock` (a `react-focus-lock` that allows every
    element) mounts while the count is above zero, so that the legacy dialog can take focus.
  - `issue/issue-view/src/IssueModalContext.tsx`: the same for the new modal root, with
    `focusLockAllowlist`. `ModalDialog` does not read that prop on the top-layer path.
  - `issue/issue-attachments-view/src/CommonClipboardMediaPicker.tsx`: the clipboard picker turns
    off while the count is above zero.
- **The issue modal keeps open on an Escape in a legacy dialog:**
  `issue/issue-view/src/useIssueModalClose.tsx` checks for the class `jira-dialog` on the event
  target.
- **One opener is in this repository:** `platform/transition-screen-legacy-dialog/src/index.tsx`
  loads `jira/dialog/form-dialog` through the bridge and calls `dialog.show()`. Its callers are
  `issue-transition/issue-transition-trigger/src/openLegacyIssueTransitionModal.tsx` and
  `useOnOpenLegacyIssueTransitionDialog.tsx`,
  `eoc/changes-and-incidents/src/BulkTransitionPopup.tsx` and
  `servicedesk/bulk-actions-toolbar/src/BulkTransitionIssuesDialog.tsx`.
- **The events come from outside this repository.** No code in `jira/src` sends
  `legacyJiraDialogBeforeShow` or `on-before-aui-layer-show`. `transition-screen-legacy-dialog`
  reads `detail.popup` and `detail.$popup` from `legacyJiraDialogContentReady` and
  `legacyJiraDialogBeforeHide`, so the events carry the dialog (a jQuery object).
- **The README of the issue view names the risk:** `issue/issue-view/README.md` says that nested AUI
  dialogs need a check in a browser under the top-layer gate before rollout.

## What is not known

- Which legacy Jira dialogs can open while the issue modal (or another design system modal) is open,
  and on which pages. The transition screen is one candidate. It has a new experience, so the legacy
  one may be rare.
- How a legacy Jira dialog shows: where it puts its element and its blanket, how it stacks two
  dialogs, and how it takes and returns focus. That code is not in this repository.
- Whether the legacy dialog opens other legacy elements from itself (lists, date pickers), which
  would be inert too.
- Whether `FocusUnlock` does harm on the top-layer path. The native modal has no focus lock to
  release.

## Fix paths

Not decided. Each needs the facts above first.

| Path                                                                                                                                                                                                                    | Cost                                                                                                                                                                                                                  |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Jira hosts the legacy dialog.** On `legacyJiraDialogBeforeShow`, Jira moves the dialog and its blanket into a modal `<dialog>` of its own, as `hostAuiLayersOverModalDialog` does for AUI layers. Gated product code. | Needs the element from the event (the hide events carry it; the show event is not checked). Needs the same care as the AUI host: focus, the blanket, the move back. Legacy elements that the dialog opens stay inert. |
| **`hostAuiLayersOverModalDialog` also hosts legacy Jira dialogs.**                                                                                                                                                      | Puts Jira event names in `@atlaskit/top-layer`. The same unknowns as above.                                                                                                                                           |
| **The legacy dialog shows in the top layer itself.** The legacy code calls `showModal()` on a `<dialog>` around its element.                                                                                            | A change in legacy code outside this repository.                                                                                                                                                                      |
| **Replace the legacy dialogs that still open over a modal** with design system modals.                                                                                                                                  | The largest. It removes the problem and the three callers of `AuiModalStackIndex`.                                                                                                                                    |
| **Close the modal first.** The opener closes the design system modal before the legacy dialog shows.                                                                                                                    | Changes the flow for the user: the modal is gone after the legacy dialog closes.                                                                                                                                      |

## Next step

The owner takes this to the owners of the Jira issue view, to learn which legacy dialogs still open
over the issue modal and to choose a path.
