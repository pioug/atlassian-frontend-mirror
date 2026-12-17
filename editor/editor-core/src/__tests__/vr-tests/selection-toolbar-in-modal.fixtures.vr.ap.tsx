import React from 'react';

import { ComposableEditor } from '@atlaskit/editor-core/composable-editor';
import { createDefaultPreset } from '@atlaskit/editor-core/preset-default';
import { usePreset } from '@atlaskit/editor-core/use-preset';
import { TextSelection } from '@atlaskit/editor-prosemirror/state';
import ModalBody from '@atlaskit/modal-dialog/modal-body';
import Modal from '@atlaskit/modal-dialog/modal-dialog';

import {
	EditorWithDialogMount,
	useDialogMount,
} from '../../../example-helpers/editor-with-dialog-mount';
import type EditorActions from '../../actions';

const textDoc = {
	type: 'doc',
	version: 1,
	content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Select some text here' }] }],
};

// Selects "some" and focuses the editor, which shows the selection toolbar.
const selectText = (actions: EditorActions) => {
	const view = actions._privateGetEditorView();
	if (!view) {
		return;
	}
	view.dispatch(view.state.tr.setSelection(TextSelection.create(view.state.doc, 8, 12)));
	requestAnimationFrame(() => view.focus());
};

export const SelectionToolbarInModal = (): React.JSX.Element => (
	<Modal label="Editor">
		<ModalBody>
			<EditorWithDialogMount defaultValue={textDoc} onEditorReady={selectText} />
		</ModalBody>
	</Modal>
);

// The legacy selection toolbar, placed above the selection. It needs the full-page appearance.
const LegacySelectionToolbar = () => {
	const [ref, mountPoint] = useDialogMount();
	const { preset } = usePreset(() =>
		createDefaultPreset({ appearance: 'full-page', preferenceToolbarAboveSelection: true }),
	);
	return (
		<div ref={ref}>
			{mountPoint && (
				<ComposableEditor
					appearance="full-page"
					preset={preset}
					defaultValue={textDoc}
					onEditorReady={selectText}
					popupsMountPoint={mountPoint}
				/>
			)}
		</div>
	);
};

export const LegacySelectionToolbarInModal = (): React.JSX.Element => (
	<Modal label="Editor">
		<ModalBody>
			<LegacySelectionToolbar />
		</ModalBody>
	</Modal>
);
