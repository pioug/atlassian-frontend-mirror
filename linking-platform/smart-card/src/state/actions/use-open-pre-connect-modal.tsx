import React, { useCallback, useId, useRef } from 'react';

import type { CardProviderRenderers } from '@atlaskit/link-provider/types';

import type { FireEventFunction } from '../../common/analytics/types';
import createLazyPresentation from '../connect-auth-prompt/lazy-presentation';
import { useSmartLinkModal } from '../modal/useSmartLinkModal';
import type { AuthJourney } from './auth-journey';

const getPreConnectModalCoordinator = createLazyPresentation(
	() =>
		import(
			/* webpackChunkName: "@atlaskit-internal_smart-card-pre-connect-modal" */ '../../view/PreConnectModal/PreConnectModalCoordinator'
		),
);

type OpenPreConnectModalOptions = {
	hostAdapter?: CardProviderRenderers['preConnectModal'];
	journey?: AuthJourney;
	onConfirm: () => void;
	providerIcon?: React.ReactNode;
	providerName?: string;
};

export function useOpenPreConnectModal(
	fireEvent: FireEventFunction,
): (options: OpenPreConnectModalOptions) => void {
	const modal = useSmartLinkModal();
	const ownerId = useId();
	const latestDialogInstanceId = useRef(0);

	return useCallback(
		({ hostAdapter, providerName, providerIcon, journey, onConfirm }) => {
			const PreConnectModalCoordinator = getPreConnectModalCoordinator();
			const dialogInstanceId = ++latestDialogInstanceId.current;
			const dialogInstanceKey = `${ownerId}-${dialogInstanceId}`;
			let shown = false;
			let finished = false;
			const isCurrentInstance = () =>
				!finished && dialogInstanceId === latestDialogInstanceId.current;
			const onShown = () => {
				if (isCurrentInstance() && !shown) {
					shown = true;
					fireEvent('ui.modal.opened.smartLinkPreConnect', journey ?? {});
				}
			};
			const finish = (outcome: 'connect' | 'dismiss') => {
				if (!isCurrentInstance()) {
					return;
				}
				finished = true;
				fireEvent('ui.modal.closed.smartLinkPreConnect', { ...journey, outcome });
				if (outcome === 'connect') {
					onConfirm();
				}
			};

			modal.open(
				<PreConnectModalCoordinator
					key={dialogInstanceKey}
					hostAdapter={hostAdapter}
					providerName={providerName}
					providerIcon={providerIcon}
					onShown={onShown}
					onConfirm={() => finish('connect')}
					onDismiss={() => finish('dismiss')}
					onRelease={() => modal.close(dialogInstanceKey)}
				/>,
			);
		},
		[fireEvent, modal, ownerId],
	);
}
