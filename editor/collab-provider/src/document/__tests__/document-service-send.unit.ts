import { UpdateDocumentError } from '../../errors/custom-errors';

jest.mock('../catchupv2', () => {
	return {
		__esModule: true,
		catchupv2: jest.fn(),
	};
});
jest.mock('lodash/throttle', () => ({
	default: jest.fn((fn) => fn),
	__esModule: true,
}));

jest.mock('../../provider/commit-step');

jest.mock('../../provider');
jest.mock('@atlaskit/prosemirror-collab', () => {
	return {
		getCollabState: jest.fn(),
		sendableSteps: jest.fn(),
	};
});

import { createMockService } from './document-service.mock';

import { defaultSchema, getSchemaBasedOnStage } from '@atlaskit/adf-schema/schema-default';
import type { CollabInitPayload } from '@atlaskit/editor-common/collab';
import { EditorState, Transaction } from '@atlaskit/editor-prosemirror/state';
import { ReplaceStep } from '@atlaskit/editor-prosemirror/transform';
import { Step as ProseMirrorStep } from '@atlaskit/editor-prosemirror/transform-override';
import { doc, p } from '@atlaskit/editor-test-helpers/doc-builder';
import { getCollabState, sendableSteps } from '@atlaskit/prosemirror-collab';

import step from '../../helpers/__tests__/__fixtures__/clean-step-for-empty-doc.json';
import emptyDoc from '../../helpers/__tests__/__fixtures__/empty-document.json';
import { MAX_STEP_REJECTED_ERROR } from '../../provider';

const proseMirrorStep = ProseMirrorStep.fromJSON(getSchemaBasedOnStage('stage0'), step);
const editorState = EditorState.create({ schema: defaultSchema });

type MockCollabState = { version?: number } | undefined;
function mockCollabState(state: MockCollabState) {
	const mock = jest.mocked(getCollabState);
	if (!state) {
		mock.mockReturnValue(undefined);
	} else if (state.version === undefined) {
		// @ts-expect-error Verify the missing-version handling for malformed collaboration state.
		mock.mockReturnValue({ unconfirmed: [] });
	} else {
		mock.mockReturnValue({ version: state.version, unconfirmed: [] });
	}
}

function mockSendableSteps(
	steps: readonly ProseMirrorStep[],
	origins: readonly Transaction[] = [],
) {
	jest.mocked(sendableSteps).mockReturnValue({ version: 1, clientID: 'client', steps, origins });
}

