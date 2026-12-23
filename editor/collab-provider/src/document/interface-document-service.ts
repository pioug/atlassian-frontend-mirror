import type {
	CollabInitPayload,
	ResolvedEditorState,
	SyncUpErrorFunction,
} from '@atlaskit/editor-common/collab';
import type { GetResolvedEditorStateReason } from '@atlaskit/editor-common/types/editor-actions';
import type { EditorState, Transaction } from '@atlaskit/editor-prosemirror/state';
import type { Step as ProseMirrorStep } from '@atlaskit/editor-prosemirror/transform-override';

import type { InternalError } from '../errors/internal-errors';
import type { StepsPayload } from '../types';

// This interface is to make sure both DocumentService and NullDocumentService have same signatures
export interface DocumentServiceInterface {
	getCurrentPmVersion: () => number;
	getCurrentState: () => Promise<ResolvedEditorState>;
	getFinalAcknowledgedState: (reason: GetResolvedEditorStateReason) => Promise<ResolvedEditorState>;
	getIsNamespaceLocked: () => boolean;
	getUnconfirmedSteps: () => readonly ProseMirrorStep[] | undefined;
	onErrorHandled: (error: InternalError) => void;
	onRestore: (params: CollabInitPayload) => void;
	onStepRejectedError: () => void;
	onStepsAdded: (data: StepsPayload) => void;
	send: (
		tr: Transaction | null,
		oldState: EditorState | null,
		newState: EditorState,
		sendAnalyticsEvent?: boolean,
	) => void;
	sendStepsFromCurrentState: (
		sendAnalyticsEvent?: boolean,
		reason?: GetResolvedEditorStateReason,
	) => void;
	setup: (params: {
		clientId: number | string | undefined;
		getState: () => EditorState;
		onSyncUpError?: SyncUpErrorFunction;
	}) => this;
	throttledCatchupv2: () => void;
	updateDocument: (params: CollabInitPayload) => void;
}
