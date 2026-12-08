import type { LaunchConnectAuth } from '../../../state/actions/use-connect-handler';
import { type FlexibleCardProps } from '../../FlexibleCard/types';

export type FlexibleBlockCardProps = Pick<
	FlexibleCardProps,
	| 'cardState'
	| 'id'
	| 'onAuthorize'
	| 'onClick'
	| 'onAuxClick'
	| 'onContextMenu'
	| 'onError'
	| 'onResolve'
	| 'renderers'
	| 'actionOptions'
	| 'testId'
	| 'url'
	| 'CompetitorPrompt'
	| 'hideIconLoadingSkeleton'
> & { launchConnectAuth?: LaunchConnectAuth };
