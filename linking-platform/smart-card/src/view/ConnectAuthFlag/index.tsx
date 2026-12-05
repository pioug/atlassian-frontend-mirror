import React, {
	useCallback,
	useContext,
	useEffect,
	useRef,
	useState,
	useSyncExternalStore,
} from 'react';

import { IntlContext, type IntlShape, RawIntlProvider } from 'react-intl';

import type { FlagProps } from '@atlaskit/flag/types';
import { useFlagGroup } from '@atlaskit/flag/use-flag-group';
import type {
	CardProviderRenderers,
	ConnectAuthFlagRegistrationProps,
} from '@atlaskit/link-provider/types';
import { useExitingPersistence } from '@atlaskit/motion/exiting-persistence/use-exiting-persistence';
import { useCloseOnUnclaimedEscape } from '@atlaskit/top-layer/page-surface/use-close-on-unclaimed-escape';

import type { ConnectAuthPromptStore } from '../../state/connect-auth-prompt/store';
import { showFlagContent } from '../Flag';
import ConnectAuthFlagView from './ConnectAuthFlagView';

type FlagContentProps = {
	id: FlagProps['id'];
	intl: IntlShape | null;
	promptId: string;
	store: ConnectAuthPromptStore;
};

const FlagContent = ({ id, promptId, store, intl }: FlagContentProps) => {
	const stackIntl = useContext(IntlContext);
	const prompt = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
	const current = prompt?.id === promptId ? prompt : null;
	// The native stack may retain the last visible flag for its exit transition.
	const [displayed, setDisplayed] = useState(current);
	if (current && current !== displayed) {
		setDisplayed(current);
	}
	if (!displayed || displayed.id !== promptId) {
		return null;
	}
	return (
		<RawIntlProvider value={intl ?? stackIntl}>
			<ConnectAuthFlagView
				id={id}
				status={displayed.status}
				provider={displayed.provider}
				onFlagMounted={displayed.onFlagMounted}
				onRetry={displayed.onRetry}
			/>
		</RawIntlProvider>
	);
};

// FlagGroup skips its page shortcut for a direct child without an id.
const StandaloneFlagEscapeHandler = ({
	children,
	onDismiss,
}: {
	children: React.ReactElement;
	onDismiss: () => void;
}): React.ReactElement => {
	const { isDismissAllowed } = useFlagGroup();
	const { isExiting } = useExitingPersistence();
	const isEnabled = isDismissAllowed && !isExiting;
	const pendingDismiss = useRef<number>();
	useEffect(() => () => window.clearTimeout(pendingDismiss.current), [isEnabled]);
	useCloseOnUnclaimedEscape({
		isEnabled,
		onClose: ({ event }) => {
			window.clearTimeout(pendingDismiss.current);
			// A window listener can still claim the key after it bubbles through document.
			pendingDismiss.current = window.setTimeout(() => {
				if (!event.defaultPrevented) {
					event.preventDefault();
					onDismiss();
				}
			});
		},
	});
	return children;
};

const StandaloneFlag = ({
	smartLinkFlagId,
	renderFlagContent,
	releasePrompt,
}: ConnectAuthFlagRegistrationProps): null => {
	useEffect(
		() =>
			showFlagContent({
				id: smartLinkFlagId,
				content: (
					<StandaloneFlagEscapeHandler onDismiss={releasePrompt}>
						{renderFlagContent(smartLinkFlagId)}
					</StandaloneFlagEscapeHandler>
				),
				onDismiss: releasePrompt,
			}),
		[smartLinkFlagId, renderFlagContent, releasePrompt],
	);
	return null;
};

const ConnectAuthFlag = ({
	smartLinkFlagId,
	store,
	intl,
	createConnectAuthFlagRegistration,
	releasePrompt,
}: {
	smartLinkFlagId: string;
	intl: IntlShape | null;
	releasePrompt: () => void;
	createConnectAuthFlagRegistration: CardProviderRenderers['createConnectAuthFlagRegistration'];
	store: ConnectAuthPromptStore;
}): React.JSX.Element => {
	const renderFlagContent = useCallback(
		(hostFlagId: FlagProps['id']) => (
			<FlagContent id={hostFlagId} promptId={smartLinkFlagId} store={store} intl={intl} />
		),
		[smartLinkFlagId, intl, store],
	);
	return createConnectAuthFlagRegistration ? (
		<>{createConnectAuthFlagRegistration({ smartLinkFlagId, renderFlagContent, releasePrompt })}</>
	) : (
		<StandaloneFlag
			smartLinkFlagId={smartLinkFlagId}
			renderFlagContent={renderFlagContent}
			releasePrompt={releasePrompt}
		/>
	);
};

export default ConnectAuthFlag;
