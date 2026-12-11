import React, { useCallback, useEffect, useRef, useState } from 'react';

import Button from '@atlaskit/button/default/button';
import AutoDismissFlag from '@atlaskit/flag/auto-dismiss-flag';
import Flag from '@atlaskit/flag/flag';
import { FlagGroup } from '@atlaskit/flag/flag-group';
import StatusSuccessIcon from '@atlaskit/icon/core/status-success';
import ModalBody from '@atlaskit/modal-dialog/modal-body';
import Modal from '@atlaskit/modal-dialog/modal-dialog';
import ModalHeader from '@atlaskit/modal-dialog/modal-header';
import ModalTitle from '@atlaskit/modal-dialog/modal-title';
import { token } from '@atlaskit/tokens';

type TFlagKind = { type: 'plain' } | { type: 'auto'; seconds: number };

type TShownFlag = { id: string; kind: TFlagKind };

// Tests drive the page through this, to act at a set time in a flag's motion.
export type TFlagOverModalDriver = {
	openModal: () => void;
	closeModal: () => void;
	showFlag: (flag: TShownFlag) => void;
	showFlagAndCloseModal: (flag: TShownFlag) => void;
	getDismissedCount: () => number;
};

declare global {
	interface Window {
		flagOverModalDriver?: TFlagOverModalDriver;
	}
}

/**
 * Flags as Jira renders them: one app-level `FlagGroup`, and a modal that unmounts at once when it
 * closes.
 */
export default function FlagOverModalCloseExample(): React.JSX.Element {
	const [isOpen, setIsOpen] = useState(false);
	const [flags, setFlags] = useState<TShownFlag[]>([]);
	const dismissedCount = useRef(0);

	const openModal = useCallback(() => setIsOpen(true), []);
	const closeModal = useCallback(() => setIsOpen(false), []);
	const showFlag = useCallback((flag: TShownFlag) => {
		setFlags((current) => [flag, ...current.filter(({ id }) => id !== flag.id)]);
	}, []);
	const onDismissed = useCallback((id: number | string) => {
		dismissedCount.current += 1;
		setFlags((current) => current.filter((flag) => flag.id !== id));
	}, []);

	useEffect(() => {
		window.flagOverModalDriver = {
			openModal,
			closeModal,
			showFlag,
			showFlagAndCloseModal: (flag) => {
				showFlag(flag);
				closeModal();
			},
			getDismissedCount: () => dismissedCount.current,
		};
		return () => {
			delete window.flagOverModalDriver;
		};
	}, [closeModal, openModal, showFlag]);

	return (
		<>
			<Button onClick={openModal}>Add people</Button>
			{isOpen ? (
				<Modal onClose={closeModal} testId="modal">
					<ModalHeader hasCloseButton>
						<ModalTitle>Add people</ModalTitle>
					</ModalHeader>
					<ModalBody>
						<Button onClick={closeModal}>Close</Button>
					</ModalBody>
				</Modal>
			) : null}
			<FlagGroup onDismissed={onDismissed}>
				{flags.map(({ id, kind }) => {
					const props = {
						id,
						testId: `flag-${id}`,
						icon: <StatusSuccessIcon label="" color={token('color.icon.success')} />,
						title: 'New people added',
						description: 'They can now see this space.',
					};
					return kind.type === 'auto' ? (
						<AutoDismissFlag key={id} {...props} autoDismissSeconds={kind.seconds} />
					) : (
						<Flag key={id} {...props} />
					);
				})}
			</FlagGroup>
		</>
	);
}
