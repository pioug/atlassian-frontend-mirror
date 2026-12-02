import React from 'react';

import { useModal } from '@atlaskit/modal-dialog/hooks';

import type { Format } from './Format';
import { ModalContent } from './ModalContent';

interface ModalProps {
	formatting: Format[];
}

const Modal = ({ formatting }: ModalProps): React.JSX.Element => {
	const { onClose } = useModal();
	return <ModalContent formatting={formatting} onClose={onClose} />;
};

export default Modal;
