import React, { useState } from 'react';

import Button from '@atlaskit/button/default/button';
import Field from '@atlaskit/form/field';
import Form from '@atlaskit/form/form';
import ModalBody from '@atlaskit/modal-dialog/modal-body';
import ModalDialog from '@atlaskit/modal-dialog/modal-dialog';
import ModalFooter from '@atlaskit/modal-dialog/modal-footer';
import ModalHeader from '@atlaskit/modal-dialog/modal-header';
import ModalTitle from '@atlaskit/modal-dialog/modal-title';
import Textfield from '@atlaskit/textfield/text-field';

/**
 * A modal with a form, opened from inside a host form. With the top layer, the modal renders in
 * place, so its form is inside the host form.
 */
export default function FormInHostFormExample(): React.JSX.Element {
	const [isOpen, setIsOpen] = useState(false);
	const [hostSubmitCount, setHostSubmitCount] = useState(0);
	const [modalSubmitCount, setModalSubmitCount] = useState(0);

	return (
		<Form onSubmit={() => setHostSubmitCount((count) => count + 1)} testId="host-form">
			<Button onClick={() => setIsOpen(true)}>Open modal</Button>
			<p data-testid="host-submit-count">{hostSubmitCount}</p>
			<p data-testid="modal-submit-count">{modalSubmitCount}</p>

			{isOpen && (
				<ModalDialog onClose={() => setIsOpen(false)}>
					<Form onSubmit={() => setModalSubmitCount((count) => count + 1)} testId="modal-form">
						<ModalHeader hasCloseButton>
							<ModalTitle>Form in a modal</ModalTitle>
						</ModalHeader>
						<ModalBody>
							<Field
								label="Name"
								name="modalName"
								defaultValue=""
								component={({ fieldProps }) => <Textfield {...fieldProps} />}
							/>
						</ModalBody>
						<ModalFooter>
							<Button type="submit" appearance="primary">
								Save
							</Button>
						</ModalFooter>
					</Form>
				</ModalDialog>
			)}
		</Form>
	);
}
