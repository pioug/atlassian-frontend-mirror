import React, {
	type ReactElement,
	Suspense,
	useCallback,
	useContext,
	useMemo,
	useState,
} from 'react';

import { ErrorBoundary, type FallbackProps } from 'react-error-boundary';

import { StopPropagation } from '../../view/common/stop-propagation';
import ConnectAuthFlagSubscription from '../connect-auth-prompt/ConnectAuthFlagSubscription';
import { ConnectAuthPromptContext } from '../connect-auth-prompt/context';
import { ConnectAuthPromptProvider } from '../connect-auth-prompt/provider';
import { SmartLinkModalContext } from './index';
import { type SmartLinkModalAPI, type SmartLinkModalProviderProps } from './types';

export const SmartLinkModalProvider = ({
	children,
	reuseParentConnectAuthStore,
}: SmartLinkModalProviderProps): React.JSX.Element => {
	const parentConnectAuthStore = useContext(ConnectAuthPromptContext);
	const [element, setElement] = useState<ReactElement | null>(null);

	const api: SmartLinkModalAPI = useMemo(
		() => ({
			open: setElement,
			close: (key) =>
				setElement((current) => (key === undefined || current?.key === key ? null : current)),
		}),
		[],
	);

	const fallbackRender = useCallback(
		({ resetErrorBoundary }: { resetErrorBoundary: FallbackProps['resetErrorBoundary'] }) => {
			resetErrorBoundary();
			return null;
		},
		[],
	);

	const onReset = useCallback(() => setElement(null), []);

	const content = (
		<>
			<SmartLinkModalContext.Provider value={api}>{children}</SmartLinkModalContext.Provider>
			<ErrorBoundary fallbackRender={fallbackRender} onReset={onReset}>
				{element && (
					<Suspense fallback={null}>
						<StopPropagation>{element}</StopPropagation>
					</Suspense>
				)}
			</ErrorBoundary>
		</>
	);

	return reuseParentConnectAuthStore && parentConnectAuthStore ? (
		content
	) : (
		<ConnectAuthPromptProvider>
			{content}
			<ConnectAuthFlagSubscription />
		</ConnectAuthPromptProvider>
	);
};
