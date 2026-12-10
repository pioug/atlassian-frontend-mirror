import React, { useState } from 'react';

import Button from '@atlaskit/button/default/button';
import ModalBody from '@atlaskit/modal-dialog/modal-body';
import Modal from '@atlaskit/modal-dialog/modal-dialog';

import { Editor } from '../src';

export default function FindReplaceInModal(): React.JSX.Element {
	const [isOpen, setIsOpen] = useState(false);

	return (
		<>
			<Button onClick={() => setIsOpen(true)}>Open editor</Button>
			{isOpen && (
				<Modal label="Editor" onClose={() => setIsOpen(false)}>
					<ModalBody>
						<Editor
							appearance="comment"
							allowFindReplace
							initialPluginConfiguration={{ toolbarPlugin: { enableNewToolbarExperience: true } }}
							popupsMountPoint={document.body}
						/>
					</ModalBody>
				</Modal>
			)}
		</>
	);
}
