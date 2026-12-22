import type { CreateUIAnalyticsEvent } from '@atlaskit/analytics-next/types';
import type { EditorState, PluginKey } from '@atlaskit/editor-prosemirror/state';

import type { NewCollabSyncUpErrorAttributes } from '../../collab';
import type { UserBrowserExtensionResults } from '../../utils/browser-extensions';
import type {
	UnsupportedContentPayload,
	UnsupportedContentTooltipPayload,
} from '../../utils/unsupportedContent/types';
import type { FireAnalyticsEventOptions } from '../api';
import type { ActiveSessionEventPayload } from './activity-session-events';
import type { AgentEditShimmerNotShownAEP } from './agent-edit-shimmer-events';
import type { AiAutocompleteEventPayload } from './ai-autocomplete-events';
import type { AICommandPaletteEventPayload } from './ai-command-palette-events';
import type { AIDefinitionsEventPayload } from './ai-definitions-events';
import type { AIEventPayload } from './ai-events';
import type { AIInlineSuggestionPayload } from './ai-inline-suggestion-events';
import type { AIProactiveEventPayload } from './ai-proactive-events';
import type { AIQuickPromptEventPayload } from './ai-quick-prompt-events';
import type { AIStreamingEventPayload } from './ai-streaming';
import type { AiSuggestionsEventPayload } from './ai-suggestions-events';
import type { AIUnifiedEventPayload } from './ai-unified-events';
import type { AlignmentEventPayload } from './alignment-events';
import type { AvatarEventPayload } from './avatar';
import type { BlockCollapseEventPayload } from './block-collapse-events';
import type { BlockMenuEventPayload, ElementTransformErrorAEP } from './block-menu-events';
import type { BreakoutEventPayload } from './breakout-events';
import type { TextColorEventPayload } from './color-events';
import type { ConfigPanelEventPayload } from './config-panel-events';
import type { ContainerNodeActionsEventPayload } from './container-node-events';
import type { ContextualTypeaheadEventPayload } from './contextual-typeahead-events';
import type { CutCopyEventPayload } from './cut-copy-events';
import type { DatasourceClickedPayload } from './datasource-clicked-events';
import type { DateEventPayload } from './date-events';
import type { ElementBrowserEventPayload } from './element-browser-events';
import type { ElementEventPayload } from './element-events';
import type { EngagementPlatformEventPayload } from './engagement-platform-events';
import type {
	ACTION,
	ACTION_SUBJECT,
	ACTION_SUBJECT_ID,
	CONTENT_COMPONENT,
	FLOATING_CONTROLS_TITLE,
	INPUT_METHOD,
} from './enums';
import type { ExperienceEventPayload } from './experience-events';
import type { ExtensionEventPayload } from './extension-events';
import type { FindReplaceEventPayload } from './find-replace-events';
import type { FloatingToolbarEventPayload } from './floating-toolbar-events';
import type { FloatingToolbarOverflowEventPayload } from './floating-toolbar-overflow-events';
import type { FormatEventPayload } from './format-events';
import type { GeneralEventPayload } from './general-events';
import type { HighlightActionsEventPayload } from './highlight-actions-menu-events';
import type { HighlightEventPayload } from './highlight-events';
import type { InlineCommentToolbarViewedAEP } from './inline-comment-events';
import type { InsertEventPayload } from './insert-events';
import type { VisitedLinkAEP } from './link-events';
import type {
	CreateLinkInlineDialogEventPayload,
	EditLinkToolbarAEP,
	OpenLinkToolbarAEP,
	PreviewItemClickedAEP,
	OpenSettingsToolbarAEP,
	UnlinkToolbarAEP,
} from './link-tool-bar-events';
import type { ListEventPayload } from './list-events';
import type { LoomEventPayload } from './loom-events';
import type { MediaEventPayload } from './media-events';
import type { MentionEventPayload } from './mention-events';
import type { MoveContentEventPayload } from './move-content-events';
import type { NativeEmbedDeletedAEP, NativeEmbedResizeErroredAEP } from './native-embed-events';
import type { NestedTableActionsEventPayload } from './nested-table-events';
import type { NodeEventPayload } from './node-events';
import type { NumberedHeadingsEventPayload } from './numbered-headings-events';
import type { OfflineEditingEventPayload } from './offline-editing-event';
import type { PasteActionsMenuEventPayload, PasteEventPayload } from './paste-events';
import type {
	QuickInsertInformationEventPayload,
	QuickInsertMenuEventPayload,
	QuickInsertSearchOutcomeEventPayload,
} from './quick-insert-events';
import type { ReferentialityEventPayload } from './referentiality-events';
import type { SelectionEventPayload } from './selection-events';
import type { SelectionExtensionEventPayload } from './selection-extension-events';
import type { SelectionToolbarEventPayload } from './selection-toolbar-events';
import type { SubstituteEventPayload } from './substitute-events';
import type { SyncBlockEventPayload } from './sync-block-events';
import type { TableEventPayload } from './table-events';
import type { TelepointerClickPayload } from './telepointer-events';
import type { TypeAheadPayload } from './type-ahead';
import type { MediaUploadEventPayload } from './upload-media-events';
import type { OperationalAEP, OperationalExposureAEP, TrackAEP } from './utils';
import type { ViewEventPayload } from './view-events';

