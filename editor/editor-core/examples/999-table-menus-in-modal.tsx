import React, { useState } from 'react';

import { getDocument } from '@atlaskit/browser-apis';
import ModalBody from '@atlaskit/modal-dialog/modal-body';
import Modal from '@atlaskit/modal-dialog/modal-dialog';
import { setupEditorExperiments } from '@atlaskit/tmp-editor-statsig/setup';

import { Editor } from '../src';

setupEditorExperiments('confluence', { platform_editor_table_menu_updates: true });

const wideTable = {
	type: 'doc',
	version: 1,
	content: [
		{
			type: 'table',
			content: Array.from({ length: 3 }, (_, row) => ({
				type: 'tableRow',
				content: Array.from({ length: 12 }, (_, column) => ({
					type: 'tableCell',
					attrs: { colwidth: [200] },
					content: [{ type: 'paragraph', content: [{ type: 'text', text: row + ',' + column }] }],
				})),
			})),
		},
	],
};

export default function TableMenusInModal(): React.JSX.Element | null {
	const [isOpen, setIsOpen] = useState(true);
	if (!isOpen) {
		return null;
	}
	return (
		<Modal onClose={() => setIsOpen(false)} label="Table editor" width="medium">
			<ModalBody>
				<Editor
					appearance="full-page"
					allowTables={{ advanced: true }}
					defaultValue={wideTable}
					popupsMountPoint={getDocument()?.body}
				/>
			</ModalBody>
		</Modal>
	);
}
