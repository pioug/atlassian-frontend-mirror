import React from 'react';

import type {
	CardProviderRenderers,
	SmartLinkPreConnectModalProps,
} from '@atlaskit/link-provider/types';

import PreConnectDialog, {
	type PreConnectDialogContent,
} from './PreConnectDialog/PreConnectDialog';
import StandalonePreConnectHost from './StandalonePreConnectHost';

type PreConnectModalCoordinatorProps = PreConnectDialogContent & {
	hostAdapter?: CardProviderRenderers['preConnectModal'];
	onRelease: () => void;
};

export default function PreConnectModalCoordinator({
	hostAdapter: HostAdapter,
	onRelease,
	...dialog
}: PreConnectModalCoordinatorProps): React.JSX.Element {
	const renderDialog: SmartLinkPreConnectModalProps['renderDialog'] = (host) => {
		if (!host) {
			return (
				<StandalonePreConnectHost
					renderDialog={({ onClose }) => (
						<PreConnectDialog {...dialog} onClose={onClose} onCloseComplete={onRelease} />
					)}
				/>
			);
		}

		// The product owns the exiting frame, so the Smart Link can release its request now.
		const close = () => {
			host.onClose();
			onRelease();
		};

		return <PreConnectDialog {...dialog} onClose={close} onCloseComplete={host.onCloseComplete} />;
	};

	return HostAdapter ? <HostAdapter renderDialog={renderDialog} /> : renderDialog();
}
