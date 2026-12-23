import type { ACTION, ACTION_SUBJECT, ACTION_SUBJECT_ID } from './enums';
import type { OperationalAEP, TrackAEP, UIAEP } from './utils';

export enum AiSuggestionsEntryPointValue {
	PRIMARY_TOOLBAR = 'primaryToolbar',
	/** Content Reviewer quick action in the Rovo Chat editor empty state. */
	ROVO_CHAT = 'rovoChat',
	/**
	 * @private
	 * @deprecated Legacy entry point retained for backwards compatibility.
	 * Use `SUGGESTIONS_PANEL_EMPTY_STATE` for the standalone suggestions panel.
	 */
	COMMENTS_EMPTY_STATE = 'commentsEmptyState',
	SUGGESTIONS_PANEL_EMPTY_STATE = 'suggestionsPanelEmptyState',
	PUBLISHED_SUGGESTIONS_PANEL_EMPTY_STATE = 'publishedSuggestionsPanelEmptyState',
	LIVE_DOC_VIEW_SUGGESTIONS_PANEL_EMPTY_STATE = 'liveDocViewSuggestionsPanelEmptyState',
	SUGGESTIONS_PANEL_HEADER = 'suggestionsPanelHeader',
	OBJECT_SIDEBAR_CONTROL = 'objectSidebarControl',
	/**
	 * @private
	 * @deprecated Legacy automatic-generation entry point retained for backwards compatibility.
	 */
	SUGGESTIONS_PANEL_MOUNT = 'suggestionsPanelMount',
	/** The "Review" button on the follow-up card after the last suggestion is actioned. */
	FOLLOW_UP_CARD = 'followUpCard',
	/** The call to action on the contextual nudge that points at the Review suggestions button. */
	CONTEXTUAL_NUDGE = 'contextualNudge',
	/** Starts a review from the Content Reviewer nudge hover card. */
	CONTENT_REVIEWER_NUDGE_HOVER_CARD = 'contentReviewerNudgeHoverCard',
	/** Starts a review after opening the panel from the nudge treatment. */
	CONTENT_REVIEWER_NUDGE_PANEL = 'contentReviewerNudgePanel',
	PRIMARY_TOOLBAR_PANEL = 'primaryToolbarPanel',
	PAGE_TREE_REVIEW = 'pageTreeReview',
}
export type AiSuggestionsEntryPoint = `${AiSuggestionsEntryPointValue}`;
export type ContentReviewerToolbarVariant = 'control' | 'with_toolbar_popover';
export type AiSuggestionInteractionPoint = 'sidebar' | 'card' | 'statusBar' | 'rovoChat';
export enum AiSuggestionsRightRailEntryPointValue {
	CONTENT_REVIEWER_NUDGE = 'contentReviewerNudge',
	PRIMARY_TOOLBAR = 'primaryToolbar',
	SUGGESTIONS_PANEL = 'suggestionsPanel',
	SUGGESTIONS_TAB = 'suggestionsTab', // Will be deprecated.
	SUGGESTION_CARD = 'suggestionCard',
}
export type AiSuggestionsRightRailEntryPoint = `${AiSuggestionsRightRailEntryPointValue}`;
export type AiSuggestionsEmptyStateType = 'initial' | 'noSuggestionsFound' | 'suggestionsResolved';
export type AiSuggestionsConversationErrorReason =
	| 'agentDeactivated'
	// The OOTB agent that owns the suggestions skill could not be provisioned.
	| 'agentProvisioning'
	// The OOTB agent could not be resolved from its external config reference.
	| 'agentExternalConfigReference'
	| 'conversationSetup'
	| 'streamError';

export enum AiSuggestionsRegenerationTriggerValue {
	PANEL_OPEN = 'panelOpen',
	REVIEW_COMPLETED = 'reviewCompleted',
	SUGGESTION_SELECTED = 'suggestionSelected',
	SUGGESTIONS_UPDATED = 'suggestionsUpdated',
}

export enum AiSuggestionsRegenerationOutcomeValue {
	REMOVED = 'removed',
	STILL_STALE = 'stillStale',
	UPDATED = 'updated',
}

export type AiSuggestionsRegenerationTrigger = `${AiSuggestionsRegenerationTriggerValue}`;
export type AiSuggestionsRegenerationOutcome = `${AiSuggestionsRegenerationOutcomeValue}`;

type SuggestionRemixAttributes = {
	remixSubtype?: string;
	remixType?: string;
};

type TimeSinceGenerationAttribute = {
	timeSinceGenerationMs?: number;
};

type SuggestionAgentAttributes = {
	/** Account ID used by Suggested Edits dashboards for tenant-specific agent attribution. */
	agentAccountId?: string;
	agentCreatorType?: string;
	agentExternalConfigReference?: string;
	/** Agent Studio ID for cc-smarts suggestions in the identity treatment, otherwise the account ID. */
	agentId?: string;
};

type RegenerationSuggestionDetails = SuggestionRemixAttributes &
	TimeSinceGenerationAttribute & {
		actionKind: string;
		outcome?: AiSuggestionsRegenerationOutcome;
		singleInstrumentationId?: string;
		suggestionId: string;
		suggestionType?: string;
	};

