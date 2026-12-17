import React, { useState } from 'react';

import Button from '@atlaskit/button/default/button';
import ModalBody from '@atlaskit/modal-dialog/modal-body';
import Modal from '@atlaskit/modal-dialog/modal-dialog';

import { EditorWithDialogMount } from '../example-helpers/editor-with-dialog-mount';

export default function SelectionToolbarInModal(): React.JSX.Element {
	const [isOpen, setIsOpen] = useState(false);

	return (
		<>
			<Button onClick={() => setIsOpen(true)}>Open editor</Button>
			{isOpen && (
				<Modal label="Editor" onClose={() => setIsOpen(false)}>
					<ModalBody>
						<EditorWithDialogMount />
					</ModalBody>
				</Modal>
			)}
		</>
	);
}