describe('document-service', () => {
	afterEach(() => jest.clearAllMocks());
	afterAll(() => {
		jest.resetAllMocks();
	});

	describe('steps', () => {
		describe('sendStepsFromCurrentState', () => {
			it('Does nothing when there is no state', () => {
				const { service } = createMockService();
				service.setup({ getState: jest.fn(), clientId: 'id' });
				jest.spyOn(service, 'send').mockImplementation();
				service.sendStepsFromCurrentState();
				expect(service.send).not.toHaveBeenCalled();
			});

			it('Calls send steps with the state', () => {
				const { service } = createMockService();
				service.setup({
					getState: jest.fn().mockReturnValue(editorState),
					clientId: 'id',
				});
				jest.spyOn(service, 'send').mockImplementation();
				service.sendStepsFromCurrentState();
				expect(service.send).toHaveBeenCalledWith(null, null, editorState, undefined, undefined);
			});
		});

		describe('send', () => {
			const runSendTest = ({
				collabState,
				expectedVersion,
				shouldLogError,
				errorMessage,
				errorContext,
			}: {
				collabState: MockCollabState;
				errorContext?: string;
				errorMessage?: string;
				expectedVersion: number;
				shouldLogError: boolean;
			}) => {
				const { service, analyticsHelperMock, participantsServiceMock, commitStepServiceMock } =
					createMockService();
				mockSendableSteps([proseMirrorStep]);
				mockCollabState(collabState);
				jest.mocked(participantsServiceMock.getCollabMode).mockReturnValue('single');
				const transaction = editorState.tr.setMeta('rebasedData', {
					unconfirmedSteps: [],
					remoteSteps: [],
					stepsAfterRebase: [],
					versionBefore: 1,
				});
				service.send(transaction, null, editorState);
				expect(sendableSteps).toHaveBeenCalledWith(editorState);
				expect(commitStepServiceMock.commitStepQueue).toHaveBeenCalledWith({
					userId: undefined,
					clientId: undefined,
					steps: [proseMirrorStep],
					stepOrigins: [],
					version: expectedVersion,
					onStepsAdded: service.onStepsAdded,
					__livePage: false,
					hasRecovered: false,
					collabMode: participantsServiceMock.getCollabMode(),
					lockSteps: service.lockSteps,
				});
				if (shouldLogError) {
					expect(analyticsHelperMock.sendErrorEvent).toHaveBeenCalledTimes(1);
					expect(analyticsHelperMock.sendErrorEvent).toHaveBeenCalledWith(
						new Error(errorMessage),
						errorContext,
					);
				} else {
					expect(analyticsHelperMock.sendErrorEvent).not.toHaveBeenCalled();
				}
				expect(analyticsHelperMock.sendActionEvent).toHaveBeenCalledWith(
					'stepsRebased',
					'INFO',
					expect.any(Object),
				);
			};

			it('Does nothing when there is no unconfirmedStepsData', () => {
				const { service, commitStepServiceMock } = createMockService();
				jest.mocked(sendableSteps).mockReturnValue(null);
				service.send(null, null, editorState);
				expect(sendableSteps).toHaveBeenCalledWith(editorState);
				expect(commitStepServiceMock.commitStepQueue).not.toHaveBeenCalled();
			});

			it('Does nothing when there the sendable steps is an empty array', () => {
				const { service, commitStepServiceMock } = createMockService();
				mockSendableSteps([]);
				service.send(null, null, editorState);
				expect(sendableSteps).toHaveBeenCalledWith(editorState);
				expect(commitStepServiceMock.commitStepQueue).not.toHaveBeenCalled();
			});

			it('Sends steps to be committed', () => {
				runSendTest({
					collabState: { version: 1 },
					expectedVersion: 1,
					shouldLogError: false,
				});
			});

			it('Sends steps from version 0 to be committed when missing collab state and log error event', () => {
				runSendTest({
					collabState: undefined,
					expectedVersion: 0,
					shouldLogError: true,
					errorMessage: 'No collab state when calling ProseMirror function',
					errorContext: 'collab-provider: send called without collab state',
				});
			});

			it('Sends steps from version 0 to be committed when collab state missing version info and log error event', () => {
				runSendTest({
					collabState: {},
					expectedVersion: 0,
					shouldLogError: true,
					errorMessage: 'Collab state missing version info when calling ProseMirror function',
					errorContext: 'collab-provider: send called with collab state missing version info',
				});
			});

			it('Pass collabMode to commitStepQueue', () => {
				const { service, participantsServiceMock, commitStepServiceMock } = createMockService();
				mockSendableSteps([proseMirrorStep]);
				jest.mocked(participantsServiceMock.getCollabMode).mockReturnValue('single');
				service.send(null, null, editorState);
				expect(commitStepServiceMock.commitStepQueue).toHaveBeenCalledWith(
					expect.objectContaining({
						collabMode: 'single',
					}),
				);
			});

			describe('offline steps', () => {
				it('handles offline steps and resets their meta attribute after 6 seconds of being online', () => {
					const { service, commitStepServiceMock } = createMockService();
					jest.useFakeTimers();

					const createDoc = doc(p('Hello Old or New World'));
					const node = createDoc(defaultSchema);
					const mockStep = new ReplaceStep(1, 1, node.slice(0, node.content.size));
					const mockTr = new Transaction(node);
					mockTr.setMeta('isOffline', true);
					const unconfirmedStepsData = {
						steps: [mockStep],
						origins: [mockTr],
					};
					mockSendableSteps(unconfirmedStepsData.steps, unconfirmedStepsData.origins);

					service.send(null, null, editorState);

					expect(commitStepServiceMock.commitStepQueue).not.toHaveBeenCalled();

					// Fast forward 5 seconds - should still not commit
					jest.advanceTimersByTime(5000);
					expect(commitStepServiceMock.commitStepQueue).not.toHaveBeenCalled();

					// After 6 seconds, steps should be marked as not offline
					jest.advanceTimersByTime(1000);
					expect(mockTr.getMeta('isOffline')).toBe(false);

					service.send(null, null, editorState);

					// Verify that the steps are now committed
					expect(commitStepServiceMock.commitStepQueue).toHaveBeenCalled();

					jest.useRealTimers();
				});

				it('it does not change the transaction meta when still offline', () => {
					const getConnected = jest.fn().mockReturnValue(true); // Start online
					const { service } = createMockService({}, getConnected);

					jest.useFakeTimers();

					const createDoc = doc(p('Hello Old or New World'));
					const node = createDoc(defaultSchema);
					const mockStep = new ReplaceStep(1, 1, node.slice(0, node.content.size));
					const mockTr = new Transaction(node);
					mockTr.setMeta('isOffline', true);
					const unconfirmedStepsData = {
						steps: [mockStep],
						origins: [mockTr],
					};
					mockSendableSteps(unconfirmedStepsData.steps, unconfirmedStepsData.origins);

					// First send - should start the timer since we're online
					service.send(null, null, editorState);

					// Go back offline, timer will reach 6s, not do anything and reset.
					getConnected.mockReturnValue(false);

					jest.advanceTimersByTime(6000);

					expect(mockTr.getMeta('isOffline')).toBe(true);

					// Come back online, call send again which will start a new timer.
					getConnected.mockReturnValue(true);

					service.send(null, null, editorState);

					jest.advanceTimersByTime(6000);

					// Now meta should be set to false since we were online
					expect(mockTr.getMeta('isOffline')).toBe(false);

					jest.useRealTimers();
				});

				it('it only changes isOffline meta on transactions that were offline', () => {
					const { service } = createMockService();
					jest.useFakeTimers();

					const createDoc = doc(p('Hello Old or New World'));
					const node = createDoc(defaultSchema);

					// Create two transactions - one offline, one normal
					const mockOfflineTr = new Transaction(node);
					mockOfflineTr.setMeta('isOffline', true);

					const mockNormalTr = new Transaction(node);
					mockNormalTr.setMeta('someOtherMeta', true);

					const unconfirmedStepsData = {
						steps: [new ReplaceStep(1, 1, node.slice(0, node.content.size))],
						origins: [mockOfflineTr, mockNormalTr],
					};
					mockSendableSteps(unconfirmedStepsData.steps, unconfirmedStepsData.origins);

					service.send(null, null, editorState);

					// After 6 seconds, only offline transaction should be changed
					jest.advanceTimersByTime(6000);

					expect(mockOfflineTr.getMeta('isOffline')).toBe(false);
					expect(mockNormalTr.getMeta('isOffline')).toBeUndefined();
					expect(mockNormalTr.getMeta('someOtherMeta')).toBe(true);

					jest.useRealTimers();
				});
			});
		});

		describe('onStepRejectedError', () => {
			afterEach(() => {
				jest.useRealTimers();
			});

			it('Try to re-send steps on step commit errors', async () => {
				jest.useFakeTimers();
				jest.spyOn(global, 'setTimeout');
				const { service } = createMockService();
				jest.spyOn(service, 'sendStepsFromCurrentState');
				service.onStepRejectedError();
				await jest.advanceTimersByTimeAsync(1000);
				expect(setTimeout).toHaveBeenCalledWith(expect.any(Function), 1000);
				expect(service.sendStepsFromCurrentState).toHaveBeenCalled();
			});

			it('catchupv2 : Calls catchupv2 after trying "MAX_STEP_REJECTED_ERROR" times', () => {
				const { service } = createMockService({
					featureFlags: {},
				});
				jest.spyOn(service, 'throttledCatchupv2');

				for (let i = 0; i < MAX_STEP_REJECTED_ERROR; i++) {
					service.onStepRejectedError();
				}
				expect(service.throttledCatchupv2).toHaveBeenCalledTimes(1);
			});
		});

		describe('updateDocument', () => {
			beforeEach(() => {
				jest.clearAllMocks();
			});
			const updateDocumentData: CollabInitPayload = {
				doc: emptyDoc,
				metadata: undefined,
				version: 1,
				reserveCursor: true,
			};

			it('Calls provider emit callback without errors', () => {
				const { service, providerEmitCallbackMock, analyticsHelperMock } = createMockService();

				service.setup({
					getState: jest.fn().mockReturnValue(editorState),
					clientId: 'unused',
				});
				mockCollabState({ version: 1 });

				service.updateDocument(updateDocumentData);
				expect(providerEmitCallbackMock).toHaveBeenCalledTimes(1);
				expect(providerEmitCallbackMock).toHaveBeenCalledWith('init', updateDocumentData);
				expect(analyticsHelperMock.sendErrorEvent).toHaveBeenCalledTimes(0);
			});

			it('does not emit reserveCursor when it is false', () => {
				const { service, providerEmitCallbackMock } = createMockService();

				service.updateDocument({
					...updateDocumentData,
					reserveCursor: false,
				});
				expect(providerEmitCallbackMock).toHaveBeenCalledTimes(1);
				expect(providerEmitCallbackMock.mock.calls[0][1]).not.toEqual(
					expect.objectContaining({ reserveCursor: expect.anything() }),
				);
			});

			it('Detects when the editor did not update the document (clientVersion still behind serverVersion), and emits error analytics', () => {
				const { service, analyticsHelperMock } = createMockService();
				const schema = getSchemaBasedOnStage('stage0');
				service.setup({
					getState: jest.fn().mockReturnValue({ schema }),
					clientId: 'unused',
				});
				mockCollabState({ version: 1 });

				service.updateDocument({
					...{ ...updateDocumentData, version: 2 },
					reserveCursor: false,
				});

				expect(analyticsHelperMock.sendErrorEvent).toHaveBeenCalledTimes(1);
				expect(analyticsHelperMock.sendErrorEvent).toHaveBeenCalledWith(
					expect.any(UpdateDocumentError),
					'Failed to update the document in document service',
				);
				expect(
					analyticsHelperMock.sendErrorEvent.mock.calls[0][0].getExtraErrorEventAttributes(),
				).toEqual({
					docHasContent: true,
					editorVersion: 1,
					isDocTruthy: true,
					newVersion: 2,
					isDocContentValid: true, // We sent a valid empty doc
				});
			});

			it('Does not emit error analytics when clientVersion ahead of serverVersion after updateDocument', () => {
				const { service, analyticsHelperMock } = createMockService();
				const schema = getSchemaBasedOnStage('stage0');
				service.setup({
					getState: jest.fn().mockReturnValue({ schema }),
					clientId: 'unused',
				});
				mockCollabState({ version: 3 });

				service.updateDocument({
					...{ ...updateDocumentData, version: 2 },
					reserveCursor: false,
				});

				expect(analyticsHelperMock.sendErrorEvent).not.toHaveBeenCalled();
			});

			it('Detects when the editor did not update the document and emits an error when enableErrorOnFailedDocumentApply is set', () => {
				const { service, analyticsHelperMock, onErrorHandledMock } = createMockService({
					enableErrorOnFailedDocumentApply: true,
				});
				const schema = getSchemaBasedOnStage('stage0');
				service.setup({
					getState: jest.fn().mockReturnValue({ schema }),
					clientId: 'unused',
				});
				mockCollabState({ version: 1 });

				expect(() =>
					service.updateDocument({
						...{ ...updateDocumentData, version: 2 },
						reserveCursor: false,
					}),
				).toThrow('Failed to update the document');
				expect(onErrorHandledMock).toHaveBeenCalledTimes(1);
				expect(onErrorHandledMock).toHaveBeenCalledWith({
					data: {
						code: 'DOCUMENT_UPDATE_ERROR',
						meta: {
							editorVersion: 1,
							newVersion: 2,
						},
						status: 500,
					},
					message: 'The provider failed to apply changes to the editor',
				});
				expect(analyticsHelperMock.sendErrorEvent).toHaveBeenCalledTimes(1);
				expect(
					analyticsHelperMock.sendErrorEvent.mock.calls[0][0].getExtraErrorEventAttributes(),
				).toEqual({
					docHasContent: true,
					editorVersion: 1,
					isDocTruthy: true,
					newVersion: 2,
					isDocContentValid: true, // We sent a valid empty doc
				});
			});
		});
	});
});