type RegenerationCommonAttributes = {
	currentNodeCount: number;
	staleSuggestionCount: number;
	suggestionDetails: RegenerationSuggestionDetails[];
	trigger: AiSuggestionsRegenerationTrigger;
};

type NoDiffSuggestionAEP = OperationalAEP<
	ACTION.NO_DIFF_FOUND,
	ACTION_SUBJECT.AI_SUGGESTIONS,
	undefined,
	{
		singleInstrumentationId?: string;
		suggestionType?: string;
		toolCalls: {
			localIds: string[];
			name: string;
			nodeTypes: string[];
		}[];
	}
>;

type ConversationErrorAEP = OperationalAEP<
	ACTION.ERRORED,
	ACTION_SUBJECT.AI_SUGGESTIONS,
	ACTION_SUBJECT_ID.CONVERSATION_ERROR,
	{
		errorCode?: string;
		reason: AiSuggestionsConversationErrorReason;
		statusCode?: number;
	}
>;

type RegenerateSuggestionsErrorAEP = OperationalAEP<
	ACTION.ERRORED,
	ACTION_SUBJECT.AI_SUGGESTIONS,
	ACTION_SUBJECT_ID.SUGGESTIONS_REGENERATION_ERROR,
	RegenerationCommonAttributes & {
		errorCode?: string;
		regenerationDurationMs: number;
		statusCode?: number;
	}
>;

type RegenerateSuggestionsStartedAEP = OperationalAEP<
	ACTION.REGENERATION_STARTED,
	ACTION_SUBJECT.AI_SUGGESTIONS,
	ACTION_SUBJECT_ID.SUGGESTIONS_REGENERATION,
	RegenerationCommonAttributes
>;

type RegenerateSuggestionsCompletedAEP = OperationalAEP<
	ACTION.REGENERATION_COMPLETED,
	ACTION_SUBJECT.AI_SUGGESTIONS,
	ACTION_SUBJECT_ID.SUGGESTIONS_REGENERATION,
	RegenerationCommonAttributes & {
		regenerationDurationMs: number;
		removedSuggestionCount: number;
		stillStaleSuggestionCount: number;
		updatedSuggestionCount: number;
	}
>;

type ReviewSessionAttributes = {
	/** Client review flow ID shared by lifecycle events and retries. */
	reviewSessionId?: string;
};

type EntryPointClickedAEP = TrackAEP<
	ACTION.CLICKED,
	ACTION_SUBJECT.AI_SUGGESTIONS,
	undefined,
	ReviewSessionAttributes & {
		entryPoint: AiSuggestionsEntryPoint;
		/** Whether this start followed the toolbar introduction, rather than bypassing it. */
		toolbarPopoverShown?: boolean;
		/** Cohort is recorded only on the start event; join later events via reviewSessionId. */
		variant?: ContentReviewerToolbarVariant;
	},
	undefined
>;

/**
 * Fired when the user clicks the "Try again" / retry button on the suggested
 * edits error screen (the thinking bar's error state). Lets us measure how
 * often users attempt to recover from a suggestions failure.
 */
type SuggestionsErrorRetryClickedAEP = TrackAEP<
	ACTION.CLICKED,
	ACTION_SUBJECT.AI_SUGGESTIONS,
	ACTION_SUBJECT_ID.SUGGESTIONS_ERROR_RETRY,
	ReviewSessionAttributes | undefined,
	undefined
>;

type EntryPointExposureAEP = TrackAEP<
	ACTION.EXPOSED,
	ACTION_SUBJECT.AI_SUGGESTIONS,
	undefined,
	{
		entryPoint: AiSuggestionsEntryPoint;
	},
	undefined
> & {
	source?: 'objectSidebar';
};

type SuggestionLifecycleAttributes = SuggestionAgentAttributes &
	SuggestionRemixAttributes &
	TimeSinceGenerationAttribute & {
		actionKind: string;
		affectedBlocks: number;
		hasSources: boolean;
		interactionPoint: AiSuggestionInteractionPoint;
		singleInstrumentationId?: string;
		suggestionId: string;
		suggestionType?: string;
	};

type AcceptSuggestionAEP = TrackAEP<
	ACTION.ACCEPTED,
	ACTION_SUBJECT.AI_SUGGESTIONS,
	undefined,
	SuggestionLifecycleAttributes & {
		charactersAdded?: number;
		charactersRemoved?: number;
		isDiffHidden: boolean;
	},
	undefined
>;

type UndoAcceptedSuggestionAEP = TrackAEP<
	ACTION.UNDO_PERFORMED,
	ACTION_SUBJECT.AI_SUGGESTIONS,
	undefined,
	TimeSinceGenerationAttribute & {
		actionKind: string;
		singleInstrumentationId?: string;
		suggestionId: string;
		suggestionType?: string;
	},
	undefined
>;

type DiscardedSuggestionAttributes = SuggestionLifecycleAttributes;

