import React, { useState } from 'react';

import { DropdownItem } from '@atlaskit/dropdown-menu/dropdown-item';
import { DropdownItemGroup } from '@atlaskit/dropdown-menu/dropdown-item-group';
import { DropdownMenu } from '@atlaskit/dropdown-menu/dropdown-menu';
import { Label } from '@atlaskit/form/label/default';
import Heading from '@atlaskit/heading/heading';
import ModalBody from '@atlaskit/modal-dialog/modal-body';
import Modal from '@atlaskit/modal-dialog/modal-dialog';
import ModalHeader from '@atlaskit/modal-dialog/modal-header';
import ModalTitle from '@atlaskit/modal-dialog/modal-title';
import { Box } from '@atlaskit/primitives/compiled/box';
import { Stack } from '@atlaskit/primitives/compiled/stack';
import { Text } from '@atlaskit/primitives/compiled/text';
import Textfield from '@atlaskit/textfield/text-field';

export default (): React.JSX.Element => {
	// The modal and its state are outside the menu. A menu closes when an item is chosen, and its
	// content unmounts, so a modal (or a popup) inside the menu goes away with it.
	const [isModalOpen, setIsModalOpen] = useState(false);

	return (
		<Stack alignInline="start" space="space.200">
			<Heading size="xsmall">
				This example was created due to an issue that caused hot-111305. In the product, a menu item
				opened a popup inside the menu, and the popup opened a modal. A menu cannot contain a popup,
				so the menu item opens the modal directly.
			</Heading>
			{/* eslint-disable-next-line @atlaskit/design-system/use-should-render-to-parent */}
			<DropdownMenu trigger="Page actions" testId="dropdown">
				<DropdownItemGroup>
					<DropdownItem>Clone</DropdownItem>
					<DropdownItem>Delete</DropdownItem>
					<DropdownItem testId="modal-trigger" onClick={() => setIsModalOpen(true)}>
						Show modal
					</DropdownItem>
				</DropdownItemGroup>
			</DropdownMenu>
			{isModalOpen && (
				<Modal onClose={() => setIsModalOpen(false)}>
					<ModalHeader hasCloseButton>
						<ModalTitle>Form</ModalTitle>
					</ModalHeader>
					<ModalBody>
						<Box paddingBlockEnd="space.300" testId="modal-content">
							<Stack space="space.050">
								<Text>Choosing the menu item closes the menu and opens this modal</Text>
								<Text>Clicking outside or pressing the Escape key closes the modal dialog</Text>
							</Stack>
							<Label htmlFor="basic-textfield">Field label</Label>
							<Textfield name="basic" id="basic-textfield" />
						</Box>
					</ModalBody>
				</Modal>
			)}
		</Stack>
	);
};
