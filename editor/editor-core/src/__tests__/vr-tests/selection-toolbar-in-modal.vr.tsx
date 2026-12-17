import { snapshot } from '@af/visual-regression';

import {
	LegacySelectionToolbarInModal,
	SelectionToolbarInModal,
} from './selection-toolbar-in-modal.fixtures.vr.ap';

// The selection toolbar is over the selection on both paths. With the top layer, the popups
// mount point is in the `<dialog>`.
snapshot(SelectionToolbarInModal, {
	description: 'Selection toolbar in a modal',
	drawsOutsideBounds: true,
	featureFlags: { 'platform-dst-top-layer': [true, false] },
	states: [{ selector: { byTestId: 'editor-floating-toolbar' }, state: 'visible' }],
});

// Gate on only. With the gate off the popups mount in `<body>`, but this full-page editor's scroll
// parent is in the modal, so the legacy path has no right place for the toolbar.
snapshot(LegacySelectionToolbarInModal, {
	description: 'Legacy selection toolbar above the selection in a modal',
	drawsOutsideBounds: true,
	featureFlags: { 'platform-dst-top-layer': true },
	states: [{ selector: { byTestId: 'editor-floating-toolbar' }, state: 'visible' }],
});
