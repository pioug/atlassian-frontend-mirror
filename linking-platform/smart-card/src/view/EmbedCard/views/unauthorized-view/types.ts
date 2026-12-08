import type { LaunchConnectAuth } from '../../../../state/actions/use-connect-handler';
import type { ContextViewModel } from '../../types';
import type { UnresolvedViewCardProps } from '../unresolved-view/types';

export type UnauthorizedViewProps = UnresolvedViewCardProps & {
	context?: ContextViewModel;
	extensionKey?: string;
	isProductIntegrationSupported?: boolean;
	launchConnectAuth?: LaunchConnectAuth;
	onAuthorize?: () => void;
};

export type ParentProductType = 'ATLAS' | 'BITBUCKET' | 'CONFLUENCE' | 'JIRA' | 'TRELLO';