// Ignored via go/ees005
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Dispatch<T = any> = (eventName: PluginKey | string, data: T) => void;

export type SimplifiedNode = {
	content?: SimplifiedNode[];
	marks?: string[];
	nodeSize: number;
	pos: number;
	type: string;
};

export type AnalyticsEventPayload<T = void> =
	| InlineCommentToolbarViewedAEP
	| AvatarEventPayload
	| GeneralEventPayload<T>
	| FormatEventPayload
	| SubstituteEventPayload
	| InsertEventPayload
	| NodeEventPayload
	| MoveContentEventPayload
	| MediaEventPayload
	| TableEventPayload
	| PasteEventPayload
	| PasteActionsMenuEventPayload
	| QuickInsertInformationEventPayload
	| QuickInsertSearchOutcomeEventPayload
	| QuickInsertMenuEventPayload
	| CutCopyEventPayload
	| ErrorEventPayload
	| NativeEmbedDeletedAEP
	| TextColorEventPayload
	| FindReplaceEventPayload
	| DateEventPayload
	| SelectionEventPayload
	| ListEventPayload
	| ConfigPanelEventPayload
	| ElementBrowserEventPayload
	| CreateLinkInlineDialogEventPayload
	| HighlightActionsEventPayload
	| UnsupportedContentPayload
	| ExtensionEventPayload
	| TypeAheadPayload
	| UnlinkToolbarAEP
	| EditLinkToolbarAEP
	| PreviewItemClickedAEP
	| OpenLinkToolbarAEP
	| OpenSettingsToolbarAEP
	| CustomPanelEventPayload
	| FeatureExposureAEP
	| NewCollabSyncUpErrorAEP
	| UnsupportedContentTooltipPayload
	| ReferentialityEventPayload
	| LoomEventPayload
	| MBEEventPayload
	| HighlightEventPayload
	| DatasourceClickedPayload
	| ElementEventPayload
	| VisitedLinkAEP
	| ViewEventPayload
	| MediaUploadEventPayload
	| MentionEventPayload
	| EngagementPlatformEventPayload
	| NestedTableActionsEventPayload
	| ContainerNodeActionsEventPayload
	| AICommandPaletteEventPayload
	| AIDefinitionsEventPayload
	| AIEventPayload
	| AIStreamingEventPayload
	| AIProactiveEventPayload
	| AiAutocompleteEventPayload
	| AiSuggestionsEventPayload
	| ContextualTypeaheadEventPayload
	| AIQuickPromptEventPayload
	| AIUnifiedEventPayload
	| BreakoutEventPayload
	| BlockMenuEventPayload
	| ActiveSessionEventPayload
	| AIInlineSuggestionPayload
	| SelectionExtensionEventPayload
	| TelepointerClickPayload
	| SelectionToolbarEventPayload
	| ExperienceEventPayload
	| AlignmentEventPayload
	| UndoRedoAEP
	| OfflineEditingEventPayload
	| AgentEditShimmerNotShownAEP
	| FloatingToolbarOverflowEventPayload
	| SyncBlockEventPayload
	| NumberedHeadingsEventPayload
	| BlockCollapseEventPayload
	| FloatingToolbarEventPayload;