type CancelSuggestionsAEP = TrackAEP<
	ACTION.CANCELLED,
	ACTION_SUBJECT.AI_SUGGESTIONS,
	undefined,
	ReviewSessionAttributes & {
		interactionPoint: AiSuggestionInteractionPoint;
	},
	undefined
>;

type DiscardSuggestionAEP = TrackAEP<
	ACTION.DISCARDED,
	ACTION_SUBJECT.AI_SUGGESTIONS,
	undefined,
	DiscardedSuggestionAttributes,
	undefined
>;

type DiscardAllSuggestionsAEP = TrackAEP<
	ACTION.DISCARD_ALL,
	ACTION_SUBJECT.AI_SUGGESTIONS,
	undefined,
	{
		numberOfSuggestions: number;
		suggestionDetails: DiscardedSuggestionAttributes[];
	},
	undefined
>;

type DismissSuggestionAEP = TrackAEP<
	ACTION.DISMISSED,
	ACTION_SUBJECT.AI_SUGGESTIONS,
	undefined,
	SuggestionLifecycleAttributes,
	undefined
>;

type ViewSuggestionAEP = TrackAEP<
	ACTION.VIEWED,
	ACTION_SUBJECT.AI_SUGGESTIONS,
	undefined,
	SuggestionLifecycleAttributes & {
		blockTypes: string[];
		charactersToAdd?: number;
		charactersToRemove?: number;
		suggestionCardCharacterCount: number;
	},
	undefined
>;

type RightRailViewedAEP = TrackAEP<
	ACTION.RIGHT_RAIL_VIEWED,
	ACTION_SUBJECT.AI_SUGGESTIONS,
	undefined,
	{
		entryPoint: AiSuggestionsRightRailEntryPoint;
		numberOfSuggestions: number;
		suggestionDetails: Array<
			SuggestionRemixAttributes &
				TimeSinceGenerationAttribute & {
					actionKind: string;
					affectedBlocks: number;
					singleInstrumentationId?: string;
					suggestionType?: string;
				}
		>;
	},
	undefined
>;

type RightRailClosedAEP = TrackAEP<
	ACTION.RIGHT_RAIL_CLOSED,
	ACTION_SUBJECT.AI_SUGGESTIONS,
	undefined,
	undefined,
	undefined
>;

type ViewSuggestionReasoningAEP = TrackAEP<
	ACTION.REASONING_VIEWED,
	ACTION_SUBJECT.AI_SUGGESTIONS,
	undefined,
	SuggestionAgentAttributes &
		SuggestionRemixAttributes &
		TimeSinceGenerationAttribute & {
			actionKind: string;
			affectedBlocks: number;
			hasSources: boolean;
			interactionPoint: AiSuggestionInteractionPoint;
			reasoningCharacterCount: number;
			singleInstrumentationId?: string;
			suggestionId: string;
			suggestionType?: string;
		},
	undefined
>;

type SuggestionsGeneratedAEP = TrackAEP<
	ACTION.GENERATED,
	ACTION_SUBJECT.AI_SUGGESTIONS,
	undefined,
	ReviewSessionAttributes & {
		generationDurationMs: number;
		hadExistingSuggestions: boolean;
		numberOfSuggestions: number;
		suggestionDetails: Array<
			SuggestionAgentAttributes &
				SuggestionRemixAttributes & {
					actionKind: string;
					affectedBlocks: number;
					hasSources: boolean;
					singleInstrumentationId?: string;
					suggestionId: string;
					suggestionType?: string;
				}
		>;
	},
	undefined
>;

type EmptyStateExposedAEP = TrackAEP<
	ACTION.EMPTY_STATE_EXPOSED,
	ACTION_SUBJECT.AI_SUGGESTIONS,
	undefined,
	{
		emptyStateType: AiSuggestionsEmptyStateType;
	},
	undefined
>;

type EntryPointInteractionAEP = UIAEP<
	ACTION.VIEWED | ACTION.DISMISSED,
	ACTION_SUBJECT.AI_SUGGESTIONS,
	undefined,
	{
		entryPoint: AiSuggestionsEntryPointValue.PRIMARY_TOOLBAR;
		surface: 'toolbarPopover';
		variant: 'with_toolbar_popover';
	},
	undefined
>;

export type AiSuggestionsEventPayload =
	| EntryPointInteractionAEP
	| NoDiffSuggestionAEP
	| ConversationErrorAEP
	| RegenerateSuggestionsErrorAEP
	| RegenerateSuggestionsStartedAEP
	| RegenerateSuggestionsCompletedAEP
	| EntryPointClickedAEP
	| SuggestionsErrorRetryClickedAEP
	| EntryPointExposureAEP
	| CancelSuggestionsAEP
	| AcceptSuggestionAEP
	| UndoAcceptedSuggestionAEP
	| DiscardSuggestionAEP
	| DiscardAllSuggestionsAEP
	| DismissSuggestionAEP
	| ViewSuggestionAEP
	| RightRailViewedAEP
	| RightRailClosedAEP
	| ViewSuggestionReasoningAEP
	| SuggestionsGeneratedAEP
	| EmptyStateExposedAEP;
