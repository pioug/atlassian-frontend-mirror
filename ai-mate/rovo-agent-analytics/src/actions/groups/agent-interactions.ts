/**
 * Action Group: agentInteractions
 *
 * User-initiated interactions with an agent — typically from the overflow menu ("...")
 * or agent profile surfaces (viewing, editing, deleting, duplicating, starring, sharing, verifying).
 *
 * NOTE: This is about UI interactions, not backend "actions" (which are being replaced by "tools").
 *
 * ## Adding a new action
 * 1. Add a new variant to the `AgentInteractionsEventPayload` union type below with a data-portal link
 * 2. If this action doesn't fit user interactions, create a new group file instead
 *    (see other files in this directory for the template)
 */
import type {
	BaseAgentAnalyticsAttributes,
	BrowseCardAnalyticsContext,
	MutationTraceAttributes,
} from '../../common/types';

type BrowseAgentInteractionAttributes = BaseAgentAnalyticsAttributes & BrowseCardAnalyticsContext;

type BrowseAgentMutationAttributes = BrowseAgentInteractionAttributes & MutationTraceAttributes;

/**
 * Discriminated union payload type for agent interaction events.
 * Use with `trackAgentEvent()`.
 */
export type AgentInteractionsEventPayload =
	| {
			// https://data-portal.internal.atlassian.com/analytics/registry/97125
			actionSubject: 'rovoAgent';
			action: 'view';
			attributes: BrowseAgentInteractionAttributes;
	  }
	| {
			// https://data-portal.internal.atlassian.com/analytics/registry/97126
			actionSubject: 'rovoAgent';
			action: 'edit';
			attributes: BrowseAgentInteractionAttributes;
	  }
	| {
			// https://data-portal.internal.atlassian.com/analytics/registry/97128
			actionSubject: 'rovoAgent';
			action: 'copyLink';
			attributes: BrowseAgentInteractionAttributes;
	  }
	| {
			// https://data-portal.internal.atlassian.com/analytics/registry/97129
			actionSubject: 'rovoAgent';
			action: 'delete';
			attributes: BrowseAgentMutationAttributes;
	  }
	| {
			// https://data-portal.internal.atlassian.com/analytics/registry/108162
			actionSubject: 'rovoAgent';
			action: 'bulkTransferOwnership';
			attributes: BaseAgentAnalyticsAttributes &
				MutationTraceAttributes & {
					agentIds: ReadonlyArray<string>;
				};
	  }
	| {
			// https://data-portal.internal.atlassian.com/analytics/registry/108161
			actionSubject: 'rovoAgent';
			action: 'bulkDelete';
			attributes: BaseAgentAnalyticsAttributes &
				MutationTraceAttributes & {
					agentIds: ReadonlyArray<string>;
				};
	  }
	| {
			// https://data-portal.internal.atlassian.com/analytics/registry/97130
			actionSubject: 'rovoAgent';
			action: 'duplicate';
			attributes: BrowseAgentInteractionAttributes;
	  }
	| {
			// https://data-portal.internal.atlassian.com/analytics/registry/97133
			actionSubject: 'rovoAgent';
			action: 'star';
			attributes: BrowseAgentMutationAttributes;
	  }
	| {
			// https://data-portal.internal.atlassian.com/analytics/registry/97095
			actionSubject: 'rovoAgent';
			action: 'chat';
			attributes: BrowseAgentInteractionAttributes;
	  }
	| {
			// https://data-portal.internal.atlassian.com/analytics/registry/97134
			actionSubject: 'rovoAgent';
			action: 'verify';
			attributes: BrowseAgentMutationAttributes;
	  }
	| {
			// https://data-portal.internal.atlassian.com/analytics/registry/97135
			actionSubject: 'rovoAgent';
			action: 'unverify';
			attributes: BrowseAgentMutationAttributes;
	  }
	| {
			// https://data-portal.internal.atlassian.com/analytics/registry/109597
			actionSubject: 'rovoAgent';
			action: 'export';
			attributes: BrowseAgentInteractionAttributes;
	  }
	| {
			// https://data-portal.internal.atlassian.com/analytics/registry/109598
			actionSubject: 'rovoAgent';
			action: 'import';
			attributes: BaseAgentAnalyticsAttributes &
				MutationTraceAttributes & {
					exportVersion: string;
					warningCount: number;
					warningCodes: ReadonlyArray<string>;
					importedAgentId: string;
				};
	  }
	| {
			// https://data-portal.internal.atlassian.com/analytics/registry/109599
			actionSubject: 'rovoAgent';
			action: 'importConfiguration';
			attributes: BaseAgentAnalyticsAttributes &
				MutationTraceAttributes & {
					exportVersion: string;
					warningCount: number;
					warningCodes: ReadonlyArray<string>;
				};
	  };