type CustomPanelEventPayload = TrackAEP<
	ACTION.CHANGED_BACKGROUND_COLOR | ACTION.CHANGED_ICON | ACTION.REMOVE_ICON,
	ACTION_SUBJECT.PANEL,
	ACTION_SUBJECT_ID.PANEL,
	| { newColor: string; previousColor: string }
	| { newIcon: string; previousIcon: string }
	| { icon: string },
	undefined
>;

type MBEEventPayload = TrackAEP<
	| ACTION.ADD_CHILD
	| ACTION.CHANGE_ACTIVE
	| ACTION.DELETED
	| ACTION.REMOVE_CHILD
	| ACTION.UPDATE_PARAMETERS
	| ACTION.GET_CHILDREN
	| ACTION.GET_CHILDREN_CONTAINER,
	ACTION_SUBJECT.MULTI_BODIED_EXTENSION,
	undefined,
	{
		changedParams?: string;
		currentFramesCount: number;
		extensionKey: string;
		extensionType: string;
		inputMethod?: INPUT_METHOD.TOOLBAR | INPUT_METHOD.FLOATING_TB;
		localId: string;
	},
	undefined
>;

type UndoRedoAEP = TrackAEP<
	ACTION.UNDO_PERFORMED | ACTION.REDO_PERFORMED,
	ACTION_SUBJECT.EDITOR,
	undefined,
	{
		affectedNodes?: { attributes: string[]; type: string }[];
		hasChanged?: boolean;
		inputMethod: INPUT_METHOD.KEYBOARD | INPUT_METHOD.TOOLBAR | INPUT_METHOD.EXTERNAL;
	},
	undefined
>;

export type AnalyticsEventPayloadWithChannel = {
	channel: string;
	payload: AnalyticsEventPayload;
};

export type AnalyticsDispatch = Dispatch<{
	channel?: string;
	payload: AnalyticsEventPayload;
}>;

export type FeatureExposureAEP = OperationalExposureAEP<
	ACTION.EXPOSED,
	ACTION_SUBJECT.FEATURE,
	undefined,
	{ flagKey: string; value: string | boolean }
>;

// Error events need to be in this file as they reference AnalyticsEventPayloadWithChannel
// and so there would be a circular dependency if they were in their own file

type InvalidTransactionErrorAEP = OperationalAEP<
	ACTION.DISPATCHED_INVALID_TRANSACTION,
	ACTION_SUBJECT.EDITOR,
	undefined,
	{
		analyticsEventPayloads: AnalyticsEventPayloadWithChannel[];
		invalidNodes: (SimplifiedNode | string)[];
		isRemoteReplaceDocumentTransaction?: boolean;
	}
>;

type InvalidTransactionStepErrorAEP = OperationalAEP<
	ACTION.DISCARDED_INVALID_STEPS_FROM_TRANSACTION,
	ACTION_SUBJECT.EDITOR,
	undefined,
	{
		analyticsEventPayloads: AnalyticsEventPayloadWithChannel[];
	}
>;

type FailedToUnmountErrorAEP = OperationalAEP<
	ACTION.FAILED_TO_UNMOUNT,
	ACTION_SUBJECT.EDITOR,
	ACTION_SUBJECT_ID.REACT_NODE_VIEW,
	{
		domNodes: {
			child?: string;
			container?: string;
		};
		error: Error;
	}
>;

type SynchronyErrorAEP = OperationalAEP<
	ACTION.SYNCHRONY_ERROR,
	ACTION_SUBJECT.EDITOR,
	undefined,
	{
		browserExtensions?: UserBrowserExtensionResults;
		docStructure?: string | SimplifiedNode;
		error: Error;
	}
>;

type NewCollabSyncUpErrorAEP = OperationalAEP<
	ACTION.NEW_COLLAB_SYNC_UP_ERROR_NO_STEPS,
	ACTION_SUBJECT.EDITOR,
	undefined,
	NewCollabSyncUpErrorAttributes
