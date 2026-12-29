import React from 'react';

import type { SmartLinkPreConnectModalProps } from '@atlaskit/link-provider/types';
import ModalTransition from '@atlaskit/modal-dialog/modal-transition';

type Props = SmartLinkPreConnectModalProps & {
	closeDialog: () => void;
	isOpen: boolean;
	releaseDialogSlot: () => void;
};

// Render this frame in the product's modal stack so it can finish exiting independently.
export default function HostPreConnectDialog({
	isOpen,
	renderDialog,
	closeDialog,
	releaseDialogSlot,
}: Props): React.JSX.Element {
	return (
		<ModalTransition>
			{isOpen && renderDialog({ onClose: closeDialog, onCloseComplete: releaseDialogSlot })}
		</ModalTransition>
	);
}
