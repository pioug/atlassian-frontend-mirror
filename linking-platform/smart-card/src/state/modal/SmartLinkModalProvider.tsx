import React, {
	type ReactElement,
	type ReactNode,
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
	const [element, setElement] = useState<ReactNode | ReactElement>(null);

	const api: SmartLinkModalAPI = useMemo(
		() => ({
			open: (modal) =>
				setElement(
					<Suspense fallback={null}>
						<StopPropagation>{modal}</StopPropagation>
					</Suspense>,
				),
			close: () => setElement(null),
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
				{element}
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
