import React, { useState } from 'react';

import Button from '@atlaskit/button/default/button';
import ModalBody from '@atlaskit/modal-dialog/modal-body';
import Modal from '@atlaskit/modal-dialog/modal-dialog';

import { EditorWithDialogMount } from '../example-helpers/editor-with-dialog-mount';

const cell = (text: string) => ({
	type: 'tableCell',
	content: [{ type: 'paragraph', content: [{ type: 'text', text }] }],
});

const doc = {
	type: 'doc',
	version: 1,
	content: [
		{
			type: 'table',
			content: [
				{ type: 'tableRow', content: [cell('a'), cell('b')] },
				{ type: 'tableRow', content: [cell('c'), cell('d')] },
			],
		},
	],
};

export default function CellSelectionToolbarInModal(): React.JSX.Element {
	const [isOpen, setIsOpen] = useState(false);

	return (
		<>
			<Button onClick={() => setIsOpen(true)}>Open editor</Button>
			{isOpen && (
				<Modal label="Editor" onClose={() => setIsOpen(false)}>
					<ModalBody>
						<EditorWithDialogMount allowTables defaultValue={doc} />
					</ModalBody>
				</Modal>
			)}
		</>
	);
}
