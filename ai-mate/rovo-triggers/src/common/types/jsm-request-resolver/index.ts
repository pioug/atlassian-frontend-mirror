import type { PayloadCore } from '../../../types';

export type JsmRequestResolverAgentAction = {
	success: boolean;
};

export type JsmRequestResolverActionsPayload = PayloadCore<
	'jsm-request-resolver-actions',
	{
		invocationId?: string;
		conversationId?: string;
		agentActions: JsmRequestResolverAgentAction[];
	}
> & {
	/** Never opens chat — internal signal only. */
	openChat: false;
};
