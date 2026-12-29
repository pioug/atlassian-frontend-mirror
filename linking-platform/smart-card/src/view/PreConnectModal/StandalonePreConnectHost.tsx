import React, { useState } from 'react';

import ModalTransition from '@atlaskit/modal-dialog/modal-transition';

type StandalonePreConnectHostProps = {
	renderDialog: (options: { onClose: () => void }) => React.ReactElement;
};

export default function StandalonePreConnectHost({
	renderDialog,
}: StandalonePreConnectHostProps): React.JSX.Element {
	const [isOpen, setIsOpen] = useState(true);

	return (
		<ModalTransition>{isOpen && renderDialog({ onClose: () => setIsOpen(false) })}</ModalTransition>
	);
}
