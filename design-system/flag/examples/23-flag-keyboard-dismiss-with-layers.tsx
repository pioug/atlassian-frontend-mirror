import React, { useCallback, useRef, useState } from 'react';

import Button from '@atlaskit/button/default/button';
import { DropdownItem } from '@atlaskit/dropdown-menu/dropdown-item';
import { DropdownItemGroup } from '@atlaskit/dropdown-menu/dropdown-item-group';
import { DropdownMenu } from '@atlaskit/dropdown-menu/dropdown-menu';
import Flag from '@atlaskit/flag/flag';
import { FlagGroup } from '@atlaskit/flag/flag-group';
import InfoIcon from '@atlaskit/icon/core/status-information';
import ModalBody from '@atlaskit/modal-dialog/modal-body';
import Modal from '@atlaskit/modal-dialog/modal-dialog';
import ModalFooter from '@atlaskit/modal-dialog/modal-footer';
import ModalHeader from '@atlaskit/modal-dialog/modal-header';
import ModalTitle from '@atlaskit/modal-dialog/modal-title';
import ModalTransition from '@atlaskit/modal-dialog/modal-transition';
import { Popup } from '@atlaskit/popup/popup';
import { Box } from '@atlaskit/primitives/compiled/box';
import { Inline } from '@atlaskit/primitives/compiled/inline';
import { Text } from '@atlaskit/primitives/compiled/text';
import { token } from '@atlaskit/tokens';
import Tooltip from '@atlaskit/tooltip/Tooltip';

/**
 * Test fixture: Escape with a flag and a layer open. A layer (tooltip, popup, modal or menu) above
 * the flags takes the Escape first, and the next Escape dismisses the flag. The popup and the modal
 * can show a flag while they are open.
 */
export default function FlagKeyboardDismissWithLayersExample(): React.JSX.Element {
	const nextFlagId = useRef(1);
	const [flagIds, setFlagIds] = useState<number[]>([]);
	const [isPopupOpen, setIsPopupOpen] = useState(false);
	const [isModalOpen, setIsModalOpen] = useState(false);

	const showFlag = useCallback(() => {
		const id = nextFlagId.current++;
		setFlagIds((ids) => [id, ...ids]);
	}, []);
	const dismissFlag = useCallback((id: number | string) => {
		setFlagIds((ids) => ids.filter((flagId) => flagId !== id));
	}, []);

	return (
		<Box padding="space.200">
			<Inline space="space.100">
				<Button onClick={showFlag}>Show flag</Button>
				<Tooltip content="Tooltip text" testId="layers-tooltip">
					{(tooltipProps) => <Button {...tooltipProps}>Tooltip trigger</Button>}
				</Tooltip>
				<Popup
					isOpen={isPopupOpen}
					onClose={() => setIsPopupOpen(false)}
					placement="bottom-start"
					content={() => (
						<Box padding="space.100">
							<Button onClick={showFlag}>Show flag from popup</Button>
						</Box>
					)}
					trigger={(triggerProps) => (
						<Button
							{...triggerProps}
							isSelected={isPopupOpen}
							onClick={() => setIsPopupOpen(!isPopupOpen)}
						>
							Open popup
						</Button>
					)}
				/>
				<Button onClick={() => setIsModalOpen(true)}>Open modal</Button>
				{/* Last, so the Tab order of the controls before it does not change. */}
				<DropdownMenu trigger="Open menu" shouldRenderToParent>
					<DropdownItemGroup>
						<DropdownItem>Menu item</DropdownItem>
					</DropdownItemGroup>
				</DropdownMenu>
			</Inline>
			<Text as="p">Open flags: {flagIds.length}</Text>

			<ModalTransition>
				{isModalOpen && (
					<Modal onClose={() => setIsModalOpen(false)}>
						<ModalHeader>
							<ModalTitle>Modal</ModalTitle>
						</ModalHeader>
						<ModalBody>
							<Button onClick={showFlag}>Show flag from modal</Button>
						</ModalBody>
						<ModalFooter>
							<Button onClick={() => setIsModalOpen(false)}>Close modal</Button>
						</ModalFooter>
					</Modal>
				)}
			</ModalTransition>

			<FlagGroup onDismissed={dismissFlag}>
				{flagIds.map((id) => (
					<Flag
						description="Press Escape to dismiss."
						icon={<InfoIcon label="Information" color={token('color.icon.information')} />}
						id={id}
						key={id}
						testId={`layers-flag-${id}`}
						title={`Flag ${id}`}
					/>
				))}
			</FlagGroup>
		</Box>
	);
}
