# Follow-up: editor `Popup` inside an open modal dialog, then on the top layer

**Status:** TODO (user decision 2026-12-04: CR2 #585102 keeps the Jira-only fix for turn-on; the
editor move is a follow-up).

## Problem

The editor-common `Popup` portals to the product's `popupsMountPoint`
(`editor/editor-common/src/ui/Popup/index.tsx:571-573`). A mount point outside an open modal
`<dialog>` is inert and paints behind it, so the typeahead, the pickers and the floating toolbars
cannot be used in a modal. Jira's `usePortalTarget`
(`jira/src/packages/issue/use-portal-target/src/usePortalTarget.tsx`) is one such mount. CR2 moves
its mount div into the dialog, for Jira only. About 100 non-test files in `platform/packages` and
`jira/src/packages` pass a `popupsMountPoint` (most of them forward it).

The top layer alone does not fix it: a popover outside a modal dialog stays inert
(`src/dialog/dialog-aware-portal.tsx:70-71`). The popup must be a DOM child of the dialog either
way.

Two facts shape the fix:

- The mount point is shared state. The editor menu wrappers bind their Escape and Tab `keydown`
  listener on it, once, in `componentDidMount`
  (`editor/editor-common/src/ui-react/with-react-editor-view-outer-listeners.tsx:42-65`). A `Popup`
  that moves itself out of the mount point breaks Escape in editor menus.
- `onPositionCalculated` callers return coordinates in the old offset parent
  (`editor/editor-common/src/utils/calculate-toolbar-position.ts:32-34`), so the popup math must
  stay in that space.

## Plan

1. **Mount (editor-core, gated, small).** When a product's mount point is outside the editor's
   `dialog, [popover]` host (`closest()`, DOM ancestry only), use an editor-owned mount inside that
   host. Bind the menu wrappers' listener again when the mount point changes
   (`with-react-editor-view-outer-listeners.tsx`). Popups stay base-layer children of the host. This
   replaces the Jira fix in `usePortalTarget`.
2. **Promote (editor-common, after turn-on, under its own gate, medium).** Render the `Popup`
   content in a DS `Popover mode="manual"` with no `role` and no `onClose`. Keep the editor's
   position math: a hidden stand-in keeps the old offset parent, and the content is fixed at the
   stand-in's viewport rectangle (recipe: `decisions/fixed-position-popover.md`).
3. **Delete (large).** Remove `usePortalTarget` and the `document.body` mounts when every editor
   popup is on the top layer.

## Size and risks

- Size (estimates): step 1 about 7-9 files, step 2 about 8-10 files, step 3 large (the
  `popupsMountPoint` prop chain).
- Show order replaces the editor z-index layers
  (`editor/editor-shared-styles/src/consts/consts.ts:47-55`): a popup that shows later paints above
  an earlier one, whatever its `zIndex`.
- Geometry and scroll lag are not proven: the stand-in, percent sizes, a scrolled offset parent
  (`editor/editor-common/src/ui/Popup/utils.ts:378`, `:386`), and one frame of lag on scroll.
- The mount point changes after mount (the editor finds its host late), and content can move to
  another dialog without a render (the issue create minimise and restore).