>;

type InvalidDocumentEncounteredAEP = OperationalAEP<
	ACTION.INVALID_DOCUMENT_ENCOUNTERED,
	ACTION_SUBJECT.EDITOR,
	undefined,
	{
		nodeType: string;
		reason: string;
		spanValue: number;
		tableLocalId: string;
	}
>;

type SynchronyEntityErrorAEP = OperationalAEP<
	ACTION.SYNCHRONY_ENTITY_ERROR | ACTION.SYNCHRONY_DISCONNECTED,
	ACTION_SUBJECT.EDITOR,
	undefined,
	{
		onLine: boolean;
		visibilityState: string;
	}
>;

type ContentComponentErrorAEP = OperationalAEP<
	ACTION.ERRORED,
	ACTION_SUBJECT.CONTENT_COMPONENT,
	undefined,
	{
		component: CONTENT_COMPONENT;
		docSize: number;
		error: string;
		position: number;
		selection: { [key: string]: string };
	}
>;

type PickerErrorAEP = OperationalAEP<
	ACTION.ERRORED,
	ACTION_SUBJECT.PICKER,
	ACTION_SUBJECT_ID,
	{
		error: string;
	}
>;

export type ErrorEventAttributes = {
	browserExtensions?: UserBrowserExtensionResults;
	browserInfo?: string;
	docStructure?: string | SimplifiedNode;
	error: Error;
	errorId?: string;
	errorInfo: React.ErrorInfo;
	errorRethrown?: boolean;
	outdatedBrowser?: boolean;
	product?: string;
};

type ComponentCrashErrorAEP = OperationalAEP<
	ACTION.EDITOR_CRASHED,
	| ACTION_SUBJECT.FLOATING_CONTEXTUAL_BUTTON
	| ACTION_SUBJECT.PLUGIN_SLOT
	| ACTION_SUBJECT.REACT_NODE_VIEW
	| ACTION_SUBJECT.TABLES_PLUGIN
	| ACTION_SUBJECT.FLOATING_TOOLBAR_PLUGIN
	| ACTION_SUBJECT.EDITOR
	| ACTION_SUBJECT.RENDERER
	| ACTION_SUBJECT.BLOCK_MENU
	| ACTION_SUBJECT.SYNCED_BLOCK
	| ACTION_SUBJECT.TOOLBAR,
	ACTION_SUBJECT_ID | FLOATING_CONTROLS_TITLE,
	ErrorEventAttributes
>;

type ComponentCrashAdditionalInfoErrorAEP = OperationalAEP<
	ACTION.EDITOR_CRASHED_ADDITIONAL_INFORMATION,
	ACTION_SUBJECT.EDITOR,
	undefined,
	{
		errorId: string;
	}
>;

type SmartLinkErrorAEP = OperationalAEP<
	ACTION.ERRORED,
	ACTION_SUBJECT.SMART_LINK,
	undefined,
	{
		error: string;
		errorStack?: string;
	}
>;

export type ErrorEventPayload =
	| InvalidTransactionErrorAEP
	| InvalidTransactionStepErrorAEP
	| FailedToUnmountErrorAEP
	| SynchronyErrorAEP
	| InvalidDocumentEncounteredAEP
	| SynchronyEntityErrorAEP
	| ContentComponentErrorAEP
	| PickerErrorAEP
	| ComponentCrashErrorAEP
	| ComponentCrashAdditionalInfoErrorAEP
	| SmartLinkErrorAEP
	| NativeEmbedResizeErroredAEP
	| ElementTransformErrorAEP;

export type AnalyticsEventPayloadCallback = (
	state: EditorState,
) => AnalyticsEventPayload | undefined;

export type FireAnalyticsCallback = <T>(payload: FireAnalyticsEventPayload<T>) => void | undefined;

export type FireAnalyticsEvent = (
	createAnalyticsEvent?: CreateUIAnalyticsEvent,
	options?: FireAnalyticsEventOptions,
) => FireAnalyticsCallback;

export type FireAnalyticsEventPayload<T = void> = {
	channel?: string;
	payload: AnalyticsEventPayload<T>;
};
