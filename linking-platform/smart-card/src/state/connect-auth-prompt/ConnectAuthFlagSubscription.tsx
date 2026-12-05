import React, { Suspense, useContext, useEffect, useRef, useState } from 'react';

import { ErrorBoundary } from 'react-error-boundary';
import { IntlContext, type IntlShape } from 'react-intl';

import type { CardProviderRenderers } from '@atlaskit/link-provider/types';
import { useSmartCardContext } from '@atlaskit/link-provider/use-smart-card-context';

import { StopPropagation } from '../../view/common/stop-propagation';
import { ConnectAuthPromptContext } from './context';
import createLazyPresentation from './lazy-presentation';
import type { ConnectAuthPromptStore } from './store';
import type { ConnectAuthPrompt } from './types';

const getFlag = createLazyPresentation(
	() =>
		import(
			/* webpackChunkName: "@atlaskit-internal_smart-card-connect-auth-flag" */ '../../view/ConnectAuthFlag'
		),
);

const LazyConnectAuthFlag = ({
	intl,
	prompt,
	createConnectAuthFlagRegistration,
	store,
}: {
	intl: IntlShape | null;
	prompt: ConnectAuthPrompt;
	createConnectAuthFlagRegistration: CardProviderRenderers['createConnectAuthFlagRegistration'];
	store: ConnectAuthPromptStore;
}) => {
	const [Flag] = useState(getFlag);
	return (
		<Suspense fallback={null}>
			<StopPropagation>
				<Flag
					smartLinkFlagId={prompt.id}
					store={store}
					intl={intl}
					createConnectAuthFlagRegistration={createConnectAuthFlagRegistration}
					releasePrompt={prompt.onDismiss}
				/>
			</StopPropagation>
		</Suspense>
	);
};

const ConnectAuthFlagSubscription = (): null => {
	const store = useContext(ConnectAuthPromptContext);
	const { value } = useSmartCardContext();
	const intl = useContext(IntlContext);
	const createConnectAuthFlagRegistration = value?.renderers?.createConnectAuthFlagRegistration;
	const mount = value?.mountConnectAuthFlag;
	const source = useRef({ intl, createConnectAuthFlagRegistration });
	useEffect(() => {
		source.current = { intl, createConnectAuthFlagRegistration };
	}, [intl, createConnectAuthFlagRegistration]);

	useEffect(() => {
		if (!store) {
			return;
		}
		let requestedFlagId: string | undefined;
		let createRegistrationForAttempt = source.current.createConnectAuthFlagRegistration;
		let unmount: (() => void) | undefined;
		// The card can suspend while it refreshes. Observe auth directly and register each
		// notification outside that boundary, where the host can finish its exit transition.
		const present = () => {
			const prompt = store.getSnapshot();
			if (requestedFlagId === prompt?.id) {
				return;
			}
			requestedFlagId = prompt?.id;
			unmount?.();
			unmount = undefined;
			if (!prompt) {
				return;
			}
			if (prompt.status === 'pending') {
				createRegistrationForAttempt = source.current.createConnectAuthFlagRegistration;
			}
			const flag = (
				<ErrorBoundary key={prompt.id} fallback={null} onError={prompt.onPresentationError}>
					<LazyConnectAuthFlag
						intl={source.current.intl}
						createConnectAuthFlagRegistration={createRegistrationForAttempt}
						prompt={prompt}
						store={store}
					/>
				</ErrorBoundary>
			);
			if (mount) {
				unmount = mount(flag);
			} else {
				// A standalone card can also render without a SmartCardProvider.
				void import(
					/* webpackChunkName: "@atlaskit-internal_smart-card-standalone-flags" */ '../../view/Flag'
				).then(({ mountConnectAuthFlag }) => {
					if (requestedFlagId === prompt.id) {
						unmount = mountConnectAuthFlag(flag);
					}
				}, prompt.onPresentationError);
			}
		};
		const unsubscribe = store.registerFlagDisplayHandler(present);
		present();
		return () => {
			unsubscribe();
			requestedFlagId = undefined;
			unmount?.();
		};
	}, [mount, store]);
	return null;
};

export default ConnectAuthFlagSubscription;
